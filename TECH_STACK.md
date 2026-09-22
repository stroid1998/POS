Technical Architecture & Data Contracts

1. Offline-First Resilience Strategy

Catalog Mirroring: On initial login, all active products, customers, and active batches are pulled from Supabase and mirrored into local IndexedDB using Dexie.js.

Read Operations: POS autocomplete and barcode resolution execute directly against IndexedDB, ensuring zero network latency during scanning.

Write Operations:

Every completed order produces an immutable UUID client_order_id.

The transaction writes synchronously to the Dexie sync_queue and updates local projected stock.

A background sync worker monitors navigator.onLine and window online events to batch-push queued records to the Supabase Postgres endpoint using an atomic stored procedure (process_offline_order).

2. Database Schema (PostgreSQL DDL)

-- Enums

CREATE TYPE user_role AS ENUM ('owner', 'staff');

CREATE TYPE unit_measure AS ENUM ('KG', 'GM', 'LTR', 'ML', 'BAG', 'PACK', 'UNIT');

CREATE TYPE payment_mode AS ENUM ('CASH', 'UPI', 'KHATA', 'SPLIT');

CREATE TYPE ledger_type AS ENUM ('DEBIT_PURCHASE', 'CREDIT_PAYMENT');

-- User Profiles (Linked to Supabase Auth)

CREATE TABLE profiles (

    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

    full_name TEXT NOT NULL,

    role user_role NOT NULL DEFAULT 'staff',

    pin_hash TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW()

);

-- Products & Batches

CREATE TABLE products (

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

-- Secure Product Margins (Separate table for Owner eyes only)

CREATE TABLE product_margins (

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

-- Customers & Apple Orchardists

CREATE TABLE customers (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL,

    phone TEXT NOT NULL UNIQUE,

    village TEXT NOT NULL,

    orchard_name TEXT,

    credit_limit NUMERIC(12,2) NOT NULL DEFAULT 50000.00,

    current_balance NUMERIC(12,2) NOT NULL DEFAULT 0.00,

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW()

);

-- Orders

CREATE TABLE orders (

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

-- Order Items

CREATE TABLE order_items (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,

    product_id UUID NOT NULL REFERENCES products(id),

    batch_no TEXT NOT NULL,

    quantity NUMERIC(10,2) NOT NULL,

    unit_price NUMERIC(12,2) NOT NULL,

    tax_rate NUMERIC(4,2) NOT NULL,

    total_amount NUMERIC(12,2) NOT NULL

);

-- Khata Ledger

CREATE TABLE khata_ledger (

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

3. Atomic Stock Decrement & Khata Triggers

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

CREATE TRIGGER trg_decrement_stock

AFTER INSERT ON order_items

FOR EACH ROW

EXECUTE FUNCTION process_order_item_stock();

CREATE OR REPLACE FUNCTION sync_khata_customer_balance()

RETURNS TRIGGER AS $$

BEGIN

    IF NEW.entry_type = 'DEBIT_PURCHASE' THEN

        UPDATE customers

        SET current_balance = current_balance + NEW.amount

        WHERE id = NEW.customer_id;

    ELSIF NEW.entry_type = 'CREDIT_PAYMENT' THEN

        UPDATE customers

        SET current_balance = current_balance - NEW.amount

        WHERE id = NEW.customer_id;

    END IF;

    RETURN NEW;

END;

$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_khata_balance

AFTER INSERT ON khata_ledger

FOR EACH ROW

EXECUTE FUNCTION sync_khata_customer_balance();

4. Row Level Security (RLS) Policies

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

CREATE POLICY "Profiles viewable by user and owner"

ON profiles FOR SELECT USING (id = auth.uid() OR is_owner());

CREATE POLICY "Staff can view active products"

ON products FOR SELECT TO authenticated USING (true);

CREATE POLICY "Only Owner can modify products"

ON products FOR ALL TO authenticated USING (is_owner());

CREATE POLICY "Strictly Owner access for margins"

ON product_margins FOR ALL TO authenticated USING (is_owner());

CREATE POLICY "Staff can read and create customers"

ON customers FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can insert customers"

ON customers FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Only Owner can delete or edit credit limit"

ON customers FOR UPDATE TO authenticated USING (is_owner());

CREATE POLICY "Staff can view and record orders"

ON orders FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can insert orders"

ON orders FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Staff can record order items"

ON order_items FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Staff can read order items"

ON order_items FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can view and insert khata entries"

ON khata_ledger FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can insert khata"

ON khata_ledger FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Prevent order mutations" ON orders FOR UPDATE USING (false);

CREATE POLICY "Prevent order deletions" ON orders FOR DELETE USING (false);

CREATE POLICY "Prevent ledger mutations" ON khata_ledger FOR UPDATE USING (false);

CREATE POLICY "Prevent ledger deletions" ON khata_ledger FOR DELETE USING (false);