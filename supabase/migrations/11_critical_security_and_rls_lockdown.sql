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
