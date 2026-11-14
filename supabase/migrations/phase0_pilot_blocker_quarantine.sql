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
