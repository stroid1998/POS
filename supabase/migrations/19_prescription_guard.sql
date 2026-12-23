-- ============================================================================
-- Migration 19: Server-Side Prescription Guard (Named Authorized Prescribers)
-- Only explicitly authorized staff in authorized_prescribers can write
-- prescriptions, and prescribed_by is always set server-side via auth.uid().
-- ============================================================================

BEGIN;

-- 1. Authorized Prescribers table (per-tenant named staff)
CREATE TABLE IF NOT EXISTS public.authorized_prescribers (
    tenant_id UUID NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    granted_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (tenant_id, user_id)
);

ALTER TABLE public.authorized_prescribers ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'authorized_prescribers'
          AND policyname = 'authorized_prescribers_staff_select'
    ) THEN
        CREATE POLICY authorized_prescribers_staff_select ON public.authorized_prescribers
            FOR SELECT
            USING (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin', 'staff', 'manager')
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'authorized_prescribers'
          AND policyname = 'authorized_prescribers_admin_manage'
    ) THEN
        CREATE POLICY authorized_prescribers_admin_manage ON public.authorized_prescribers
            FOR ALL
            USING (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin')
            )
            WITH CHECK (
                tenant_id = (SELECT public.current_tenant_id())
                AND (SELECT public.current_user_role()) IN ('owner', 'admin')
            );
    END IF;
END $$;

-- 2. Trigger function to enforce prescription authorization & server-side prescribed_by
CREATE OR REPLACE FUNCTION public.enforce_advisory_prescription_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_prescribing BOOLEAN := FALSE;
    v_is_authorized BOOLEAN := FALSE;
BEGIN
    IF TG_OP = 'INSERT' THEN
        v_is_prescribing := (
            NEW.shop_prescription IS NOT NULL
            OR jsonb_array_length(COALESCE(NEW.recommended_products, '[]'::jsonb)) > 0
            OR NEW.status IN ('PRESCRIBED', 'RESOLVED')
        );
    ELSIF TG_OP = 'UPDATE' THEN
        v_is_prescribing := (
            NEW.shop_prescription IS DISTINCT FROM OLD.shop_prescription
            OR NEW.recommended_products IS DISTINCT FROM OLD.recommended_products
            OR (NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('PRESCRIBED', 'RESOLVED'))
        );
    END IF;

    IF v_is_prescribing THEN
        SELECT EXISTS (
            SELECT 1
            FROM public.authorized_prescribers ap
            WHERE ap.tenant_id = NEW.tenant_id
              AND ap.user_id = auth.uid()
        ) INTO v_is_authorized;

        IF NOT v_is_authorized THEN
            RAISE EXCEPTION 'Unauthorized: user % is not an authorized prescriber for tenant %',
                auth.uid(), NEW.tenant_id
                USING ERRCODE = '42501';
        END IF;

        -- Always set prescribed_by on the server
        NEW.prescribed_by := auth.uid();
    ELSIF TG_OP = 'UPDATE' THEN
        -- Prevent client spoofing of prescribed_by on non-prescribing updates
        NEW.prescribed_by := OLD.prescribed_by;
    ELSE
        -- Prevent client spoofing of prescribed_by on non-prescribing inserts
        NEW.prescribed_by := NULL;
    END IF;

    RETURN NEW;
END;
$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgname = 'trg_advisory_tickets_prescription_guard'
    ) THEN
        CREATE TRIGGER trg_advisory_tickets_prescription_guard
            BEFORE INSERT OR UPDATE ON public.advisory_tickets
            FOR EACH ROW
            EXECUTE FUNCTION public.enforce_advisory_prescription_guard();
    END IF;
END $$;

COMMIT;
