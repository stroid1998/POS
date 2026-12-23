-- ============================================================================
-- Migration 22: Ensure orders.updated_at exists for void/return sync updates
-- ============================================================================

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();
