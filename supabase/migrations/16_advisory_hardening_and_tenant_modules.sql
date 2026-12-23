-- ============================================================================
-- Migration 16: Advisory & Orchard Hardening + Tenant Sector Module Flags
-- Idempotent, strictly non-destructive
-- ============================================================================

-- 1. Automatic updated_at Trigger Function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgname = 'trg_orchard_exception_trees_updated_at'
    ) THEN
        CREATE TRIGGER trg_orchard_exception_trees_updated_at
            BEFORE UPDATE ON public.orchard_exception_trees
            FOR EACH ROW
            EXECUTE FUNCTION public.set_updated_at();
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgname = 'trg_advisory_tickets_updated_at'
    ) THEN
        CREATE TRIGGER trg_advisory_tickets_updated_at
            BEFORE UPDATE ON public.advisory_tickets
            FOR EACH ROW
            EXECUTE FUNCTION public.set_updated_at();
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgname = 'trg_harvest_pipeline_updated_at'
    ) THEN
        CREATE TRIGGER trg_harvest_pipeline_updated_at
            BEFORE UPDATE ON public.harvest_pipeline
            FOR EACH ROW
            EXECUTE FUNCTION public.set_updated_at();
    END IF;
END $$;

-- 2. Validate recommended_products is always a JSONB array
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_advisory_tickets_recommended_products_array'
    ) THEN
        ALTER TABLE public.advisory_tickets
            ADD CONSTRAINT chk_advisory_tickets_recommended_products_array
            CHECK (jsonb_typeof(recommended_products) = 'array');
    END IF;
END $$;

-- 3. Enforce 5 MB max file size and image-only MIME types on advisory-photos
UPDATE storage.buckets
SET
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id = 'advisory-photos';

-- 4. Enable AGRI_ADVISORY & ORCHARD_MANAGEMENT flags for agri-sector tenants
UPDATE public.tenants
SET features = features || '{"AGRI_ADVISORY": true, "ORCHARD_MANAGEMENT": true}'::jsonb
WHERE sector = 'agri'
  AND (
      NOT (features ? 'AGRI_ADVISORY')
      OR NOT (features ? 'ORCHARD_MANAGEMENT')
  );
