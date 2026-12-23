-- ============================================================================
-- Migration 15: Farmer Advisory & Orchard Module
-- Idempotent, strictly non-destructive extension for multi-tenant Agri-POS/ERP
-- ============================================================================

-- 1. Helper Function: current_customer_id()
-- Extracts customer_id from JWT app_metadata for farmer RLS isolation
CREATE OR REPLACE FUNCTION public.current_customer_id()
RETURNS UUID
LANGUAGE sql
STABLE
AS $$
    SELECT (auth.jwt() -> 'app_metadata' ->> 'customer_id')::uuid;
$$;

-- ============================================================================
-- 2. New Tables (all scoped by tenant_id and customer_id -> customers(id))
-- ============================================================================

-- 2.1 Orchard Blocks
CREATE TABLE IF NOT EXISTS public.orchard_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    customer_id UUID NOT NULL REFERENCES public.customers(id),
    name TEXT NOT NULL,
    crop TEXT NOT NULL DEFAULT 'Apple',
    variety TEXT,
    rootstock TEXT,
    tree_count INTEGER CHECK (tree_count IS NULL OR tree_count >= 0),
    elevation_ft INTEGER,
    area_bigha NUMERIC(10,2) CHECK (area_bigha IS NULL OR area_bigha >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.2 Orchard Exception Trees
CREATE TABLE IF NOT EXISTS public.orchard_exception_trees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    block_id UUID NOT NULL REFERENCES public.orchard_blocks(id),
    customer_id UUID NOT NULL REFERENCES public.customers(id),
    tree_label TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('DEFICIENCY', 'DISEASED', 'DEAD_GAP', 'REPLANTED')),
    notes TEXT,
    photo_url TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.3 Soil Tests
CREATE TABLE IF NOT EXISTS public.soil_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    customer_id UUID NOT NULL REFERENCES public.customers(id),
    block_id UUID REFERENCES public.orchard_blocks(id),
    test_date DATE NOT NULL,
    ph_level NUMERIC(4,2),
    organic_carbon NUMERIC(5,2),
    nitrogen_status TEXT,
    phosphorus_status TEXT,
    potassium_status TEXT,
    micronutrient_notes TEXT,
    shop_recommendation TEXT,
    report_pdf_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.4 Advisory Tickets
CREATE TABLE IF NOT EXISTS public.advisory_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    customer_id UUID NOT NULL REFERENCES public.customers(id),
    block_id UUID REFERENCES public.orchard_blocks(id),
    client_ticket_id UUID NOT NULL UNIQUE,
    issue_category TEXT NOT NULL CHECK (issue_category IN ('DISEASE', 'PEST', 'DEFICIENCY', 'WEATHER_DAMAGE', 'OTHER')),
    farmer_notes TEXT,
    photo_url TEXT,
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'PRESCRIBED', 'RESOLVED')),
    shop_prescription TEXT,
    recommended_products JSONB NOT NULL DEFAULT '[]'::jsonb,
    prescribed_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.5 Harvest Pipeline
CREATE TABLE IF NOT EXISTS public.harvest_pipeline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    customer_id UUID NOT NULL REFERENCES public.customers(id),
    block_id UUID NOT NULL REFERENCES public.orchard_blocks(id),
    season_year INTEGER NOT NULL,
    expected_harvest_date DATE,
    estimated_crates INTEGER CHECK (estimated_crates IS NULL OR estimated_crates >= 0),
    estimated_grade TEXT,
    procurement_status TEXT NOT NULL DEFAULT 'MONITORING' CHECK (procurement_status IN ('MONITORING', 'READY_FOR_INSPECTION', 'PURCHASED')),
    notes TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. B-Tree Indexes on (tenant_id, customer_id) & Row Level Security (RLS)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_orchard_blocks_tenant_customer
    ON public.orchard_blocks (tenant_id, customer_id);

CREATE INDEX IF NOT EXISTS idx_orchard_exception_trees_tenant_customer
    ON public.orchard_exception_trees (tenant_id, customer_id);

CREATE INDEX IF NOT EXISTS idx_soil_tests_tenant_customer
    ON public.soil_tests (tenant_id, customer_id);

CREATE INDEX IF NOT EXISTS idx_advisory_tickets_tenant_customer
    ON public.advisory_tickets (tenant_id, customer_id);

CREATE INDEX IF NOT EXISTS idx_harvest_pipeline_tenant_customer
    ON public.harvest_pipeline (tenant_id, customer_id);

-- Enable RLS on all 5 tables
ALTER TABLE public.orchard_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orchard_exception_trees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soil_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advisory_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.harvest_pipeline ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies
DO $$
BEGIN
    -- ------------------------------------------------------------------------
    -- orchard_blocks
    -- ------------------------------------------------------------------------
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'orchard_blocks'
          AND policyname = 'orchard_blocks_staff_all'
    ) THEN
        CREATE POLICY orchard_blocks_staff_all ON public.orchard_blocks
            FOR ALL
            USING (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            )
            WITH CHECK (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'orchard_blocks'
          AND policyname = 'orchard_blocks_farmer_select'
    ) THEN
        CREATE POLICY orchard_blocks_farmer_select ON public.orchard_blocks
            FOR SELECT
            USING (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            );
    END IF;

    -- ------------------------------------------------------------------------
    -- orchard_exception_trees
    -- ------------------------------------------------------------------------
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'orchard_exception_trees'
          AND policyname = 'orchard_exception_trees_staff_all'
    ) THEN
        CREATE POLICY orchard_exception_trees_staff_all ON public.orchard_exception_trees
            FOR ALL
            USING (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            )
            WITH CHECK (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'orchard_exception_trees'
          AND policyname = 'orchard_exception_trees_farmer_select'
    ) THEN
        CREATE POLICY orchard_exception_trees_farmer_select ON public.orchard_exception_trees
            FOR SELECT
            USING (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'orchard_exception_trees'
          AND policyname = 'orchard_exception_trees_farmer_insert'
    ) THEN
        CREATE POLICY orchard_exception_trees_farmer_insert ON public.orchard_exception_trees
            FOR INSERT
            WITH CHECK (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'orchard_exception_trees'
          AND policyname = 'orchard_exception_trees_farmer_update'
    ) THEN
        CREATE POLICY orchard_exception_trees_farmer_update ON public.orchard_exception_trees
            FOR UPDATE
            USING (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            )
            WITH CHECK (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            );
    END IF;

    -- ------------------------------------------------------------------------
    -- soil_tests
    -- ------------------------------------------------------------------------
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'soil_tests'
          AND policyname = 'soil_tests_staff_all'
    ) THEN
        CREATE POLICY soil_tests_staff_all ON public.soil_tests
            FOR ALL
            USING (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            )
            WITH CHECK (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'soil_tests'
          AND policyname = 'soil_tests_farmer_select'
    ) THEN
        CREATE POLICY soil_tests_farmer_select ON public.soil_tests
            FOR SELECT
            USING (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            );
    END IF;

    -- ------------------------------------------------------------------------
    -- advisory_tickets
    -- ------------------------------------------------------------------------
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'advisory_tickets'
          AND policyname = 'advisory_tickets_staff_all'
    ) THEN
        CREATE POLICY advisory_tickets_staff_all ON public.advisory_tickets
            FOR ALL
            USING (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            )
            WITH CHECK (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'advisory_tickets'
          AND policyname = 'advisory_tickets_farmer_select'
    ) THEN
        CREATE POLICY advisory_tickets_farmer_select ON public.advisory_tickets
            FOR SELECT
            USING (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'advisory_tickets'
          AND policyname = 'advisory_tickets_farmer_insert'
    ) THEN
        CREATE POLICY advisory_tickets_farmer_insert ON public.advisory_tickets
            FOR INSERT
            WITH CHECK (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'advisory_tickets'
          AND policyname = 'advisory_tickets_farmer_update'
    ) THEN
        CREATE POLICY advisory_tickets_farmer_update ON public.advisory_tickets
            FOR UPDATE
            USING (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            )
            WITH CHECK (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            );
    END IF;

    -- ------------------------------------------------------------------------
    -- harvest_pipeline
    -- ------------------------------------------------------------------------
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'harvest_pipeline'
          AND policyname = 'harvest_pipeline_staff_all'
    ) THEN
        CREATE POLICY harvest_pipeline_staff_all ON public.harvest_pipeline
            FOR ALL
            USING (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            )
            WITH CHECK (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'harvest_pipeline'
          AND policyname = 'harvest_pipeline_farmer_select'
    ) THEN
        CREATE POLICY harvest_pipeline_farmer_select ON public.harvest_pipeline
            FOR SELECT
            USING (
                (SELECT public.current_user_role()) = 'farmer'
                AND tenant_id = (SELECT public.current_tenant_id())
                AND customer_id = (SELECT public.current_customer_id())
            );
    END IF;
END $$;

-- ============================================================================
-- 4. Private Supabase Storage Bucket: advisory-photos
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('advisory-photos', 'advisory-photos', FALSE)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
    -- Farmers can view photos only inside their own {tenant_id}/{customer_id}/ folder
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'storage' AND tablename = 'objects'
          AND policyname = 'advisory_photos_farmer_select'
    ) THEN
        CREATE POLICY advisory_photos_farmer_select ON storage.objects
            FOR SELECT
            USING (
                bucket_id = 'advisory-photos'
                AND (SELECT public.current_user_role()) = 'farmer'
                AND (storage.foldername(name))[1] = (SELECT public.current_tenant_id())::text
                AND (storage.foldername(name))[2] = (SELECT public.current_customer_id())::text
            );
    END IF;

    -- Farmers can upload photos only inside their own {tenant_id}/{customer_id}/ folder
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'storage' AND tablename = 'objects'
          AND policyname = 'advisory_photos_farmer_insert'
    ) THEN
        CREATE POLICY advisory_photos_farmer_insert ON storage.objects
            FOR INSERT
            WITH CHECK (
                bucket_id = 'advisory-photos'
                AND (SELECT public.current_user_role()) = 'farmer'
                AND (storage.foldername(name))[1] = (SELECT public.current_tenant_id())::text
                AND (storage.foldername(name))[2] = (SELECT public.current_customer_id())::text
            );
    END IF;

    -- Shop staff can view/upload photos within their tenant folder
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'storage' AND tablename = 'objects'
          AND policyname = 'advisory_photos_staff_all'
    ) THEN
        CREATE POLICY advisory_photos_staff_all ON storage.objects
            FOR ALL
            USING (
                bucket_id = 'advisory-photos'
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
                AND (storage.foldername(name))[1] = (SELECT public.current_tenant_id())::text
            )
            WITH CHECK (
                bucket_id = 'advisory-photos'
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
                AND (storage.foldername(name))[1] = (SELECT public.current_tenant_id())::text
            );
    END IF;
END $$;

-- ============================================================================
-- 5. Read-Only Purchase Timeline View (SECURITY INVOKER)
-- ============================================================================

CREATE OR REPLACE VIEW public.farmer_input_timeline_v
WITH (security_invoker = true) AS
SELECT
    oi.id AS order_item_id,
    o.id AS order_id,
    o.tenant_id,
    o.customer_id,
    o.created_at AS purchase_date,
    p.name AS product_name,
    oi.quantity,
    p.unit_measure::text AS unit,
    oi.total_amount
FROM public.orders o
JOIN public.order_items oi ON oi.order_id = o.id
JOIN public.products p ON p.id = oi.product_id
WHERE o.tenant_id = (SELECT public.current_tenant_id())
  AND (
      (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
      OR (
          (SELECT public.current_user_role()) = 'farmer'
          AND o.customer_id = (SELECT public.current_customer_id())
      )
  );
