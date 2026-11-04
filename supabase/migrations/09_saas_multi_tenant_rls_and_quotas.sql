-- ==============================================================================
-- DUKAANHQ MULTI-TENANT SAAS HARDENING & RLS MIGRATION (PHASE 1 MASTER - AUDIT V2.2)
-- File: 09_saas_multi_tenant_rls_and_quotas.sql
-- Description:
--   Comprehensive production DDL resolving all Phase 1 audit defects:
--   1. Trust root protection on profiles (INSERT/UPDATE triggers restricted to service_role)
--   2. Hook claim injection with super_admin support & safe parent key initialization
--   3. Verb-specific RLS across all tables (tenants, profiles, products, customers, orders, items, credit_notes)
--   4. Concurrency-safe seat quota trigger with row-locking and fixed parameter binding
--   5. Offline-first counter high-water mark sequence reconciliation & dynamic IST FY calculation
--   6. Section 34(2) statutory credit notes table, series, and deadline validation trigger
--   7. Append-only ledger & stock journal immutability (with TRUNCATE defense)
--   8. Wholesale product costing isolation (owner/manager only, super_admin barred)
--   9. Atomic sync_ingest_order RPC with integer paise, server-side customer balance calculation,
--      clock skew audit, batch traceability, offline lock immunity, and detective audit flags
--  10. Composite B-tree indexes for multi-tenant scalability
--  11. Automated RLS coverage audit function for CI gates
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. PROFILES HARDENING: SECURING THE TRUST ROOT (DEFECT 1, TEN-08)
-- ------------------------------------------------------------------------------

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now());

-- Deduplicate multiple owners for the same tenant before index creation
-- (Keep the primary earliest owner, and gracefully demote duplicate secondary test accounts to 'manager')
WITH ranked_owners AS (
    SELECT id, tenant_id,
           ROW_NUMBER() OVER (PARTITION BY tenant_id ORDER BY created_at ASC NULLS LAST, id ASC) as rn
    FROM public.profiles
    WHERE role = 'owner' AND tenant_id IS NOT NULL
)
UPDATE public.profiles p
SET role = 'manager'
FROM ranked_owners r
WHERE p.id = r.id AND r.rn > 1;

-- Enforce exactly ONE owner per tenant at database level
CREATE UNIQUE INDEX IF NOT EXISTS uq_one_owner_per_tenant 
ON public.profiles(tenant_id) 
WHERE role = 'owner';

-- Trigger: Prevent regular authenticated users from altering role or tenant_id
-- AUDIT FIX: Only the DB service_role or postgres is exempt. Client-level super_admin JWT is barred.
CREATE OR REPLACE FUNCTION public.fn_protect_profile_trust_root()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_calling_role TEXT;
BEGIN
    v_calling_role := COALESCE(current_user, '');
    
    -- Allow ONLY service_role or database superuser (postgres)
    IF v_calling_role IN ('postgres', 'service_role', 'supabase_admin') 
       OR COALESCE((current_setting('request.jwt.claims', true)::jsonb ->> 'role'), '') = 'service_role' THEN
        RETURN NEW;
    END IF;

    -- On INSERT: Non-service-roles cannot self-assign role = 'owner' or 'super_admin'
    IF TG_OP = 'INSERT' THEN
        IF NEW.role IN ('owner', 'super_admin') THEN
            RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Assigning privileged roles is restricted to platform administration.'
                USING ERRCODE = '42501';
        END IF;
        RETURN NEW;
    END IF;

    -- On UPDATE: Block modification of tenant_id or role
    IF OLD.role IS DISTINCT FROM NEW.role OR OLD.tenant_id IS DISTINCT FROM NEW.tenant_id THEN
        RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Changing role or tenant assignment is restricted to platform administration.'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_trust_root_upd ON public.profiles;
CREATE TRIGGER trg_protect_profile_trust_root_upd
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_protect_profile_trust_root();

DROP TRIGGER IF EXISTS trg_protect_profile_trust_root_ins ON public.profiles;
CREATE TRIGGER trg_protect_profile_trust_root_ins
BEFORE INSERT ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_protect_profile_trust_root();

-- Revoke table-level UPDATE and grant only safe columns to general users
REVOKE UPDATE ON public.profiles FROM authenticated, anon;
GRANT UPDATE (full_name, phone, avatar_url, updated_at) ON public.profiles TO authenticated;

-- RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS profiles_select_policy ON public.profiles;
CREATE POLICY profiles_select_policy ON public.profiles
FOR SELECT TO authenticated
USING (
    tenant_id = (SELECT NULLIF(((SELECT auth.jwt()) -> 'app_metadata' ->> 'tenant_id'), '')::UUID)
    OR COALESCE(((SELECT auth.jwt()) -> 'app_metadata' ->> 'user_role'), '') = 'super_admin'
);

-- ------------------------------------------------------------------------------
-- 2. JWT CUSTOM ACCESS TOKEN HOOK (DEFECT 2, TEN-01, TEN-03)
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
    claims jsonb;
    user_tenant_id uuid;
    user_app_role text;
BEGIN
    SELECT tenant_id, role::text INTO user_tenant_id, user_app_role
    FROM public.profiles
    WHERE id = (event->>'user_id')::uuid;

    claims := COALESCE(event->'claims', '{}'::jsonb);

    -- Ensure app_metadata parent object exists before path traversal
    IF NOT (claims ? 'app_metadata') THEN
        claims := jsonb_set(claims, '{app_metadata}', '{}'::jsonb);
    END IF;

    -- Inject super_admin claim even when tenant_id is NULL
    IF user_app_role = 'super_admin' THEN
        claims := jsonb_set(claims, '{app_metadata,user_role}', '"super_admin"');
    ELSIF user_tenant_id IS NOT NULL THEN
        claims := jsonb_set(claims, '{app_metadata,tenant_id}', to_jsonb(user_tenant_id));
        claims := jsonb_set(claims, '{app_metadata,user_role}', to_jsonb(COALESCE(user_app_role, 'staff')));
    END IF;

    event := jsonb_set(event, '{claims}', claims);
    RETURN event;
END;
$$;

REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM PUBLIC, anon, authenticated;
DO $$ BEGIN
    GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) TO supabase_auth_admin;
EXCEPTION WHEN undefined_object THEN null; END $$;

-- Query-plan cached session helpers
CREATE OR REPLACE FUNCTION public.current_tenant_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
    SELECT NULLIF(((SELECT auth.jwt()) -> 'app_metadata' ->> 'tenant_id'), '')::UUID;
$$;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT LANGUAGE sql STABLE AS $$
    SELECT COALESCE(((SELECT auth.jwt()) -> 'app_metadata' ->> 'user_role'), 'staff');
$$;

-- ------------------------------------------------------------------------------
-- 3. TENANT TAMPER DEFENSE & PER-TENANT HARDENING (QTA-05, TEN-06, CFG-03)
-- ------------------------------------------------------------------------------

ALTER TABLE public.tenants 
ADD COLUMN IF NOT EXISTS subscription_status TEXT NOT NULL DEFAULT 'active',
ADD COLUMN IF NOT EXISTS grace_until TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS max_staff INTEGER NOT NULL DEFAULT 2,
ADD COLUMN IF NOT EXISTS invoice_prefix TEXT DEFAULT 'K1',
ADD COLUMN IF NOT EXISTS b2b_interstate_rule TEXT NOT NULL DEFAULT 'INTRA',
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT;

DO $$ BEGIN
    ALTER TABLE public.tenants 
    ADD CONSTRAINT chk_tenant_subscription_status 
    CHECK (subscription_status IN ('active', 'grace_period', 'read_only', 'suspended', 'cancelled'));
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.tenants 
    ADD CONSTRAINT chk_tenant_slug_format 
    CHECK (slug ~ '^[a-z0-9-]{3,30}$');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.tenants 
    ADD CONSTRAINT chk_tenant_slug_reserved 
    CHECK (slug NOT IN ('admin', 'api', 'app', 'auth', 'billing', 'dukaanhq', 'login', 'platform', 'root', 'superadmin', 'support', 'www'));
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.tenants 
    ADD CONSTRAINT chk_invoice_prefix_rule46 
    CHECK (invoice_prefix IS NULL OR invoice_prefix ~ '^[A-Z0-9]{1,4}$');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Tamper protection: Revoke table-level UPDATE from general users
REVOKE UPDATE ON public.tenants FROM authenticated, anon;
GRANT UPDATE (business_name, invoice_prefix, address, phone) ON public.tenants TO authenticated;

-- Backstop trigger preventing plan / quota modifications
CREATE OR REPLACE FUNCTION public.fn_protect_tenant_plan_limits()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    IF current_user IN ('postgres', 'service_role')
       OR COALESCE((current_setting('request.jwt.claims', true)::jsonb ->> 'role'), '') = 'service_role' THEN
        RETURN NEW;
    END IF;

    IF OLD.plan IS DISTINCT FROM NEW.plan 
       OR OLD.max_staff IS DISTINCT FROM NEW.max_staff
       OR OLD.subscription_status IS DISTINCT FROM NEW.subscription_status
       OR OLD.is_active IS DISTINCT FROM NEW.is_active THEN
        RAISE EXCEPTION 'PLAN_TAMPER_BLOCKED: Modifying subscription plan, status, or staff quotas is restricted to platform administration.'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_tenant_plan_limits ON public.tenants;
CREATE TRIGGER trg_protect_tenant_plan_limits
BEFORE UPDATE ON public.tenants
FOR EACH ROW EXECUTE FUNCTION public.fn_protect_tenant_plan_limits();

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_select_policy ON public.tenants;
CREATE POLICY tenant_select_policy ON public.tenants
FOR SELECT TO authenticated
USING (
    id = (SELECT public.current_tenant_id()) OR (SELECT public.current_user_role()) = 'super_admin'
);

DROP POLICY IF EXISTS tenant_owner_update_policy ON public.tenants;
CREATE POLICY tenant_owner_update_policy ON public.tenants
FOR UPDATE TO authenticated
USING (
    (id = (SELECT public.current_tenant_id()) AND (SELECT public.current_user_role()) = 'owner')
    OR (SELECT public.current_user_role()) = 'super_admin'
)
WITH CHECK (
    (id = (SELECT public.current_tenant_id()) AND (SELECT public.current_user_role()) = 'owner')
    OR (SELECT public.current_user_role()) = 'super_admin'
);

-- ------------------------------------------------------------------------------
-- 4. CONCURRENCY-SAFE SEAT QUOTA TRIGGER (DEFECT 4, QTA-01, QTA-02)
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_enforce_staff_seat_quota()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_current_plan TEXT;
    v_max_allowed_staff INTEGER;
    v_active_staff_count INTEGER;
BEGIN
    IF NEW.role = 'owner' THEN
        RETURN NEW;
    END IF;

    -- Concurrency row lock on tenant record
    SELECT plan, COALESCE(max_staff, 2)
    INTO v_current_plan, v_max_allowed_staff
    FROM public.tenants 
    WHERE id = NEW.tenant_id 
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'TENANT_NOT_FOUND: Referenced tenant does not exist.' USING ERRCODE = '23503';
    END IF;

    SELECT COUNT(*) INTO v_active_staff_count
    FROM public.profiles
    WHERE tenant_id = NEW.tenant_id 
      AND role != 'owner'
      AND is_active = true
      AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

    IF v_active_staff_count >= v_max_allowed_staff THEN
        RAISE EXCEPTION 'SEAT_QUOTA_EXCEEDED: Plan "%" quota allows a maximum of % active staff seats.', 
            v_current_plan, v_max_allowed_staff
            USING ERRCODE = '23514';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_check_staff_seat_quota ON public.profiles;
CREATE TRIGGER trg_check_staff_seat_quota
BEFORE INSERT OR UPDATE OF role, tenant_id, is_active ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_enforce_staff_seat_quota();

-- ------------------------------------------------------------------------------
-- 5. SUBSCRIPTION READ-ONLY TRIGGER (SUB-03)
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_enforce_subscription_read_only()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_status TEXT;
BEGIN
    SELECT subscription_status INTO v_status FROM public.tenants WHERE id = NEW.tenant_id;
    IF v_status = 'read_only' THEN
        RAISE EXCEPTION 'SUBSCRIPTION_READ_ONLY: Store subscription has expired. Catalog and master modifications are locked.'
            USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
END;
$$;

-- ------------------------------------------------------------------------------
-- 6. VERB-SPECIFIC RLS: PRODUCTS, CUSTOMERS & WHOLESALE COSTINGS
-- ------------------------------------------------------------------------------

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS products_tenant_select ON public.products;
CREATE POLICY products_tenant_select ON public.products
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS products_manager_write ON public.products;
CREATE POLICY products_manager_write ON public.products
FOR ALL TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
)
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

DROP TRIGGER IF EXISTS trg_enforce_sub_products ON public.products;
CREATE TRIGGER trg_enforce_sub_products
BEFORE INSERT OR UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.fn_enforce_subscription_read_only();

-- AUDIT FIX 1: Eliminate Rupee/Paise duality. Store current_balance_paise & credit_limit_paise (BIGINT)
ALTER TABLE public.customers 
ADD COLUMN IF NOT EXISTS current_balance_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS credit_limit_paise BIGINT NOT NULL DEFAULT 5000000;

-- Backfill from legacy columns if present
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'customers' AND column_name = 'current_balance') THEN
        UPDATE public.customers 
        SET current_balance_paise = ROUND(COALESCE(current_balance, 0) * 100)::BIGINT 
        WHERE current_balance_paise = 0;
    END IF;
END $$;

-- AUDIT FIX: Strict Indian Mobile Regex Constraint (CWE-20 & Expert Mandate 3)
DO $$ BEGIN
    ALTER TABLE public.customers 
    ADD CONSTRAINT chk_customer_phone_format 
    CHECK (phone ~ '^[6-9][0-9]{9}$');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.profiles 
    ADD CONSTRAINT chk_profile_phone_format 
    CHECK (phone IS NULL OR phone ~ '^[6-9][0-9]{9}$');
EXCEPTION WHEN duplicate_object THEN null; END $$;

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS customers_tenant_select ON public.customers;
CREATE POLICY customers_tenant_select ON public.customers
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS customers_manager_write ON public.customers;
CREATE POLICY customers_manager_write ON public.customers
FOR ALL TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
)
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

DROP TRIGGER IF EXISTS trg_enforce_sub_customers ON public.customers;
CREATE TRIGGER trg_enforce_sub_customers
BEFORE INSERT OR UPDATE ON public.customers
FOR EACH ROW EXECUTE FUNCTION public.fn_enforce_subscription_read_only();

-- Wholesale cost separation (SEC-02: Super-Admin barred, store owner/manager only)
CREATE TABLE IF NOT EXISTS public.product_costings (
    product_id UUID PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    wholesale_cost_paise BIGINT NOT NULL DEFAULT 0,
    supplier_margin_bps INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.product_costings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS costing_owner_manager_select ON public.product_costings;
CREATE POLICY costing_owner_manager_select ON public.product_costings
FOR SELECT TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

DROP POLICY IF EXISTS costing_owner_manager_write ON public.product_costings;
CREATE POLICY costing_owner_manager_write ON public.product_costings
FOR ALL TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
)
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

-- ------------------------------------------------------------------------------
-- 7. RULE 46 INVOICING, SEQUENCES & DYNAMIC FINANCIAL YEAR (TAX-06, CFG-03)
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.calculate_indian_financial_year(ts TIMESTAMPTZ)
RETURNS TEXT LANGUAGE sql IMMUTABLE AS $$
    SELECT CASE 
        WHEN EXTRACT(MONTH FROM ts AT TIME ZONE 'Asia/Kolkata') >= 4 
        THEN to_char(ts AT TIME ZONE 'Asia/Kolkata', 'YY') || to_char((ts AT TIME ZONE 'Asia/Kolkata') + interval '1 year', 'YY')
        ELSE to_char((ts AT TIME ZONE 'Asia/Kolkata') - interval '1 year', 'YY') || to_char(ts AT TIME ZONE 'Asia/Kolkata', 'YY')
    END;
$$;

-- AUDIT FIX 2: Counter High-Water Marks for Offline Handshake & Reconciliation
CREATE TABLE IF NOT EXISTS public.counter_high_water_marks (
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    financial_year TEXT NOT NULL,
    counter_prefix TEXT NOT NULL,
    last_sequence BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (tenant_id, financial_year, counter_prefix)
);

CREATE OR REPLACE FUNCTION public.get_or_init_counter_high_water_mark(
    p_tenant_id UUID,
    p_counter_prefix TEXT,
    p_financial_year TEXT
)
RETURNS BIGINT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_last_seq BIGINT;
BEGIN
    INSERT INTO public.counter_high_water_marks (tenant_id, financial_year, counter_prefix, last_sequence, updated_at)
    VALUES (p_tenant_id, p_financial_year, p_counter_prefix, 0, NOW())
    ON CONFLICT (tenant_id, financial_year, counter_prefix) DO NOTHING;

    SELECT last_sequence INTO v_last_seq
    FROM public.counter_high_water_marks
    WHERE tenant_id = p_tenant_id AND financial_year = p_financial_year AND counter_prefix = p_counter_prefix;

    RETURN COALESCE(v_last_seq, 0);
END;
$$;

-- Orders Table Extensions
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS financial_year TEXT,
ADD COLUMN IF NOT EXISTS client_order_id UUID,
ADD COLUMN IF NOT EXISTS subtotal_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS discount_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS round_off_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS net_amount_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS place_of_supply_state TEXT NOT NULL DEFAULT '02',
ADD COLUMN IF NOT EXISTS received_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS client_created_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS clock_skew_flag BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS synced_during_lock BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS audit_flags TEXT[] NOT NULL DEFAULT '{}',
ADD COLUMN IF NOT EXISTS invoice_status TEXT NOT NULL DEFAULT 'ISSUED';

-- Convert legacy SERIAL/INT invoice_no to TEXT first so Rule 46 string checks work
DO $$ BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'invoice_no' AND data_type != 'text'
    ) THEN
        ALTER TABLE public.orders ALTER COLUMN invoice_no TYPE TEXT USING invoice_no::TEXT;
    END IF;
EXCEPTION WHEN others THEN null; END $$;

-- Drop NOT NULL on legacy columns so sync_ingest_order doesn't fail
DO $$ BEGIN
    ALTER TABLE public.orders ALTER COLUMN subtotal DROP NOT NULL;
    ALTER TABLE public.orders ALTER COLUMN tax_amount DROP NOT NULL;
    ALTER TABLE public.orders ALTER COLUMN net_amount DROP NOT NULL;
EXCEPTION WHEN others THEN null; END $$;

-- Order Items Table Extensions
ALTER TABLE public.order_items 
ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(12,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS tax_amount NUMERIC(12,2) DEFAULT 0.00;

DO $$ BEGIN
    ALTER TABLE public.order_items ALTER COLUMN batch_no DROP NOT NULL;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT chk_invoice_status 
    CHECK (invoice_status IN ('ISSUED', 'CANCELLED'));
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Enforce Rule 46: Max 16 chars, alphanumeric, hyphens, slashes
DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT chk_invoice_no_rule46 
    CHECK (char_length(invoice_no::TEXT) <= 16 AND invoice_no::TEXT ~ '^[A-Z0-9/-]+$');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Uniqueness constraint per tenant, FY, and invoice number
DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT uq_tenant_fy_invoice UNIQUE (tenant_id, financial_year, invoice_no);
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Idempotency constraint on client order UUID
DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT uq_tenant_client_order_id UNIQUE (tenant_id, client_order_id);
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Orders RLS: Cashiers can INSERT & SELECT; UPDATE and DELETE prohibited on issued invoices
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS orders_tenant_select ON public.orders;
CREATE POLICY orders_tenant_select ON public.orders
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS orders_tenant_insert ON public.orders;
CREATE POLICY orders_tenant_insert ON public.orders
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager', 'cashier')
);

-- Invoices cannot be modified or deleted once issued. Alterations require Credit Notes.
REVOKE UPDATE, DELETE, TRUNCATE ON public.orders FROM authenticated, anon;

-- Order Items Table & RLS
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS order_items_tenant_select ON public.order_items;
CREATE POLICY order_items_tenant_select ON public.order_items
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS order_items_tenant_insert ON public.order_items;
CREATE POLICY order_items_tenant_insert ON public.order_items
FOR INSERT TO authenticated
WITH CHECK (tenant_id = (SELECT public.current_tenant_id()));

REVOKE UPDATE, DELETE, TRUNCATE ON public.order_items FROM authenticated, anon;

-- ------------------------------------------------------------------------------
-- 8. STATUTORY GST CREDIT NOTES TABLE & SECTION 34(2) DEADLINE (TAX-07)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.credit_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    credit_note_no TEXT NOT NULL,
    financial_year TEXT NOT NULL,
    original_order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
    customer_id UUID REFERENCES public.customers(id) ON DELETE RESTRICT,
    reason TEXT NOT NULL,
    taxable_amount_paise BIGINT NOT NULL,
    tax_amount_paise BIGINT NOT NULL,
    total_amount_paise BIGINT NOT NULL,
    issued_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT chk_credit_note_no_rule46 CHECK (char_length(credit_note_no) <= 16 AND credit_note_no ~ '^[A-Z0-9/-]+$'),
    CONSTRAINT uq_tenant_fy_credit_note UNIQUE (tenant_id, financial_year, credit_note_no)
);

ALTER TABLE public.credit_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS credit_notes_select_tenant ON public.credit_notes;
CREATE POLICY credit_notes_select_tenant ON public.credit_notes
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS credit_notes_insert_tenant ON public.credit_notes;
CREATE POLICY credit_notes_insert_tenant ON public.credit_notes
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

REVOKE UPDATE, DELETE, TRUNCATE ON public.credit_notes FROM authenticated, anon;

-- Trigger: Section 34(2) CGST Act Deadline (30th November following financial year end)
CREATE OR REPLACE FUNCTION public.fn_validate_credit_note_section34()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_orig_fy TEXT;
    v_orig_year INTEGER;
    v_deadline DATE;
BEGIN
    SELECT financial_year INTO v_orig_fy FROM public.orders WHERE id = NEW.original_order_id;
    
    -- e.g. FY 2526 ends 31 March 2026 -> deadline is 30 November 2026
    v_orig_year := 2000 + (substring(v_orig_fy from 3 for 2))::INTEGER;
    v_deadline := make_date(v_orig_year, 11, 30);

    IF NEW.issued_date > v_deadline THEN
        RAISE EXCEPTION 'SECTION_34_DEADLINE_EXCEEDED: Credit notes for FY % cannot be issued after 30th November % pursuant to Section 34(2) CGST Act.',
            v_orig_fy, v_orig_year
            USING ERRCODE = '22000';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_credit_note_section34 ON public.credit_notes;
CREATE TRIGGER trg_validate_credit_note_section34
BEFORE INSERT ON public.credit_notes
FOR EACH ROW EXECUTE FUNCTION public.fn_validate_credit_note_section34();

-- ------------------------------------------------------------------------------
-- 9. KHATA LEDGER APPEND-ONLY IMMUTABILITY & TRUNCATE DEFENSE (KHT-02, SUB-08)
-- ------------------------------------------------------------------------------

ALTER TABLE public.khata_ledger 
DROP CONSTRAINT IF EXISTS khata_ledger_tenant_id_fkey,
ADD CONSTRAINT khata_ledger_tenant_id_fkey 
    FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;

ALTER TABLE public.orders 
DROP CONSTRAINT IF EXISTS orders_tenant_id_fkey,
ADD CONSTRAINT orders_tenant_id_fkey 
    FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;

ALTER TABLE public.khata_ledger 
ADD COLUMN IF NOT EXISTS client_payment_id UUID,
ADD COLUMN IF NOT EXISTS amount_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS balance_after_paise BIGINT NOT NULL DEFAULT 0;

DO $$ BEGIN
    ALTER TABLE public.khata_ledger ALTER COLUMN amount DROP NOT NULL;
    ALTER TABLE public.khata_ledger ALTER COLUMN balance_after DROP NOT NULL;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.khata_ledger 
    ADD CONSTRAINT uq_tenant_client_payment_id UNIQUE (tenant_id, client_payment_id);
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE OR REPLACE FUNCTION public.fn_prevent_ledger_tampering()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'LEDGER_APPEND_ONLY: Financial entries in khata_ledger cannot be modified or deleted. Submit an offsetting voucher.'
        USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_khata_ledger_tampering ON public.khata_ledger;
CREATE TRIGGER trg_prevent_khata_ledger_tampering
BEFORE UPDATE OR DELETE ON public.khata_ledger
FOR EACH ROW EXECUTE FUNCTION public.fn_prevent_ledger_tampering();

CREATE OR REPLACE FUNCTION public.fn_block_truncate_financials()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'TRUNCATE_PROHIBITED: Financial audit tables cannot be truncated.'
        USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_block_truncate_khata ON public.khata_ledger;
CREATE TRIGGER trg_block_truncate_khata
BEFORE TRUNCATE ON public.khata_ledger
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_block_truncate_financials();

DROP TRIGGER IF EXISTS trg_block_truncate_orders ON public.orders;
CREATE TRIGGER trg_block_truncate_orders
BEFORE TRUNCATE ON public.orders
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_block_truncate_financials();

ALTER TABLE public.khata_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS khata_select_tenant ON public.khata_ledger;
CREATE POLICY khata_select_tenant ON public.khata_ledger
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS khata_insert_tenant ON public.khata_ledger;
CREATE POLICY khata_insert_tenant ON public.khata_ledger
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager', 'cashier')
);

REVOKE UPDATE, DELETE, TRUNCATE ON public.khata_ledger FROM authenticated, anon;

-- ------------------------------------------------------------------------------
-- 10. APPEND-ONLY STOCK MOVEMENTS JOURNAL & BATCH TRACEABILITY
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity_delta NUMERIC NOT NULL,
    movement_type TEXT NOT NULL,
    client_order_id UUID,
    counter_id TEXT,
    batch_id UUID,
    batch_number TEXT,
    expiry_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS stock_movements_select ON public.stock_movements;
CREATE POLICY stock_movements_select ON public.stock_movements
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS stock_movements_insert ON public.stock_movements;
CREATE POLICY stock_movements_insert ON public.stock_movements
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager', 'cashier')
);

DROP TRIGGER IF EXISTS trg_prevent_stock_movement_tampering ON public.stock_movements;
CREATE TRIGGER trg_prevent_stock_movement_tampering
BEFORE UPDATE OR DELETE ON public.stock_movements
FOR EACH ROW EXECUTE FUNCTION public.fn_prevent_ledger_tampering();

REVOKE UPDATE, DELETE, TRUNCATE ON public.stock_movements FROM authenticated, anon;

-- ------------------------------------------------------------------------------
-- 11. ATOMIC SYNC INGEST RPC: DISTRIBUTED RECONCILIATION & DETECTIVE CONTROLS
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.sync_ingest_order(
    p_order jsonb,
    p_items jsonb,
    p_stock_movements jsonb DEFAULT '[]'::jsonb,
    p_ledger_entry jsonb DEFAULT NULL
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_tenant_id UUID;
    v_client_order_id UUID;
    v_existing_order_id UUID;
    v_order_id UUID;
    v_item jsonb;
    v_movement jsonb;
    v_sub_status TEXT;
    v_client_created_at TIMESTAMPTZ;
    v_clock_skew_flag BOOLEAN := false;
    v_synced_during_lock BOOLEAN := false;
    v_customer_id UUID;
    v_current_balance_paise BIGINT;
    v_new_balance_paise BIGINT;
    v_credit_limit_paise BIGINT;
    v_ledger_amount_paise BIGINT;
    v_fy TEXT;
    v_caller_role TEXT;
    v_caller_active BOOLEAN;
    v_audit_flags TEXT[] := '{}';
    v_item_mrp_paise BIGINT;
    v_item_unit_price_paise BIGINT;
    v_item_expiry DATE;
    v_seq_num BIGINT;
    v_counter_prefix TEXT;
BEGIN
    -- 1. Caller Privilege & Profile Verification
    SELECT role, is_active INTO v_caller_role, v_caller_active
    FROM public.profiles
    WHERE id = (SELECT auth.uid());

    IF NOT COALESCE(v_caller_active, false) THEN
        RAISE EXCEPTION 'USER_INACTIVE: Account is disabled.' USING ERRCODE = '42501';
    END IF;

    IF v_caller_role NOT IN ('owner', 'manager', 'cashier', 'super_admin') THEN
        RAISE EXCEPTION 'INSUFFICIENT_PRIVILEGE: Only authorized counter staff may ingest sales.' USING ERRCODE = '42501';
    END IF;

    v_tenant_id := (p_order->>'tenant_id')::UUID;
    v_client_order_id := (p_order->>'client_order_id')::UUID;

    -- Verify tenant context
    IF v_caller_role != 'super_admin' AND v_tenant_id IS DISTINCT FROM (SELECT public.current_tenant_id()) THEN
        RAISE EXCEPTION 'TENANT_MISMATCH: Cannot ingest order for foreign tenant.' USING ERRCODE = '42501';
    END IF;

    -- 2. Idempotency Check: Return existing order ACK if already ingested
    SELECT id INTO v_existing_order_id 
    FROM public.orders 
    WHERE tenant_id = v_tenant_id AND client_order_id = v_client_order_id;

    IF v_existing_order_id IS NOT NULL THEN
        RETURN jsonb_build_object(
            'status', 'IDEMPOTENT_ACK',
            'order_id', v_existing_order_id,
            'message', 'Order already synced.'
        );
    END IF;

    -- 3. Subscription Status & Detective Controls (SUB-04 Offline Immunity)
    SELECT subscription_status INTO v_sub_status 
    FROM public.tenants WHERE id = v_tenant_id;

    IF v_sub_status IN ('read_only', 'suspended', 'cancelled') THEN
        v_synced_during_lock := true;
        v_audit_flags := array_append(v_audit_flags, 'SYNCED_DURING_LOCK');
    END IF;

    v_client_created_at := COALESCE((p_order->>'client_created_at')::TIMESTAMPTZ, (p_order->>'created_at')::TIMESTAMPTZ, NOW());
    
    -- Detect clock skew (> 15 minutes / 900 seconds variance)
    IF ABS(EXTRACT(EPOCH FROM (NOW() - v_client_created_at))) > 900 THEN
        v_clock_skew_flag := true;
        v_audit_flags := array_append(v_audit_flags, 'CLOCK_SKEW_DETECTED');
    END IF;

    v_fy := public.calculate_indian_financial_year(v_client_created_at);

    -- 4. Reconcile Counter High-Water Mark Sequence
    v_counter_prefix := split_part(p_order->>'invoice_no', '/', 1);
    v_seq_num := (substring(p_order->>'invoice_no' from '[0-9]+$'))::BIGINT;

    IF v_counter_prefix IS NOT NULL AND v_seq_num IS NOT NULL THEN
        INSERT INTO public.counter_high_water_marks (tenant_id, financial_year, counter_prefix, last_sequence, updated_at)
        VALUES (v_tenant_id, v_fy, v_counter_prefix, v_seq_num, NOW())
        ON CONFLICT (tenant_id, financial_year, counter_prefix)
        DO UPDATE SET last_sequence = GREATEST(counter_high_water_marks.last_sequence, EXCLUDED.last_sequence),
                      updated_at = NOW();
    END IF;

    -- 5. Insert Order (Paise Storage & Audit Flags)
    INSERT INTO public.orders (
        tenant_id,
        invoice_no,
        financial_year,
        client_order_id,
        customer_id,
        payment_mode,
        subtotal,
        discount_amount,
        tax_amount,
        net_amount,
        subtotal_paise,
        discount_paise,
        tax_paise,
        round_off_paise,
        net_amount_paise,
        place_of_supply_state,
        client_created_at,
        received_at,
        clock_skew_flag,
        synced_during_lock,
        audit_flags,
        created_at
    ) VALUES (
        v_tenant_id,
        p_order->>'invoice_no',
        v_fy,
        v_client_order_id,
        NULLIF(p_order->>'customer_id', '')::UUID,
        (p_order->>'payment_mode')::payment_mode,
        ((p_order->>'subtotal_paise')::BIGINT)::NUMERIC / 100.0,
        COALESCE(((p_order->>'discount_paise')::BIGINT)::NUMERIC / 100.0, 0),
        COALESCE(((p_order->>'tax_paise')::BIGINT)::NUMERIC / 100.0, 0),
        ((p_order->>'net_amount_paise')::BIGINT)::NUMERIC / 100.0,
        (p_order->>'subtotal_paise')::BIGINT,
        COALESCE((p_order->>'discount_paise')::BIGINT, 0),
        COALESCE((p_order->>'tax_paise')::BIGINT, 0),
        COALESCE((p_order->>'round_off_paise')::BIGINT, 0),
        (p_order->>'net_amount_paise')::BIGINT,
        COALESCE(p_order->>'place_of_supply_state', '02'),
        v_client_created_at,
        NOW(),
        v_clock_skew_flag,
        v_synced_during_lock,
        v_audit_flags,
        v_client_created_at
    ) RETURNING id INTO v_order_id;

    -- 6. Insert Order Items & Detective Batch / MRP checks
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
        v_item_unit_price_paise := (v_item->>'unit_price_paise')::BIGINT;
        v_item_mrp_paise := (v_item->>'mrp_paise')::BIGINT;
        v_item_expiry := NULLIF(v_item->>'expiry_date', '')::DATE;

        -- Detective check: Expired chemical sold offline
        IF v_item_expiry IS NOT NULL AND v_item_expiry < (v_client_created_at::DATE) THEN
            IF NOT ('EXPIRED_BATCH_SOLD' = ANY(v_audit_flags)) THEN
                v_audit_flags := array_append(v_audit_flags, 'EXPIRED_BATCH_SOLD');
            END IF;
        END IF;

        -- Detective check: Price exceeded MRP
        IF v_item_mrp_paise IS NOT NULL AND v_item_unit_price_paise > v_item_mrp_paise THEN
            IF NOT ('MRP_EXCEEDED' = ANY(v_audit_flags)) THEN
                v_audit_flags := array_append(v_audit_flags, 'MRP_EXCEEDED');
            END IF;
        END IF;

        INSERT INTO public.order_items (
            order_id,
            tenant_id,
            product_id,
            quantity,
            unit_price,
            discount_amount,
            tax_rate,
            tax_amount,
            total_amount
        ) VALUES (
            v_order_id,
            v_tenant_id,
            (v_item->>'product_id')::UUID,
            (v_item->>'quantity')::NUMERIC,
            (v_item_unit_price_paise::NUMERIC / 100.0),
            COALESCE(((v_item->>'discount_paise')::BIGINT)::NUMERIC / 100.0, 0),
            COALESCE((v_item->>'tax_rate')::NUMERIC, 0),
            COALESCE(((v_item->>'tax_paise')::BIGINT)::NUMERIC / 100.0, 0),
            ((v_item->>'total_paise')::BIGINT)::NUMERIC / 100.0
        );
    END LOOP;

    -- Update order audit_flags if item detective checks fired
    UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;

    -- 7. Append Stock Movements (with batch traceability)
    FOR v_movement IN SELECT * FROM jsonb_array_elements(p_stock_movements) LOOP
        INSERT INTO public.stock_movements (
            tenant_id,
            product_id,
            quantity_delta,
            movement_type,
            client_order_id,
            counter_id,
            batch_id,
            batch_number,
            expiry_date,
            created_at
        ) VALUES (
            v_tenant_id,
            (v_movement->>'product_id')::UUID,
            (v_movement->>'quantity_delta')::NUMERIC,
            'SALE',
            v_client_order_id,
            v_movement->>'counter_id',
            NULLIF(v_movement->>'batch_id', '')::UUID,
            v_movement->>'batch_number',
            NULLIF(v_movement->>'expiry_date', '')::DATE,
            NOW()
        );
    END LOOP;

    -- 8. AUDIT FIX 1: Distributed Ledger Settlement (Server-side Balance Recalculation)
    IF p_ledger_entry IS NOT NULL THEN
        v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
        v_ledger_amount_paise := (p_ledger_entry->>'amount_paise')::BIGINT;

        -- Row lock on customer to serialize concurrent balance updates
        SELECT COALESCE(current_balance_paise, 0), COALESCE(credit_limit_paise, 5000000)
        INTO v_current_balance_paise, v_credit_limit_paise
        FROM public.customers
        WHERE id = v_customer_id AND tenant_id = v_tenant_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'CUSTOMER_NOT_FOUND: Referenced Khata customer does not exist.' USING ERRCODE = '23503';
        END IF;

        v_new_balance_paise := v_current_balance_paise + v_ledger_amount_paise;

        -- Detective check: Credit limit breach
        IF v_new_balance_paise > v_credit_limit_paise THEN
            IF NOT ('CREDIT_LIMIT_EXCEEDED' = ANY(v_audit_flags)) THEN
                v_audit_flags := array_append(v_audit_flags, 'CREDIT_LIMIT_EXCEEDED');
                UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
            END IF;
        END IF;

        -- Update customer master balance strictly in paise
        UPDATE public.customers
        SET current_balance_paise = v_new_balance_paise,
            updated_at = NOW()
        WHERE id = v_customer_id AND tenant_id = v_tenant_id;

        -- Insert ledger journal entry with server-computed balance
        INSERT INTO public.khata_ledger (
            tenant_id,
            customer_id,
            order_id,
            entry_type,
            amount,
            balance_after,
            amount_paise,
            balance_after_paise,
            notes,
            created_at
        ) VALUES (
            v_tenant_id,
            v_customer_id,
            v_order_id,
            'DEBIT_PURCHASE',
            v_ledger_amount_paise::NUMERIC / 100.0,
            v_new_balance_paise::NUMERIC / 100.0,
            v_ledger_amount_paise,
            v_new_balance_paise,
            p_ledger_entry->>'notes',
            NOW()
        );
    END IF;

    RETURN jsonb_build_object(
        'status', 'SYNC_SUCCESS',
        'order_id', v_order_id,
        'clock_skew_flag', v_clock_skew_flag,
        'synced_during_lock', v_synced_during_lock,
        'audit_flags', v_audit_flags,
        'message', 'Order and inventory movements ingested atomically.'
    );
END;
$$;

REVOKE ALL ON FUNCTION public.sync_ingest_order FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_ingest_order TO authenticated;

-- ------------------------------------------------------------------------------
-- 12. COMPOSITE INDEXES & PERFORMANCE OPTIMIZATION (OPS-03)
-- ------------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_orders_tenant_created ON public.orders(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_tenant_fy_inv ON public.orders(tenant_id, financial_year, invoice_no);
CREATE INDEX IF NOT EXISTS idx_products_tenant_name ON public.products(tenant_id, name);
CREATE INDEX IF NOT EXISTS idx_khata_tenant_cust ON public.khata_ledger(tenant_id, customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stock_movements_tenant_prod ON public.stock_movements(tenant_id, product_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_credit_notes_tenant_orig ON public.credit_notes(tenant_id, original_order_id);

-- ------------------------------------------------------------------------------
-- 13. AUTOMATED RLS COVERAGE AUDIT FUNCTION (OPS-02)
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_audit_rls_coverage()
RETURNS TABLE (
    table_name TEXT,
    has_rls BOOLEAN,
    policy_count BIGINT
) LANGUAGE sql STABLE AS $$
    SELECT 
        t.tablename::TEXT AS table_name,
        t.rowsecurity AS has_rls,
        COUNT(p.policyname)::BIGINT AS policy_count
    FROM pg_tables t
    LEFT JOIN pg_policy p ON p.polrelid = (quote_ident(t.schemaname) || '.' || quote_ident(t.tablename))::regclass
    WHERE t.schemaname = 'public'
      AND t.tablename NOT IN ('schema_migrations', 'counter_high_water_marks')
    GROUP BY t.tablename, t.rowsecurity
    ORDER BY t.tablename;
$$;
