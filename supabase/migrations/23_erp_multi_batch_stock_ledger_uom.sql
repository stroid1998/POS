-- Migration 23: ERPNext-inspired Multi-Batch (FEFO), Append-Only Stock Ledger, and UOM Conversions
-- Non-destructive & additive only: preserves all existing tables and columns.

-- 1. Multi-Batch Inventory (FEFO)
CREATE TABLE IF NOT EXISTS public.product_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    batch_no TEXT NOT NULL,
    expiry_date DATE NOT NULL,
    qty_on_hand NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (qty_on_hand >= 0),
    cost_price NUMERIC(12, 2),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_product_batch UNIQUE (tenant_id, product_id, batch_no)
);

CREATE INDEX IF NOT EXISTS idx_product_batches_fefo
    ON public.product_batches (product_id, expiry_date ASC)
    WHERE is_active = true AND qty_on_hand > 0;

-- Backfill existing single-batch products into product_batches idempotently
INSERT INTO public.product_batches (tenant_id, product_id, batch_no, expiry_date, qty_on_hand)
SELECT
    p.tenant_id,
    p.id,
    COALESCE(NULLIF(TRIM(p.batch_no), ''), 'DEFAULT'),
    COALESCE(p.expiry_date, (CURRENT_DATE + INTERVAL '365 days')::DATE),
    GREATEST(COALESCE(p.current_stock, 0), 0)
FROM public.products p
ON CONFLICT (tenant_id, product_id, batch_no) DO NOTHING;

-- 2. Append-Only Stock Ledger
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'stock_voucher_type') THEN
        CREATE TYPE stock_voucher_type AS ENUM (
            'SALE',
            'PURCHASE',
            'SALES_RETURN',
            'PURCHASE_RETURN',
            'ADJUSTMENT',
            'DAMAGE_EXPIRY',
            'OPENING_STOCK'
        );
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.stock_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    batch_id UUID REFERENCES public.product_batches(id) ON DELETE RESTRICT,
    voucher_type stock_voucher_type NOT NULL,
    voucher_id TEXT NOT NULL,
    qty_delta NUMERIC(12, 3) NOT NULL,
    balance_after NUMERIC(12, 3) NOT NULL,
    unit_measure unit_measure NOT NULL,
    notes TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_stock_ledger_product_time
    ON public.stock_ledger (product_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_stock_ledger_voucher
    ON public.stock_ledger (voucher_type, voucher_id);

-- 3. UOM Conversion Factors
CREATE TABLE IF NOT EXISTS public.uom_conversions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    from_unit unit_measure NOT NULL,
    to_unit unit_measure NOT NULL,
    conversion_factor NUMERIC(12, 6) NOT NULL CHECK (conversion_factor > 0),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_uom_conversion UNIQUE (tenant_id, product_id, from_unit, to_unit)
);

-- Helper function to convert quantities between UOMs
CREATE OR REPLACE FUNCTION public.convert_uom_qty(
    p_product_id UUID,
    p_from_unit unit_measure,
    p_to_unit unit_measure,
    p_qty NUMERIC
)
RETURNS NUMERIC
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    v_factor NUMERIC;
BEGIN
    IF p_from_unit = p_to_unit THEN
        RETURN p_qty;
    END IF;

    -- Direct product-specific conversion
    SELECT conversion_factor INTO v_factor
    FROM public.uom_conversions
    WHERE product_id = p_product_id
      AND from_unit = p_from_unit
      AND to_unit = p_to_unit
      AND is_active = true
    LIMIT 1;

    IF v_factor IS NOT NULL THEN
        RETURN p_qty * v_factor;
    END IF;

    -- Inverse product-specific conversion
    SELECT (1.0 / conversion_factor) INTO v_factor
    FROM public.uom_conversions
    WHERE product_id = p_product_id
      AND from_unit = p_to_unit
      AND to_unit = p_from_unit
      AND is_active = true
    LIMIT 1;

    IF v_factor IS NOT NULL THEN
        RETURN p_qty * v_factor;
    END IF;

    -- Standard metric fallbacks
    IF p_from_unit = 'KG' AND p_to_unit = 'GM' THEN RETURN p_qty * 1000; END IF;
    IF p_from_unit = 'GM' AND p_to_unit = 'KG' THEN RETURN p_qty / 1000.0; END IF;
    IF p_from_unit = 'LTR' AND p_to_unit = 'ML' THEN RETURN p_qty * 1000; END IF;
    IF p_from_unit = 'ML' AND p_to_unit = 'LTR' THEN RETURN p_qty / 1000.0; END IF;

    RAISE EXCEPTION 'No UOM conversion found from % to % for product %', p_from_unit, p_to_unit, p_product_id;
END;
$$;

-- 4. Row Level Security (RLS)
ALTER TABLE public.product_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uom_conversions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read product_batches"
    ON public.product_batches FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authenticated users can insert/update product_batches"
    ON public.product_batches FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Authenticated users can read stock_ledger"
    ON public.stock_ledger FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authenticated users can append stock_ledger"
    ON public.stock_ledger FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Authenticated users can read uom_conversions"
    ON public.uom_conversions FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authenticated users can manage uom_conversions"
    ON public.uom_conversions FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
