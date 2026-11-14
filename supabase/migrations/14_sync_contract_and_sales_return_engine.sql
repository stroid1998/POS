-- ==============================================================================
-- Migration 14: Comprehensive Sync Contract, SALES_RETURN Support,
-- Server-Side Inventory/Khata Integrity, and Composite Unique Indexes
-- ==============================================================================

BEGIN;

-- 1. Ensure composite unique constraint on (tenant_id, client_order_id)
-- Drops legacy global constraint if present and enforces multi-tenant isolation
DO $$ BEGIN
    ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_client_order_id_key;
    ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS uq_tenant_client_order_id;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_tenant_client_order_id 
ON public.orders(tenant_id, client_order_id);

-- 2. Upgrade sync_ingest_order with complete multi-action support:
--    - ORDER
--    - VOID_ORDER
--    - SALES_RETURN
--    - Explicit server-side stock updates on products.current_stock
--    - Explicit customer Khata balance updates
--    - Tenant boundary validation on customer_id and product items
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
    v_existing_order_status TEXT;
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
    v_caller_tenant_id UUID;
    v_audit_flags TEXT[] := '{}';
    v_item_mrp_paise BIGINT;
    v_item_unit_price_paise BIGINT;
    v_item_expiry DATE;
    v_seq_num BIGINT;
    v_counter_prefix TEXT;
    v_item_product_id UUID;
    v_item_quantity NUMERIC;
BEGIN
    -- 1. Caller Privilege & Profile Verification (strictly derived from authenticated JWT)
    SELECT role, is_active, tenant_id INTO v_caller_role, v_caller_active, v_caller_tenant_id
    FROM public.profiles
    WHERE id = auth.uid();

    IF NOT COALESCE(v_caller_active, false) THEN
        RAISE EXCEPTION 'USER_INACTIVE: Account is disabled.' USING ERRCODE = '42501';
    END IF;

    IF v_caller_role NOT IN ('owner', 'manager', 'cashier', 'staff', 'field', 'super_admin') THEN
        RAISE EXCEPTION 'INSUFFICIENT_PRIVILEGE: Only authorized counter staff may ingest sales.' USING ERRCODE = '42501';
    END IF;

    -- Strict tenant isolation: Caller cannot forge tenant_id in payload
    v_tenant_id := (SELECT public.current_tenant_id());
    IF v_tenant_id IS NULL THEN
        v_tenant_id := v_caller_tenant_id;
    END IF;

    IF v_tenant_id IS NULL THEN
        RAISE EXCEPTION 'TENANT_REQUIRED: Missing valid tenant context.' USING ERRCODE = '42501';
    END IF;

    v_client_order_id := p_order->>'client_order_id';
    IF v_client_order_id IS NULL OR TRIM(v_client_order_id) = '' THEN
        RAISE EXCEPTION 'BAD_REQUEST: Missing client_order_id.' USING ERRCODE = '22000';
    END IF;

    v_action := COALESCE(p_order->>'action', 'ORDER');

    -- --------------------------------------------------------------------------
    -- ACTION 1: VOID_ORDER (Idempotent: prevents duplicate restock / reversals)
    -- --------------------------------------------------------------------------
    IF v_action = 'VOID_ORDER' THEN
        SELECT id, status INTO v_existing_order_id, v_existing_order_status
        FROM public.orders 
        WHERE tenant_id = v_tenant_id AND client_order_id = v_client_order_id;

        IF v_existing_order_id IS NULL THEN
            -- Return 200 with queue hold status so client retains item until original order arrives
            RETURN jsonb_build_object(
                'status', 'VOID_PENDING_ORIGIN',
                'client_order_id', v_client_order_id,
                'message', 'Original order not yet ingested on server; retain in queue for retry.'
            );
        END IF;

        -- If already voided, acknowledge idempotently without restock/reversal
        IF v_existing_order_status = 'VOIDED' THEN
            RETURN jsonb_build_object(
                'status', 'IDEMPOTENT_ACK',
                'order_id', v_existing_order_id,
                'message', 'Order is already marked VOIDED.'
            );
        END IF;

        UPDATE public.orders
        SET status = 'VOIDED',
            void_reason = p_order->>'void_reason',
            updated_at = NOW()
        WHERE id = v_existing_order_id AND tenant_id = v_tenant_id;

        -- Restock products directly on server
        FOR v_item_product_id, v_item_quantity IN 
            SELECT product_id, quantity 
            FROM public.order_items 
            WHERE order_id = v_existing_order_id AND tenant_id = v_tenant_id
        LOOP
            UPDATE public.products
            SET current_stock = current_stock + v_item_quantity,
                updated_at = NOW()
            WHERE id = v_item_product_id AND tenant_id = v_tenant_id;
        END LOOP;

        -- Record restock audit movements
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
        WHERE oi.order_id = v_existing_order_id AND oi.tenant_id = v_tenant_id;

        -- Reverse customer Khata ledger balance if sale was on credit
        IF p_ledger_entry IS NOT NULL THEN
            v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
            v_ledger_amount_paise := COALESCE(
                (p_ledger_entry->>'amount_paise')::BIGINT, 
                ((p_ledger_entry->>'amount')::NUMERIC * 100)::BIGINT,
                0
            );

            SELECT COALESCE(current_balance_paise, 0) INTO v_current_balance_paise
            FROM public.customers
            WHERE id = v_customer_id AND tenant_id = v_tenant_id
            FOR UPDATE;

            IF FOUND THEN
                v_new_balance_paise := GREATEST(0, v_current_balance_paise - ABS(v_ledger_amount_paise));
                UPDATE public.customers
                SET current_balance_paise = v_new_balance_paise,
                    current_balance = (v_new_balance_paise::NUMERIC / 100.0),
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
            'message', 'Order voided, server stock restocked, and Khata reversed successfully.'
        );
    END IF;

    -- --------------------------------------------------------------------------
    -- ACTION 2: SALES_RETURN
    -- --------------------------------------------------------------------------
    IF v_action = 'SALES_RETURN' THEN
        -- Check if already ingested idempotently
        SELECT id INTO v_existing_order_id 
        FROM public.orders 
        WHERE tenant_id = v_tenant_id AND client_order_id = v_client_order_id;

        IF v_existing_order_id IS NOT NULL THEN
            RETURN jsonb_build_object(
                'status', 'IDEMPOTENT_ACK',
                'order_id', v_existing_order_id,
                'message', 'Sales return already ingested.'
            );
        END IF;

        v_client_created_at := COALESCE(
            (p_order->>'client_created_at')::TIMESTAMPTZ,
            (p_order->>'created_at')::TIMESTAMPTZ,
            NOW()
        );
        v_fy := public.calculate_indian_financial_year(v_client_created_at);

        -- Insert formal return order record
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
            notes,
            created_at
        ) VALUES (
            v_tenant_id,
            p_order->>'invoice_no',
            v_fy,
            v_client_order_id,
            NULLIF(p_order->>'customer_id', '')::UUID,
            COALESCE(p_order->>'payment_mode', 'CASH')::public.payment_mode,
            COALESCE((p_order->>'subtotal')::NUMERIC, 0),
            0,
            0,
            COALESCE((p_order->>'net_amount')::NUMERIC, 0),
            COALESCE((p_order->>'subtotal_paise')::BIGINT, 0),
            0,
            0,
            0,
            COALESCE((p_order->>'net_amount_paise')::BIGINT, 0),
            COALESCE(p_order->>'place_of_supply_state', '02'),
            v_client_created_at,
            NOW(),
            false,
            false,
            ARRAY['SALES_RETURN'],
            'VOIDED',
            p_order->>'notes',
            v_client_created_at
        ) RETURNING id INTO v_order_id;

        -- Insert return items and restock server inventory
        IF jsonb_array_length(p_items) > 0 THEN
            FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
                v_item_product_id := (v_item->>'product_id')::UUID;
                v_item_quantity := ABS((v_item->>'quantity')::NUMERIC);

                -- Verify product belongs to caller tenant
                IF NOT EXISTS (SELECT 1 FROM public.products WHERE id = v_item_product_id AND tenant_id = v_tenant_id) THEN
                    RAISE EXCEPTION 'CROSS_TENANT_CONTAMINATION: Product % does not belong to tenant %', v_item_product_id, v_tenant_id;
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
                    v_item_product_id,
                    -v_item_quantity,
                    COALESCE((v_item->>'unit_price')::NUMERIC, 0),
                    0,
                    0,
                    0,
                    COALESCE((v_item->>'total_amount')::NUMERIC, 0)
                );

                -- Restock product in products table
                UPDATE public.products
                SET current_stock = current_stock + v_item_quantity,
                    updated_at = NOW()
                WHERE id = v_item_product_id AND tenant_id = v_tenant_id;

                -- Record stock movement
                INSERT INTO public.stock_movements (
                    tenant_id,
                    product_id,
                    quantity_delta,
                    movement_type,
                    client_order_id,
                    notes,
                    created_at,
                    created_by
                ) VALUES (
                    v_tenant_id,
                    v_item_product_id,
                    v_item_quantity,
                    'RETURN',
                    v_client_order_id,
                    'Customer Return: ' || COALESCE(p_order->>'notes', 'Item Restock'),
                    NOW(),
                    auth.uid()
                );
            END LOOP;
        END IF;

        -- If return was credited to customer Khata, deduct outstanding debt
        IF p_ledger_entry IS NOT NULL THEN
            v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
            v_ledger_amount_paise := COALESCE(
                (p_ledger_entry->>'amount_paise')::BIGINT,
                ((p_ledger_entry->>'amount')::NUMERIC * 100)::BIGINT,
                0
            );

            SELECT COALESCE(current_balance_paise, 0) INTO v_current_balance_paise
            FROM public.customers
            WHERE id = v_customer_id AND tenant_id = v_tenant_id
            FOR UPDATE;

            IF FOUND THEN
                v_new_balance_paise := GREATEST(0, v_current_balance_paise - ABS(v_ledger_amount_paise));
                UPDATE public.customers
                SET current_balance_paise = v_new_balance_paise,
                    current_balance = (v_new_balance_paise::NUMERIC / 100.0),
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
                    'CREDIT_PAYMENT',
                    ABS(v_ledger_amount_paise)::NUMERIC / 100.0,
                    v_new_balance_paise::NUMERIC / 100.0,
                    ABS(v_ledger_amount_paise),
                    v_new_balance_paise,
                    'Sales Return Credit Adjustment #' || v_client_order_id,
                    NOW()
                );
            END IF;
        END IF;

        RETURN jsonb_build_object(
            'status', 'SYNC_SUCCESS',
            'action', 'SALES_RETURN',
            'order_id', v_order_id,
            'message', 'Sales return ingested, stock restocked, and customer balance adjusted.'
        );
    END IF;

    -- --------------------------------------------------------------------------
    -- ACTION 3: STANDARD ORDER
    -- --------------------------------------------------------------------------

    -- Idempotency Check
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

    -- Subscription Status & Detective Controls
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

    -- Customer Validation
    IF NULLIF(p_order->>'customer_id', '') IS NOT NULL THEN
        v_customer_id := (p_order->>'customer_id')::UUID;
        IF NOT EXISTS (SELECT 1 FROM public.customers WHERE id = v_customer_id AND tenant_id = v_tenant_id) THEN
            RAISE EXCEPTION 'CROSS_TENANT_CONTAMINATION: Customer % does not belong to tenant %', v_customer_id, v_tenant_id;
        END IF;
    END IF;

    -- Reconcile Counter High-Water Mark Sequence
    v_counter_prefix := split_part(p_order->>'invoice_no', '/', 1);
    v_seq_num := (substring(p_order->>'invoice_no' from '[0-9]+$'))::BIGINT;

    IF v_counter_prefix IS NOT NULL AND v_seq_num IS NOT NULL THEN
        INSERT INTO public.counter_high_water_marks (tenant_id, financial_year, counter_prefix, last_sequence, updated_at)
        VALUES (v_tenant_id, v_fy, v_counter_prefix, v_seq_num, NOW())
        ON CONFLICT (tenant_id, financial_year, counter_prefix)
        DO UPDATE SET last_sequence = GREATEST(counter_high_water_marks.last_sequence, EXCLUDED.last_sequence),
                      updated_at = NOW();
    END IF;

    -- Insert Order
    INSERT INTO public.orders (
        tenant_id,
        invoice_no,
        financial_year,
        client_order_id,
        customer_id,
        payment_mode,
        subtotal,
        discount_amount,
        additional_charges,
        additional_charges_label,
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
        notes,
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
        COALESCE((p_order->>'additional_charges')::NUMERIC, 0),
        p_order->>'additional_charges_label',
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
        p_order->>'notes',
        v_client_created_at
    ) RETURNING id INTO v_order_id;

    -- Insert Order Items & Explicitly Deduct Stock
    IF jsonb_array_length(p_items) > 0 THEN
        FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
            v_item_product_id := (v_item->>'product_id')::UUID;
            v_item_quantity := (v_item->>'quantity')::NUMERIC;
            v_item_unit_price_paise := COALESCE((v_item->>'unit_price_paise')::BIGINT, ((v_item->>'unit_price')::NUMERIC * 100)::BIGINT, 0);
            v_item_mrp_paise := NULLIF(v_item->>'mrp_paise', '')::BIGINT;
            v_item_expiry := NULLIF(v_item->>'expiry_date', '')::DATE;

            -- Validate product belongs to tenant
            IF NOT EXISTS (SELECT 1 FROM public.products WHERE id = v_item_product_id AND tenant_id = v_tenant_id) THEN
                RAISE EXCEPTION 'CROSS_TENANT_CONTAMINATION: Product % does not belong to tenant %', v_item_product_id, v_tenant_id;
            END IF;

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
                v_item_product_id,
                v_item_quantity,
                (v_item_unit_price_paise::NUMERIC / 100.0),
                COALESCE(((v_item->>'discount_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'discount_amount')::NUMERIC, 0),
                COALESCE((v_item->>'tax_rate')::NUMERIC, 0),
                COALESCE(((v_item->>'tax_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'tax_amount')::NUMERIC, 0),
                COALESCE(((v_item->>'total_paise')::BIGINT)::NUMERIC / 100.0, (v_item->>'total_amount')::NUMERIC, 0)
            );

            -- Explicitly decrement server current_stock to guarantee inventory reflection
            UPDATE public.products
            SET current_stock = GREATEST(0, current_stock - v_item_quantity),
                updated_at = NOW()
            WHERE id = v_item_product_id AND tenant_id = v_tenant_id;
        END LOOP;

        UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
    END IF;

    -- Append Stock Movements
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
    ELSE
        -- Auto-generate stock movements from items if client did not supply them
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
            (item->>'product_id')::UUID,
            -((item->>'quantity')::NUMERIC),
            'SALE',
            v_client_order_id,
            'POS Retail Ingestion',
            NOW(),
            auth.uid()
        FROM jsonb_array_elements(p_items) AS item;
    END IF;

    -- Customer Khata Ledger Entry & Balance Increment
    IF p_ledger_entry IS NOT NULL THEN
        v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
        v_ledger_amount_paise := COALESCE(
            (p_ledger_entry->>'amount_paise')::BIGINT, 
            ((p_ledger_entry->>'amount')::NUMERIC * 100)::BIGINT, 
            0
        );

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
                current_balance = (v_new_balance_paise::NUMERIC / 100.0),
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
        'action', 'ORDER',
        'clock_skew_flag', v_clock_skew_flag,
        'synced_during_lock', v_synced_during_lock,
        'audit_flags', v_audit_flags,
        'message', 'Order ingested atomically with inventory decrement and ledger balance update.'
    );
END;
$$;

REVOKE ALL ON FUNCTION public.sync_ingest_order(jsonb, jsonb, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_ingest_order(jsonb, jsonb, jsonb, jsonb) TO authenticated;

COMMIT;
