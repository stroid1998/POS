-- ==============================================================================
-- Kanwar Enterprises Agri-Retail POS & Mini-ERP
-- PostgreSQL Database Schema & Business Logic Migration
-- Location: Shali Bazar, Theog (Shimla, Himachal Pradesh)
-- ==============================================================================

-- 1. Enums
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('owner', 'staff');
EXCEPTION
    WHEN duplicate_object THEN null;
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

-- 2. User Profiles (Linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'staff',
    pin_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Products & Batches
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku TEXT UNIQUE NOT NULL,
    barcode TEXT,
    name TEXT NOT NULL,
    technical_name TEXT,
    brand TEXT NOT NULL,
    category TEXT NOT NULL,
    unit_measure unit_measure NOT NULL,
    pack_size NUMERIC(10,2) NOT NULL DEFAULT 1.0,
    retail_price NUMERIC(12,2) NOT NULL,
    gst_rate NUMERIC(4,2) NOT NULL DEFAULT 0.00,
    current_stock NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    batch_no TEXT NOT NULL,
    expiry_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_technical ON products(technical_name);
CREATE INDEX IF NOT EXISTS idx_products_updated_at ON products(updated_at);

-- 4. Secure Product Margins (Owner Eyes Only)
CREATE TABLE IF NOT EXISTS product_margins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID UNIQUE NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    distributor_name TEXT,
    wholesale_cost NUMERIC(12,2) NOT NULL,
    landed_cost NUMERIC(12,2) NOT NULL,
    margin_percentage NUMERIC(6,2) GENERATED ALWAYS AS (
        CASE WHEN landed_cost > 0 THEN ((retail_price_cache - landed_cost) / landed_cost) * 100 ELSE 0 END
    ) STORED,
    retail_price_cache NUMERIC(12,2) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Customers & Apple Orchardists
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    village TEXT NOT NULL,
    orchard_name TEXT,
    credit_limit NUMERIC(12,2) NOT NULL DEFAULT 50000.00,
    current_balance NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
CREATE INDEX IF NOT EXISTS idx_customers_village ON customers(village);
CREATE INDEX IF NOT EXISTS idx_customers_updated_at ON customers(updated_at);

-- 6. Orders
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_order_id TEXT UNIQUE NOT NULL,
    invoice_no SERIAL UNIQUE,
    cashier_id UUID REFERENCES profiles(id),
    customer_id UUID REFERENCES customers(id),
    subtotal NUMERIC(12,2) NOT NULL,
    discount_amount NUMERIC(12,2) DEFAULT 0.00,
    tax_amount NUMERIC(12,2) NOT NULL,
    net_amount NUMERIC(12,2) NOT NULL,
    payment_mode payment_mode NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_client_order_id ON orders(client_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- 7. Order Items
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    batch_no TEXT NOT NULL,
    quantity NUMERIC(10,2) NOT NULL,
    unit_price NUMERIC(12,2) NOT NULL,
    tax_rate NUMERIC(4,2) NOT NULL,
    total_amount NUMERIC(12,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);

-- 8. Khata Ledger (Append-Only Debt Tracking)
CREATE TABLE IF NOT EXISTS khata_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id),
    order_id UUID REFERENCES orders(id),
    entry_type ledger_type NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    balance_after NUMERIC(12,2) NOT NULL,
    notes TEXT,
    recorded_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_khata_customer ON khata_ledger(customer_id);
CREATE INDEX IF NOT EXISTS idx_khata_created_at ON khata_ledger(created_at);

-- ==============================================================================
-- 9. Atomic Triggers & Stock Decrement Engine
-- ==============================================================================

CREATE OR REPLACE FUNCTION process_order_item_stock()
RETURNS TRIGGER AS $$
BEGIN
    IF (SELECT current_stock FROM products WHERE id = NEW.product_id) < NEW.quantity THEN
        RAISE EXCEPTION 'Insufficient stock for product ID: % (Batch: %)', NEW.product_id, NEW.batch_no;
    END IF;

    UPDATE products
    SET current_stock = current_stock - NEW.quantity,
        updated_at = NOW()
    WHERE id = NEW.product_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_decrement_stock ON order_items;
CREATE TRIGGER trg_decrement_stock
AFTER INSERT ON order_items
FOR EACH ROW
EXECUTE FUNCTION process_order_item_stock();

-- Khata Balance Synchronizer
CREATE OR REPLACE FUNCTION sync_khata_customer_balance()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.entry_type = 'DEBIT_PURCHASE' THEN
        UPDATE customers
        SET current_balance = current_balance + NEW.amount,
            updated_at = NOW()
        WHERE id = NEW.customer_id;
    ELSIF NEW.entry_type = 'CREDIT_PAYMENT' THEN
        UPDATE customers
        SET current_balance = current_balance - NEW.amount,
            updated_at = NOW()
        WHERE id = NEW.customer_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_khata_balance ON khata_ledger;
CREATE TRIGGER trg_sync_khata_balance
AFTER INSERT ON khata_ledger
FOR EACH ROW
EXECUTE FUNCTION sync_khata_customer_balance();

-- ==============================================================================
-- 10. Atomic Offline Order Stored Procedure (RPC)
-- ==============================================================================

CREATE OR REPLACE FUNCTION process_offline_order(payload JSONB)
RETURNS JSONB AS $$
DECLARE
    v_order_id UUID;
    v_item JSONB;
    v_client_order_id TEXT;
    v_customer_id UUID;
    v_net_amount NUMERIC(12,2);
    v_payment_mode payment_mode;
    v_existing_id UUID;
    v_customer_balance NUMERIC(12,2);
BEGIN
    v_client_order_id := payload->>'client_order_id';
    
    -- Idempotency check: if order was already submitted, return existing ID
    SELECT id INTO v_existing_id FROM orders WHERE client_order_id = v_client_order_id;
    IF v_existing_id IS NOT NULL THEN
        RETURN jsonb_build_object('success', true, 'order_id', v_existing_id, 'status', 'already_processed');
    END IF;

    v_customer_id := (payload->>'customer_id')::UUID;
    v_net_amount := (payload->>'net_amount')::NUMERIC;
    v_payment_mode := (payload->>'payment_mode')::payment_mode;

    -- Insert Order
    INSERT INTO orders (
        client_order_id,
        cashier_id,
        customer_id,
        subtotal,
        discount_amount,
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
        (payload->>'tax_amount')::NUMERIC,
        v_net_amount,
        v_payment_mode,
        payload->>'notes',
        COALESCE((payload->>'created_at')::TIMESTAMPTZ, NOW())
    ) RETURNING id INTO v_order_id;

    -- Insert Order Items (Triggers stock decrement automatically)
    FOR v_item IN SELECT * FROM jsonb_array_elements(payload->'items')
    LOOP
        INSERT INTO order_items (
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

    -- If payment mode is KHATA, create double-entry in khata_ledger
    IF v_payment_mode = 'KHATA' AND v_customer_id IS NOT NULL THEN
        SELECT current_balance INTO v_customer_balance FROM customers WHERE id = v_customer_id;
        
        INSERT INTO khata_ledger (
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
            'POS Offline Store Purchase #' || v_client_order_id,
            (payload->>'cashier_id')::UUID,
            COALESCE((payload->>'created_at')::TIMESTAMPTZ, NOW())
        );
    END IF;

    RETURN jsonb_build_object('success', true, 'order_id', v_order_id, 'status', 'processed');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 11. Row Level Security (RLS) Policies
-- ==============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_margins ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE khata_ledger ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_owner()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'owner'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Profiles: Authenticated users can view their own profile; owners can view all
DROP POLICY IF EXISTS "Profiles viewable by user and owner" ON profiles;
CREATE POLICY "Profiles viewable by user and owner"
ON profiles FOR SELECT USING (id = auth.uid() OR is_owner());

-- Products: Staff can read active products; only owner can modify
DROP POLICY IF EXISTS "Staff can view active products" ON products;
CREATE POLICY "Staff can view active products"
ON products FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Only Owner can modify products" ON products;
CREATE POLICY "Only Owner can modify products"
ON products FOR ALL TO authenticated USING (is_owner());

-- Product Margins: Strictly accessible by Owner only (Staff tokens completely blocked)
DROP POLICY IF EXISTS "Strictly Owner access for margins" ON product_margins;
CREATE POLICY "Strictly Owner access for margins"
ON product_margins FOR ALL TO authenticated USING (is_owner());

-- Customers: Staff can read and create; only owner can delete or edit credit limits
DROP POLICY IF EXISTS "Staff can read and create customers" ON customers;
CREATE POLICY "Staff can read and create customers"
ON customers FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Staff can insert customers" ON customers;
CREATE POLICY "Staff can insert customers"
ON customers FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Only Owner can delete or edit credit limit" ON customers;
CREATE POLICY "Only Owner can delete or edit credit limit"
ON customers FOR UPDATE TO authenticated USING (is_owner());

-- Orders: Staff can view and insert
DROP POLICY IF EXISTS "Staff can view orders" ON orders;
CREATE POLICY "Staff can view orders"
ON orders FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Staff can insert orders" ON orders;
CREATE POLICY "Staff can insert orders"
ON orders FOR INSERT TO authenticated WITH CHECK (true);

-- Order Items: Staff can view and insert
DROP POLICY IF EXISTS "Staff can read order items" ON order_items;
CREATE POLICY "Staff can read order items"
ON order_items FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Staff can insert order items" ON order_items;
CREATE POLICY "Staff can insert order items"
ON order_items FOR INSERT TO authenticated WITH CHECK (true);

-- Khata Ledger: Staff can view and record debit/credit entries
DROP POLICY IF EXISTS "Staff can view khata entries" ON khata_ledger;
CREATE POLICY "Staff can view khata entries"
ON khata_ledger FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Staff can insert khata" ON khata_ledger;
CREATE POLICY "Staff can insert khata"
ON khata_ledger FOR INSERT TO authenticated WITH CHECK (true);

-- Financial Immutability Policies (Append-only ledger & order retention)
DROP POLICY IF EXISTS "Prevent order mutations" ON orders;
CREATE POLICY "Prevent order mutations" ON orders FOR UPDATE USING (false);

DROP POLICY IF EXISTS "Prevent order deletions" ON orders;
CREATE POLICY "Prevent order deletions" ON orders FOR DELETE USING (false);

DROP POLICY IF EXISTS "Prevent ledger mutations" ON khata_ledger;
CREATE POLICY "Prevent ledger mutations" ON khata_ledger FOR UPDATE USING (false);

DROP POLICY IF EXISTS "Prevent ledger deletions" ON khata_ledger;
CREATE POLICY "Prevent ledger deletions" ON khata_ledger FOR DELETE USING (false);
