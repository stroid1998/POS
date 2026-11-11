-- Fix for Supabase Dashboard "Database error creating new user"
-- When creating a user in the Supabase Dashboard, GoTrue runs as the internal Supabase auth role ('supabase_auth_admin').
-- Our trust-root and triggers must recognize 'supabase_auth_admin' as authorized platform administration.

CREATE OR REPLACE FUNCTION public.fn_protect_profile_trust_root()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql AS $$
DECLARE
    v_calling_role TEXT;
    v_jwt_role TEXT;
BEGIN
    -- Retrieve JWT claim role if called through PostgREST
    BEGIN
        v_jwt_role := current_setting('request.jwt.claims', true)::jsonb ->> 'role';
    EXCEPTION WHEN others THEN
        v_jwt_role := NULL;
    END;

    v_calling_role := COALESCE(v_jwt_role, session_user);

    -- Allow ONLY genuine platform administration roles:
    -- 'service_role' (backend API key)
    -- 'supabase_admin' (Supabase platform backend)
    -- 'supabase_auth_admin' (Supabase Auth / GoTrue user creation daemon)
    -- 'postgres' (direct database superuser / dashboard SQL editor)
    IF v_calling_role IN ('service_role', 'supabase_admin', 'supabase_auth_admin', 'postgres') 
       OR session_user IN ('service_role', 'supabase_admin', 'supabase_auth_admin', 'postgres') THEN
        RETURN NEW;
    END IF;

    -- Block non-admin clients from self-assigning owner or super_admin
    IF TG_OP = 'INSERT' THEN
        IF NEW.role IN ('owner', 'super_admin') THEN
            RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Assigning privileged roles is restricted to platform administration.'
                USING ERRCODE = '42501';
        END IF;
        RETURN NEW;
    END IF;

    -- Block non-admin clients from modifying role or tenant_id
    IF OLD.role IS DISTINCT FROM NEW.role OR OLD.tenant_id IS DISTINCT FROM NEW.tenant_id THEN
        RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Changing role or tenant assignment is restricted to platform administration.'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;
