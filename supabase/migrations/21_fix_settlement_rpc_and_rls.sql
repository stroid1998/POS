-- ============================================================================
-- Migration 21: Fix record_khata_settlement signature & drop open RLS policies
-- ============================================================================

-- 1. Drop old 5-argument signature to avoid overload ambiguity
DROP FUNCTION IF EXISTS public.record_khata_settlement(UUID, UUID, BIGINT, TEXT, TEXT);

-- 2. Recreate record_khata_settlement deriving tenant_id from caller's profile
--    and requiring an active user with an allowed role.
CREATE OR REPLACE FUNCTION public.record_khata_settlement(
  p_customer_id UUID,
  p_amount_paise BIGINT,
  p_idempotency_key TEXT,
  p_notes TEXT DEFAULT 'Counter Settlement'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_tenant UUID;
  v_caller_role TEXT;
  v_caller_active BOOLEAN;
  v_existing_id UUID;
  v_new_balance_paise BIGINT;
BEGIN
  IF p_amount_paise IS NULL OR p_amount_paise <= 0 THEN
    RAISE EXCEPTION 'Settlement amount must be positive';
  END IF;

  IF p_idempotency_key IS NULL OR length(trim(p_idempotency_key)) = 0 THEN
    RAISE EXCEPTION 'Idempotency key is required';
  END IF;

  -- Derive tenant_id, role, and active status from caller's profile
  SELECT tenant_id, role, COALESCE(is_active, true)
  INTO v_caller_tenant, v_caller_role, v_caller_active
  FROM public.profiles
  WHERE id = auth.uid();

  IF v_caller_tenant IS NULL OR NOT v_caller_active THEN
    RAISE EXCEPTION 'Unauthorized: inactive or missing profile';
  END IF;

  IF v_caller_role NOT IN ('owner', 'manager', 'staff', 'super_admin') THEN
    RAISE EXCEPTION 'Unauthorized: role % cannot record settlements', v_caller_role;
  END IF;

  -- Idempotency check
  SELECT id INTO v_existing_id
  FROM public.khata_ledger
  WHERE tenant_id = v_caller_tenant AND idempotency_key = p_idempotency_key
  LIMIT 1;

  IF v_existing_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'status', 'already_applied',
      'ledger_id', v_existing_id,
      'idempotency_key', p_idempotency_key
    );
  END IF;

  -- Insert ledger entry
  INSERT INTO public.khata_ledger (
    tenant_id,
    customer_id,
    amount,
    entry_type,
    notes,
    idempotency_key
  ) VALUES (
    v_caller_tenant,
    p_customer_id,
    (p_amount_paise / 100.0),
    'CREDIT_PAYMENT',
    COALESCE(p_notes, 'Counter Settlement'),
    p_idempotency_key
  )
  RETURNING id INTO v_existing_id;

  -- Atomically update both paise and rupee balance columns
  UPDATE public.customers
  SET
    current_balance_paise = COALESCE(current_balance_paise, 0) - p_amount_paise,
    current_balance = (COALESCE(current_balance_paise, 0) - p_amount_paise) / 100.0
  WHERE id = p_customer_id AND tenant_id = v_caller_tenant
  RETURNING current_balance_paise INTO v_new_balance_paise;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Customer % not found in tenant %', p_customer_id, v_caller_tenant;
  END IF;

  RETURN jsonb_build_object(
    'status', 'applied',
    'ledger_id', v_existing_id,
    'new_balance_paise', v_new_balance_paise,
    'idempotency_key', p_idempotency_key
  );
END;
$$;

REVOKE ALL ON FUNCTION public.record_khata_settlement(UUID, BIGINT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_khata_settlement(UUID, BIGINT, TEXT, TEXT) TO authenticated;

-- 3. Drop the exact legacy open policies on crm_interactions and depot_stock_transfers (if tables exist)
DO $$
BEGIN
  IF to_regclass('public.crm_interactions') IS NOT NULL THEN
    DROP POLICY IF EXISTS "Anon read access on crm_interactions" ON public.crm_interactions;
    DROP POLICY IF EXISTS "Authenticated users full access on crm_interactions" ON public.crm_interactions;
  END IF;

  IF to_regclass('public.depot_stock_transfers') IS NOT NULL THEN
    DROP POLICY IF EXISTS "Anon read access on stock_movements" ON public.depot_stock_transfers;
    DROP POLICY IF EXISTS "Authenticated users full access on stock_movements" ON public.depot_stock_transfers;
  END IF;
END $$;
