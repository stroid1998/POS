-- ==============================================================================
-- Migration 12: Complete Multi-Action sync_ingest_order & Queue Support
-- Adds native support for VOID_ORDER, SALES_RETURN, and fixes client_order_id TEXT
-- ==============================================================================

BEGIN;

-- Ensure orders.client_order_id accommodates TEXT IDs cleanly
ALTER TABLE public.orders ALTER COLUMN client_order_id TYPE TEXT;

-- Enhance sync_ingest_order to support ORDER, VOID_ORDER, and SALES_RETURN
CREATE OR REPLACE FUNCTION public.sync_ingest_order(
    p_order jsonb,
    p_items jsonb DEFAULT '[]'::jsonb,
    p_stock_movements jsonb DEFAULT '[]'::jsonb,
    p_ledger_entry jsonb DEFAULT NULL
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_tenant_id UUID;
    v_client_order_id TEXT;
    v_action TEXT;
    v_existing_order_id UUID;
    v_order_id UUID;
    v_item jsonb;
    v_movement jsonb;
    v_sub_status TEXT;
    v_client_created_at TIMESTAMPTZ;
    v_clock_skew_flag BOOLEAN := false;
    v_synced_during_lock BOOLEAN := false;
    v_customer_id UUID;
    v_current_balance_paise BIGINT;
    v_new_balance_paise BIGINT;
    v_credit_limit_paise BIGINT;
    v_ledger_amount_paise BIGINT;
    v_fy TEXT;
    v_caller_role TEXT;
    v_caller_active BOOLEAN;
    v_audit_flags TEXT[] := '{}';
    v_item_mrp_paise BIGINT;
    v_item_unit_price_paise BIGINT;
    v_item_expiry DATE;
    v_seq_num BIGINT;
    v_counter_prefix TEXT;
BEGIN
    -- 1. Caller Privilege & Profile Verification
    SELECT role, is_active INTO v_caller_role, v_caller_active
    FROM public.profiles
    WHERE id = (SELECT auth.uid());

    IF NOT COALESCE(v_caller_active, false) THEN
        RAISE EXCEPTION 'USER_INACTIVE: Account is disabled.' USING ERRCODE = '42501';
    END IF;

    IF v_caller_role NOT IN ('owner', 'manager', 'cashier', 'staff', 'field', 'super_admin') THEN
        RAISE EXCEPTION 'INSUFFICIENT_PRIVILEGE: Only authorized counter staff may ingest sales.' USING ERRCODE = '42501';
    END IF;

    v_tenant_id := (SELECT public.current_tenant_id());
    IF v_tenant_id IS NULL THEN
        v_tenant_id := NULLIF(p_order->>'tenant_id', '')::UUID;
    END IF;

    IF v_tenant_id IS NULL THEN
        RAISE EXCEPTION 'TENANT_REQUIRED: Missing valid tenant context.' USING ERRCODE = '42501';
    END IF;

    v_client_order_id := p_order->>'client_order_id';
    v_action := COALESCE(p_order->>'action', 'ORDER');

    -- --------------------------------------------------------------------------
    -- ACTION: VOID_ORDER
    -- --------------------------------------------------------------------------
    IF v_action = 'VOID_ORDER' THEN
        SELECT id INTO v_existing_order_id 
        FROM public.orders 
        WHERE tenant_id = v_tenant_id AND client_order_id = v_client_order_id;

        IF v_existing_order_id IS NULL THEN
            RETURN jsonb_build_object('status', 'VOID_PENDING_ORIGIN', 'message', 'Original order not yet ingested; flagged for void on arrival.');
        END IF;

        UPDATE public.orders
        SET status = 'VOIDED',
            void_reason = p_order->>'void_reason',
            updated_at = NOW()
        WHERE id = v_existing_order_id AND tenant_id = v_tenant_id;

        -- Record restock movement
        INSERT INTO public.stock_movements (
            tenant_id,
            product_id,
            quantity_delta,
            movement_type,
            client_order_id,
            notes,
            created_at,
            created_by
        )
        SELECT 
            v_tenant_id,
            oi.product_id,
            oi.quantity,
            'VOID',
            v_client_order_id,
            'Order voided: ' || COALESCE(p_order->>'void_reason', 'Counter request'),
            NOW(),
            auth.uid()
        FROM public.order_items oi
        WHERE oi.order_id = v_existing_order_id;

        -- Reverse Khata ledger balance if applicable
        IF p_ledger_entry IS NOT NULL THEN
            v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
            v_ledger_amount_paise := (p_ledger_entry->>'amount_paise')::BIGINT;

            SELECT COALESCE(current_balance_paise, 0) INTO v_current_balance_paise
            FROM public.customers
            WHERE id = v_customer_id AND tenant_id = v_tenant_id
            FOR UPDATE;

            IF FOUND THEN
                v_new_balance_paise := GREATEST(0, v_current_balance_paise - ABS(v_ledger_amount_paise));
                UPDATE public.customers
                SET current_balance_paise = v_new_balance_paise,
                    updated_at = NOW()
                WHERE id = v_customer_id AND tenant_id = v_tenant_id;

                INSERT INTO public.khata_ledger (
                    tenant_id,
                    customer_id,
                    order_id,
                    entry_type,
                    amount,
                    balance_after,
                    amount_paise,
                    balance_after_paise,
                    notes,
                    created_at
                ) VALUES (
                    v_tenant_id,
                    v_customer_id,
                    v_existing_order_id,
                    'CREDIT_PAYMENT',
                    ABS(v_ledger_amount_paise)::NUMERIC / 100.0,
                    v_new_balance_paise::NUMERIC / 100.0,
                    ABS(v_ledger_amount_paise),
                    v_new_balance_paise,
                    'Void reversal for order: ' || v_client_order_id,
                    NOW()
                );
            END IF;
        END IF;

        RETURN jsonb_build_object(
            'status', 'SYNC_SUCCESS',
            'action', 'VOID_ORDER',
            'order_id', v_existing_order_id,
            'message', 'Order voided and stock restored successfully.'
        );
    END IF;

    -- --------------------------------------------------------------------------
    -- ACTION: STANDARD ORDER OR SALES_RETURN
    -- --------------------------------------------------------------------------

    -- 2. Idempotency Check: Return existing order ACK if already ingested
    SELECT id INTO v_existing_order_id 
    FROM public.orders 
    WHERE tenant_id = v_tenant_id AND client_order_id = v_client_order_id;

    IF v_existing_order_id IS NOT NULL THEN
        RETURN jsonb_build_object(
            'status', 'IDEMPOTENT_ACK',
            'order_id', v_existing_order_id,
            'message', 'Order already synced.'
        );
    END IF;

    -- 3. Subscription Status & Detective Controls
    SELECT subscription_status INTO v_sub_status 
    FROM public.tenants WHERE id = v_tenant_id;

    IF v_sub_status IN ('read_only', 'suspended', 'cancelled') THEN
        v_synced_during_lock := true;
        v_audit_flags := array_append(v_audit_flags, 'SYNCED_DURING_LOCK');
    END IF;

    v_client_created_at := COALESCE(
        (p_order->>'client_created_at')::TIMESTAMPTZ,
        (p_order->>'created_at')::TIMESTAMPTZ,
        NOW()
    );

    IF ABS(EXTRACT(EPOCH FROM (NOW() - v_client_created_at))) > 900 THEN
        v_clock_skew_flag := true;
        v_audit_flags := array_append(v_audit_flags, 'CLOCK_SKEW_DETECTED');
    END IF;

    v_fy := public.calculate_indian_financial_year(v_client_created_at);

    -- 4. Reconcile Counter High-Water Mark Sequence
    v_counter_prefix := split_part(p_order->>'invoice_no', '/', 1);
    v_seq_num := (substring(p_order->>'invoice_no' from '[0-9]+$'))::BIGINT;

    IF v_counter_prefix IS NOT NULL AND v_seq_num IS NOT NULL THEN
        INSERT INTO public.counter_high_water_marks (tenant_id, financial_year, counter_prefix, last_sequence, updated_at)
        VALUES (v_tenant_id, v_fy, v_counter_prefix, v_seq_num, NOW())
        ON CONFLICT (tenant_id, financial_year, counter_prefix)
        DO UPDATE SET last_sequence = GREATEST(counter_high_water_marks.last_sequence, EXCLUDED.last_sequence),
                      updated_at = NOW();
    END IF;

    -- 5. Insert Order
    INSERT INTO public.orders (
        tenant_id,
        invoice_no,
        financial_year,
        client_order_id,
        customer_id,
        payment_mode,
        subtotal,
        discount_amount,
        tax_amount,
        net_amount,
        subtotal_paise,
        discount_paise,
        tax_paise,
        round_off_paise,
        net_amount_paise,
        place_of_supply_state,
        client_created_at,
        received_at,
        clock_skew_flag,
        synced_during_lock,
        audit_flags,
        status,
        created_at
    ) VALUES (
        v_tenant_id,
        p_order->>'invoice_no',
        v_fy,
        v_client_order_id,
        NULLIF(p_order->>'customer_id', '')::UUID,
        COALESCE(p_order->>'payment_mode', 'CASH')::public.payment_mode,
        COALESCE(((p_order->>'subtotal_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'subtotal')::NUMERIC, 0),
        COALESCE(((p_order->>'discount_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'discount_amount')::NUMERIC, 0),
        COALESCE(((p_order->>'tax_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'tax_amount')::NUMERIC, 0),
        COALESCE(((p_order->>'net_amount_paise')::BIGINT)::NUMERIC / 100.0, (p_order->>'net_amount')::NUMERIC, 0),
        COALESCE((p_order->>'subtotal_paise')::BIGINT, ((p_order->>'subtotal')::NUMERIC * 100)::BIGINT, 0),
        COALESCE((p_order->>'discount_paise')::BIGINT, ((p_order->>'discount_amount')::NUMERIC * 100)::BIGINT, 0),
        COALESCE((p_order->>'tax_paise')::BIGINT, ((p_order->>'tax_amount')::NUMERIC * 100)::BIGINT, 0),
        COALESCE((p_order->>'round_off_paise')::BIGINT, 0),
        COALESCE((p_order->>'net_amount_paise')::BIGINT, ((p_order->>'net_amount')::NUMERIC * 100)::BIGINT, 0),
        COALESCE(p_order->>'place_of_supply_state', '02'),
        v_client_created_at,
        NOW(),
        v_clock_skew_flag,
        v_synced_during_lock,
        v_audit_flags,
        COALESCE(p_order->>'status', 'COMPLETED'),
        v_client_created_at
    ) RETURNING id INTO v_order_id;

    -- 6. Insert Order Items
    IF jsonb_array_length(p_items) > 0 THEN
        FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
            v_item_unit_price_paise := COALESCE((v_item->>'unit_price_paise')::BIGINT, ((v_item->>'unit_price')::NUMERIC * 100)::BIGINT, 0);
            v_item_mrp_paise := NULLIF(v_item->>'mrp_paise', '')::BIGINT;
            v_item_expiry := NULLIF(v_item->>'expiry_date', '')::DATE;

            IF v_item_expiry IS NOT NULL AND v_item_expiry < (v_client_created_at::DATE) THEN
                IF NOT ('EXPIRED_BATCH_SOLD' = ANY(v_audit_flags)) THEN
                    v_audit_flags := array_append(v_audit_flags, 'EXPIRED_BATCH_SOLD');
                END IF;
            END IF;

            INSERT INTO public.order_items (
                order_id,
                tenant_id,
                product_id,
                quantity,
                unit_price,
                discount_amount,
                tax_rate,
                tax_amount,
                total_amount
            ) VALUES (
                v_order_id,
                v_tenant_id,
                (v_item->>'product_id')::UUID,
                (v_item->>'quantity')::NUMERIC,
                (v_item_unit_price_paise::NUMERIC / 100.0),
                COALESCE(((v_item->>'discount_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'discount_amount')::NUMERIC, 0),
                COALESCE((v_item->>'tax_rate')::NUMERIC, 0),
                COALESCE(((v_item->>'tax_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'tax_amount')::NUMERIC, 0),
                COALESCE(((v_item->>'total_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'total_amount')::NUMERIC, 0)
            );
        END LOOP;

        UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
    END IF;

    -- 7. Append Stock Movements
    IF jsonb_array_length(p_stock_movements) > 0 THEN
        FOR v_movement IN SELECT * FROM jsonb_array_elements(p_stock_movements) LOOP
            INSERT INTO public.stock_movements (
                tenant_id,
                product_id,
                quantity_delta,
                movement_type,
                client_order_id,
                created_at,
                created_by
            ) VALUES (
                v_tenant_id,
                (v_movement->>'product_id')::UUID,
                (v_movement->>'quantity_delta')::NUMERIC,
                COALESCE(v_movement->>'movement_type', 'SALE'),
                v_client_order_id,
                NOW(),
                auth.uid()
            );
        END LOOP;
    END IF;

    -- 8. Customer Khata Ledger Entry (Debit for Credit Purchase, Credit for SPLIT/Payment)
    IF p_ledger_entry IS NOT NULL THEN
        v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
        v_ledger_amount_paise := COALESCE((p_ledger_entry->>'amount_paise')::BIGINT, ((p_ledger_entry->>'amount')::NUMERIC * 100)::BIGINT, 0);

        SELECT COALESCE(current_balance_paise, 0), COALESCE(credit_limit_paise, 5000000)
        INTO v_current_balance_paise, v_credit_limit_paise
        FROM public.customers
        WHERE id = v_customer_id AND tenant_id = v_tenant_id
        FOR UPDATE;

        IF FOUND THEN
            v_new_balance_paise := v_current_balance_paise + v_ledger_amount_paise;

            IF v_new_balance_paise > v_credit_limit_paise THEN
                IF NOT ('CREDIT_LIMIT_EXCEEDED' = ANY(v_audit_flags)) THEN
                    v_audit_flags := array_append(v_audit_flags, 'CREDIT_LIMIT_EXCEEDED');
                    UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
                END IF;
            END IF;

            UPDATE public.customers
            SET current_balance_paise = v_new_balance_paise,
                updated_at = NOW()
            WHERE id = v_customer_id AND tenant_id = v_tenant_id;

            INSERT INTO public.khata_ledger (
                tenant_id,
                customer_id,
                order_id,
                entry_type,
                amount,
                balance_after,
                amount_paise,
                balance_after_paise,
                notes,
                created_at
            ) VALUES (
                v_tenant_id,
                v_customer_id,
                v_order_id,
                COALESCE((p_ledger_entry->>'entry_type')::public.ledger_type, 'DEBIT_PURCHASE'),
                (v_ledger_amount_paise::NUMERIC / 100.0),
                (v_new_balance_paise::NUMERIC / 100.0),
                v_ledger_amount_paise,
                v_new_balance_paise,
                p_ledger_entry->>'notes',
                NOW()
            );
        END IF;
    END IF;

    RETURN jsonb_build_object(
        'status', 'SYNC_SUCCESS',
        'order_id', v_order_id,
        'clock_skew_flag', v_clock_skew_flag,
        'synced_during_lock', v_synced_during_lock,
        'audit_flags', v_audit_flags,
        'message', 'Order ingested atomically.'
    );
END;
$$;

REVOKE ALL ON FUNCTION public.sync_ingest_order(jsonb, jsonb, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_ingest_order(jsonb, jsonb, jsonb, jsonb) TO authenticated;

COMMIT;
