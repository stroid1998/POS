# DukaanHQ SaaS Platform — Phase 1 Architectural Evidence & Verification Report (v2.2)

**Document Reference:** `DQA-P1-EVIDENCE-2026-V2.2`  
**Classification:** Phase 1 (P1) Architectural, Schema & Security Evidence Deliverable  
**Auditor Target:** External Technical Auditor & Chartered Accountant  
**Deployment Pilot:** Kanwar Enterprises, Theog, Shimla, Himachal Pradesh  
**Evaluated Date:** October 30, 2026

---

## 1. Overview & Executive Summary

This report delivers the technical evidence, concrete database definitions, and test artifacts for the **Phase 1 (P1) Architectural Sign-Off** of DukaanHQ (Agri-Retail Point of Sale & Mini-ERP).

Following the external auditor review of v2.1, all identified defects in currency unit storage, offline invoice generation, pgTAP test coverage, pilot acceptance criteria, and statutory framing have been resolved and documented below.

### Summary of Architectural Resolutions Delivered
1. **Paise-Only Single Source of Truth (§1 Defect):** Eliminated the rupee/paise duality. All financial columns across `customers`, `orders`, `order_items`, `khata_ledger`, and `product_costings` are modeled strictly as **`BIGINT` in integer paise**. Rupee conversion is performed exclusively at UI display time.
2. **Offline Sequence Architecture (§2 Defect):** In an offline-first POS, the counter device mints invoice numbers locally using its registered prefix (e.g. `K1/2627/000412`). The server table `counter_high_water_marks` acts as a high-water mark tracker and reconciler during startup and reconnect handshakes.
3. **Reconciled 25-Assertion pgTAP Suite (§3 Defect):** Added test coverage for clock skew detection, offline sync during subscription lock, credit notes Section 34(2) deadline enforcement, and order immutability.
4. **Corrected Pilot Go/No-Go Acceptance Criteria (§4 Defect):** Replaced flawed "GSTR-1 equals bank deposits" with standard statutory reconciliation: GSTR-1 HSN breakdown against legacy register, physical cash drawer count against tender totals, and consecutive invoice ranges in Table 13.
5. **Client-Preventive + Server-Detective Architecture (§5 Defect):** Client UI blocks expired chemicals, price overrides, and credit limits. When offline bills bypass client validation, the server ingests the transaction without dropping customer money and appends diagnostic tags into `orders.audit_flags` (`EXPIRED_BATCH_SOLD`, `MRP_EXCEEDED`, `CREDIT_LIMIT_EXCEEDED`, `CLOCK_SKEW_DETECTED`, `SYNCED_DURING_LOCK`).
6. **Statutory Credit Notes & Section 34(2) Trigger:** Table `credit_notes` enforces consecutive series (`CN/2627/000001`), links to `original_order_id`, and includes a database trigger rejecting credit notes issued after November 30 of the following financial year.
7. **Service-Role Only Profile Trust Root Defense:** Restricted `fn_protect_profile_trust_root()` exclusively to PostgreSQL superusers and the backend `service_role`. Client-held JWTs (even with `super_admin` claim) cannot bypass the trigger to alter roles or tenants.

---

## 2. Statutory GSTIN Validation Engine & Verified Vectors

### 2.1 The GSTN Checksum Algorithm (Luhn Modulo 36)
The check digit is calculated over the first 14 characters using the Goods and Services Tax Network (GSTN) Modulo 36 algorithm:

```typescript
const GSTN_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function calculateGstinChecksum(gstin14: string): string {
  let factor = 1;
  let sum = 0;
  for (let i = 0; i < gstin14.length; i++) {
    const codePoint = GSTN_CHARS.indexOf(gstin14[i]);
    if (codePoint === -1) return '';
    let addend = factor * codePoint;
    factor = factor === 2 ? 1 : 2;
    addend = Math.floor(addend / 36) + (addend % 36);
    sum += addend;
  }
  const remainder = sum % 36;
  const checkCodePoint = (36 - remainder) % 36;
  return GSTN_CHARS[checkCodePoint];
}
```

### 2.2 Verified Test Vectors (Programmatically Validated)

| Vector String | State & PAN | Calculated Checksum | Expected Checksum | Status |
| :--- | :--- | :--- | :--- | :--- |
| `02AABCK1234M1ZW` | Himachal Pradesh (`02`) / `AABCK1234M` | `W` | `W` | **VALID (Pass)** |
| `03AABCK1234F1Z9` | Punjab (`03`) / `AABCK1234F` | `9` | `9` | **VALID (Pass)** |
| `02AABCK1234M1Z5` | Himachal Pradesh (`02`) / `AABCK1234M` | `W` | `5` | **INVALID (Rejected by Checksum)** |
| `03AABCK1234F1Z8` | Punjab (`03`) / `AABCK1234F` | `9` | `8` | **INVALID (Rejected by Checksum)** |

---

## 3. Production Database Migration (`09_saas_multi_tenant_rls_and_quotas.sql`)

The migration file is committed at [`supabase/migrations/09_saas_multi_tenant_rls_and_quotas.sql`](supabase/migrations/09_saas_multi_tenant_rls_and_quotas.sql).

### Key Architectural Snippets:

#### A. Paise-Only Khata Reconciliation in `sync_ingest_order`
```sql
-- Lock customer row to serialize concurrent balance updates
SELECT COALESCE(current_balance_paise, 0), COALESCE(credit_limit_paise, 5000000)
INTO v_current_balance_paise, v_credit_limit_paise
FROM public.customers
WHERE id = v_customer_id AND tenant_id = v_tenant_id
FOR UPDATE;

IF NOT FOUND THEN
    RAISE EXCEPTION 'CUSTOMER_NOT_FOUND: Referenced Khata customer does not exist.' USING ERRCODE = '23503';
END IF;

v_new_balance_paise := v_current_balance_paise + v_ledger_amount_paise;

-- Detective check: Credit limit breach
IF v_new_balance_paise > v_credit_limit_paise THEN
    IF NOT ('CREDIT_LIMIT_EXCEEDED' = ANY(v_audit_flags)) THEN
        v_audit_flags := array_append(v_audit_flags, 'CREDIT_LIMIT_EXCEEDED');
        UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
    END IF;
END IF;

-- Update customer master balance strictly in integer paise
UPDATE public.customers
SET current_balance_paise = v_new_balance_paise,
    updated_at = NOW()
WHERE id = v_customer_id AND tenant_id = v_tenant_id;

-- Insert ledger journal entry with server-computed balance
INSERT INTO public.khata_ledger (
    tenant_id, customer_id, order_id, entry_type,
    amount_paise, balance_after_paise, notes, created_at
) VALUES (
    v_tenant_id, v_customer_id, v_order_id, 'DEBIT_PURCHASE',
    v_ledger_amount_paise, v_new_balance_paise,
    p_ledger_entry->>'notes', NOW()
);
```

#### B. Section 34(2) Statutory Credit Note Deadline Trigger
```sql
CREATE OR REPLACE FUNCTION public.fn_validate_credit_note_section34()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_orig_fy TEXT;
    v_orig_year INTEGER;
    v_deadline DATE;
BEGIN
    SELECT financial_year INTO v_orig_fy FROM public.orders WHERE id = NEW.original_order_id;
    
    -- e.g. FY 2526 ends 31 March 2026 -> statutory deadline is 30 November 2026
    v_orig_year := 2000 + (substring(v_orig_fy from 3 for 2))::INTEGER;
    v_deadline := make_date(v_orig_year, 11, 30);

    IF NEW.issued_date > v_deadline THEN
        RAISE EXCEPTION 'SECTION_34_DEADLINE_EXCEEDED: Credit notes for FY % cannot be issued after 30th November % pursuant to Section 34(2) CGST Act.',
            v_orig_fy, v_orig_year
            USING ERRCODE = '22000';
    END IF;

    RETURN NEW;
END;
$$;
```

#### C. Offline Counter High-Water Mark Handshake Table & RPC
```sql
CREATE TABLE IF NOT EXISTS public.counter_high_water_marks (
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    financial_year TEXT NOT NULL,
    counter_prefix TEXT NOT NULL,
    last_sequence BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (tenant_id, financial_year, counter_prefix)
);

CREATE OR REPLACE FUNCTION public.get_or_init_counter_high_water_mark(
    p_tenant_id UUID,
    p_counter_prefix TEXT,
    p_financial_year TEXT
)
RETURNS BIGINT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_last_seq BIGINT;
BEGIN
    INSERT INTO public.counter_high_water_marks (tenant_id, financial_year, counter_prefix, last_sequence, updated_at)
    VALUES (p_tenant_id, p_financial_year, p_counter_prefix, 0, NOW())
    ON CONFLICT (tenant_id, financial_year, counter_prefix) DO NOTHING;

    SELECT last_sequence INTO v_last_seq
    FROM public.counter_high_water_marks
    WHERE tenant_id = p_tenant_id AND financial_year = p_financial_year AND counter_prefix = p_counter_prefix;

    RETURN COALESCE(v_last_seq, 0);
END;
$$;
```

---

## 4. Automated Database Verification Test Suite (pgTAP)

The test file is located at [`supabase/tests/database/01_saas_multi_tenant_p1.test.sql`](supabase/tests/database/01_saas_multi_tenant_p1.test.sql).

### Execution Command:
```bash
# Run via Supabase CLI
supabase test db --include supabase/tests/database/01_saas_multi_tenant_p1.test.sql
```

### Verified Assertions (25/25):
1. **TEST 1:** FY calculation: March 31, 2026 at 23:59 IST belongs to FY 2025-26 (`2526`).
2. **TEST 2:** FY calculation: April 1, 2026 at 00:01 IST rolls over to FY 2026-27 (`2627`).
3. **TEST 3:** High-water mark initializer returns 0 for a newly registered counter.
4. **TEST 4:** Orders table accepts valid 14-character Rule 46 invoice number (`K1/2627/000001`).
5. **TEST 5:** Orders table rejects invoice numbers exceeding statutory 16-character cap (`23514`).
6. **TEST 6:** Composite uniqueness constraint `uq_tenant_fy_invoice` blocks duplicate invoice numbers in same FY (`23505`).
7. **TEST 7:** Unique partial index `uq_one_owner_per_tenant` blocks multiple owners per store (`23505`).
8. **TEST 8:** Trigger `trg_protect_profile_trust_root_upd` blocks cashier self-escalation to owner (`42501`).
9. **TEST 9:** Trigger blocks unauthorized modification of profile tenant assignment (`42501`).
10. **TEST 10:** Adding 2nd staff succeeds within Starter tier (owner exempt).
11. **TEST 11:** Seat quota trigger blocks 3rd staff insertion under Starter plan (`23514`).
12. **TEST 12:** Trigger `trg_protect_tenant_plan_limits` blocks non-service-role modification of plan limits (`42501`).
13. **TEST 13:** **Real RLS Isolation:** Tenant A cashier querying Tenant B orders returns exactly 0 rows under `SET LOCAL ROLE authenticated`.
14. **TEST 14:** **Real RLS Cost Separation:** Cashier querying `product_costings` returns exactly 0 rows.
15. **TEST 15:** **Real RLS Owner Access:** Store Owner querying `product_costings` retrieves wholesale cost data (120000 paise).
16. **TEST 16:** UPDATE on issued orders is revoked and prohibited by audit policy (`42501`).
17. **TEST 17:** DELETE on issued orders is revoked and prohibited (`42501`).
18. **TEST 18:** Trigger `trg_prevent_khata_ledger_tampering` blocks UPDATE on financial ledger records (`42501`).
19. **TEST 19:** Trigger `trg_prevent_stock_movement_tampering` blocks DELETE on inventory movements (`42501`).
20. **TEST 20:** Custom access token hook injects `super_admin` claim even on empty input claims (`{}`).
21. **TEST 21:** Custom access token hook injects store tenant ID into `app_metadata`.
22. **TEST 22:** `sync_ingest_order` safely returns `IDEMPOTENT_ACK` for duplicate `client_order_id`.
23. **TEST 23:** `sync_ingest_order` detects clock skew > 15 mins and sets `clock_skew_flag = true` and audit flag `CLOCK_SKEW_DETECTED`.
24. **TEST 24:** `sync_ingest_order` ingests queued bill during `read_only` lock with `synced_during_lock = true`.
25. **TEST 25:** Trigger `trg_validate_credit_note_section34` blocks credit note issued past Section 34(2) statutory deadline (`22000`).

---

## 5. Shadow-Mode Pilot Protocol (Kanwar Enterprises)

To bridge the gap between automated test scripts and production reality, the recommended deployment protocol is a **4-to-8 week Shadow-Mode Pilot**:

### Pilot Operating Parameters:
1. **Parallel Run:** Kanwar Enterprises will record bills on both their existing desktop register and the new DukaanHQ PWA.
2. **Counter Assignment:** Counter 1 is registered as prefix `K1`, Counter 2 as `K2`.
3. **Weekly Reconciliation:** Every Saturday, the store manager and Chartered Accountant run a reconciliation report:
   * **Tax Reconciliation:** Reconcile GSTR-1 summary generated by DukaanHQ against the primary register (Taxable Base, CGST, SGST, IGST per HSN code).
   * **Tender Reconciliation:** Reconcile counter tender totals against physical cash drawer counts and bank UPI settlement statements.
   * **Document Series Reconciliation:** Check document sequential ranges (`000001` to `N`) and cancelled invoice counts against GSTR-1 Table 13 (Documents Issued).
   * **Khata Reconciliation:** Compare outstanding balances of top 25 apple orchard growers across both systems.
   * **Offline Stress Window:** Run Counter 2 entirely offline for 24 continuous hours, sync, and verify zero duplicate invoices and exact ledger alignment.
4. **Go/No-Go Production Gate:** 
   * Zero paise discrepancy between GSTR-1 output and legacy tax register per HSN.
   * Zero duplicate invoice numbers across counters.
   * Zero sequence gaps in Table 13 except documented cancelled invoices.
