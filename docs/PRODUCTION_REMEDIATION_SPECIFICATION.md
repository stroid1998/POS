# 🚀 PRODUCTION REMEDIATION & RELEASE SPECIFICATION (REVISED MASTER)

**System:** Agri-Retail Point of Sale (POS) & Modular Mini-ERP  
**Pilot Client:** Kanwar Enterprises (Shali Bazar, Theog, Shimla, Himachal Pradesh)  
**Standard:** Enterprise Multi-Tenant, Zero Data Leakage, Offline-First Idempotency, Indian Tax Compliance  
**Release Gate:** No tenant other than Kanwar goes live until Phases 0 through 3 and Phase 6 pass.

---

## 1. Executive Remediation Summary & Critical Fixes

| Phase | Goal | Primary Owner | Critical Deliverable |
|---|---|---|---|
| **Phase 0** | **Pilot Blockers** | Client + Owner | Purge bundled seed, remove hardcoded VPA/GSTIN/Bank defaults, eliminate auth bypass, quarantine bad prices & restricted chemicals |
| **Phase 1** | **Tenant Isolation & RLS** | Backend + Client | Single-transaction migration 11 dropping permissive policies; preserve `process_offline_order` until client cutover; per-tenant unique constraints |
| **Phase 2** | **Sync Engine Overhaul** | Client + Backend | Handle all 8 queue item types; exponential backoff retry; tenant-scoped Dexie DB (`KanwarPOSDB_${tenantId}`); server-reserved invoice blocks |
| **Phase 3** | **Khata Ledger & Crypto** | Client | Append-only `khata_ledger` table with derived balance; eliminate balance-clobbering bug; robust blind tokens; fail-loud escrow |
| **Phase 4** | **Checkout & Hardware Gating**| Client | Rules-of-hooks fix; scoped keyboard listeners (stop barcode gun auto-submits); one-shot owner override; touch-screen idle lock fix |
| **Phase 5** | **Pricing, GST & Compliance** | Finance/CA + Client| Post-discount GST computation; statutory half-up rounding (Sec 170 CGST); credit markup pricing precedence; FY 26-27 series |
| **Phase 6** | **Release Verification Gate** | QA | 10-point automated test matrix on staging before production promotion |

---

## 2. Answers to Auditor's Open Code Inquiries

Prior to execution, the requested source files were inspected directly:

1. **`ownerPinService.ts` (`verifyOwnerMasterPin`):**
   * *Auditor Question:* Does an owner session skip the PIN?
   * *Inspection Result:* **YES, it does.** Line 34 states:
     ```typescript
     if (isCurrentRoleOwner) return true;
     ```
     This allows any active `owner` session (including previous demo logins) to completely bypass the master PIN prompt for credit overrides, price floors, and drawer unlocks. In Phase 4, this shortcut is completely removed—all overrides will require explicit PIN entry and create an immutable audit record.

2. **`dexieCrypto.ts` & Dexie Database Scoping:**
   * *Auditor Question:* Is the DEK extractable, and is the Dexie database name tenant-scoped?
   * *Inspection Result:*
     * DEK is generated with `extractable: true` in `crypto.subtle.generateKey` to allow envelope wrapping.
     * `KanwarPOSDatabase` calls `super('KanwarPOSDB')` with a hardcoded static string. It is **NOT** tenant-scoped. Phase 2 introduces dynamic scoping: `KanwarPOSDB_${tenantId}`.

3. **Migration 10 (`tenant_dek_escrow` RLS):**
   * *Auditor Question:* Who can read and overwrite escrow rows today?
   * *Inspection Result:* Migration 10 defines:
     ```sql
     CREATE POLICY "Tenants can manage own escrowed DEK" ON public.tenant_dek_escrow
     FOR ALL TO authenticated
     USING (tenant_id = (SELECT public.current_tenant_id()))
     WITH CHECK (tenant_id = (SELECT public.current_tenant_id()));
     ```
     Any authenticated role (`staff`, `cashier`, `manager`) within the tenant could read or overwrite the escrow key! In Phase 1, this policy is restricted strictly to `owner` and `super_admin`.

4. **Seed Write Path & Plaintext Farmer Debts:**
   * *Auditor Question:* Does the seed bypass `encryptSensitiveRecord`?
   * *Inspection Result:* `seedData.ts` and `hydrateCatalog` insert directly via `db.customers.bulkPut(CUSTOMERS_SEED)`, completely bypassing `encryptSensitiveRecord`. Seeded farmers sit in plaintext and fail blind index queries. In Phase 0, client-side bundle seeding is entirely eradicated.

---

## 3. Detailed Execution Blueprint

### Phase 0: Pilot Blockers (Immediate Execution)
1. **Purge Bundled Seed:** Delete `seedData.ts` from client imports. Replace initial load with an empty state and merchant CSV onboarding.
2. **Eradicate Auth Bypasses:** Remove `thakur3664@gmail.com` bypass and all `demo-owner-uuid-0001` auto-logins. Every user must have a valid Supabase Auth session with a valid JWT.
3. **Eradicate Hardcoded Merchant Defaults:**
   * Remove `02AYPPS3238K1Z2`, `8219740484@okbizaxis`, and UCO Bank account details from `DEFAULT_STORE_SETTINGS` in `settings.ts`.
   * Remove fallback `kanwar.enterprises@upi` in `CheckoutModal.tsx`.
   * Force merchant onboarding: If store profile is incomplete, display a mandatory setup screen.
4. **Quarantine Inverted & Banned Products in Live Catalog:**
   * Mark all ~25 SKUs with `min_selling_price > retail_price` as inactive until corrected.
   * Mark all placeholder rows (`80/100/115/84`) as inactive.
   * Quarantine restricted pesticides (paraquat, carbosulfan, zineb, dimethoate) pending CIB&RC licensing review.

### Phase 1: Database Migration 11 (Atomic Security & Multi-Tenancy Lockdown)
1. **Drop Open Policies in a Single Transaction:**
   * Target all policies from migrations 01, 02, 04, 05, and 07 where `polroles = '{0}'` (PUBLIC) or `polqual = 'true'`.
   * Recreate explicit `TO authenticated` policies enforcing `tenant_id = (SELECT public.current_tenant_id())`.
2. **Preserve Legacy RPC Temporarily:**
   * Retain `process_offline_order` with added tenant-check until the client cutover in Phase 2 is deployed.
3. **Per-Tenant Uniqueness:**
   * Convert global unique constraints to composite unique indexes `(tenant_id, phone)`, `(tenant_id, sku)`, `(tenant_id, code)` across customers, products, warehouses, discount codes, accounts, and journal entries.
4. **Resolve `stock_movements` Collision:**
   * Rename migration 07's table to `depot_stock_transfers`.

### Phase 2: Sync Engine Overhaul (`syncEngine.ts` & `db.ts`)
1. **Full Queue Replay:**
   * Support all 8 queue payload types: `ORDER`, `VOID_ORDER`, `SALES_RETURN`, `UPSERT_CUSTOMER`, `KHATA_SETTLEMENT`, `SUPPLIER_PAYMENT`, `SAVE_BUNDLE`, and `INWARD_PURCHASE`.
2. **Exponential Backoff & Stale Lock Clearing:**
   * Automatically reset items stuck in `syncing` for > 5 minutes.
   * Retry `failed` items with exponential backoff up to 5 attempts before parking for manual operator review.
3. **Tenant-Scoped Dexie DB:**
   * Dynamically initialize `KanwarPOSDatabase` as `KanwarPOSDB_${tenantId}`.
4. **Server-Reserved Invoice Number Blocks:**
   * Terminals reserve blocks of consecutive invoice numbers (e.g. blocks of 100) from the server to guarantee non-colliding, Rule-46 compliant serials offline.

### Phase 3: Khata Ledger, Encryption & Escrow Hardening
1. **Append-Only Khata Ledger Table:**
   * Create `khata_ledger` Dexie table with immutable debit/credit entries.
   * Derive `customer.current_balance` as `SUM(entries)`. Stop mutating the scalar column, permanently eliminating balance-reversion bugs.
2. **Blind Token Indexing:**
   * Tokenize full 10-digit phone, each individual name token, and village prefixes.
3. **Escrow Hardening:**
   * Drop single-round SHA-256 `key_check_hash`.
   * Apply Unicode NFKC normalization (`passphrase.normalize('NFKC')`).
   * Fail loudly if offline or server upsert returns an error—do not set false `isEscrowed` flags.

### Phase 4: Checkout, Hardware & Terminal Lock Ergonomics
1. **Fix Rules of Hooks in `CheckoutModal.tsx`:** Move all `useEffect` declarations above early returns.
2. **Isolate Keyboard Listeners:** Remove global window `keydown`. Ignore barcode scanner number bursts in manual tender fields.
3. **One-Shot Overrides:** Reset `isOwnerOverrideApproved` immediately upon sale completion.
4. **Terminal Lock Touchscreen Fix:** Replace naive `'ontouchstart' in window` with viewport and pointer media queries so touchscreen laptops and POS monitors enforce idle locks properly.

### Phase 5: Tax, Pricing & Accounting Compliance
1. **GST on Post-Discount Subtotal:** Apportion bill discounts across line items before applying tax rates.
2. **Statutory Rounding:** Switch to Section 170 CGST half-up rounding.
3. **Financial Year Formatting:** Dynamically calculate Indian FY (e.g. `26-27` for April 2026 – March 2027).
4. **Pricing Precedence:** Enforce `Credit Tier Price > Retail Price > Bulk Price >= Wholesale Cost`.

### Phase 6: Automated Staging Verification Suite
* **Test 1:** Anonymous key reads return 0 rows across all tables.
* **Test 2:** Cross-tenant reads and mutations strictly return 403 Forbidden.
* **Test 3:** 20 mixed offline actions replay successfully with zero payload loss.
* **Test 4:** Rapid double-Enter and barcode scanner bursts produce exactly 1 order.
* **Test 5:** Khata ledger balance matches server balance across 100 operations.
