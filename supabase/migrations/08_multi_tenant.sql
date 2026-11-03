-- ==============================================================================
-- MULTI-TENANT ARCHITECTURE MIGRATION (PHASE 1)
-- Safe, Non-Destructive Addition of Tenants and Tenant Isolation
-- ==============================================================================

-- 1. Create Tenants Table
CREATE TABLE IF NOT EXISTS public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    business_name TEXT NOT NULL,
    tagline TEXT DEFAULT '',
    sector TEXT DEFAULT 'general', -- 'general', 'agri', 'pharmacy', 'garments', etc.
    logo_url TEXT,
    
    -- Theme configuration
    theme JSONB NOT NULL DEFAULT '{
        "primary": "#16a34a",
        "primary_dark": "#15803d",
        "primary_light": "#dcfce7",
        "accent": "#0e525b"
    }'::jsonb,
    
    -- Custom domain terms/labels
    labels JSONB NOT NULL DEFAULT '{
        "customer": "Customer",
        "ledger": "Credit Book",
        "product": "Products & Stock",
        "pos": "Billing Counter"
    }'::jsonb,
    
    -- Active application modules
    features JSONB NOT NULL DEFAULT '{
        "POS": true,
        "KHATA_LEDGER": true,
        "INVENTORY": true,
        "PURCHASES": true,
        "AUDIT": true,
        "CRM": false,
        "ONLINE_STORE": false,
        "MARKETING": false,
        "FINANCE": false,
        "WAREHOUSE": false,
        "PURCHASE_PLANNING": false,
        "FIELD_SALES": false,
        "DELIVERY": false,
        "BI_DASHBOARD": false,
        "HELP_DESK": false,
        "PUBLIC_API": false
    }'::jsonb,
    
    -- Physical & tax profile for receipts
    store_settings JSONB NOT NULL DEFAULT '{
        "address": "",
        "phone": "",
        "email": "",
        "gstin": "",
        "license_no": "",
        "upi_vpa": "",
        "invoice_prefix": "INV/25-26",
        "default_paper_width": "80mm",
        "terms_and_conditions": "Thank you for your business!"
    }'::jsonb,
    
    plan TEXT NOT NULL DEFAULT 'starter', -- 'starter', 'pro', 'enterprise'
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tenants_slug ON public.tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_active ON public.tenants(is_active);

-- 2. Insert Default Anchor Tenant for Existing Kanwar Enterprises
INSERT INTO public.tenants (
    id,
    slug,
    business_name,
    tagline,
    sector,
    theme,
    labels,
    features,
    store_settings
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'kanwar',
    'Kanwar Enterprises',
    'Apple Orchard Inputs & Agro-Retail Hub',
    'agri',
    '{
        "primary": "#16a34a",
        "primary_dark": "#15803d",
        "primary_light": "#dcfce7",
        "accent": "#0e525b"
    }'::jsonb,
    '{
        "customer": "Farmer",
        "ledger": "Khata Ledger",
        "product": "Pesticides & Inputs",
        "pos": "Cashier POS"
    }'::jsonb,
    '{
        "POS": true,
        "KHATA_LEDGER": true,
        "INVENTORY": true,
        "PURCHASES": true,
        "AUDIT": true,
        "CRM": true,
        "ONLINE_STORE": true,
        "MARKETING": true,
        "FINANCE": true,
        "WAREHOUSE": true,
        "PURCHASE_PLANNING": true,
        "FIELD_SALES": true,
        "DELIVERY": true,
        "BI_DASHBOARD": true,
        "HELP_DESK": true,
        "PUBLIC_API": true
    }'::jsonb,
    '{
        "address": "Shali Bazar, Theog, Shimla, Himachal Pradesh, 171212",
        "phone": "8219740484",
        "email": "kanwarenterprises.theog@gmail.com",
        "gstin": "02AYPPS3238K1Z2",
        "license_no": "HP-AGRO-LIC-2024-8841",
        "upi_vpa": "8219740484@okbizaxis",
        "bank_name": "UCO Bank, THEOG",
        "bank_account_no": "13290500010156",
        "bank_ifsc": "UCBA0001329",
        "bank_account_holder": "Kanwar Enterprises",
        "invoice_prefix": "KE/SL/25-26",
        "default_paper_width": "80mm",
        "terms_and_conditions": "Thanks for doing business with us!"
    }'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 3. Safely Append 'super_admin' to user_role enum
DO $$ BEGIN
    ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'super_admin';
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 4. Add tenant_id to Profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id);
CREATE INDEX IF NOT EXISTS idx_profiles_tenant_id ON public.profiles(tenant_id);

-- Attach existing profiles to default Kanwar tenant
UPDATE public.profiles
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id IS NULL;

-- 5. Add tenant_id to all transactional and catalog tables with default fallback
DO $$ 
DECLARE 
    t TEXT;
    target_tables TEXT[] := ARRAY[
        'products', 'customers', 'orders', 'order_items', 'khata_ledger', 
        'suppliers', 'purchase_bills', 'spray_bundles', 'university_advisories',
        'expenses', 'credit_notes', 'estimates', 'leads', 'crm_interactions',
        'loyalty_points', 'discount_codes', 'warehouses', 'stock_movements',
        'accounts', 'journal_entries', 'support_tickets'
    ];
BEGIN
    FOREACH t IN ARRAY target_tables LOOP
        IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = t) THEN
            EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) DEFAULT ''00000000-0000-0000-0000-000000000001''', t);
            EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I(tenant_id)', 'idx_' || t || '_tenant_id', t);
        END IF;
    END LOOP;
END $$;
