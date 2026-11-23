# 🛡️ KANWAR ENTERPRISES — CONSOLIDATED ENGINEERING REMEDIATION PLAN

**Target System:** Agri-Retail Point of Sale (POS) & Modular Mini-ERP  
**Primary Pilot:** Kanwar Enterprises, Theog, Shimla (Himachal Pradesh)  
**Status:** Pre-Production Architectural Hardening  
**Auditor Severity:** Critical / High / Compliance

---

## 1. Executive Summary & Root Cause Synthesis

The expert audit revealed three interconnected structural flaws:
1. **Multi-Tenant Leakage & Stale Identity Defaults:** Legacy migrations (01, 02, 04, 05, 07) created open `anon` and permissive `USING (true)` policies. The client codebase hardcoded Kanwar Enterprises' GSTIN, UPI VPA (`8219740484@okbizaxis`), and seed catalog into defaults, allowing other tenants to inherit Kanwar data or route customer UPI funds to Kanwar.
2. **Offline-First Cryptographic & Balance Blindness:** While Dexie records were encrypted, mutating plaintext `current_balance` directly resulted in `decryptSensitiveRecord` silently reverting customer debts to `0`, making Khata credit limits un-enforced. The sync queue dropped non-order payloads and retried nothing.
3. **Checkout & Counter Ergonomics:** Modal hooks violation, one-time invoice number generation per component mount, sticky owner PIN approvals, and global keyboard handlers allowing barcode gun digits to trigger accidental sales.

---

## 2. Phased Engineering Execution Roadmap

```mermaid
flowchart TD
    A["Phase 1: DB Security Lockdown"] --> B["Phase 2: Sync Engine & Queue Replay"]
    B --> C["Phase 3: Checkout & Terminal Ergonomics"]
    C --> D["Phase 4: Encryption & Khata Audit Trail"]
    D --> E["Phase 5: Financial Math, HSN & Pricing Audit"]
```

---

### Phase 1: Database Migration 11 (`11_critical_security_and_rls_lockdown.sql`)
- **Drop All Permissive & Anon Policies:** Purge every policy from migrations 01–07 where `polqual = 'true'` or roles include `anon`.
- **Enforce Explicit `TO authenticated`:** Every table (`products`, `customers`, `orders`, `khata_transactions`, `suppliers`, `accounts`, `spray_bundles`) must strictly filter by `tenant_id = (SELECT public.current_tenant_id())`.
- **Resolve `stock_movements` Collision:** Rename migration 07's table to `depot_stock_transfers` to prevent column collisions with migration 09's `stock_movements`.
- **Harden Trust Root Triggers:** Remove `SECURITY DEFINER` from `fn_protect_profile_trust_root` and inspect `session_user` and `request.jwt.claims ->> 'role'` instead of `current_user`.
- **Align Role Enums:** Add `'manager'` and `'field'` to `public.user_role` and grant cashier staff the ability to insert customers.

---

### Phase 2: Sync Engine Overhaul (`syncEngine.ts` & `db.ts`)
- **Retire Legacy RPC:** Point all order ingestion to `sync_ingest_order` with JWT-derived `tenant_id`.
- **Full Queue Replay:** Stop discarding non-order items. Implement distinct handlers for:
  - `khata_settlement`
  - `UPSERT_CUSTOMER`
  - `supplier_payment`
  - `save_bundle`
  - `save_lead`
- **Resilient Retry Mechanics:** Query both `pending` and `failed` queue items with exponential backoff and max retry limits. Automatically reset stale `syncing` items (> 5 min).
- **Tenant-Scoped Dexie DB:** Instantiate `KanwarPOSDatabase` dynamically as `KanwarPOSDB_${tenantId}` so multiple tenants on a shared browser cannot read each other's IndexedDB.
- **Eliminate Auto-Seeding:** Remove the `< 400` product check that forces Kanwar's catalog into other tenants. Provide an empty state with CSV import instead.

---

### Phase 3: Checkout Modal & Terminal Ergonomics (`CheckoutModal.tsx`, `OwnerPinModal.tsx`)
- **Fix Rules of Hooks:** Move all keyboard and timer `useEffect` declarations before any conditional `if (!isOpen) return null`.
- **Dynamic Invoice Sequence:** Generate unique, sequential invoice numbers per sale rather than caching a single state on modal mount.
- **One-Shot Owner Override:** Reset `isOwnerOverrideApproved` immediately upon order completion or modal dismissal.
- **Isolate Keyboard Handlers:** Remove window-level `keydown` listeners. Prevent scanner numbers from typing into tender amounts or submitting transactions on trailing `Enter`. Use an `isProcessing` ref to guard against double-taps.
- **OwnerPinModal Fixes:** Clear the entered PIN on close/success. Remove automatic bypasses for `owner` sessions unless verified against stored PIN hash.

---

### Phase 4: Customer Encryption & Khata Integrity (`dexieCrypto.ts`, `db.ts`)
- **Fix Balance Clobbering:** When Khata balance changes, re-encrypt the updated debt inside the ciphertext payload so `decryptSensitiveRecord` never resets it to zero.
- **Local Ledger Table:** Introduce an append-only `khata_transactions` Dexie table. Calculate balances deterministically rather than relying on a mutable scalar.
- **Blind Index Query Alignment:** Expand `generateBlindTokens` to index full 10-digit phone numbers and multi-word names so customer searches never fail.
- **Escrow Hardening:** Drop GPU-crackable `key_check_hash`. Require `owner` role for escrow uploads and fail loudly on network errors rather than setting a false `isEscrowed` flag.

---

### Phase 5: Financial Math, Pricing & Compliance (`financialMath.ts`, `settings.ts`)
- **GST Post-Discount Tax:** Calculate line-item GST on the net price after invoice-level discounts.
- **Statutory Half-Up Rounding:** Replace half-even rounding with standard half-up rounding in accordance with Section 170 CGST Act.
- **FY 26-27 Update:** Update default invoice prefix to `KE/SL/26-27`. Remove hardcoded fallback GSTIN and VPA from `settings.ts` and `receipt.ts`.
- **Catalog Cleanup:** Fix inverted price SKUs (`min_selling_price > retail_price`), remove placeholder 80/100/115 prices, and verify all pesticide formulations against the CIB&RC banned list before merchant launch.
