-- ============================================================================
-- Migration 20: Go-Live Critical Fixes (Duplicate Triggers, Settlement RPC, RLS)
-- ============================================================================

-- 1. Drop legacy triggers that double-count stock decrements and khata balances
--    alongside sync_ingest_order.
DROP TRIGGER IF EXISTS trg_decrement_stock ON public.order_items;
DROP TRIGGER IF EXISTS trg_sync_khata_balance ON public.khata_ledger;

-- 2. Revoke access to legacy process_offline_order fallback
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'process_offline_order'
  ) THEN
    REVOKE ALL ON FUNCTION public.process_offline_order(jsonb) FROM PUBLIC, anon, authenticated;
  END IF;
EXCEPTION WHEN undefined_function THEN
  -- Function signature may differ or not exist; ignore safely
  NULL;
END $$;

-- 3. Idempotent Khata Settlement RPC (usable by both staff and owner)
ALTER TABLE public.khata_ledger
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_khata_ledger_tenant_idempotency
  ON public.khata_ledger (tenant_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE OR REPLACE FUNCTION public.record_khata_settlement(
  p_tenant_id UUID,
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
  v_existing_id UUID;
  v_new_balance_paise BIGINT;
BEGIN
  IF p_amount_paise IS NULL OR p_amount_paise <= 0 THEN
    RAISE EXCEPTION 'Settlement amount must be positive';
  END IF;

  IF p_idempotency_key IS NULL OR length(trim(p_idempotency_key)) = 0 THEN
    RAISE EXCEPTION 'Idempotency key is required';
  END IF;

  -- Verify caller belongs to the target tenant
  SELECT tenant_id INTO v_caller_tenant
  FROM public.profiles
  WHERE id = auth.uid();

  IF v_caller_tenant IS NULL OR v_caller_tenant <> p_tenant_id THEN
    RAISE EXCEPTION 'Unauthorized: caller does not belong to tenant %', p_tenant_id;
  END IF;

  -- Idempotency check
  SELECT id INTO v_existing_id
  FROM public.khata_ledger
  WHERE tenant_id = p_tenant_id AND idempotency_key = p_idempotency_key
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
    p_tenant_id,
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
  WHERE id = p_customer_id AND tenant_id = p_tenant_id
  RETURNING current_balance_paise INTO v_new_balance_paise;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Customer % not found in tenant %', p_customer_id, p_tenant_id;
  END IF;

  RETURN jsonb_build_object(
    'status', 'applied',
    'ledger_id', v_existing_id,
    'new_balance_paise', v_new_balance_paise,
    'idempotency_key', p_idempotency_key
  );
END;
$$;

REVOKE ALL ON FUNCTION public.record_khata_settlement(UUID, UUID, BIGINT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_khata_settlement(UUID, UUID, BIGINT, TEXT, TEXT) TO authenticated;

-- 4. Lock down RLS on crm_interactions, depot_stock_transfers, counter_high_water_marks
DO $$
DECLARE
  v_tbl TEXT;
BEGIN
  FOREACH v_tbl IN ARRAY ARRAY['crm_interactions', 'depot_stock_transfers', 'counter_high_water_marks']
  LOOP
    IF to_regclass('public.' || v_tbl) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_tbl);

      -- Drop any permissive legacy policies if they exist
      EXECUTE format('DROP POLICY IF EXISTS "Allow anonymous read" ON public.%I', v_tbl);
      EXECUTE format('DROP POLICY IF EXISTS "Allow all for authenticated" ON public.%I', v_tbl);
      EXECUTE format('DROP POLICY IF EXISTS "tenant_isolation_policy" ON public.%I', v_tbl);

      -- Create strict tenant-scoped policy
      EXECUTE format(
        'CREATE POLICY "tenant_isolation_policy" ON public.%I
         FOR ALL TO authenticated
         USING (
           tenant_id = (SELECT tenant_id FROM public.profiles WHERE id = auth.uid())
         )
         WITH CHECK (
           tenant_id = (SELECT tenant_id FROM public.profiles WHERE id = auth.uid())
         )',
        v_tbl
      );
    END IF;
  END LOOP;
END $$;
