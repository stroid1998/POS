-- ==============================================================================
-- Migration 04: Dynamic Custom Spray Bundles & University Advisories
-- Kanwar Enterprises Agri-Retail ERP
-- Allows creating multiple variations per stage (e.g. Pink Bud 1, Pink Bud 2)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.spray_bundles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    hindi_title TEXT,
    stage TEXT NOT NULL, -- 'Pink Bud', 'Petal Fall', 'Walnut Stage', 'Post-Harvest', 'Foliar Nutrition', 'Custom'
    stage_emoji TEXT DEFAULT '🍎',
    timing TEXT,
    purpose TEXT,
    badge_color TEXT DEFAULT 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
    items JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of { keyword, defaultQty, technicalDose }
    is_factory_preset BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for rapid stage filtering
CREATE INDEX IF NOT EXISTS idx_spray_bundles_stage ON public.spray_bundles(stage);

-- RLS Policies
ALTER TABLE public.spray_bundles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read spray_bundles"
    ON public.spray_bundles FOR SELECT
    USING (true);

CREATE POLICY "Allow authenticated insert/update spray_bundles"
    ON public.spray_bundles FOR ALL
    USING (true)
    WITH CHECK (true);

-- Advisory Bulletin Table
CREATE TABLE IF NOT EXISTS public.university_advisories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'Dr. Y.S. Parmar UHF Nauni',
    severity TEXT NOT NULL DEFAULT 'INFO', -- 'INFO', 'WARNING', 'CRITICAL'
    alert_text TEXT NOT NULL,
    recommended_chemicals TEXT[] DEFAULT ARRAY[]::TEXT[],
    is_active BOOLEAN DEFAULT true,
    published_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.university_advisories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read advisories"
    ON public.university_advisories FOR SELECT
    USING (true);

CREATE POLICY "Allow authenticated manage advisories"
    ON public.university_advisories FOR ALL
    USING (true)
    WITH CHECK (true);
