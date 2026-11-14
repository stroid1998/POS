-- ==============================================================================
-- Migration Phase 0: Immediate Pilot Safety & Catalog Sanity Quarantines
-- Scoped STRICTLY to Anchor Pilot Tenant (tenant_id: '00000000-0000-0000-0000-000000000001')
-- Does NOT affect other tenants on shared multi-tenant database.
-- ==============================================================================

-- 1. Correct Inverted Floor Prices (Ensure min_selling_price <= retail_price)
UPDATE public.products
SET min_selling_price = LEAST(min_selling_price, retail_price)
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND min_selling_price > retail_price;

-- 2. Correct Bulk Prices below Wholesale Cost (Ensure bulk_price >= wholesale_cost)
UPDATE public.products
SET bulk_price = GREATEST(bulk_price, wholesale_cost)
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND bulk_price IS NOT NULL 
  AND wholesale_cost IS NOT NULL 
  AND bulk_price < wholesale_cost;

-- 3. Quarantine (Deactivate) 70 Placeholder SKUs with 80/100/115/84 dummy pricing
UPDATE public.products
SET is_active = FALSE
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND wholesale_cost = 80 AND retail_price = 100;

-- 4. Quarantine Restricted/Banned Pesticide Formulations pending CIB&RC licensing review
-- Targeted salts: Paraquat Dichloride, Carbosulfan, Zineb, Dimethoate
UPDATE public.products
SET is_active = FALSE
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND (
       LOWER(name) LIKE '%paraquat%' 
    OR LOWER(name) LIKE '%gramoxone%'
    OR LOWER(name) LIKE '%tagquit%'
    OR LOWER(name) LIKE '%carbosulfan%'
    OR LOWER(name) LIKE '%marshal%'
    OR LOWER(name) LIKE '%zineb%'
    OR LOWER(name) LIKE '%dimethoate%'
    OR LOWER(name) LIKE '%rogor%'
    OR LOWER(COALESCE(technical_name, '')) LIKE '%paraquat%'
    OR LOWER(COALESCE(technical_name, '')) LIKE '%carbosulfan%'
    OR LOWER(COALESCE(technical_name, '')) LIKE '%zineb%'
    OR LOWER(COALESCE(technical_name, '')) LIKE '%dimethoate%'
  );

-- 5. Drop NOT NULL on products.batch_no and expiry_date if present, then null out synthetic batch numbers & dummy expiry dates
DO $$ BEGIN
    ALTER TABLE public.products ALTER COLUMN batch_no DROP NOT NULL;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.products ALTER COLUMN expiry_date DROP NOT NULL;
EXCEPTION WHEN others THEN null; END $$;

UPDATE public.products
SET batch_no = NULL
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND (batch_no LIKE 'KE-2026-%' OR batch_no LIKE 'BATCH-%' OR batch_no = 'BATCH-NEW');

UPDATE public.products
SET expiry_date = NULL
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND expiry_date IN ('2027-12-31', '2026-12-31') AND batch_no IS NULL;

-- 6. Quarantine synthetic suppliers with sequential placeholder GSTINs
UPDATE public.suppliers
SET is_active = FALSE
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND (gstin LIKE '02AAACK100%M1Z5' OR contact_person LIKE '%Representative');
-- ==============================================================================
-- Migration 11: Enterprise Tenant Isolation, Security Hardening & Zero-Leakage Lockdown
-- Single Atomic Transaction for Supabase PostgreSQL
-- ==============================================================================

BEGIN;

-- ------------------------------------------------------------------------------
-- 1. Align Role Enum: Add 'manager' and 'field' to public.user_role safely
-- ------------------------------------------------------------------------------
DO $$ BEGIN
    ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'manager';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'field';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ------------------------------------------------------------------------------
-- 2. Resolve Table Collision: Rename Migration 07's stock_movements
-- ------------------------------------------------------------------------------
DO $$ BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
          AND table_name = 'stock_movements' 
          AND column_name = 'movement_no'
    ) THEN
        ALTER TABLE public.stock_movements RENAME TO depot_stock_transfers;
        ALTER TABLE public.depot_stock_transfers RENAME CONSTRAINT stock_movements_movement_no_key TO depot_stock_transfers_movement_no_key;
    END IF;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Ensure migration 09's stock_movements exists for sync_ingest_order audit trail
CREATE TABLE IF NOT EXISTS public.stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity_delta NUMERIC(12,3) NOT NULL,
    balance_after NUMERIC(12,3),
    movement_type TEXT NOT NULL, -- 'SALE', 'RETURN', 'VOID', 'ADJUSTMENT', 'INWARD'
    reference_id UUID,
    client_order_id TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);
CREATE INDEX IF NOT EXISTS idx_stock_movements_tenant_prod ON public.stock_movements(tenant_id, product_id);

-- ------------------------------------------------------------------------------
-- 3. DROP ALL PERMISSIVE, ANON, AND WIDE-OPEN POLICIES FROM MIGRATIONS 01-07
-- ------------------------------------------------------------------------------

-- Products
DROP POLICY IF EXISTS "Staff can view active products" ON public.products;
DROP POLICY IF EXISTS "Only Owner can modify products" ON public.products;
DROP POLICY IF EXISTS "Allow anon read active products" ON public.products;

-- Customers
DROP POLICY IF EXISTS "Staff can read and create customers" ON public.customers;
DROP POLICY IF EXISTS "Staff can insert customers" ON public.customers;
DROP POLICY IF EXISTS "Only Owner can delete or edit credit limit" ON public.customers;
DROP POLICY IF EXISTS "Allow anon read active customers" ON public.customers;

-- Margins & Costings
DROP POLICY IF EXISTS "Strictly Owner access for margins" ON public.product_margins;

-- Orders & Order Items
DROP POLICY IF EXISTS "Staff can view orders" ON public.orders;
DROP POLICY IF EXISTS "Staff can insert orders" ON public.orders;
DROP POLICY IF EXISTS "Staff can read order items" ON public.order_items;
DROP POLICY IF EXISTS "Staff can insert order items" ON public.order_items;

-- Khata Ledger
DROP POLICY IF EXISTS "Staff can view khata entries" ON public.khata_ledger;
DROP POLICY IF EXISTS "Staff can insert khata" ON public.khata_ledger;

-- Auxiliary tables (04 & 05) - Wrapped in conditional checks if tables exist
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'spray_bundles') THEN
        DROP POLICY IF EXISTS "Allow public read spray_bundles" ON public.spray_bundles;
        DROP POLICY IF EXISTS "Allow authenticated insert/update spray_bundles" ON public.spray_bundles;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'university_advisories') THEN
        DROP POLICY IF EXISTS "Allow public read advisories" ON public.university_advisories;
        DROP POLICY IF EXISTS "Allow authenticated manage advisories" ON public.university_advisories;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'suppliers') THEN
        DROP POLICY IF EXISTS "Allow authenticated read suppliers" ON public.suppliers;
        DROP POLICY IF EXISTS "Allow authenticated write suppliers" ON public.suppliers;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'purchase_bills') THEN
        DROP POLICY IF EXISTS "Allow authenticated read purchase_bills" ON public.purchase_bills;
        DROP POLICY IF EXISTS "Allow authenticated write purchase_bills" ON public.purchase_bills;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'shift_reports') THEN
        DROP POLICY IF EXISTS "Allow authenticated read shift_reports" ON public.shift_reports;
        DROP POLICY IF EXISTS "Allow authenticated write shift_reports" ON public.shift_reports;
    END IF;
END $$;

-- Auxiliary ERP suite (07)
DO $$
DECLARE
    tbl text;
    tables text[] := ARRAY[
        'accounts', 'journal_entries', 'leads', 'loyalty_points',
        'discount_codes', 'warehouses', 'depot_stock_transfers', 'support_tickets'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = tbl) THEN
            EXECUTE format('DROP POLICY IF EXISTS "Authenticated users full access on %1$I" ON public.%1$I;', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Anon read access on %1$I" ON public.%1$I;', tbl);
        END IF;
    END LOOP;
END $$;

-- ------------------------------------------------------------------------------
-- 4. HARDEN TRUST-ROOT FUNCTION (Drop SECURITY DEFINER flaw)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_protect_profile_trust_root()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_calling_role TEXT;
BEGIN
    -- Check JWT claims for service role authorization
    v_calling_role := COALESCE(
        current_setting('request.jwt.claims', true)::jsonb ->> 'role',
        session_user
    );

    -- Allow ONLY service_role or database superuser (postgres)
    IF v_calling_role IN ('service_role', 'supabase_admin', 'postgres') THEN
        RETURN NEW;
    END IF;

    -- Block non-service-roles from assigning owner or super_admin
    IF TG_OP = 'INSERT' THEN
        IF NEW.role IN ('owner', 'super_admin') THEN
            RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Assigning privileged roles is restricted to platform administration.'
                USING ERRCODE = '42501';
        END IF;
        RETURN NEW;
    END IF;

    -- Block modification of tenant_id or role
    IF OLD.role IS DISTINCT FROM NEW.role OR OLD.tenant_id IS DISTINCT FROM NEW.tenant_id THEN
        RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Changing role or tenant assignment is restricted to platform administration.'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

-- ------------------------------------------------------------------------------
-- 5. REBUILD STRICT TENANT-SCOPED POLICIES (Explicit TO authenticated)
-- ------------------------------------------------------------------------------

-- Ensure RLS is active across all core tables
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.khata_ledger ENABLE ROW LEVEL SECURITY;

-- Conditionally enable RLS on auxiliary tables if they exist
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'suppliers') THEN
        ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'purchase_bills') THEN
        ALTER TABLE public.purchase_bills ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'shift_reports') THEN
        ALTER TABLE public.shift_reports ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'spray_bundles') THEN
        ALTER TABLE public.spray_bundles ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'university_advisories') THEN
        ALTER TABLE public.university_advisories ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'tenant_dek_escrow') THEN
        ALTER TABLE public.tenant_dek_escrow ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'stock_movements') THEN
        ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Products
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

-- Customers: Staff & Cashiers can SELECT and INSERT, but only Manager/Owner can UPDATE/DELETE
DROP POLICY IF EXISTS customers_tenant_select ON public.customers;
CREATE POLICY customers_tenant_select ON public.customers
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS customers_staff_insert ON public.customers;
CREATE POLICY customers_staff_insert ON public.customers
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager', 'staff', 'cashier', 'field')
);

DROP POLICY IF EXISTS customers_manager_update ON public.customers;
CREATE POLICY customers_manager_update ON public.customers
FOR UPDATE TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
)
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

-- Suppliers
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'suppliers') THEN
        DROP POLICY IF EXISTS suppliers_tenant_select ON public.suppliers;
        DROP POLICY IF EXISTS suppliers_manager_all ON public.suppliers;
        CREATE POLICY suppliers_tenant_select ON public.suppliers
        FOR SELECT TO authenticated
        USING (tenant_id = (SELECT public.current_tenant_id()));

        CREATE POLICY suppliers_manager_all ON public.suppliers
        FOR ALL TO authenticated
        USING (
            tenant_id = (SELECT public.current_tenant_id())
            AND (SELECT public.current_user_role()) IN ('owner', 'manager')
        )
        WITH CHECK (
            tenant_id = (SELECT public.current_tenant_id())
            AND (SELECT public.current_user_role()) IN ('owner', 'manager')
        );
    END IF;
END $$;

-- Purchase Bills
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'purchase_bills') THEN
        DROP POLICY IF EXISTS purchase_bills_tenant_select ON public.purchase_bills;
        DROP POLICY IF EXISTS purchase_bills_manager_write ON public.purchase_bills;
        CREATE POLICY purchase_bills_tenant_select ON public.purchase_bills
        FOR SELECT TO authenticated
        USING (tenant_id = (SELECT public.current_tenant_id()));

        CREATE POLICY purchase_bills_manager_write ON public.purchase_bills
        FOR ALL TO authenticated
        USING (
            tenant_id = (SELECT public.current_tenant_id())
            AND (SELECT public.current_user_role()) IN ('owner', 'manager')
        )
        WITH CHECK (
            tenant_id = (SELECT public.current_tenant_id())
            AND (SELECT public.current_user_role()) IN ('owner', 'manager')
        );
    END IF;
END $$;

-- Shift Reports
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'shift_reports') THEN
        DROP POLICY IF EXISTS shift_reports_tenant_select ON public.shift_reports;
        DROP POLICY IF EXISTS shift_reports_tenant_insert ON public.shift_reports;
        CREATE POLICY shift_reports_tenant_select ON public.shift_reports
        FOR SELECT TO authenticated
        USING (tenant_id = (SELECT public.current_tenant_id()));

        CREATE POLICY shift_reports_tenant_insert ON public.shift_reports
        FOR INSERT TO authenticated
        WITH CHECK (
            tenant_id = (SELECT public.current_tenant_id())
            AND cashier_id = auth.uid()
        );
    END IF;
END $$;

-- Advisories and Spray Bundles (Admin/Owner manage, Authenticated read)
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'university_advisories') THEN
        DROP POLICY IF EXISTS advisories_tenant_select ON public.university_advisories;
        DROP POLICY IF EXISTS advisories_owner_write ON public.university_advisories;
        CREATE POLICY advisories_tenant_select ON public.university_advisories
        FOR SELECT TO authenticated
        USING (tenant_id IS NULL OR tenant_id = (SELECT public.current_tenant_id()));

        CREATE POLICY advisories_owner_write ON public.university_advisories
        FOR ALL TO authenticated
        USING (
            (SELECT public.current_user_role()) IN ('owner', 'super_admin')
        )
        WITH CHECK (
            (SELECT public.current_user_role()) IN ('owner', 'super_admin')
        );
    END IF;
END $$;

DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'spray_bundles') THEN
        DROP POLICY IF EXISTS spray_bundles_tenant_select ON public.spray_bundles;
        DROP POLICY IF EXISTS spray_bundles_owner_write ON public.spray_bundles;
        CREATE POLICY spray_bundles_tenant_select ON public.spray_bundles
        FOR SELECT TO authenticated
        USING (tenant_id = (SELECT public.current_tenant_id()));

        CREATE POLICY spray_bundles_owner_write ON public.spray_bundles
        FOR ALL TO authenticated
        USING (
            tenant_id = (SELECT public.current_tenant_id())
            AND (SELECT public.current_user_role()) IN ('owner', 'manager')
        )
        WITH CHECK (
            tenant_id = (SELECT public.current_tenant_id())
            AND (SELECT public.current_user_role()) IN ('owner', 'manager')
        );
    END IF;
END $$;

-- Escrow Table: Restricted STRICTLY to Owner and SuperAdmin
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'tenant_dek_escrow') THEN
        DROP POLICY IF EXISTS "Tenants can manage own escrowed DEK" ON public.tenant_dek_escrow;
        DROP POLICY IF EXISTS "Owners can view their tenant DEK escrow" ON public.tenant_dek_escrow;
        DROP POLICY IF EXISTS "Owners can upsert their tenant DEK escrow" ON public.tenant_dek_escrow;

        CREATE POLICY "Owners can view their tenant DEK escrow" ON public.tenant_dek_escrow
        FOR SELECT TO authenticated
        USING (
            tenant_id = (SELECT public.current_tenant_id())
            AND (SELECT public.current_user_role()) IN ('owner', 'super_admin')
        );

        CREATE POLICY "Owners can upsert their tenant DEK escrow" ON public.tenant_dek_escrow
        FOR ALL TO authenticated
        USING (
            tenant_id = (SELECT public.current_tenant_id())
            AND (SELECT public.current_user_role()) IN ('owner', 'super_admin')
        )
        WITH CHECK (
            tenant_id = (SELECT public.current_tenant_id())
            AND (SELECT public.current_user_role()) IN ('owner', 'super_admin')
        );
    END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 6. PER-TENANT UNIQUENESS CONSTRAINTS
-- ------------------------------------------------------------------------------

-- Customers: (tenant_id, phone)
ALTER TABLE public.customers DROP CONSTRAINT IF EXISTS customers_phone_key;
CREATE UNIQUE INDEX IF NOT EXISTS uq_tenant_customer_phone 
ON public.customers(tenant_id, phone);

-- Products: (tenant_id, sku)
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_sku_key;
CREATE UNIQUE INDEX IF NOT EXISTS uq_tenant_product_sku 
ON public.products(tenant_id, sku);

-- ------------------------------------------------------------------------------
-- 7. TEMPORARY LEGACY RPC BRIDGE (Keeps existing client alive safely)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.process_offline_order(payload JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_tenant_id UUID;
    v_order_id UUID;
    v_client_order_id TEXT;
    v_existing_id UUID;
BEGIN
    -- Derive tenant_id strictly from calling authenticated user's session
    v_tenant_id := (SELECT public.current_tenant_id());
    IF v_tenant_id IS NULL THEN
        RAISE EXCEPTION 'UNAUTHORIZED: Valid tenant context required to ingest offline orders.'
            USING ERRCODE = '42501';
    END IF;

    v_client_order_id := payload->'order'->>'client_order_id';
    IF v_client_order_id IS NULL THEN
        RAISE EXCEPTION 'BAD_REQUEST: Missing client_order_id in order payload.'
            USING ERRCODE = '22000';
    END IF;

    -- Check for idempotency
    SELECT id INTO v_existing_id FROM public.orders 
    WHERE tenant_id = v_tenant_id AND client_order_id = v_client_order_id;
    
    IF v_existing_id IS NOT NULL THEN
        RETURN jsonb_build_object('status', 'already_processed', 'order_id', v_existing_id);
    END IF;

    -- Insert order with tenant isolation
    INSERT INTO public.orders (
        tenant_id,
        client_order_id,
        cashier_id,
        customer_id,
        subtotal,
        discount_amount,
        additional_charges,
        additional_charges_label,
        tax_amount,
        net_amount,
        payment_mode,
        status,
        created_at
    ) VALUES (
        v_tenant_id,
        v_client_order_id,
        auth.uid(),
        (payload->'order'->>'customer_id')::UUID,
        COALESCE((payload->'order'->>'subtotal')::NUMERIC, 0),
        COALESCE((payload->'order'->>'discount_amount')::NUMERIC, 0),
        COALESCE((payload->'order'->>'additional_charges')::NUMERIC, 0),
        payload->'order'->>'additional_charges_label',
        COALESCE((payload->'order'->>'tax_amount')::NUMERIC, 0),
        COALESCE((payload->'order'->>'net_amount')::NUMERIC, 0),
        (payload->'order'->>'payment_mode')::public.payment_mode,
        COALESCE(payload->'order'->>'status', 'COMPLETED'),
        COALESCE((payload->'order'->>'created_at')::TIMESTAMPTZ, NOW())
    ) RETURNING id INTO v_order_id;

    RETURN jsonb_build_object('status', 'success', 'order_id', v_order_id);
END;
$$;

-- Revoke execute from public/anon, grant exclusively to authenticated users
REVOKE ALL ON FUNCTION public.process_offline_order(JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.process_offline_order(JSONB) FROM anon;
GRANT EXECUTE ON FUNCTION public.process_offline_order(JSONB) TO authenticated;

COMMIT;
-- ==============================================================================
-- Migration 12: Complete Multi-Action sync_ingest_order & Queue Support
-- Adds native support for VOID_ORDER, SALES_RETURN, and fixes client_order_id TEXT
-- ==============================================================================

BEGIN;

-- Ensure orders.client_order_id accommodates TEXT IDs cleanly
ALTER TABLE public.orders ALTER COLUMN client_order_id TYPE TEXT;

-- Enhance sync_ingest_order to support ORDER, VOID_ORDER, and SALES_RETURN
CREATE OR REPLACE FUNCTION public.sync_ingest_order(
    p_order jsonb,
    p_items jsonb DEFAULT '[]'::jsonb,
    p_stock_movements jsonb DEFAULT '[]'::jsonb,
    p_ledger_entry jsonb DEFAULT NULL
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_tenant_id UUID;
    v_client_order_id TEXT;
    v_action TEXT;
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

    IF v_caller_role NOT IN ('owner', 'manager', 'cashier', 'staff', 'field', 'super_admin') THEN
        RAISE EXCEPTION 'INSUFFICIENT_PRIVILEGE: Only authorized counter staff may ingest sales.' USING ERRCODE = '42501';
    END IF;

    v_tenant_id := (SELECT public.current_tenant_id());
    IF v_tenant_id IS NULL THEN
        v_tenant_id := NULLIF(p_order->>'tenant_id', '')::UUID;
    END IF;

    IF v_tenant_id IS NULL THEN
        RAISE EXCEPTION 'TENANT_REQUIRED: Missing valid tenant context.' USING ERRCODE = '42501';
    END IF;

    v_client_order_id := p_order->>'client_order_id';
    v_action := COALESCE(p_order->>'action', 'ORDER');

    -- --------------------------------------------------------------------------
    -- ACTION: VOID_ORDER
    -- --------------------------------------------------------------------------
    IF v_action = 'VOID_ORDER' THEN
        SELECT id INTO v_existing_order_id 
        FROM public.orders 
        WHERE tenant_id = v_tenant_id AND client_order_id = v_client_order_id;

        IF v_existing_order_id IS NULL THEN
            RETURN jsonb_build_object('status', 'VOID_PENDING_ORIGIN', 'message', 'Original order not yet ingested; flagged for void on arrival.');
        END IF;

        UPDATE public.orders
        SET status = 'VOIDED',
            void_reason = p_order->>'void_reason',
            updated_at = NOW()
        WHERE id = v_existing_order_id AND tenant_id = v_tenant_id;

        -- Record restock movement
        INSERT INTO public.stock_movements (
            tenant_id,
            product_id,
            quantity_delta,
            movement_type,
            client_order_id,
            notes,
            created_at,
            created_by
        )
        SELECT 
            v_tenant_id,
            oi.product_id,
            oi.quantity,
            'VOID',
            v_client_order_id,
            'Order voided: ' || COALESCE(p_order->>'void_reason', 'Counter request'),
            NOW(),
            auth.uid()
        FROM public.order_items oi
        WHERE oi.order_id = v_existing_order_id;

        -- Reverse Khata ledger balance if applicable
        IF p_ledger_entry IS NOT NULL THEN
            v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
            v_ledger_amount_paise := (p_ledger_entry->>'amount_paise')::BIGINT;

            SELECT COALESCE(current_balance_paise, 0) INTO v_current_balance_paise
            FROM public.customers
            WHERE id = v_customer_id AND tenant_id = v_tenant_id
            FOR UPDATE;

            IF FOUND THEN
                v_new_balance_paise := GREATEST(0, v_current_balance_paise - ABS(v_ledger_amount_paise));
                UPDATE public.customers
                SET current_balance_paise = v_new_balance_paise,
                    updated_at = NOW()
                WHERE id = v_customer_id AND tenant_id = v_tenant_id;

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
                    v_existing_order_id,
                    'CREDIT_PAYMENT',
                    ABS(v_ledger_amount_paise)::NUMERIC / 100.0,
                    v_new_balance_paise::NUMERIC / 100.0,
                    ABS(v_ledger_amount_paise),
                    v_new_balance_paise,
                    'Void reversal for order: ' || v_client_order_id,
                    NOW()
                );
            END IF;
        END IF;

        RETURN jsonb_build_object(
            'status', 'SYNC_SUCCESS',
            'action', 'VOID_ORDER',
            'order_id', v_existing_order_id,
            'message', 'Order voided and stock restored successfully.'
        );
    END IF;

    -- --------------------------------------------------------------------------
    -- ACTION: STANDARD ORDER OR SALES_RETURN
    -- --------------------------------------------------------------------------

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

    -- 3. Subscription Status & Detective Controls
    SELECT subscription_status INTO v_sub_status 
    FROM public.tenants WHERE id = v_tenant_id;

    IF v_sub_status IN ('read_only', 'suspended', 'cancelled') THEN
        v_synced_during_lock := true;
        v_audit_flags := array_append(v_audit_flags, 'SYNCED_DURING_LOCK');
    END IF;

    v_client_created_at := COALESCE(
        (p_order->>'client_created_at')::TIMESTAMPTZ,
        (p_order->>'created_at')::TIMESTAMPTZ,
        NOW()
    );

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

    -- 5. Insert Order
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
        status,
        created_at
    ) VALUES (
        v_tenant_id,
        p_order->>'invoice_no',
        v_fy,
        v_client_order_id,
        NULLIF(p_order->>'customer_id', '')::UUID,
        COALESCE(p_order->>'payment_mode', 'CASH')::public.payment_mode,
        COALESCE(((p_order->>'subtotal_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'subtotal')::NUMERIC, 0),
        COALESCE(((p_order->>'discount_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'discount_amount')::NUMERIC, 0),
        COALESCE(((p_order->>'tax_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'tax_amount')::NUMERIC, 0),
        COALESCE(((p_order->>'net_amount_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'net_amount')::NUMERIC, 0),
        COALESCE((p_order->>'subtotal_paise')::BIGINT, ((p_order->>'subtotal')::NUMERIC * 100)::BIGINT, 0),
        COALESCE((p_order->>'discount_paise')::BIGINT, ((p_order->>'discount_amount')::NUMERIC * 100)::BIGINT, 0),
        COALESCE((p_order->>'tax_paise')::BIGINT, ((p_order->>'tax_amount')::NUMERIC * 100)::BIGINT, 0),
        COALESCE((p_order->>'round_off_paise')::BIGINT, 0),
        COALESCE((p_order->>'net_amount_paise')::BIGINT, ((p_order->>'net_amount')::NUMERIC * 100)::BIGINT, 0),
        COALESCE(p_order->>'place_of_supply_state', '02'),
        v_client_created_at,
        NOW(),
        v_clock_skew_flag,
        v_synced_during_lock,
        v_audit_flags,
        COALESCE(p_order->>'status', 'COMPLETED'),
        v_client_created_at
    ) RETURNING id INTO v_order_id;

    -- 6. Insert Order Items
    IF jsonb_array_length(p_items) > 0 THEN
        FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
            v_item_unit_price_paise := COALESCE((v_item->>'unit_price_paise')::BIGINT, ((v_item->>'unit_price')::NUMERIC * 100)::BIGINT, 0);
            v_item_mrp_paise := NULLIF(v_item->>'mrp_paise', '')::BIGINT;
            v_item_expiry := NULLIF(v_item->>'expiry_date', '')::DATE;

            IF v_item_expiry IS NOT NULL AND v_item_expiry < (v_client_created_at::DATE) THEN
                IF NOT ('EXPIRED_BATCH_SOLD' = ANY(v_audit_flags)) THEN
                    v_audit_flags := array_append(v_audit_flags, 'EXPIRED_BATCH_SOLD');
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
                COALESCE(((v_item->>'discount_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'discount_amount')::NUMERIC, 0),
                COALESCE((v_item->>'tax_rate')::NUMERIC, 0),
                COALESCE(((v_item->>'tax_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'tax_amount')::NUMERIC, 0),
                COALESCE(((v_item->>'total_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'total_amount')::NUMERIC, 0)
            );
        END LOOP;

        UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
    END IF;

    -- 7. Append Stock Movements
    IF jsonb_array_length(p_stock_movements) > 0 THEN
        FOR v_movement IN SELECT * FROM jsonb_array_elements(p_stock_movements) LOOP
            INSERT INTO public.stock_movements (
                tenant_id,
                product_id,
                quantity_delta,
                movement_type,
                client_order_id,
                created_at,
                created_by
            ) VALUES (
                v_tenant_id,
                (v_movement->>'product_id')::UUID,
                (v_movement->>'quantity_delta')::NUMERIC,
                COALESCE(v_movement->>'movement_type', 'SALE'),
                v_client_order_id,
                NOW(),
                auth.uid()
            );
        END LOOP;
    END IF;

    -- 8. Customer Khata Ledger Entry (Debit for Credit Purchase, Credit for SPLIT/Payment)
    IF p_ledger_entry IS NOT NULL THEN
        v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
        v_ledger_amount_paise := COALESCE((p_ledger_entry->>'amount_paise')::BIGINT, ((p_ledger_entry->>'amount')::NUMERIC * 100)::BIGINT, 0);

        SELECT COALESCE(current_balance_paise, 0), COALESCE(credit_limit_paise, 5000000)
        INTO v_current_balance_paise, v_credit_limit_paise
        FROM public.customers
        WHERE id = v_customer_id AND tenant_id = v_tenant_id
        FOR UPDATE;

        IF FOUND THEN
            v_new_balance_paise := v_current_balance_paise + v_ledger_amount_paise;

            IF v_new_balance_paise > v_credit_limit_paise THEN
                IF NOT ('CREDIT_LIMIT_EXCEEDED' = ANY(v_audit_flags)) THEN
                    v_audit_flags := array_append(v_audit_flags, 'CREDIT_LIMIT_EXCEEDED');
                    UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
                END IF;
            END IF;

            UPDATE public.customers
            SET current_balance_paise = v_new_balance_paise,
                updated_at = NOW()
            WHERE id = v_customer_id AND tenant_id = v_tenant_id;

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
                COALESCE((p_ledger_entry->>'entry_type')::public.ledger_type, 'DEBIT_PURCHASE'),
                (v_ledger_amount_paise::NUMERIC / 100.0),
                (v_new_balance_paise::NUMERIC / 100.0),
                v_ledger_amount_paise,
                v_new_balance_paise,
                p_ledger_entry->>'notes',
                NOW()
            );
        END IF;
    END IF;

    RETURN jsonb_build_object(
        'status', 'SYNC_SUCCESS',
        'order_id', v_order_id,
        'clock_skew_flag', v_clock_skew_flag,
        'synced_during_lock', v_synced_during_lock,
        'audit_flags', v_audit_flags,
        'message', 'Order ingested atomically.'
    );
END;
$$;

REVOKE ALL ON FUNCTION public.sync_ingest_order(jsonb, jsonb, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_ingest_order(jsonb, jsonb, jsonb, jsonb) TO authenticated;

COMMIT;
-- Fix for Supabase Dashboard "Database error creating new user"
-- When creating a user in the Supabase Dashboard, GoTrue runs as the internal Supabase auth role ('supabase_auth_admin').
-- Our trust-root and triggers must recognize 'supabase_auth_admin' as authorized platform administration.

CREATE OR REPLACE FUNCTION public.fn_protect_profile_trust_root()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql AS $$
DECLARE
    v_calling_role TEXT;
    v_jwt_role TEXT;
BEGIN
    -- Retrieve JWT claim role if called through PostgREST
    BEGIN
        v_jwt_role := current_setting('request.jwt.claims', true)::jsonb ->> 'role';
    EXCEPTION WHEN others THEN
        v_jwt_role := NULL;
    END;

    v_calling_role := COALESCE(v_jwt_role, session_user);

    -- Allow ONLY genuine platform administration roles:
    -- 'service_role' (backend API key)
    -- 'supabase_admin' (Supabase platform backend)
    -- 'supabase_auth_admin' (Supabase Auth / GoTrue user creation daemon)
    -- 'postgres' (direct database superuser / dashboard SQL editor)
    IF v_calling_role IN ('service_role', 'supabase_admin', 'supabase_auth_admin', 'postgres') 
       OR session_user IN ('service_role', 'supabase_admin', 'supabase_auth_admin', 'postgres') THEN
        RETURN NEW;
    END IF;

    -- Block non-admin clients from self-assigning owner or super_admin
    IF TG_OP = 'INSERT' THEN
        IF NEW.role IN ('owner', 'super_admin') THEN
            RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Assigning privileged roles is restricted to platform administration.'
                USING ERRCODE = '42501';
        END IF;
        RETURN NEW;
    END IF;

    -- Block non-admin clients from modifying role or tenant_id
    IF OLD.role IS DISTINCT FROM NEW.role OR OLD.tenant_id IS DISTINCT FROM NEW.tenant_id THEN
        RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Changing role or tenant assignment is restricted to platform administration.'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;
-- ==============================================================================
-- Migration 14: Comprehensive Sync Contract, SALES_RETURN Support,
-- Server-Side Inventory/Khata Integrity, and Composite Unique Indexes
-- ==============================================================================

BEGIN;

-- 1. Ensure composite unique constraint on (tenant_id, client_order_id)
-- Drops legacy global constraint if present and enforces multi-tenant isolation
DO $$ BEGIN
    ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_client_order_id_key;
    ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS uq_tenant_client_order_id;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_tenant_client_order_id 
ON public.orders(tenant_id, client_order_id);

-- 2. Upgrade sync_ingest_order with complete multi-action support:
--    - ORDER
--    - VOID_ORDER
--    - SALES_RETURN
--    - Explicit server-side stock updates on products.current_stock
--    - Explicit customer Khata balance updates
--    - Tenant boundary validation on customer_id and product items
CREATE OR REPLACE FUNCTION public.sync_ingest_order(
    p_order jsonb,
    p_items jsonb DEFAULT '[]'::jsonb,
    p_stock_movements jsonb DEFAULT '[]'::jsonb,
    p_ledger_entry jsonb DEFAULT NULL
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_tenant_id UUID;
    v_client_order_id TEXT;
    v_action TEXT;
    v_existing_order_id UUID;
    v_existing_order_status TEXT;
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
    v_caller_tenant_id UUID;
    v_audit_flags TEXT[] := '{}';
    v_item_mrp_paise BIGINT;
    v_item_unit_price_paise BIGINT;
    v_item_expiry DATE;
    v_seq_num BIGINT;
    v_counter_prefix TEXT;
    v_item_product_id UUID;
    v_item_quantity NUMERIC;
BEGIN
    -- 1. Caller Privilege & Profile Verification (strictly derived from authenticated JWT)
    SELECT role, is_active, tenant_id INTO v_caller_role, v_caller_active, v_caller_tenant_id
    FROM public.profiles
    WHERE id = auth.uid();

    IF NOT COALESCE(v_caller_active, false) THEN
        RAISE EXCEPTION 'USER_INACTIVE: Account is disabled.' USING ERRCODE = '42501';
    END IF;

    IF v_caller_role NOT IN ('owner', 'manager', 'cashier', 'staff', 'field', 'super_admin') THEN
        RAISE EXCEPTION 'INSUFFICIENT_PRIVILEGE: Only authorized counter staff may ingest sales.' USING ERRCODE = '42501';
    END IF;

    -- Strict tenant isolation: Caller cannot forge tenant_id in payload
    v_tenant_id := (SELECT public.current_tenant_id());
    IF v_tenant_id IS NULL THEN
        v_tenant_id := v_caller_tenant_id;
    END IF;

    IF v_tenant_id IS NULL THEN
        RAISE EXCEPTION 'TENANT_REQUIRED: Missing valid tenant context.' USING ERRCODE = '42501';
    END IF;

    v_client_order_id := p_order->>'client_order_id';
    IF v_client_order_id IS NULL OR TRIM(v_client_order_id) = '' THEN
        RAISE EXCEPTION 'BAD_REQUEST: Missing client_order_id.' USING ERRCODE = '22000';
    END IF;

    v_action := COALESCE(p_order->>'action', 'ORDER');

    -- --------------------------------------------------------------------------
    -- ACTION 1: VOID_ORDER (Idempotent: prevents duplicate restock / reversals)
    -- --------------------------------------------------------------------------
    IF v_action = 'VOID_ORDER' THEN
        SELECT id, status INTO v_existing_order_id, v_existing_order_status
        FROM public.orders 
        WHERE tenant_id = v_tenant_id AND client_order_id = v_client_order_id;

        IF v_existing_order_id IS NULL THEN
            -- Return 200 with queue hold status so client retains item until original order arrives
            RETURN jsonb_build_object(
                'status', 'VOID_PENDING_ORIGIN',
                'client_order_id', v_client_order_id,
                'message', 'Original order not yet ingested on server; retain in queue for retry.'
            );
        END IF;

        -- If already voided, acknowledge idempotently without restock/reversal
        IF v_existing_order_status = 'VOIDED' THEN
            RETURN jsonb_build_object(
                'status', 'IDEMPOTENT_ACK',
                'order_id', v_existing_order_id,
                'message', 'Order is already marked VOIDED.'
            );
        END IF;

        UPDATE public.orders
        SET status = 'VOIDED',
            void_reason = p_order->>'void_reason',
            updated_at = NOW()
        WHERE id = v_existing_order_id AND tenant_id = v_tenant_id;

        -- Restock products directly on server
        FOR v_item_product_id, v_item_quantity IN 
            SELECT product_id, quantity 
            FROM public.order_items 
            WHERE order_id = v_existing_order_id AND tenant_id = v_tenant_id
        LOOP
            UPDATE public.products
            SET current_stock = current_stock + v_item_quantity,
                updated_at = NOW()
            WHERE id = v_item_product_id AND tenant_id = v_tenant_id;
        END LOOP;

        -- Record restock audit movements
        INSERT INTO public.stock_movements (
            tenant_id,
            product_id,
            quantity_delta,
            movement_type,
            client_order_id,
            notes,
            created_at,
            created_by
        )
        SELECT 
            v_tenant_id,
            oi.product_id,
            oi.quantity,
            'VOID',
            v_client_order_id,
            'Order voided: ' || COALESCE(p_order->>'void_reason', 'Counter request'),
            NOW(),
            auth.uid()
        FROM public.order_items oi
        WHERE oi.order_id = v_existing_order_id AND oi.tenant_id = v_tenant_id;

        -- Reverse customer Khata ledger balance if sale was on credit
        IF p_ledger_entry IS NOT NULL THEN
            v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
            v_ledger_amount_paise := COALESCE(
                (p_ledger_entry->>'amount_paise')::BIGINT, 
                ((p_ledger_entry->>'amount')::NUMERIC * 100)::BIGINT,
                0
            );

            SELECT COALESCE(current_balance_paise, 0) INTO v_current_balance_paise
            FROM public.customers
            WHERE id = v_customer_id AND tenant_id = v_tenant_id
            FOR UPDATE;

            IF FOUND THEN
                v_new_balance_paise := GREATEST(0, v_current_balance_paise - ABS(v_ledger_amount_paise));
                UPDATE public.customers
                SET current_balance_paise = v_new_balance_paise,
                    current_balance = (v_new_balance_paise::NUMERIC / 100.0),
                    updated_at = NOW()
                WHERE id = v_customer_id AND tenant_id = v_tenant_id;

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
                    v_existing_order_id,
                    'CREDIT_PAYMENT',
                    ABS(v_ledger_amount_paise)::NUMERIC / 100.0,
                    v_new_balance_paise::NUMERIC / 100.0,
                    ABS(v_ledger_amount_paise),
                    v_new_balance_paise,
                    'Void reversal for order: ' || v_client_order_id,
                    NOW()
                );
            END IF;
        END IF;

        RETURN jsonb_build_object(
            'status', 'SYNC_SUCCESS',
            'action', 'VOID_ORDER',
            'order_id', v_existing_order_id,
            'message', 'Order voided, server stock restocked, and Khata reversed successfully.'
        );
    END IF;

    -- --------------------------------------------------------------------------
    -- ACTION 2: SALES_RETURN
    -- --------------------------------------------------------------------------
    IF v_action = 'SALES_RETURN' THEN
        -- Check if already ingested idempotently
        SELECT id INTO v_existing_order_id 
        FROM public.orders 
        WHERE tenant_id = v_tenant_id AND client_order_id = v_client_order_id;

        IF v_existing_order_id IS NOT NULL THEN
            RETURN jsonb_build_object(
                'status', 'IDEMPOTENT_ACK',
                'order_id', v_existing_order_id,
                'message', 'Sales return already ingested.'
            );
        END IF;

        v_client_created_at := COALESCE(
            (p_order->>'client_created_at')::TIMESTAMPTZ,
            (p_order->>'created_at')::TIMESTAMPTZ,
            NOW()
        );
        v_fy := public.calculate_indian_financial_year(v_client_created_at);

        -- Insert formal return order record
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
            status,
            notes,
            created_at
        ) VALUES (
            v_tenant_id,
            p_order->>'invoice_no',
            v_fy,
            v_client_order_id,
            NULLIF(p_order->>'customer_id', '')::UUID,
            COALESCE(p_order->>'payment_mode', 'CASH')::public.payment_mode,
            COALESCE((p_order->>'subtotal')::NUMERIC, 0),
            0,
            0,
            COALESCE((p_order->>'net_amount')::NUMERIC, 0),
            COALESCE((p_order->>'subtotal_paise')::BIGINT, 0),
            0,
            0,
            0,
            COALESCE((p_order->>'net_amount_paise')::BIGINT, 0),
            COALESCE(p_order->>'place_of_supply_state', '02'),
            v_client_created_at,
            NOW(),
            false,
            false,
            ARRAY['SALES_RETURN'],
            'VOIDED',
            p_order->>'notes',
            v_client_created_at
        ) RETURNING id INTO v_order_id;

        -- Insert return items and restock server inventory
        IF jsonb_array_length(p_items) > 0 THEN
            FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
                v_item_product_id := (v_item->>'product_id')::UUID;
                v_item_quantity := ABS((v_item->>'quantity')::NUMERIC);

                -- Verify product belongs to caller tenant
                IF NOT EXISTS (SELECT 1 FROM public.products WHERE id = v_item_product_id AND tenant_id = v_tenant_id) THEN
                    RAISE EXCEPTION 'CROSS_TENANT_CONTAMINATION: Product % does not belong to tenant %', v_item_product_id, v_tenant_id;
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
                    v_item_product_id,
                    -v_item_quantity,
                    COALESCE((v_item->>'unit_price')::NUMERIC, 0),
                    0,
                    0,
                    0,
                    COALESCE((v_item->>'total_amount')::NUMERIC, 0)
                );

                -- Restock product in products table
                UPDATE public.products
                SET current_stock = current_stock + v_item_quantity,
                    updated_at = NOW()
                WHERE id = v_item_product_id AND tenant_id = v_tenant_id;

                -- Record stock movement
                INSERT INTO public.stock_movements (
                    tenant_id,
                    product_id,
                    quantity_delta,
                    movement_type,
                    client_order_id,
                    notes,
                    created_at,
                    created_by
                ) VALUES (
                    v_tenant_id,
                    v_item_product_id,
                    v_item_quantity,
                    'RETURN',
                    v_client_order_id,
                    'Customer Return: ' || COALESCE(p_order->>'notes', 'Item Restock'),
                    NOW(),
                    auth.uid()
                );
            END LOOP;
        END IF;

        -- If return was credited to customer Khata, deduct outstanding debt
        IF p_ledger_entry IS NOT NULL THEN
            v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
            v_ledger_amount_paise := COALESCE(
                (p_ledger_entry->>'amount_paise')::BIGINT,
                ((p_ledger_entry->>'amount')::NUMERIC * 100)::BIGINT,
                0
            );

            SELECT COALESCE(current_balance_paise, 0) INTO v_current_balance_paise
            FROM public.customers
            WHERE id = v_customer_id AND tenant_id = v_tenant_id
            FOR UPDATE;

            IF FOUND THEN
                v_new_balance_paise := GREATEST(0, v_current_balance_paise - ABS(v_ledger_amount_paise));
                UPDATE public.customers
                SET current_balance_paise = v_new_balance_paise,
                    current_balance = (v_new_balance_paise::NUMERIC / 100.0),
                    updated_at = NOW()
                WHERE id = v_customer_id AND tenant_id = v_tenant_id;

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
                    'CREDIT_PAYMENT',
                    ABS(v_ledger_amount_paise)::NUMERIC / 100.0,
                    v_new_balance_paise::NUMERIC / 100.0,
                    ABS(v_ledger_amount_paise),
                    v_new_balance_paise,
                    'Sales Return Credit Adjustment #' || v_client_order_id,
                    NOW()
                );
            END IF;
        END IF;

        RETURN jsonb_build_object(
            'status', 'SYNC_SUCCESS',
            'action', 'SALES_RETURN',
            'order_id', v_order_id,
            'message', 'Sales return ingested, stock restocked, and customer balance adjusted.'
        );
    END IF;

    -- --------------------------------------------------------------------------
    -- ACTION 3: STANDARD ORDER
    -- --------------------------------------------------------------------------

    -- Idempotency Check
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

    -- Subscription Status & Detective Controls
    SELECT subscription_status INTO v_sub_status 
    FROM public.tenants WHERE id = v_tenant_id;

    IF v_sub_status IN ('read_only', 'suspended', 'cancelled') THEN
        v_synced_during_lock := true;
        v_audit_flags := array_append(v_audit_flags, 'SYNCED_DURING_LOCK');
    END IF;

    v_client_created_at := COALESCE(
        (p_order->>'client_created_at')::TIMESTAMPTZ,
        (p_order->>'created_at')::TIMESTAMPTZ,
        NOW()
    );

    IF ABS(EXTRACT(EPOCH FROM (NOW() - v_client_created_at))) > 900 THEN
        v_clock_skew_flag := true;
        v_audit_flags := array_append(v_audit_flags, 'CLOCK_SKEW_DETECTED');
    END IF;

    v_fy := public.calculate_indian_financial_year(v_client_created_at);

    -- Customer Validation
    IF NULLIF(p_order->>'customer_id', '') IS NOT NULL THEN
        v_customer_id := (p_order->>'customer_id')::UUID;
        IF NOT EXISTS (SELECT 1 FROM public.customers WHERE id = v_customer_id AND tenant_id = v_tenant_id) THEN
            RAISE EXCEPTION 'CROSS_TENANT_CONTAMINATION: Customer % does not belong to tenant %', v_customer_id, v_tenant_id;
        END IF;
    END IF;

    -- Reconcile Counter High-Water Mark Sequence
    v_counter_prefix := split_part(p_order->>'invoice_no', '/', 1);
    v_seq_num := (substring(p_order->>'invoice_no' from '[0-9]+$'))::BIGINT;

    IF v_counter_prefix IS NOT NULL AND v_seq_num IS NOT NULL THEN
        INSERT INTO public.counter_high_water_marks (tenant_id, financial_year, counter_prefix, last_sequence, updated_at)
        VALUES (v_tenant_id, v_fy, v_counter_prefix, v_seq_num, NOW())
        ON CONFLICT (tenant_id, financial_year, counter_prefix)
        DO UPDATE SET last_sequence = GREATEST(counter_high_water_marks.last_sequence, EXCLUDED.last_sequence),
                      updated_at = NOW();
    END IF;

    -- Insert Order
    INSERT INTO public.orders (
        tenant_id,
        invoice_no,
        financial_year,
        client_order_id,
        customer_id,
        payment_mode,
        subtotal,
        discount_amount,
        additional_charges,
        additional_charges_label,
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
        status,
        notes,
        created_at
    ) VALUES (
        v_tenant_id,
        p_order->>'invoice_no',
        v_fy,
        v_client_order_id,
        NULLIF(p_order->>'customer_id', '')::UUID,
        COALESCE(p_order->>'payment_mode', 'CASH')::public.payment_mode,
        COALESCE(((p_order->>'subtotal_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'subtotal')::NUMERIC, 0),
        COALESCE(((p_order->>'discount_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'discount_amount')::NUMERIC, 0),
        COALESCE((p_order->>'additional_charges')::NUMERIC, 0),
        p_order->>'additional_charges_label',
        COALESCE(((p_order->>'tax_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'tax_amount')::NUMERIC, 0),
        COALESCE(((p_order->>'net_amount_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'net_amount')::NUMERIC, 0),
        COALESCE((p_order->>'subtotal_paise')::BIGINT, ((p_order->>'subtotal')::NUMERIC * 100)::BIGINT, 0),
        COALESCE((p_order->>'discount_paise')::BIGINT, ((p_order->>'discount_amount')::NUMERIC * 100)::BIGINT, 0),
        COALESCE((p_order->>'tax_paise')::BIGINT, ((p_order->>'tax_amount')::NUMERIC * 100)::BIGINT, 0),
        COALESCE((p_order->>'round_off_paise')::BIGINT, 0),
        COALESCE((p_order->>'net_amount_paise')::BIGINT, ((p_order->>'net_amount')::NUMERIC * 100)::BIGINT, 0),
        COALESCE(p_order->>'place_of_supply_state', '02'),
        v_client_created_at,
        NOW(),
        v_clock_skew_flag,
        v_synced_during_lock,
        v_audit_flags,
        COALESCE(p_order->>'status', 'COMPLETED'),
        p_order->>'notes',
        v_client_created_at
    ) RETURNING id INTO v_order_id;

    -- Insert Order Items & Explicitly Deduct Stock
    IF jsonb_array_length(p_items) > 0 THEN
        FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
            v_item_product_id := (v_item->>'product_id')::UUID;
            v_item_quantity := (v_item->>'quantity')::NUMERIC;
            v_item_unit_price_paise := COALESCE((v_item->>'unit_price_paise')::BIGINT, ((v_item->>'unit_price')::NUMERIC * 100)::BIGINT, 0);
            v_item_mrp_paise := NULLIF(v_item->>'mrp_paise', '')::BIGINT;
            v_item_expiry := NULLIF(v_item->>'expiry_date', '')::DATE;

            -- Validate product belongs to tenant
            IF NOT EXISTS (SELECT 1 FROM public.products WHERE id = v_item_product_id AND tenant_id = v_tenant_id) THEN
                RAISE EXCEPTION 'CROSS_TENANT_CONTAMINATION: Product % does not belong to tenant %', v_item_product_id, v_tenant_id;
            END IF;

            IF v_item_expiry IS NOT NULL AND v_item_expiry < (v_client_created_at::DATE) THEN
                IF NOT ('EXPIRED_BATCH_SOLD' = ANY(v_audit_flags)) THEN
                    v_audit_flags := array_append(v_audit_flags, 'EXPIRED_BATCH_SOLD');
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
                v_item_product_id,
                v_item_quantity,
                (v_item_unit_price_paise::NUMERIC / 100.0),
                COALESCE(((v_item->>'discount_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'discount_amount')::NUMERIC, 0),
                COALESCE((v_item->>'tax_rate')::NUMERIC, 0),
                COALESCE(((v_item->>'tax_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'tax_amount')::NUMERIC, 0),
                COALESCE(((v_item->>'total_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'total_amount')::NUMERIC, 0)
            );

            -- Explicitly decrement server current_stock to guarantee inventory reflection
            UPDATE public.products
            SET current_stock = GREATEST(0, current_stock - v_item_quantity),
                updated_at = NOW()
            WHERE id = v_item_product_id AND tenant_id = v_tenant_id;
        END LOOP;

        UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
    END IF;

    -- Append Stock Movements
    IF jsonb_array_length(p_stock_movements) > 0 THEN
        FOR v_movement IN SELECT * FROM jsonb_array_elements(p_stock_movements) LOOP
            INSERT INTO public.stock_movements (
                tenant_id,
                product_id,
                quantity_delta,
                movement_type,
                client_order_id,
                created_at,
                created_by
            ) VALUES (
                v_tenant_id,
                (v_movement->>'product_id')::UUID,
                (v_movement->>'quantity_delta')::NUMERIC,
                COALESCE(v_movement->>'movement_type', 'SALE'),
                v_client_order_id,
                NOW(),
                auth.uid()
            );
        END LOOP;
    ELSE
        -- Auto-generate stock movements from items if client did not supply them
        INSERT INTO public.stock_movements (
            tenant_id,
            product_id,
            quantity_delta,
            movement_type,
            client_order_id,
            notes,
            created_at,
            created_by
        )
        SELECT 
            v_tenant_id,
            (item->>'product_id')::UUID,
            -((item->>'quantity')::NUMERIC),
            'SALE',
            v_client_order_id,
            'POS Retail Ingestion',
            NOW(),
            auth.uid()
        FROM jsonb_array_elements(p_items) AS item;
    END IF;

    -- Customer Khata Ledger Entry & Balance Increment
    IF p_ledger_entry IS NOT NULL THEN
        v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
        v_ledger_amount_paise := COALESCE(
            (p_ledger_entry->>'amount_paise')::BIGINT, 
            ((p_ledger_entry->>'amount')::NUMERIC * 100)::BIGINT, 
            0
        );

        SELECT COALESCE(current_balance_paise, 0), COALESCE(credit_limit_paise, 5000000)
        INTO v_current_balance_paise, v_credit_limit_paise
        FROM public.customers
        WHERE id = v_customer_id AND tenant_id = v_tenant_id
        FOR UPDATE;

        IF FOUND THEN
            v_new_balance_paise := v_current_balance_paise + v_ledger_amount_paise;

            IF v_new_balance_paise > v_credit_limit_paise THEN
                IF NOT ('CREDIT_LIMIT_EXCEEDED' = ANY(v_audit_flags)) THEN
                    v_audit_flags := array_append(v_audit_flags, 'CREDIT_LIMIT_EXCEEDED');
                    UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
                END IF;
            END IF;

            UPDATE public.customers
            SET current_balance_paise = v_new_balance_paise,
                current_balance = (v_new_balance_paise::NUMERIC / 100.0),
                updated_at = NOW()
            WHERE id = v_customer_id AND tenant_id = v_tenant_id;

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
                COALESCE((p_ledger_entry->>'entry_type')::public.ledger_type, 'DEBIT_PURCHASE'),
                (v_ledger_amount_paise::NUMERIC / 100.0),
                (v_new_balance_paise::NUMERIC / 100.0),
                v_ledger_amount_paise,
                v_new_balance_paise,
                p_ledger_entry->>'notes',
                NOW()
            );
        END IF;
    END IF;

    RETURN jsonb_build_object(
        'status', 'SYNC_SUCCESS',
        'order_id', v_order_id,
        'action', 'ORDER',
        'clock_skew_flag', v_clock_skew_flag,
        'synced_during_lock', v_synced_during_lock,
        'audit_flags', v_audit_flags,
        'message', 'Order ingested atomically with inventory decrement and ledger balance update.'
    );
END;
$$;

REVOKE ALL ON FUNCTION public.sync_ingest_order(jsonb, jsonb, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_ingest_order(jsonb, jsonb, jsonb, jsonb) TO authenticated;

COMMIT;
