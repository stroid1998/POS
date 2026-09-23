-- ==============================================================================
-- Migration 05: Enterprise ERP Features & Operational Integrity
-- Kanwar Enterprises Agri-Retail POS & Mini-ERP (Theog, Shimla)
-- Adds: Dynamic Markup, Order Voiding Audit, Shift Reports, Inward Bills & Suppliers
-- ==============================================================================

-- 1. Dynamic Credit Markup Tier per Orchardist
ALTER TABLE public.customers
ADD COLUMN IF NOT EXISTS credit_markup_percent NUMERIC DEFAULT 15;

-- 2. Audit-Safe Order Status & Voiding
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'COMPLETED',
ADD COLUMN IF NOT EXISTS void_reason TEXT,
ADD COLUMN IF NOT EXISTS voided_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS voided_by TEXT;

-- Index for today's orders fast path
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON public.orders(status, created_at DESC);

-- 3. Agrochemical Distributors & Suppliers Table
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
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read suppliers"
    ON public.suppliers FOR SELECT
    USING (true);

CREATE POLICY "Allow authenticated write suppliers"
    ON public.suppliers FOR ALL
    USING (true)
    WITH CHECK (true);

-- 4. Distributor Inward Purchase Bills Table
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
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_purchase_bills_invoice ON public.purchase_bills(invoice_no);
CREATE INDEX IF NOT EXISTS idx_purchase_bills_date ON public.purchase_bills(invoice_date DESC);
ALTER TABLE public.purchase_bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read purchase_bills"
    ON public.purchase_bills FOR SELECT
    USING (true);

CREATE POLICY "Allow authenticated write purchase_bills"
    ON public.purchase_bills FOR ALL
    USING (true)
    WITH CHECK (true);

-- 5. Day-End Cash Drawer & Shift Close Reports Table
CREATE TABLE IF NOT EXISTS public.shift_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shift_date DATE DEFAULT CURRENT_DATE,
    cashier_id TEXT NOT NULL,
    cashier_name TEXT NOT NULL,
    opening_float NUMERIC DEFAULT 0,
    expected_cash NUMERIC DEFAULT 0,
    actual_cash NUMERIC DEFAULT 0,
    cash_variance NUMERIC DEFAULT 0,
    total_upi NUMERIC DEFAULT 0,
    total_khata NUMERIC DEFAULT 0,
    total_sales NUMERIC DEFAULT 0,
    petty_expenses NUMERIC DEFAULT 0,
    notes TEXT,
    closed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shift_reports_date ON public.shift_reports(shift_date DESC);
ALTER TABLE public.shift_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read shift_reports"
    ON public.shift_reports FOR SELECT
    USING (true);

CREATE POLICY "Allow authenticated write shift_reports"
    ON public.shift_reports FOR ALL
    USING (true)
    WITH CHECK (true);
