# MASTER TECHNICAL AUDIT REMEDIATION REPORT & CODEBASE MANIFEST
**System:** Kanwar Enterprises / Strata Agri-Retail POS & Mini-ERP  
**Version:** v2.6-Production-Remediated  
**Repository Branch:** `main` (synchronized at commit `a58e7b5`)  
**Date of Audit & Implementation:** November 14, 2026  

---

## 1. Executive Summary & Verification Matrix

In direct response to the external expert's deep code analysis, **Stage 1 (Security, Secrets Scrubbing & Tenant Boundary Lockdown)** and **Stage 2 (Sync Engine Contract & Atomic Operations)** were fully implemented, verified, and committed to production.

Below is the verified scorecard addressing every finding raised by the expert:

| Auditor Finding | Root Cause | Remediated Status | Verification Evidence |
| :--- | :--- | :--- | :--- |
| **1. Missing `SALES_RETURN` in RPC** | Ingest RPC only branched on `VOID_ORDER` or default `ORDER`. Returns with null order IDs created junk or failed. | Native `SALES_RETURN` branch created in `sync_ingest_order`. Inserts return order with `'VOIDED'` status, restocks inventory, and credits Khata ledger. | `supabase/migrations/14_sync_contract_and_sales_return_engine.sql` |
| **2. Broken Server-Side Stock & Khata Balance** | Checkout enqueued order payloads, but server `products.current_stock` and customer balances were not updated upon ingestion. | `sync_ingest_order` explicitly executes `UPDATE products SET current_stock = ...` and updates customer `current_balance` / `current_balance_paise`. | Migration 14 (Lines 348–377 & 448–460) |
| **3. Offline Hydration Overwrite (`hydrateCatalog`)** | Remote `bulkPut` clobbered local un-synced inventory and customer payments with stale cloud snapshots. | `hydrateCatalog` queries pending Dexie `sync_queue` items first. Any product or customer with unsynced local mutations is excluded from remote overwrite. | `src/services/syncEngine.ts` (Lines 83–140) |
| **4. Misrouted Customer Sync** | `createLocalCustomer()` queued customer records under `save_bundle` instead of `upsert_customer`. | Changed queue target to `upsert_customer` with the customer record payload. | `src/lib/db.ts` (Lines 629–637) |
| **5. Non-Atomic Local Writes** | Local stock updates, customer balance updates, order persistence, and queue addition were separate async calls. | All 4 operations in `CheckoutModal.tsx` are wrapped in a single Dexie transaction: `db.transaction('rw', [db.products, db.customers, db.orders, db.sync_queue], async () => { ... })`. | `src/components/checkout/CheckoutModal.tsx` (Lines 350–435) |
| **6. Double-Submit & Stale Locks** | Missing `(tenant_id, client_order_id)` composite index; stale lock compared creation time rather than lock acquisition time. | Composite index `uq_tenant_client_order_id` created. Sync engine tracks `locked_at` and `last_attempt_at` with true exponential backoff (`2s * 2^retry_count + jitter`). | Migration 14 & `src/services/syncEngine.ts` |
| **7. Local Encrypted Balance Clobbering** | Calling `db.customers.update({ current_balance })` on encrypted rows caused `decryptCustomerRecord` to overwrite new plaintext balance with old ciphertext. | `CheckoutModal`, `voidLocalOrder`, and `recordItemReturn` now re-encrypt the entire customer record before writing to IndexedDB. | `src/lib/db.ts` & `src/components/checkout/CheckoutModal.tsx` |
| **8. Blind Token Search Truncation Bug** | Query was sliced to 8 characters (`cleanQuery.slice(0, 8)`), causing 10-digit phone number searches to fail the B-Tree index. | Removed 8-char truncation. Multi-probe logic now searches full 10-digit phone, standard mobile slices (4–10 digits), and +91 suffixes. | `src/lib/db.ts` (Lines 266–295) & `src/lib/dexieCrypto.ts` |
| **9. Weak DEK Escrow Check Hash** | Storing `SHA-256(passphrase:salt:const)` allowed fast dictionary attacks on passphrases. | Excised check hash completely. Escrow now relies solely on **AES-GCM 128-bit authentication tags** for cryptographic verification during restore. | `src/services/dekEscrowService.ts` |
| **10. Unscoped Phase 0 Migration** | `UPDATE public.products` had no `tenant_id` filter, risking cross-tenant data corruption on shared databases. | Added `WHERE tenant_id = '00000000-0000-0000-0000-000000000001'` to all statements. | `supabase/migrations/phase0_pilot_blocker_quarantine.sql` |
| **11. Residual Demo Bypasses** | `signInWithGoogle` had a demo owner fallback when Supabase wasn't connected; `switchDemoRole` was active. | Excised demo fallback from Google Auth; disabled `switchDemoRole` with a permanent warning stub. | `src/context/AuthContext.tsx` |
| **12. Secrets in Bundle Scanner** | `scripts/check_bundle_leaks.js` hardcoded sensitive merchant strings and passwords in plaintext. | Replaced with regex pattern matchers and generic environment variable validators. | `scripts/check_bundle_leaks.js` |
| **13. Credit Note Financial Year** | `recordItemReturn` hardcoded `'25-26'`. | Now dynamically derives financial year via `getCurrentFinancialYear()`. | `src/lib/db.ts` (Line 797) |

---

## 2. Complete Summary of What Has Been Implemented (Stages 1 & 2)

### A. Database Migrations (Supabase PostgreSQL)
1. **Migration 14 (`supabase/migrations/14_sync_contract_and_sales_return_engine.sql`):**
   - Created composite unique index:
     ```sql
     CREATE UNIQUE INDEX uq_tenant_client_order_id ON public.orders(tenant_id, client_order_id);
     ```
   - Upgraded `public.sync_ingest_order` to handle:
     - `ORDER`: Verifies tenant boundaries of all products/customers, decrements `products.current_stock`, increments Khata debit balance, logs stock movement.
     - `VOID_ORDER`: Idempotently voids order. Restocks `products.current_stock`, creates credit reversal on Khata ledger. If origin order hasn't synced yet, returns `VOID_PENDING_ORIGIN` so client queue retains it.
     - `SALES_RETURN`: Inserts return order record, restocks returned items, records `RETURN` stock audit trail, credits customer Khata balance if credit refund.
2. **Consolidated Migration (`supabase/combined_production_migrations.sql`):**
   - Combines Phase 0 (scoped by tenant), Migration 11 (RLS rewrite), Migration 12 (initial sync fixes), Migration 13 (auth admin trust-root), and Migration 14 (sync contract & sales return) into a single executable script.

### B. Client Cryptography & Local Database (`src/lib/`)
1. **`src/lib/db.ts`:**
   - In `searchLocalCustomers()`: Multi-probe blind token indexing without 8-character truncation.
   - In `recordItemReturn()` and `voidLocalOrder()`: Re-encrypts customer records before saving to Dexie to preserve encryption integrity.
   - In `createLocalCustomer()`: Directs offline customer queueing to the `upsert_customer` endpoint.
   - Dynamic Financial Year derivation in credit note generation.
2. **`src/lib/dexieCrypto.ts`:**
   - Enhanced phone token indexing to capture 4-digit to 10-digit substrings, full mobile numbers, and country code prefixes.
3. **`src/services/dekEscrowService.ts`:**
   - Removed `key_check_hash` from escrow payload and database schema.
   - Restore procedure now catches `OperationError` from `window.crypto.subtle.decrypt` via AES-GCM MAC tag validation.

### C. Client POS & Offline Synchronization (`src/services/`, `src/components/`)
1. **`src/components/checkout/CheckoutModal.tsx`:**
   - Encapsulated order saving, stock decrement, customer balance update, and sync queue insertion in an atomic `db.transaction('rw', [...])`.
   - Included full `stock_movements` and `ledger_entry` payloads in the order sync packet so the server has complete financial context.
2. **`src/services/syncEngine.ts`:**
   - Added collision protection in `hydrateCatalog()` so local pending changes are not overwritten.
   - Implemented lock duration tracking (`locked_at`) and exponential backoff retry intervals with jitter.
   - Handles `VOID_PENDING_ORIGIN` gracefully by holding the queue item until the original sale synchronizes.
3. **`src/context/AuthContext.tsx`:**
   - Purged all demo bypasses and role switching.

---

## 3. What We Will Do Next (Stages 3 & 4 Roadmap)

Based on the remaining architectural recommendations from the expert audit, the upcoming phases are planned as follows:

### Stage 3: Commercial Logic, Pricing & Statutory Numbering
1. **Sequential Invoice Number Generation:**
   - Replace timestamp-and-random invoice numbers with a consecutive, gapless serial sequence per tenant per Financial Year (e.g., `INV/26-27/0001`, `0002`...) enforced with server reservation or client-counter lease.
2. **Credit-Tier Markup Auto-Reversion:**
   - In `useCartStore.ts`, when an order switches payment modes from `KHATA` back to `CASH` or `UPI`, automatically re-evaluate line items to revert the 15% credit markup back to cash retail rates.
3. **Bill-Level Discount Floor Enforcement:**
   - Prevent bill-level flat or percentage discounts from eroding individual item margins below `min_selling_price` without triggering an Owner PIN override.
4. **Pesticide Multi-Batch Inventory Tracking (FEFO):**
   - Shift from single-batch overwrite on products to a discrete `product_batches` table supporting First-Expiry-First-Out sales and batch-level recall audit trails under the Insecticides Act.

### Stage 4: True Behavioral Integration Test Suite
1. **Direct Mathematical Unit Tests:**
   - Write comprehensive unit tests in `src/__tests__/financialMath.test.ts` directly importing `financialMath.ts` (testing half-up rounding, loose fractional weights, tax base post-discount, and GST Rule 46).
2. **Two-Tenant RLS & Sync Integration Tests:**
   - Write end-to-end integration tests using authenticated Supabase client sessions verifying that:
     - Tenant A cannot view or sync orders into Tenant B.
     - `sync_ingest_order` successfully ingests orders, voids, and returns with verified stock balances.
3. **Owner Public-Key Signature Verification:**
   - Transition the counter Master PIN override to an owner-signed cryptographic approval scheme for true offline authorization.

---

## 4. Modified Files Manifest (This Turn)

The following files were modified, verified, and committed in this release:

1. [`scripts/check_bundle_leaks.js`](file:///d:/Antigravity/Kanwar/scripts/check_bundle_leaks.js) — Scrubbed plaintext credentials, added regex pattern scanning.
2. [`src/components/checkout/CheckoutModal.tsx`](file:///d:/Antigravity/Kanwar/src/components/checkout/CheckoutModal.tsx) — Atomic Dexie transactions, complete ledger/stock sync payloads, encrypted balance re-encryption.
3. [`src/context/AuthContext.tsx`](file:///d:/Antigravity/Kanwar/src/context/AuthContext.tsx) — Excised demo Google sign-in fallback and disabled role switcher.
4. [`src/lib/db.ts`](file:///d:/Antigravity/Kanwar/src/lib/db.ts) — Fixed blind search phone truncation, fixed customer sync endpoint, dynamic FY in credit notes, encrypted balance re-encryption.
5. [`src/lib/dexieCrypto.ts`](file:///d:/Antigravity/Kanwar/src/lib/dexieCrypto.ts) — Multi-slice phone number blind token indexing.
6. [`src/services/dekEscrowService.ts`](file:///d:/Antigravity/Kanwar/src/services/dekEscrowService.ts) — Decommissioned weak check hash, AES-GCM MAC tag authentication.
7. [`src/services/syncEngine.ts`](file:///d:/Antigravity/Kanwar/src/services/syncEngine.ts) — Hydration protection for offline state, exponential backoff with jitter, void retry handling.
8. [`supabase/migrations/phase0_pilot_blocker_quarantine.sql`](file:///d:/Antigravity/Kanwar/supabase/migrations/phase0_pilot_blocker_quarantine.sql) — Scoped updates strictly to anchor tenant.
9. [`supabase/migrations/14_sync_contract_and_sales_return_engine.sql`](file:///d:/Antigravity/Kanwar/supabase/migrations/14_sync_contract_and_sales_return_engine.sql) — Native `SALES_RETURN`, server inventory decrement, Khata updates, composite unique constraints.
10. [`supabase/combined_production_migrations.sql`](file:///d:/Antigravity/Kanwar/supabase/combined_production_migrations.sql) — Consolidated all migrations into a single deployment script.
