-- ==============================================================================
-- KANWAR ENTERPRISES (SHALI BAZAR, THEOG, SHIMLA, HP)
-- CONSOLIDATED PRODUCTION DATABASE SCHEMA & RPC MIGRATION
-- Run this script in the Supabase SQL Editor of your project.
-- ==============================================================================

-- Enable cryptographic extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Custom Types & Enums
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('owner', 'manager', 'staff');
EXCEPTION
    WHEN duplicate_object THEN 
        -- If enum already exists without 'manager', append it safely
        BEGIN
            ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'manager';
        EXCEPTION WHEN duplicate_object THEN null;
        END;
END $$;

DO $$ BEGIN
    CREATE TYPE unit_measure AS ENUM ('KG', 'GM', 'LTR', 'ML', 'BAG', 'PACK', 'UNIT');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_mode AS ENUM ('CASH', 'UPI', 'KHATA', 'SPLIT');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE ledger_type AS ENUM ('DEBIT_PURCHASE', 'CREDIT_PAYMENT');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. User Profiles (Linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'staff',
    pin_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger to automatically populate profile when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    v_role public.user_role := 'staff';
    v_name TEXT;
BEGIN
    v_name := COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1));
    
    IF NEW.email ILIKE '%owner%' OR NEW.email ILIKE '%kanwar%' THEN
        v_role := 'owner';
    ELSIF NEW.email ILIKE '%manager%' THEN
        v_role := 'manager';
    END IF;

    INSERT INTO public.profiles (id, full_name, role)
    VALUES (NEW.id, v_name, v_role)
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Products & Batch Inventory
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku TEXT UNIQUE NOT NULL,
    barcode TEXT,
    name TEXT NOT NULL,
    technical_name TEXT,
    brand TEXT NOT NULL,
    category TEXT NOT NULL,
    unit_measure unit_measure NOT NULL,
    pack_size NUMERIC(10,2) NOT NULL DEFAULT 1.00,
    wholesale_cost NUMERIC(12,2),
    retail_price NUMERIC(12,2) NOT NULL,
    credit_price NUMERIC(12,2),
    min_selling_price NUMERIC(12,2),
    bulk_price NUMERIC(12,2),
    bulk_min_qty NUMERIC(10,2),
    gst_rate NUMERIC(4,2) NOT NULL DEFAULT 18.00,
    hsn_code TEXT,
    dose TEXT,
    description TEXT,
    current_stock NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    min_stock_level NUMERIC(10,2) DEFAULT 5.00,
    batch_no TEXT NOT NULL,
    expiry_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_barcode ON public.products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_name ON public.products(name);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_expiry ON public.products(expiry_date);

-- 4. Product Margins (Owner Access Only)
CREATE TABLE IF NOT EXISTS public.product_margins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    distributor_name TEXT,
    wholesale_cost NUMERIC(12,2) NOT NULL,
    landed_cost NUMERIC(12,2) NOT NULL,
    margin_percentage NUMERIC(6,2) NOT NULL,
    retail_price_cache NUMERIC(12,2) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_margins_product ON public.product_margins(product_id);

-- 5. Customers & Apple Orchardists
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    village TEXT NOT NULL,
    orchard_name TEXT,
    credit_limit NUMERIC(12,2) NOT NULL DEFAULT 50000.00,
    current_balance NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    credit_markup_percent NUMERIC DEFAULT 15,
    mandi_name TEXT,
    arhtiya_name TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_phone ON public.customers(phone);
CREATE INDEX IF NOT EXISTS idx_customers_name ON public.customers(name);
CREATE INDEX IF NOT EXISTS idx_customers_village ON public.customers(village);
CREATE INDEX IF NOT EXISTS idx_customers_mandi ON public.customers(mandi_name);
CREATE INDEX IF NOT EXISTS idx_customers_arhtiya ON public.customers(arhtiya_name);

-- 6. Orders
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_order_id TEXT UNIQUE NOT NULL,
    invoice_no SERIAL UNIQUE,
    cashier_id UUID REFERENCES public.profiles(id),
    customer_id UUID REFERENCES public.customers(id),
    subtotal NUMERIC(12,2) NOT NULL,
    discount_amount NUMERIC(12,2) DEFAULT 0.00,
    additional_charges NUMERIC(12,2) DEFAULT 0.00,
    additional_charges_label TEXT,
    tax_amount NUMERIC(12,2) NOT NULL,
    net_amount NUMERIC(12,2) NOT NULL,
    payment_mode payment_mode NOT NULL,
    status TEXT DEFAULT 'COMPLETED',
    void_reason TEXT,
    voided_at TIMESTAMPTZ,
    voided_by TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_client_order_id ON public.orders(client_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

-- 7. Order Items
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id),
    batch_no TEXT NOT NULL,
    quantity NUMERIC(10,2) NOT NULL,
    unit_price NUMERIC(12,2) NOT NULL,
    tax_rate NUMERIC(4,2) NOT NULL,
    total_amount NUMERIC(12,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON public.order_items(product_id);

-- 8. Khata Ledger (Append-Only Financial Record)
CREATE TABLE IF NOT EXISTS public.khata_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES public.customers(id),
    order_id UUID REFERENCES public.orders(id),
    entry_type ledger_type NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    balance_after NUMERIC(12,2) NOT NULL,
    notes TEXT,
    recorded_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_khata_customer ON public.khata_ledger(customer_id);
CREATE INDEX IF NOT EXISTS idx_khata_created_at ON public.khata_ledger(created_at DESC);

-- 9. Spray Bundles (Seasonal Recommendations)
CREATE TABLE IF NOT EXISTS public.spray_bundles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    hindi_title TEXT,
    stage TEXT NOT NULL,
    stage_emoji TEXT DEFAULT '🍎',
    timing TEXT,
    purpose TEXT,
    badge_color TEXT DEFAULT 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_factory_preset BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_spray_bundles_stage ON public.spray_bundles(stage);

-- 10. University Advisories (Dr. Y.S. Parmar UHF Nauni)
CREATE TABLE IF NOT EXISTS public.university_advisories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'Dr. Y.S. Parmar UHF Nauni',
    severity TEXT NOT NULL DEFAULT 'INFO',
    alert_text TEXT NOT NULL,
    recommended_chemicals TEXT[] DEFAULT ARRAY[]::TEXT[],
    is_active BOOLEAN DEFAULT true,
    published_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Suppliers & Depots
CREATE TABLE IF NOT EXISTS public.suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    contact_person TEXT,
    phone TEXT NOT NULL,
    email TEXT,
    gstin TEXT,
    license_no TEXT,
    address TEXT,
    current_balance NUMERIC DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_suppliers_name ON public.suppliers(name);

-- 12. Inward Purchase Bills
CREATE TABLE IF NOT EXISTS public.purchase_bills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
    supplier_name TEXT NOT NULL,
    invoice_no TEXT NOT NULL,
    invoice_date DATE DEFAULT CURRENT_DATE,
    subtotal NUMERIC NOT NULL DEFAULT 0,
    tax_amount NUMERIC NOT NULL DEFAULT 0,
    total_amount NUMERIC NOT NULL DEFAULT 0,
    pdf_url TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_purchase_bills_supplier ON public.purchase_bills(supplier_id);
CREATE INDEX IF NOT EXISTS idx_purchase_bills_created ON public.purchase_bills(created_at DESC);

-- ==============================================================================
-- 13. Atomic Inventory & Balance Synchronization Triggers
-- ==============================================================================

-- Stock decrement trigger on order item insert
CREATE OR REPLACE FUNCTION public.process_order_item_stock()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.products
    SET current_stock = current_stock - NEW.quantity,
        updated_at = NOW()
    WHERE id = NEW.product_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_decrement_stock ON public.order_items;
CREATE TRIGGER trg_decrement_stock
AFTER INSERT ON public.order_items
FOR EACH ROW EXECUTE FUNCTION public.process_order_item_stock();

-- Khata balance synchronizer on ledger entry
CREATE OR REPLACE FUNCTION public.sync_khata_customer_balance()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.customers
    SET current_balance = NEW.balance_after,
        updated_at = NOW()
    WHERE id = NEW.customer_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_khata_balance ON public.khata_ledger;
CREATE TRIGGER trg_sync_khata_balance
AFTER INSERT ON public.khata_ledger
FOR EACH ROW EXECUTE FUNCTION public.sync_khata_customer_balance();

-- ==============================================================================
-- 14. High-Performance Idempotent Offline Order Sync RPC
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.process_offline_order(payload JSONB)
RETURNS JSONB AS $$
DECLARE
    v_order_id UUID;
    v_client_order_id TEXT;
    v_customer_id UUID;
    v_payment_mode payment_mode;
    v_net_amount NUMERIC(12,2);
    v_customer_balance NUMERIC(12,2);
    v_item JSONB;
BEGIN
    v_client_order_id := payload->>'client_order_id';
    
    -- Idempotency check: if order was already synced, return success immediately
    SELECT id INTO v_order_id FROM public.orders WHERE client_order_id = v_client_order_id;
    IF v_order_id IS NOT NULL THEN
        RETURN jsonb_build_object('success', true, 'order_id', v_order_id, 'status', 'already_processed');
    END IF;

    -- Extract basic attributes
    v_customer_id := (payload->>'customer_id')::UUID;
    v_payment_mode := (payload->>'payment_mode')::payment_mode;
    v_net_amount := (payload->>'net_amount')::NUMERIC;

    -- Insert Order
    INSERT INTO public.orders (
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
        notes,
        created_at
    ) VALUES (
        v_client_order_id,
        (payload->>'cashier_id')::UUID,
        v_customer_id,
        (payload->>'subtotal')::NUMERIC,
        COALESCE((payload->>'discount_amount')::NUMERIC, 0.00),
        COALESCE((payload->>'additional_charges')::NUMERIC, 0.00),
        payload->>'additional_charges_label',
        (payload->>'tax_amount')::NUMERIC,
        v_net_amount,
        v_payment_mode,
        payload->>'notes',
        COALESCE((payload->>'created_at')::TIMESTAMPTZ, NOW())
    ) RETURNING id INTO v_order_id;

    -- Insert Order Items
    FOR v_item IN SELECT * FROM jsonb_array_elements(payload->'items')
    LOOP
        INSERT INTO public.order_items (
            order_id,
            product_id,
            batch_no,
            quantity,
            unit_price,
            tax_rate,
            total_amount
        ) VALUES (
            v_order_id,
            (v_item->>'product_id')::UUID,
            v_item->>'batch_no',
            (v_item->>'quantity')::NUMERIC,
            (v_item->>'unit_price')::NUMERIC,
            (v_item->>'tax_rate')::NUMERIC,
            (v_item->>'total_amount')::NUMERIC
        );
    END LOOP;

    -- If payment mode is KHATA, record double-entry in khata_ledger
    IF v_payment_mode = 'KHATA' AND v_customer_id IS NOT NULL THEN
        SELECT current_balance INTO v_customer_balance FROM public.customers WHERE id = v_customer_id;
        
        INSERT INTO public.khata_ledger (
            customer_id,
            order_id,
            entry_type,
            amount,
            balance_after,
            notes,
            recorded_by,
            created_at
        ) VALUES (
            v_customer_id,
            v_order_id,
            'DEBIT_PURCHASE',
            v_net_amount,
            COALESCE(v_customer_balance, 0) + v_net_amount,
            'POS Purchase #' || COALESCE(payload->>'invoice_no', v_client_order_id),
            (payload->>'cashier_id')::UUID,
            COALESCE((payload->>'created_at')::TIMESTAMPTZ, NOW())
        );
    END IF;

    RETURN jsonb_build_object('success', true, 'order_id', v_order_id, 'status', 'processed');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 15. Row Level Security (RLS) Policies
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_margins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.khata_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spray_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.university_advisories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_bills ENABLE ROW LEVEL SECURITY;

-- Helper to check if current user is owner
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'owner'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Public & Anon Catalog Policies (Allows POS offline sync & guest catalog inspection)
DROP POLICY IF EXISTS "Allow anon read active products" ON public.products;
CREATE POLICY "Allow anon read active products"
ON public.products FOR SELECT
USING (is_active = true);

DROP POLICY IF EXISTS "Allow anon read active customers" ON public.customers;
CREATE POLICY "Allow anon read active customers"
ON public.customers FOR SELECT
USING (is_active = true);

DROP POLICY IF EXISTS "Allow public read spray_bundles" ON public.spray_bundles;
CREATE POLICY "Allow public read spray_bundles"
ON public.spray_bundles FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Allow public read advisories" ON public.university_advisories;
CREATE POLICY "Allow public read advisories"
ON public.university_advisories FOR SELECT
USING (true);

-- Authenticated Staff/Manager/Owner Operations
DROP POLICY IF EXISTS "Allow authenticated full products" ON public.products;
CREATE POLICY "Allow authenticated full products"
ON public.products FOR ALL TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full customers" ON public.customers;
CREATE POLICY "Allow authenticated full customers"
ON public.customers FOR ALL TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full orders" ON public.orders;
CREATE POLICY "Allow authenticated full orders"
ON public.orders FOR ALL TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full order_items" ON public.order_items;
CREATE POLICY "Allow authenticated full order_items"
ON public.order_items FOR ALL TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full khata_ledger" ON public.khata_ledger;
CREATE POLICY "Allow authenticated full khata_ledger"
ON public.khata_ledger FOR ALL TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full spray_bundles" ON public.spray_bundles;
CREATE POLICY "Allow authenticated full spray_bundles"
ON public.spray_bundles FOR ALL TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full advisories" ON public.university_advisories;
CREATE POLICY "Allow authenticated full advisories"
ON public.university_advisories FOR ALL TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full suppliers" ON public.suppliers;
CREATE POLICY "Allow authenticated full suppliers"
ON public.suppliers FOR ALL TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full purchase_bills" ON public.purchase_bills;
CREATE POLICY "Allow authenticated full purchase_bills"
ON public.purchase_bills FOR ALL TO authenticated
USING (true) WITH CHECK (true);

-- Profiles policy
DROP POLICY IF EXISTS "Profiles viewable by user and owner" ON public.profiles;
CREATE POLICY "Profiles viewable by user and owner"
ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() = id OR public.is_owner());

-- Strictly Protected Owner Margin Policies
DROP POLICY IF EXISTS "Product margins accessible ONLY by owner" ON public.product_margins;
CREATE POLICY "Product margins accessible ONLY by owner"
ON public.product_margins FOR ALL TO authenticated
USING (public.is_owner())
WITH CHECK (public.is_owner());

-- ==============================================================================
-- Schema configuration completed successfully!
-- ==============================================================================
