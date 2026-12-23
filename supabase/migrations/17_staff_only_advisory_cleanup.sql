-- ============================================================================
-- Migration 17: Staff-Only Advisory Cleanup & PDF Bucket Support
-- Removes dormant farmer RLS policies, current_customer_id(), and updates
-- farmer_input_timeline_v to staff-only. Leaves staff policies intact.
-- ============================================================================

-- 1. Drop farmer RLS policies on the 5 advisory/orchard tables
DROP POLICY IF EXISTS orchard_blocks_farmer_select ON public.orchard_blocks;

DROP POLICY IF EXISTS orchard_exception_trees_farmer_select ON public.orchard_exception_trees;
DROP POLICY IF EXISTS orchard_exception_trees_farmer_insert ON public.orchard_exception_trees;
DROP POLICY IF EXISTS orchard_exception_trees_farmer_update ON public.orchard_exception_trees;

DROP POLICY IF EXISTS soil_tests_farmer_select ON public.soil_tests;

DROP POLICY IF EXISTS advisory_tickets_farmer_select ON public.advisory_tickets;
DROP POLICY IF EXISTS advisory_tickets_farmer_insert ON public.advisory_tickets;
DROP POLICY IF EXISTS advisory_tickets_farmer_update ON public.advisory_tickets;

DROP POLICY IF EXISTS harvest_pipeline_farmer_select ON public.harvest_pipeline;

-- 2. Drop farmer storage policies on advisory-photos
DROP POLICY IF EXISTS advisory_photos_farmer_select ON storage.objects;
DROP POLICY IF EXISTS advisory_photos_farmer_insert ON storage.objects;

-- 3. Rewrite farmer_input_timeline_v as staff-only (SECURITY INVOKER)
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
  AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager');

-- 4. Drop current_customer_id() helper now that no policy or view references it
DROP FUNCTION IF EXISTS public.current_customer_id();

-- 5. Allow PDF uploads (soil test reports) in advisory-photos bucket
UPDATE storage.buckets
SET allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
WHERE id = 'advisory-photos';
