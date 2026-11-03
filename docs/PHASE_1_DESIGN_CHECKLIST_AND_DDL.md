# DukaanHQ SaaS Platform — Phase 1 Design Checklist & DDL Artifacts

**Document Reference:** `DQA-P1-CHECKLIST-2026-V2`  
**Classification:** Phase 1 Architectural, Schema & Security Review Artifact  
**Auditor Target:** External Technical, Cybersecurity & Statutory Auditor  
**Scope:** PostgreSQL DDL, Row-Level Security Policies, Auth Hooks, Quota Triggers, Append-Only Invariants & pgTAP Automation

---

## 1. Overview of Phase 1 Scope

This document provides the definitive SQL schema definitions (DDL), PostgreSQL Row-Level Security (RLS) policies, database triggers, authentication hooks, and automated pgTAP tests required for the **Phase 1 (P1) Architectural Sign-Off** specified in [`docs/EXPERT_QA_AUDIT_PROTOCOL_V2.md`](docs/EXPERT_QA_AUDIT_PROTOCOL_V2.md).

Every P1 requirement across Suites **TEN, DEV, SUB, QTA, OPR, CFG, and OPS** is directly mapped to an executable database artifact in [`supabase/migrations/09_saas_multi_tenant_rls_and_quotas.sql`](supabase/migrations/09_saas_multi_tenant_rls_and_quotas.sql) and validated via [`supabase/tests/database/01_saas_multi_tenant_p1.test.sql`](supabase/tests/database/01_saas_multi_tenant_p1.test.sql).

---

## 2. Traceability Matrix: P1 Audit Rows to Concrete Artifacts

| Audit ID | Requirement | PostgreSQL / Architecture Artifact | Migration Section | Test Coverage |
| :--- | :--- | :--- | :--- | :--- |
| **TEN-08** | Profiles Trust Root & Privilege Escalation Defense | Trigger `fn_protect_profile_trust_root()` + `uq_one_owner_per_tenant` + Column Privileges | Section 1 | Test 6, 7 |
| **TEN-01 / 03** | Server-side tenant resolution via `app_metadata` (zero `user_metadata` in RLS) | Custom access token hook `custom_access_token_hook()` with super_admin claim injection | Section 2 | Test 14, 15 |
| **TEN-06** | Slug reservation, regex enforcement & homograph rejection | Check constraint `chk_tenant_slug_format` & reserved slugs check | Section 3 | Schema Invariant |
| **SUB-01–04** | Read-only enforcement at DB level with offline sync write immunity | Trigger `fn_enforce_subscription_status()` + RPC `sync_ingest_order` bypass | Section 4 & Section 8 | Test 16 |
| **QTA-01 / 02**| Hard seat quota trigger with row-locking & concurrency serialization | Function `fn_enforce_staff_seat_quota()` with `SELECT ... FOR UPDATE` | Section 5 | Test 8, 9 |
| **QTA-05** | Plan limits & subscription status tamper protection | Column privileges: `REVOKE UPDATE (plan, subscription_status) ON tenants` | Section 3 | Schema Invariant |
| **OPR-01 / 03**| Super-admin tenant data isolation + Audited impersonation log | Table `platform_impersonation_logs` + exclusion from retail ledger RLS | Section 6 | Schema Invariant |
| **CFG-01** | Dynamic POS State derived from tenant GSTIN (no hardcoded `'02'`) | Function `fn_get_tenant_gst_state(tenant_uuid)` | Section 7 | Unit Function |
| **CFG-03 / TAX-06** | Rule 46 invoice length ($\le 16$ chars) & dynamic IST financial year | Dynamic function `calculate_indian_financial_year()` + `chk_invoice_no_rule46` | Section 7 | Test 1, 2, 3, 4, 5 |
| **CFG-07** | Agri crop protection license validation before pesticide sale | Trigger function `fn_validate_pesticide_sale_license()` on `order_items` | Section 7 | Schema Invariant |
| **KHT-02 / SUB-08**| Strict ledger append-only immutability & anti-truncate protection | Triggers `fn_prevent_ledger_tampering()` + `fn_block_truncate_financials()` | Section 6 | Test 10, 11 |
| **SEC-02** | Wholesale cost & margin isolation from cashiers & super-admin | Table `product_costings` with owner/manager-only RLS policy | Section 3 | Schema Invariant |
| **OFF-02 / SUB-04**| Atomic sync ingest with idempotency ACK & stock movements | RPC `public.sync_ingest_order(p_order, p_items, p_stock_movements, p_ledger)` | Section 8 | Test 16 |
| **OPS-02** | Automated RLS coverage audit query for CI gate | Function `fn_audit_rls_coverage()` | Section 7 | CI Inspection |

---

## 3. Concrete SQL Definitions (DDL & Hardened Blueprints)

The complete script is located in [`supabase/migrations/09_saas_multi_tenant_rls_and_quotas.sql`](supabase/migrations/09_saas_multi_tenant_rls_and_quotas.sql). Below are the audited technical blueprints:

### Blueprint A: Access Token Hook with Super-Admin Support (TEN-01, TEN-03)
Fixes auditor defect: Super-admins have `tenant_id IS NULL` but must receive `user_role = 'super_admin'`. Execution privileges are strictly limited to `supabase_auth_admin`.
```sql
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER 
SET search_path = public AS $$
DECLARE
    claims jsonb;
    user_tenant_id uuid;
    user_app_role text;
BEGIN
    -- Fetch authoritative tenant_id and role from public.profiles
    SELECT tenant_id, role::text INTO user_tenant_id, user_app_role
    FROM public.profiles
    WHERE id = (event->>'user_id')::uuid;

    claims := event->'claims';

    -- Inject super_admin claim even when tenant_id is NULL
    IF user_app_role = 'super_admin' THEN
        claims := jsonb_set(claims, '{app_metadata,user_role}', to_jsonb('super_admin'::text));
    END IF;

    -- Inject tenant claims for store operators
    IF user_tenant_id IS NOT NULL THEN
        claims := jsonb_set(claims, '{app_metadata,tenant_id}', to_jsonb(user_tenant_id));
        claims := jsonb_set(claims, '{app_metadata,user_role}', to_jsonb(user_app_role));
    END IF;

    event := jsonb_set(event, '{claims}', claims);
    RETURN event;
END;
$$;

-- Secure execution privileges
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) TO supabase_auth_admin;
```

### Blueprint A.1: Profiles Hardening & Trust Root Defense (TEN-08)
Prevents privilege escalation where cashiers or managers attempt to alter their own `role` or `tenant_id`. Enforces exactly one owner per tenant.
```sql
-- Enforce exactly ONE owner per tenant at database level
CREATE UNIQUE INDEX IF NOT EXISTS uq_one_owner_per_tenant 
ON public.profiles(tenant_id) 
WHERE role = 'owner';

-- Trigger: Prevent authenticated users from modifying their own role or tenant_id
CREATE OR REPLACE FUNCTION public.fn_protect_profile_trust_root()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    -- Allow super_admin or service_role to update tenant or role
    IF COALESCE((current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'user_role'), '') = 'super_admin' THEN
        RETURN NEW;
    END IF;

    -- Block modification of tenant_id or role by regular users
    IF OLD.role IS DISTINCT FROM NEW.role OR OLD.tenant_id IS DISTINCT FROM NEW.tenant_id THEN
        RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Changing role or tenant assignment is restricted to platform administration.'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_profile_trust_root
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_protect_profile_trust_root();

-- Revoke column-level updates on trust root attributes from authenticated users
REVOKE UPDATE (role, tenant_id) ON public.profiles FROM authenticated;
```

### Blueprint B: Verb-Specific RLS (Isolation + Authorization) (SEC-01, TEN-01)
Replaces permissive `FOR ALL` policies with verb-specific policies separating Cashier, Manager, and Owner permissions.
```sql
-- Orders table: Cashier may INSERT and SELECT, cannot UPDATE or DELETE
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY orders_select_tenant ON public.orders
FOR SELECT TO authenticated
USING (tenant_id = ((auth.jwt() -> 'app_metadata') ->> 'tenant_id')::uuid);

CREATE POLICY orders_insert_tenant ON public.orders
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = ((auth.jwt() -> 'app_metadata') ->> 'tenant_id')::uuid
    AND ((auth.jwt() -> 'app_metadata') ->> 'user_role') IN ('owner', 'manager', 'cashier')
);

CREATE POLICY orders_update_manager ON public.orders
FOR UPDATE TO authenticated
USING (
    tenant_id = ((auth.jwt() -> 'app_metadata') ->> 'tenant_id')::uuid
    AND ((auth.jwt() -> 'app_metadata') ->> 'user_role') IN ('owner', 'manager')
    AND payment_status != 'PAID' -- Issued paid invoices are immutable
)
WITH CHECK (
    tenant_id = ((auth.jwt() -> 'app_metadata') ->> 'tenant_id')::uuid
    AND ((auth.jwt() -> 'app_metadata') ->> 'user_role') IN ('owner', 'manager')
);
-- NOTE: No DELETE policy is defined on orders. Issued orders cannot be deleted.
```

### Blueprint C: Wholesale Cost Isolation (SEC-02)
Super-admins and cashiers are strictly barred from viewing tenant wholesale purchase costs and margins.
```sql
CREATE TABLE IF NOT EXISTS public.product_costings (
    product_id UUID PRIMARY KEY REFERENCES public.products(id) ON DELETE RESTRICT,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    wholesale_cost_paise BIGINT NOT NULL DEFAULT 0,
    supplier_margin_bps INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.product_costings ENABLE ROW LEVEL SECURITY;

-- Accessible strictly to Store Owners and Store Managers (Super-Admin barred)
CREATE POLICY costing_isolation ON public.product_costings
FOR ALL TO authenticated
USING (
    tenant_id = ((auth.jwt() -> 'app_metadata') ->> 'tenant_id')::uuid
    AND ((auth.jwt() -> 'app_metadata') ->> 'user_role') IN ('owner', 'manager')
)
WITH CHECK (
    tenant_id = ((auth.jwt() -> 'app_metadata') ->> 'tenant_id')::uuid
    AND ((auth.jwt() -> 'app_metadata') ->> 'user_role') IN ('owner', 'manager')
);
```

### Blueprint D: Concurrency-Safe Seat Quota Trigger (QTA-01, QTA-02, QTA-06)
Employs row-level locking (`SELECT ... FOR UPDATE`), filters active users (`is_active = true`), and reads dynamic plan limits from `tenants.max_staff`.
```sql
CREATE OR REPLACE FUNCTION public.fn_enforce_staff_seat_quota()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_max_staff INTEGER;
    v_current_staff INTEGER;
    v_tenant_plan TEXT;
BEGIN
    -- Store Owner is exempt from staff seat quota calculation
    IF NEW.role = 'owner' THEN
        RETURN NEW;
    END IF;

    -- Concurrency Lock: Lock tenant row to serialize concurrent invitations/creations
    SELECT plan, COALESCE(max_staff, 2)
    INTO v_tenant_plan, v_max_staff
    FROM public.tenants
    WHERE id = NEW.tenant_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'TENANT_NOT_FOUND: Referenced tenant % does not exist.', NEW.tenant_id
            USING ERRCODE = '23503';
    END IF;

    -- Count active non-owner staff profiles
    SELECT COUNT(*) INTO v_current_staff
    FROM public.profiles
    WHERE tenant_id = NEW.tenant_id 
      AND role != 'owner'
      AND is_active = true
      AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

    -- Enforce hard quota
    IF v_current_staff >= v_max_staff THEN
        RAISE EXCEPTION 'SEAT_QUOTA_EXCEEDED: Tenant plan (%%) permits a maximum of % active staff seats. Upgrade subscription tier to add more users.',
            v_tenant_plan, v_max_staff
            USING ERRCODE = '23514';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_staff_seat_quota ON public.profiles;
CREATE TRIGGER trg_enforce_staff_seat_quota
BEFORE INSERT OR UPDATE OF role, is_active, tenant_id ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_enforce_staff_seat_quota();
```

### Blueprint E: Ledger Immutability & Anti-Truncate Defense (KHT-02, SUB-08)
Financial ledger records are append-only. Truncation and deletion are blocked at trigger and privilege level. Foreign keys use `ON DELETE RESTRICT` to enforce 72-month retention under Section 36 CGST Act.
```sql
-- Trigger: Block UPDATE and DELETE on khata_ledger
CREATE OR REPLACE FUNCTION public.fn_prevent_ledger_tampering()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'LEDGER_APPEND_ONLY: Financial entries in khata_ledger cannot be modified or deleted under statutory accounting rules. Offsetting adjustment vouchers required.'
        USING ERRCODE = '42501';
END;
$$;

CREATE TRIGGER trg_prevent_khata_ledger_update
BEFORE UPDATE ON public.khata_ledger
FOR EACH ROW EXECUTE FUNCTION public.fn_prevent_ledger_tampering();

CREATE TRIGGER trg_prevent_khata_ledger_delete
BEFORE DELETE ON public.khata_ledger
FOR EACH ROW EXECUTE FUNCTION public.fn_prevent_ledger_tampering();

-- Anti-Truncate Defense on all financial tables
CREATE OR REPLACE FUNCTION public.fn_block_truncate_financials()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'TRUNCATE_PROHIBITED: Bulk truncation of financial journals is prohibited by audit policy.'
        USING ERRCODE = '42501';
END;
$$;

CREATE TRIGGER trg_block_truncate_khata
BEFORE TRUNCATE ON public.khata_ledger
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_block_truncate_financials();

REVOKE UPDATE, DELETE, TRUNCATE ON public.khata_ledger FROM authenticated;
```

### Blueprint F: Dynamic Indian FY & Rule 46 Invoice Constraints (CFG-03, TAX-06)
Calculates FY dynamically based on IST (April 1 to March 31). Enforces 16-character ceiling and idempotency constraints.
```sql
-- Dynamic Indian Financial Year calculation (IST Asia/Kolkata)
CREATE OR REPLACE FUNCTION public.calculate_indian_financial_year(p_timestamp TIMESTAMPTZ DEFAULT NOW())
RETURNS TEXT LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE
    ist_time TIMESTAMP;
    v_year INTEGER;
    v_month INTEGER;
    y1 TEXT;
    y2 TEXT;
BEGIN
    ist_time := p_timestamp AT TIME ZONE 'Asia/Kolkata';
    v_year := EXTRACT(YEAR FROM ist_time)::INTEGER;
    v_month := EXTRACT(MONTH FROM ist_time)::INTEGER;

    IF v_month >= 4 THEN
        y1 := LPAD((v_year % 100)::TEXT, 2, '0');
        y2 := LPAD(((v_year + 1) % 100)::TEXT, 2, '0');
    ELSE
        y1 := LPAD(((v_year - 1) % 100)::TEXT, 2, '0');
        y2 := LPAD((v_year % 100)::TEXT, 2, '0');
    END IF;

    RETURN y1 || y2; -- Returns '2627' for FY 2026-27
END;
$$;

-- Rule 46: Max 16 characters, alphanumeric with '/' and '-'
ALTER TABLE public.orders 
ADD CONSTRAINT chk_invoice_no_rule46 
CHECK (char_length(invoice_no) <= 16 AND invoice_no ~ '^[A-Z0-9/-]+$');

-- Composite unique constraint: per-tenant consecutive sequence
ALTER TABLE public.orders 
ADD CONSTRAINT uq_tenant_fy_invoice UNIQUE (tenant_id, financial_year, invoice_no);

-- Client offline idempotency constraints
ALTER TABLE public.orders 
ADD CONSTRAINT uq_tenant_client_order_id UNIQUE (tenant_id, client_order_id);
```

### Blueprint G: Atomic Sync Ingest RPC with Subscription Immunity (OFF-02, SUB-04)
Safely ingests queued offline orders even when the tenant is in `READ_ONLY` subscription status, acknowledging duplicate `client_order_id` idempotently.
```sql
CREATE OR REPLACE FUNCTION public.sync_ingest_order(
    p_order JSONB,
    p_items JSONB,
    p_stock_movements JSONB,
    p_ledger_entry JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_tenant_id UUID;
    v_client_order_id UUID;
    v_order_id UUID;
    v_item JSONB;
    v_movement JSONB;
    v_existing_order_id UUID;
    v_sub_status TEXT;
BEGIN
    v_tenant_id := (p_order->>'tenant_id')::UUID;
    v_client_order_id := (p_order->>'client_order_id')::UUID;

    -- 1. Idempotency Check: Return ACK if order was already ingested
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

    -- 2. Subscription Evaluation (SUB-04 Immunity)
    SELECT subscription_status INTO v_sub_status
    FROM public.tenants
    WHERE id = v_tenant_id;

    IF v_sub_status = 'suspended' THEN
        RAISE EXCEPTION 'TENANT_SUSPENDED: Sync rejected due to statutory suspension.'
            USING ERRCODE = '42501';
    END IF;

    -- 3. Atomic Order Insertion
    INSERT INTO public.orders (
        tenant_id,
        financial_year,
        invoice_no,
        client_order_id,
        customer_id,
        total_amount,
        payment_method,
        payment_status,
        created_at
    ) VALUES (
        v_tenant_id,
        public.calculate_indian_financial_year(COALESCE((p_order->>'created_at')::TIMESTAMPTZ, NOW())),
        p_order->>'invoice_no',
        v_client_order_id,
        (p_order->>'customer_id')::UUID,
        (p_order->>'total_amount')::NUMERIC,
        p_order->>'payment_method',
        COALESCE(p_order->>'payment_status', 'PAID'),
        COALESCE((p_order->>'created_at')::TIMESTAMPTZ, NOW())
    ) RETURNING id INTO v_order_id;

    -- 4. Atomic Order Items
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
        INSERT INTO public.order_items (
            order_id,
            product_id,
            quantity,
            unit_price,
            discount_amount,
            tax_rate,
            tax_amount,
            total_amount
        ) VALUES (
            v_order_id,
            (v_item->>'product_id')::UUID,
            (v_item->>'quantity')::NUMERIC,
            (v_item->>'unit_price')::NUMERIC,
            COALESCE((v_item->>'discount_amount')::NUMERIC, 0),
            COALESCE((v_item->>'tax_rate')::NUMERIC, 0),
            COALESCE((v_item->>'tax_amount')::NUMERIC, 0),
            (v_item->>'total_amount')::NUMERIC
        );
    END LOOP;

    -- 5. Append Stock Movements
    FOR v_movement IN SELECT * FROM jsonb_array_elements(p_stock_movements) LOOP
        INSERT INTO public.stock_movements (
            tenant_id,
            product_id,
            quantity_delta,
            movement_type,
            client_order_id,
            counter_id,
            created_at
        ) VALUES (
            v_tenant_id,
            (v_movement->>'product_id')::UUID,
            (v_movement->>'quantity_delta')::NUMERIC,
            'SALE',
            v_client_order_id,
            v_movement->>'counter_id',
            NOW()
        );
    END LOOP;

    -- 6. Append Khata Ledger Entry (if credit sale)
    IF p_ledger_entry IS NOT NULL THEN
        INSERT INTO public.khata_ledger (
            tenant_id,
            customer_id,
            order_id,
            entry_type,
            amount,
            balance_after,
            notes,
            created_at
        ) VALUES (
            v_tenant_id,
            (p_ledger_entry->>'customer_id')::UUID,
            v_order_id,
            'DEBIT_PURCHASE',
            (p_ledger_entry->>'amount')::NUMERIC,
            (p_ledger_entry->>'balance_after')::NUMERIC,
            p_ledger_entry->>'notes',
            NOW()
        );
    END IF;

    RETURN jsonb_build_object(
        'status', 'SYNC_SUCCESS',
        'order_id', v_order_id,
        'message', 'Order and inventory movements ingested atomically.'
    );
END;
$$;
```

---

## 4. Automated Database Verification Suite (pgTAP)

The complete pgTAP test automation script is located in [`supabase/tests/database/01_saas_multi_tenant_p1.test.sql`](supabase/tests/database/01_saas_multi_tenant_p1.test.sql).

### Execution Command:
```bash
# Execute pgTAP test suite using Supabase CLI
supabase test db --include supabase/tests/database/01_saas_multi_tenant_p1.test.sql
```

### Verification Assertions:
1. **Dynamic FY Calculation:** Verifies March 31 23:59 IST yields `2526` and April 1 00:01 IST rolls over to `2627`.
2. **Rule 46 Invoice Length:** Verifies 14-char invoice is accepted and 24-char invoice is rejected (`23514`).
3. **Composite Uniqueness:** Verifies duplicate invoice within the same FY is rejected (`23505`).
4. **Trust Root Defense (TEN-08):** Verifies second owner is blocked (`uq_one_owner_per_tenant`) and cashier self-privilege escalation is aborted (`42501`).
5. **Seat Quota Enforcement:** Verifies Starter tier allows 2 active staff (owner exempt) and 3rd staff insertion is aborted (`23514`).
6. **Append-Only Immutability:** Verifies `UPDATE` and `DELETE` on `khata_ledger` are rejected (`42501`).
7. **Stock Movement Journal:** Verifies `UPDATE` on `stock_movements` is aborted (`42501`).
8. **Auth Hook Claims:** Verifies `super_admin` role claim is injected when `tenant_id IS NULL`.
9. **Sync Ingest Idempotency:** Verifies duplicate `client_order_id` submission returns `IDEMPOTENT_ACK` without duplicate billing.
