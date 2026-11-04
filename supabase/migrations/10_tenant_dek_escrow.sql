-- ==============================================================================
-- DukaanHQ Migration 10: Zero-Knowledge Tenant DEK Cloud Escrow
-- Solves "The Cryptographic Black Hole" disaster recovery vector:
-- Allows authenticated store owners to backup/restore their encrypted DEK
-- so hardware drops or cleared browser caches never result in permanent data loss.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.tenant_dek_escrow (
    tenant_id UUID PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
    encrypted_dek TEXT NOT NULL,
    dek_iv TEXT NOT NULL,
    escrow_salt TEXT NOT NULL,
    key_check_hash TEXT NOT NULL,
    escrow_method TEXT NOT NULL DEFAULT 'OWNER_PASSPHRASE' CHECK (escrow_method IN ('OWNER_PASSPHRASE', 'RECOVERY_SECRET')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.tenant_dek_escrow ENABLE ROW LEVEL SECURITY;

-- Security Policy: Strictly gated to 'owner' role belonging to the exact tenant_id
DROP POLICY IF EXISTS "Owners can view their tenant DEK escrow" ON public.tenant_dek_escrow;
CREATE POLICY "Owners can view their tenant DEK escrow"
    ON public.tenant_dek_escrow
    FOR SELECT
    TO authenticated
    USING (
        tenant_id = (auth.jwt()->'app_metadata'->>'tenant_id')::uuid
        AND (auth.jwt()->'app_metadata'->>'user_role') = 'owner'
    );

DROP POLICY IF EXISTS "Owners can upsert their tenant DEK escrow" ON public.tenant_dek_escrow;
CREATE POLICY "Owners can upsert their tenant DEK escrow"
    ON public.tenant_dek_escrow
    FOR ALL
    TO authenticated
    USING (
        tenant_id = (auth.jwt()->'app_metadata'->>'tenant_id')::uuid
        AND (auth.jwt()->'app_metadata'->>'user_role') = 'owner'
    )
    WITH CHECK (
        tenant_id = (auth.jwt()->'app_metadata'->>'tenant_id')::uuid
        AND (auth.jwt()->'app_metadata'->>'user_role') = 'owner'
    );

-- Audit Trigger to maintain updated_at
CREATE OR REPLACE FUNCTION public.trg_set_updated_at_dek_escrow()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at_tenant_dek_escrow ON public.tenant_dek_escrow;
CREATE TRIGGER set_updated_at_tenant_dek_escrow
    BEFORE UPDATE ON public.tenant_dek_escrow
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_set_updated_at_dek_escrow();

COMMENT ON TABLE public.tenant_dek_escrow IS 'Zero-knowledge encrypted DEK backups for tenant disaster recovery (DPDP Act 2025 compliance).';
