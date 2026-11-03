-- ==============================================================================
-- DUKAANHQ MULTI-TENANT SAAS P1 ARCHITECTURAL & RLS TEST SUITE (pgTAP)
-- File: supabase/tests/database/01_saas_multi_tenant_p1.test.sql
-- Description:
--   Comprehensive database regression tests verifying all Phase 1 (P1) invariants
--   with real role-switching (SET LOCAL ROLE authenticated + request.jwt.claims):
--   - Dynamic Indian Financial Year Calculation & Rule 46 Length Constraints
--   - Offline Counter High-Water Mark Handshake (get_or_init_counter_high_water_mark)
--   - Profile Trust Root Defense (service_role only; self-promotion & 2nd owner blocked)
--   - Tenant Plan & Quota Tamper Defense
--   - Hard Seat Quota Trigger with Concurrency Row Lock & Owner Exemption
--   - Real RLS Cross-Tenant Isolation (Tenant A Cashier querying Tenant B returns 0 rows)
--   - Real RLS Wholesale Cost Privacy (Cashier gets 0 rows, Owner gets costing data)
--   - Immutability of Orders, Khata Ledger, and Stock Movements
--   - Custom Access Token Hook Claims (super_admin & store owner)
--   - Atomic sync_ingest_order RPC (Idempotency ACK, Clock Skew Audit, & Offline Immunity)
--   - Section 34(2) CGST Act Credit Note Statutory Deadline Enforcement
-- ==============================================================================

BEGIN;

-- 1. Activate pgTAP extension FIRST before calling plan()
CREATE EXTENSION IF NOT EXISTS pgtap;

-- 2. Declare exact plan count (25 assertions)
SELECT plan(25);

-- ------------------------------------------------------------------------------
-- FIXTURES SETUP (Superuser setup context)
-- ------------------------------------------------------------------------------

-- Mock Tenant A (Starter Tier - Max 2 staff)
INSERT INTO public.tenants (id, business_name, subdomain, slug, plan, max_staff, subscription_status, is_active, invoice_prefix)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'Kanwar Enterprises (Test A)',
    'kanwar-test',
    'kanwar-test',
    'starter',
    2,
    'active',
    true,
    'K1'
) ON CONFLICT (id) DO UPDATE SET max_staff = 2, subscription_status = 'active';

-- Mock Tenant B (Isolated Store)
INSERT INTO public.tenants (id, business_name, subdomain, slug, plan, max_staff, subscription_status, is_active, invoice_prefix)
VALUES (
    '22222222-2222-2222-2222-222222222222',
    'Himachal Agri Depot (Test B)',
    'himachal-agri',
    'himachal-agri',
    'starter',
    2,
    'active',
    true,
    'H1'
) ON CONFLICT (id) DO UPDATE SET max_staff = 2, subscription_status = 'active';

-- ------------------------------------------------------------------------------
-- TEST 1 & 2: Dynamic Indian Financial Year Function (IST Asia/Kolkata)
-- ------------------------------------------------------------------------------

SELECT is(
    public.calculate_indian_financial_year('2026-03-31 23:59:00+05:30'::timestamptz),
    '2526',
    'TEST 1: 31st March 2026 at 23:59 IST belongs to FY 2025-2026 (2526)'
);

SELECT is(
    public.calculate_indian_financial_year('2026-04-01 00:01:00+05:30'::timestamptz),
    '2627',
    'TEST 2: 1st April 2026 at 00:01 IST rolls over to FY 2026-2027 (2627)'
);

-- ------------------------------------------------------------------------------
-- TEST 3: Offline Counter High-Water Mark Handshake
-- ------------------------------------------------------------------------------

SELECT is(
    public.get_or_init_counter_high_water_mark(
        '11111111-1111-1111-1111-111111111111',
        'K1',
        '2627'
    ),
    0::BIGINT,
    'TEST 3: get_or_init_counter_high_water_mark initializes brand-new counter to sequence 0'
);

-- ------------------------------------------------------------------------------
-- TEST 4 & 5: Rule 46 Invoice Length Constraints
-- ------------------------------------------------------------------------------

SELECT lives_ok(
    $$
    INSERT INTO public.orders (
        id, tenant_id, financial_year, invoice_no, client_order_id,
        subtotal_paise, net_amount_paise, payment_mode, created_at
    ) VALUES (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        '11111111-1111-1111-1111-111111111111',
        '2627',
        'K1/2627/000001',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        1500000,
        1500000,
        'CASH',
        NOW()
    );
    $$,
    'TEST 4: Valid 14-character invoice number (K1/2627/000001) conforms to Rule 46'
);

SELECT throws_ok(
    $$
    INSERT INTO public.orders (
        id, tenant_id, financial_year, invoice_no, client_order_id,
        subtotal_paise, net_amount_paise, payment_mode, created_at
    ) VALUES (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab',
        '11111111-1111-1111-1111-111111111111',
        '2627',
        'KNW-COUNTER1-2627-000001', -- 24 chars (violates Rule 46 <= 16 chars)
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc',
        1500000,
        1500000,
        'CASH',
        NOW()
    );
    $$,
    '23514', -- check_violation
    NULL,
    'TEST 5: Orders table rejects invoice numbers exceeding statutory 16-character cap'
);

-- ------------------------------------------------------------------------------
-- TEST 6: Composite Uniqueness Constraint (tenant_id, financial_year, invoice_no)
-- ------------------------------------------------------------------------------

SELECT throws_ok(
    $$
    INSERT INTO public.orders (
        id, tenant_id, financial_year, invoice_no, client_order_id,
        subtotal_paise, net_amount_paise, payment_mode, created_at
    ) VALUES (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaad',
        '11111111-1111-1111-1111-111111111111',
        '2627',
        'K1/2627/000001', -- Duplicate in same FY
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd',
        1500000,
        1500000,
        'CASH',
        NOW()
    );
    $$,
    '23505', -- unique_violation
    NULL,
    'TEST 6: Composite unique constraint uq_tenant_fy_invoice blocks duplicate invoice number'
);

-- ------------------------------------------------------------------------------
-- TEST 7, 8 & 9: Profile Trust Root Protection (TEN-08)
-- ------------------------------------------------------------------------------

-- Seed Tenant A Owner profile
INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
VALUES (
    '33333333-3333-3333-3333-333333333333',
    '11111111-1111-1111-1111-111111111111',
    'owner',
    'Sardar Kanwar (Owner)',
    true
) ON CONFLICT (id) DO NOTHING;

-- Seed Tenant A Staff profile
INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
VALUES (
    '44444444-4444-4444-4444-444444444444',
    '11111111-1111-1111-1111-111111111111',
    'cashier',
    'Ramesh Cashier',
    true
) ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
    VALUES (
        '55555555-5555-5555-5555-555555555555',
        '11111111-1111-1111-1111-111111111111',
        'owner',
        'Rival Owner (Second Owner Attempt)',
        true
    );
    $$,
    '23505', -- unique_violation via uq_one_owner_per_tenant
    NULL,
    'TEST 7: Unique partial index uq_one_owner_per_tenant prevents registering second owner'
);

SELECT throws_ok(
    $$
    UPDATE public.profiles 
    SET role = 'owner' 
    WHERE id = '44444444-4444-4444-4444-444444444444';
    $$,
    '42501', -- privilege_escalation_blocked via fn_protect_profile_trust_root
    NULL,
    'TEST 8: Trigger trg_protect_profile_trust_root blocks self-escalation from cashier to owner'
);

SELECT throws_ok(
    $$
    UPDATE public.profiles 
    SET tenant_id = '22222222-2222-2222-2222-222222222222' 
    WHERE id = '44444444-4444-4444-4444-444444444444';
    $$,
    '42501',
    NULL,
    'TEST 9: Trigger trg_protect_profile_trust_root blocks moving profile to another tenant'
);

-- ------------------------------------------------------------------------------
-- TEST 10 & 11: Hard Seat Quota Trigger with Concurrency Lock (QTA-01, QTA-02)
-- ------------------------------------------------------------------------------

-- Insert 2nd active staff (reaching 2/2 allowed on Starter plan)
SELECT lives_ok(
    $$
    INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
    VALUES (
        '66666666-6666-6666-6666-666666666666',
        '11111111-1111-1111-1111-111111111111',
        'cashier',
        'Suresh Staff 2',
        true
    );
    $$,
    'TEST 10: Adding 2nd staff succeeds within Starter tier (2 staff allowed, owner exempt)'
);

-- Attempt inserting 3rd staff member (should breach quota limit)
SELECT throws_ok(
    $$
    INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
    VALUES (
        '77777777-7777-7777-7777-777777777777',
        '11111111-1111-1111-1111-111111111111',
        'cashier',
        'Vikas Staff 3 (Excess)',
        true
    );
    $$,
    '23514', -- check_violation via fn_enforce_staff_seat_quota
    NULL,
    'TEST 11: Seat quota trigger blocks 3rd staff insertion under Starter plan'
);

-- ------------------------------------------------------------------------------
-- TEST 12: Tenant Plan & Quota Tamper Defense (QTA-05)
-- ------------------------------------------------------------------------------

SELECT throws_ok(
    $$
    UPDATE public.tenants
    SET plan = 'enterprise', max_staff = 50
    WHERE id = '11111111-1111-1111-1111-111111111111';
    $$,
    '42501', -- privilege_escalation_blocked via fn_protect_tenant_plan_limits
    NULL,
    'TEST 12: Trigger trg_protect_tenant_plan_limits blocks non-service-role modification of plan limits'
);

-- ------------------------------------------------------------------------------
-- FIXTURE SETUP FOR RLS TESTS
-- ------------------------------------------------------------------------------

-- Seed Tenant B Order
INSERT INTO public.orders (
    id, tenant_id, financial_year, invoice_no, client_order_id,
    subtotal_paise, net_amount_paise, payment_mode, created_at
) VALUES (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe',
    '22222222-2222-2222-2222-222222222222',
    '2627',
    'H1/2627/000001',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    2500000,
    2500000,
    'CASH',
    NOW()
) ON CONFLICT (id) DO NOTHING;

-- Seed Product & Product Costing under Tenant A
INSERT INTO public.products (id, tenant_id, name, hsn_code, gst_rate, current_stock, unit)
VALUES (
    'abababab-abab-abab-abab-abababababab',
    '11111111-1111-1111-1111-111111111111',
    'Coragen Insecticide 100ml',
    '3808',
    18.00,
    50,
    'UNIT'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_costings (product_id, tenant_id, wholesale_cost_paise, supplier_margin_bps)
VALUES (
    'abababab-abab-abab-abab-abababababab',
    '11111111-1111-1111-1111-111111111111',
    120000, -- wholesale cost: Rs 1200.00
    800     -- margin: 8%
) ON CONFLICT (product_id) DO UPDATE SET wholesale_cost_paise = 120000;

-- ------------------------------------------------------------------------------
-- TEST 13, 14 & 15: Real RLS Isolation & Costing Separation (TEN-01, SEC-01, SEC-02)
-- ------------------------------------------------------------------------------

-- Switch to Tenant A Cashier role
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claims" = '{"sub": "44444444-4444-4444-4444-444444444444", "app_metadata": {"tenant_id": "11111111-1111-1111-1111-111111111111", "user_role": "cashier"}}';

SELECT is(
    (SELECT COUNT(*)::INTEGER FROM public.orders WHERE tenant_id = '22222222-2222-2222-2222-222222222222'),
    0,
    'TEST 13: Real RLS Isolation: Tenant A cashier cannot view Tenant B orders (returns 0 rows)'
);

SELECT is(
    (SELECT COUNT(*)::INTEGER FROM public.product_costings WHERE tenant_id = '11111111-1111-1111-1111-111111111111'),
    0,
    'TEST 14: Real RLS Cost Separation: Cashier querying product_costings returns 0 rows'
);

-- Switch to Tenant A Owner role
SET LOCAL "request.jwt.claims" = '{"sub": "33333333-3333-3333-3333-333333333333", "app_metadata": {"tenant_id": "11111111-1111-1111-1111-111111111111", "user_role": "owner"}}';

SELECT is(
    (SELECT wholesale_cost_paise FROM public.product_costings WHERE product_id = 'abababab-abab-abab-abab-abababababab'),
    120000::BIGINT,
    'TEST 15: Store Owner can view product wholesale costing (120000 paise)'
);

RESET ROLE;

-- ------------------------------------------------------------------------------
-- TEST 16, 17, 18 & 19: Immutability of Orders, Khata, and Stock Journals
-- ------------------------------------------------------------------------------

SELECT throws_ok(
    $$
    UPDATE public.orders 
    SET net_amount_paise = 0 
    WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
    $$,
    '42501',
    NULL,
    'TEST 16: UPDATE on issued orders is revoked and prohibited by audit policy'
);

SELECT throws_ok(
    $$
    DELETE FROM public.orders 
    WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
    $$,
    '42501',
    NULL,
    'TEST 17: DELETE on issued orders is revoked and prohibited'
);

-- Seed customer & ledger entry
INSERT INTO public.customers (id, tenant_id, name, phone, village, current_balance_paise, credit_limit_paise)
VALUES (
    '88888888-8888-8888-8888-888888888888',
    '11111111-1111-1111-1111-111111111111',
    'Chetan Orchardist',
    '9816000001',
    'Shali',
    500000,
    5000000
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.khata_ledger (
    id, tenant_id, customer_id, entry_type, amount_paise, balance_after_paise, notes
) VALUES (
    '99999999-9999-9999-9999-999999999999',
    '11111111-1111-1111-1111-111111111111',
    '88888888-8888-8888-8888-888888888888',
    'DEBIT_PURCHASE',
    500000,
    500000,
    'Initial sprayers debit'
) ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    UPDATE public.khata_ledger 
    SET amount_paise = 0 
    WHERE id = '99999999-9999-9999-9999-999999999999';
    $$,
    '42501',
    NULL,
    'TEST 18: Trigger trg_prevent_khata_ledger_tampering blocks UPDATE on financial ledger'
);

INSERT INTO public.stock_movements (
    id, tenant_id, product_id, quantity_delta, movement_type
) VALUES (
    'bcbcbcbc-bcbc-bcbc-bcbc-bcbcbcbcbcbc',
    '11111111-1111-1111-1111-111111111111',
    'abababab-abab-abab-abab-abababababab',
    -2,
    'SALE'
) ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    DELETE FROM public.stock_movements 
    WHERE id = 'bcbcbcbc-bcbc-bcbc-bcbc-bcbcbcbcbcbc';
    $$,
    '42501',
    NULL,
    'TEST 19: Trigger trg_prevent_stock_movement_tampering blocks DELETE on inventory movements'
);

-- ------------------------------------------------------------------------------
-- TEST 20 & 21: Custom Access Token Hook Claims
-- ------------------------------------------------------------------------------

-- Seed Super Admin profile
INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
VALUES (
    'cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd',
    NULL,
    'super_admin',
    'Platform Super Admin',
    true
) ON CONFLICT (id) DO UPDATE SET role = 'super_admin';

SELECT is(
    (public.custom_access_token_hook(
        jsonb_build_object(
            'user_id', 'cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd',
            'claims', '{}'::jsonb
        )
    ) -> 'claims' -> 'app_metadata' ->> 'user_role'),
    'super_admin',
    'TEST 20: custom_access_token_hook injects super_admin claim even on empty input claims'
);

SELECT is(
    (public.custom_access_token_hook(
        jsonb_build_object(
            'user_id', '33333333-3333-3333-3333-333333333333',
            'claims', '{}'::jsonb
        )
    ) -> 'claims' -> 'app_metadata' ->> 'tenant_id'),
    '11111111-1111-1111-1111-111111111111',
    'TEST 21: custom_access_token_hook injects store tenant_id into app_metadata'
);

-- ------------------------------------------------------------------------------
-- TEST 22, 23 & 24: sync_ingest_order RPC (Idempotency, Clock Skew, Offline Lock)
-- ------------------------------------------------------------------------------

-- Test 22: Idempotency ACK on duplicate client_order_id
SELECT is(
    (public.sync_ingest_order(
        jsonb_build_object(
            'tenant_id', '11111111-1111-1111-1111-111111111111',
            'client_order_id', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', -- already exists from Test 4
            'invoice_no', 'K1/2627/000001',
            'subtotal_paise', 1500000,
            'net_amount_paise', 1500000,
            'payment_mode', 'CASH'
        ),
        '[]'::jsonb,
        '[]'::jsonb,
        NULL
    ) ->> 'status'),
    'IDEMPOTENT_ACK',
    'TEST 22: sync_ingest_order safely returns IDEMPOTENT_ACK for duplicate client_order_id'
);

-- Test 23: Detective Clock Skew Detection (passes client_created_at 1 hour in the past)
SELECT is(
    (public.sync_ingest_order(
        jsonb_build_object(
            'tenant_id', '11111111-1111-1111-1111-111111111111',
            'client_order_id', 'dddddddd-dddd-dddd-dddd-dddddddddddd',
            'invoice_no', 'K1/2627/000002',
            'subtotal_paise', 50000,
            'net_amount_paise', 50000,
            'payment_mode', 'CASH',
            'client_created_at', NOW() - interval '1 hour'
        ),
        '[]'::jsonb,
        '[]'::jsonb,
        NULL
    ) ->> 'clock_skew_flag'),
    'true',
    'TEST 23: sync_ingest_order detects clock skew > 15 mins and sets clock_skew_flag = true'
);

-- Test 24: Offline Immunity during Subscription Lock (tenant in read_only state)
UPDATE public.tenants SET subscription_status = 'read_only' WHERE id = '11111111-1111-1111-1111-111111111111';

SELECT is(
    (public.sync_ingest_order(
        jsonb_build_object(
            'tenant_id', '11111111-1111-1111-1111-111111111111',
            'client_order_id', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
            'invoice_no', 'K1/2627/000003',
            'subtotal_paise', 80000,
            'net_amount_paise', 80000,
            'payment_mode', 'CASH'
        ),
        '[]'::jsonb,
        '[]'::jsonb,
        NULL
    ) ->> 'synced_during_lock'),
    'true',
    'TEST 24: sync_ingest_order ingests queued bill during read_only lock without trapping data'
);

UPDATE public.tenants SET subscription_status = 'active' WHERE id = '11111111-1111-1111-1111-111111111111';

-- ------------------------------------------------------------------------------
-- TEST 25: Statutory Credit Note Section 34(2) Deadline Enforcement
-- ------------------------------------------------------------------------------

-- Seed past-year order (FY 24-25, ended March 31, 2025 -> deadline was Nov 30, 2025)
INSERT INTO public.orders (
    id, tenant_id, financial_year, invoice_no, client_order_id,
    subtotal_paise, net_amount_paise, payment_mode, created_at
) VALUES (
    'ffffffff-ffff-ffff-ffff-ffffffffffff',
    '11111111-1111-1111-1111-111111111111',
    '2425',
    'K1/2425/009999',
    '12121212-1212-1212-1212-121212121212',
    50000,
    50000,
    'CASH',
    '2025-02-15 10:00:00+05:30'::timestamptz
) ON CONFLICT (id) DO NOTHING;

-- Attempt issuing credit note for FY 2425 in October 2026 (past Nov 30, 2025 deadline)
SELECT throws_ok(
    $$
    INSERT INTO public.credit_notes (
        tenant_id, credit_note_no, financial_year, original_order_id,
        reason, taxable_amount_paise, tax_amount_paise, total_amount_paise,
        issued_date
    ) VALUES (
        '11111111-1111-1111-1111-111111111111',
        'CN/2627/000001',
        '2627',
        'ffffffff-ffff-ffff-ffff-ffffffffffff',
        'Statutory expired return',
        40000,
        7200,
        47200,
        '2026-10-30'::DATE
    );
    $$,
    '22000', -- section_34_deadline_exceeded
    NULL,
    'TEST 25: Trigger trg_validate_credit_note_section34 blocks credit note issued past Section 34(2) statutory deadline'
);

-- Finish pgTAP suite
SELECT * FROM finish();

ROLLBACK;
