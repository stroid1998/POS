# DukaanHQ & AgriPOS ERP — Commercial QA, Compliance & Security Audit Protocol (v2.1 Master)

**Document Reference:** `DQA-PROT-2026-V2.1-MASTER`  
**Classification:** Enterprise Pre-Production Statutory & Technical Validation  
**Target Architecture:** Multi-Tenant Supabase (PostgreSQL 15+) with Hard RLS + Offline-First Dexie.js PWA  
**Jurisdiction & Compliance:** CGST/SGST/IGST Act (Rule 46), Section 10 IGST (Place of Supply), Insecticides Act 1968, DPDP Act 2023, Legal Metrology (Packaged Commodities) Rules 2011, RBI/NPCI Guidelines

---

## SECTION 1: Architectural & Statutory Disclosure (Revised)

### 1.1 Auditor Questionnaire Responses

#### 1. Scope & Relationship to v1
* **Protocol Model:** This document (v2.1 Master) **consolidates v1 (UI/UX, fast-finger billing, held carts, CRM, admin quotas) and v2/v2.1 (deep financial correctness, offline sync invariants, penetration security)** into a single unified protocol. No tests are dropped.

#### 2. Supabase Tenancy & Security Architecture
* **JWT Claim Security:** `tenant_id` and `user_role` are stored exclusively in **`auth.users.app_metadata`** (managed via server-side Admin API / custom Postgres access-token hook). Client calls to `supabase.auth.updateUser({ data: { tenant_id: '...' } })` target `user_metadata` and have **zero effect** on RLS policies.
* **Separation of Sensitive Costs (`wholesale_cost`):**
  * To circumvent the limitation where all users share the Postgres `authenticated` connection role, wholesale costs and vendor margins are extracted into a separate table: `product_costings (product_id PK, tenant_id, wholesale_cost_paise, supplier_margin_bps)`.
  * RLS Policy on `product_costings`:
    ```sql
    CREATE POLICY owner_manager_costing_access ON product_costings
    FOR SELECT TO authenticated
    USING (
      tenant_id = ((auth.jwt() -> 'app_metadata') ->> 'tenant_id')::uuid
      AND ((auth.jwt() -> 'app_metadata') ->> 'user_role') IN ('owner', 'manager', 'super_admin')
    );
    ```
  * Staff/cashier queries to `product_costings` return `[]`. Public views and functions use `security_invoker = true`.
* **Database Schema Primitives:** All monetary amounts are modeled as `BIGINT` in **integer paise** (₹1.00 = `100`). Floating-point types (`FLOAT`, `REAL`, `DOUBLE PRECISION`) are prohibited in financial schemas.

#### 3. Sync & Queue Topology
* **Append-Only Inventory Ledger:** Inventory is not an updateable scalar column prone to Last-Write-Wins (LWW) clobbering. It is derived from an append-only stock movement journal:
  `stock_movements (id, tenant_id, product_id, batch_id, movement_type, quantity_delta, counter_id, client_order_id, created_at)`
  * Scalar stock counts are materialized asynchronously or calculated on demand: `stock_level = SUM(quantity_delta)`.
  * Offline syncs append negative movements. A collision resulting in negative balance is logged with an exception flag for depot restock without blocking billing or destroying historical ledger entries.
* **Idempotency Matrix:**
  * Sales Orders: Deduped via `client_order_id` (UUIDv4 generated at cart checkout).
  * Khata Settlements: Deduped via `client_payment_id` (UUIDv4 generated at payment receipt).
* **Clock Skew Threshold:** Client timestamps are compared against server NTP time during every online handshake. If `|client_time - server_time| > 15 minutes`, offline credit authorizations and sales are blocked until time synchronization occurs.

#### 4. Turnover Band & Fertilizer/Insecticide Scope
* **Turnover Band:** Below ₹5 Crore aggregate annual turnover (exempt from mandatory B2B e-Invoicing IRN generation under Rule 48(4), but subject to 4-digit HSN reporting).
* **Subsidized Urea & DBT Policy:** **Explicitly Out of Scope.** Subsidized fertilizers requiring mandatory biometric PoS terminal integration with the Government of India Department of Fertilizers (iFMS / DBT portal) are not billed through this web/mobile software. Only non-subsidized bio-fertilizers, water-soluble fertilizers (WSF), micronutrients, and crop protection agrochemicals are supported.
* **Insecticides Statutory Requirement:** Retail invoices must display:
  1. Principal place of business address.
  2. Insecticide Retail License Number.
  3. Batch Number, Manufacturing Date, and Expiry Date per line item.

---

### 1.2 Statutory Legal Specifications

#### Rule 46 Compliant Invoice Identifier
GST Rule 46 strictly restricts tax invoice identifiers to **a maximum of 16 characters**, consisting solely of alphanumeric characters, hyphens (`-`), and forward slashes (`/`), unique for each financial year.

* **DukaanHQ Deterministic Formula:** `[COUNTER_PREFIX][YEAR_CODE]/[SEQUENCE]`
  * Maximum 14 Characters: `K1/2627/000412`
    * `K1`: Store Counter 1 (2 characters)
    * `/`: Delimiter (1 character)
    * `2627`: FY 2026-27 (4 characters)
    * `/`: Delimiter (1 character)
    * `000412`: 6-digit sequence (6 characters, up to 999,999 bills/year/counter)
    * **Total Length:** 14 characters ($\le 16$, 100% compliant).

#### Section 10 IGST — Place of Supply (PoS) Determination
Under Section 10(1)(a) & (c) of the Integrated Goods and Services Tax Act 2017:
* **Over-the-Counter (Cash & Carry):** Place of supply is the retailer's physical location where movement of goods terminates in delivery to the recipient.
  * *Example:* A farmer from Uttarkashi (Uttarakhand - 05) purchasing at the counter in Theog (Himachal Pradesh - 02) $\rightarrow$ **Place of Supply = `02 HP`** $\rightarrow$ **Intra-State GST (CGST + SGST)**.
* **Delivery / Dispatched Sales:** Place of supply is where the goods are delivered to the recipient.
  * *Example:* Theog store dispatches a power sprayer to an orchard in Uttarkashi $\rightarrow$ **Place of Supply = `05 UK`** $\rightarrow$ **Inter-State GST (IGST)**.

#### Tax-Inclusive (MRP) Reverse Calculation Engine
Per the Legal Metrology (Packaged Commodities) Rules 2011, packaged consumer goods must display Maximum Retail Price (MRP) inclusive of all taxes.
$$\text{Taxable Value (Paise)} = \text{round}\left( \frac{\text{MRP (Paise)} \times 10000}{10000 + (\text{GST Rate } \% \times 100)} \right)$$
$$\text{GST Amount (Paise)} = \text{MRP (Paise)} - \text{Taxable Value (Paise)}$$

*Example (MRP ₹118.00 at 18% GST):*
* $\text{Taxable Value} = \text{round}\left(\frac{11800 \times 10000}{11800}\right) = 10000 \text{ paise (₹100.00)}$
* $\text{CGST 9\%} = 900 \text{ paise (₹9.00)}$
* $\text{SGST 9\%} = 900 \text{ paise (₹9.00)}$
* $\text{Total Invoice Sum} = 10000 + 900 + 900 = 11800 \text{ paise (₹118.00)}$

---

## SECTION 2: Master Test Suites (Consolidated v1 + v2.1)

---

### Test Suite 1: GST, Currency Math & Invoicing Correctness

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **TAX-01** | **Paise Integer Storage (No Float Drifts)** | Calculate 18% GST on base ₹105.55. Inspect database payload. | Stored strictly in integer paise: Base = `10555`, GST = `1900`, Total = `12455`. Floating-point binary drifts (`.0000000000004`) strictly prevented in all database queries. | **BLOCKER** |
| **TAX-02** | **Tax-Inclusive MRP Reverse Math & Odd-Paise Split** | Item with statutory MRP ₹149.00 inclusive of 18% GST (odd-paise allocation test). | Total Paise = `14900`.<br>• Taxable Base = $\text{round}(14900 \times 10000 / 11800) = 12627\text{ paise (₹126.27)}$.<br>• Total Tax = $14900 - 12627 = 2273\text{ paise (₹22.73)}$.<br>• Odd-Paise Split Rule: $\text{CGST} = \lfloor 2273 / 2 \rfloor = 1136\text{ paise (₹11.36)}$; $\text{SGST} = 2273 - 1136 = 1137\text{ paise (₹11.37)}$ (1-paisa remainder allocated to SGST per standard Indian accounting practice).<br>Invariant: $\text{Base} + \text{CGST} + \text{SGST} = 12627 + 1136 + 1137 = 14900\text{ paise (₹149.00)}$. Line matches MRP exactly with zero paise drift. | **CRITICAL** |
| **TAX-03** | **Pro-Rata Discount Allocation Across Mixed-Rate Cart** | Cart has Item A (18% GST, ₹1,000) and Item B (5% GST, ₹500). Apply overall coupon/discount of ₹150. | Discount apportioned by base ratio (2:1):<br>• Item A discounted by ₹100 $\rightarrow$ Net Base ₹900, 18% GST = ₹162<br>• Item B discounted by ₹50 $\rightarrow$ Net Base ₹450, 5% GST = ₹22.50<br>Taxes calculated on net discounted bases, never pre-discount. | **CRITICAL** |
| **TAX-04** | **Place of Supply: Counter vs Delivery** | 1. Farmer from UK (05) picks up in Theog store (02).<br>2. Same farmer orders sprayer shipped to Uttarkashi (05). | Case 1 (Counter Pickup): CGST (9%) + SGST (9%), PoS = 02 HP.<br>Case 2 (Dispatched Delivery): IGST (18%), PoS = 05 UK. Tax invoice notes supply under inter-state trade. | **CRITICAL** |
| **TAX-05** | **B2B GSTIN Format & Checksum Test Vectors** | Test engine against battery of valid and invalid GSTIN vectors. | Checksum verified via ISO/IEC 7064 Mod 37, 36:<br>• **Valid HP GSTIN:** `02AABCK1234M1Z5` (State 02, valid PAN, 1 entity, Z default, checksum 5) $\rightarrow$ Accepted.<br>• **Valid Punjab GSTIN:** `03AABCK1234F1Z9` (State 03, valid PAN, 1 entity, Z default, checksum 9) $\rightarrow$ Accepted.<br>• **Invalid Checksum:** `02AABCK1234M1Z4` (Checksum fails) $\rightarrow$ Rejected with error: *"Invalid GSTIN checksum character"*; blocks tax invoice issue.<br>• **Invalid State Code:** `99AABCK1234M1Z5` (State 99 non-existent) $\rightarrow$ Rejected.<br>• **Format Mismatch:** `ABCDE1234F` (PAN entered instead of GSTIN) $\rightarrow$ Rejected. | **HIGH** |
| **TAX-06** | **Consecutive 16-Char Invoice Sequence & FY Rollover** | 1. Generate bill at 23:59 IST, March 31, 2026.<br>2. Generate bill at 00:01 IST, April 1, 2026. | Bill 1: `K1/2526/009841` (14 chars).<br>Bill 2: `K1/2627/000001` (14 chars).<br>Length $\le 16$ chars per Rule 46. FY prefix increments. Counter sequence resets to 1. Zero duplicate or missing numbers. | **BLOCKER** |
| **TAX-07** | **GST Credit Note Statutory Linking** | Return item against original invoice `K1/2627/000412`. | Generates document from distinct series `CN/2627/000084` referencing original invoice `K1/2627/000412` and date. Reverses original output tax proportionately in GSTR-1 ledger. | **CRITICAL** |
| **TAX-08** | **Composition Scheme Bill of Supply** | Toggle tenant GST status to `Composition Dealer`. | Header legally changes to **"BILL OF SUPPLY"**. Tax rate and tax breakdown columns are suppressed. Legal notice "Composition taxable person, not eligible to collect tax on supplies" is rendered. | **HIGH** |

---

### Test Suite 2: Agri-Retail Compliance & Batch/Inventory Control

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **AGR-01** | **FEFO Automatic Batch Allocation** | Stock has Batch A (Exp: 2026-11) and Batch B (Exp: 2027-06). Cashier scans product. | Cart auto-selects Batch A. Manual switch to Batch B flags notice: *"Earlier expiring batch available"*. | **HIGH** |
| **AGR-02** | **Expired Chemical Hard-Block** | Attempt to bill Mancozeb Batch C (Expiry Date: yesterday). | POS hard-blocks addition to cart. Error displayed: *"Sale blocked: Batch expired on [Date]. Distribution prohibited under statutory crop protection rules."* Manager override cannot bypass. | **BLOCKER** |
| **AGR-03** | **Statutory Licenses on Invoice Header** | Inspect tax invoice for pesticide sale. | Header renders Retailer Insecticide License No. and Fertilizer Registration No. Each pesticide line prints manufacturer batch number, manufacturing date, and expiry date. | **HIGH** |
| **AGR-04** | **Restricted Chemical Identity Verification & DPDP Compliance** | Attempt sale of registered restricted chemical. | POS requests Farmer Alternate ID / Kisan ID. Aadhaar numbers are strictly rejected from input to prevent unauthorized storage under DPDP Act 2023. Audit logs record mandatory consent. | **HIGH** |
| **AGR-05** | **MRP Ceiling Enforcement (Legal Metrology)** | Attempt to set product selling price higher than printed manufacturer MRP. | System blocks price entry with error: *"Selling price (₹X) exceeds statutory Maximum Retail Price (₹Y) under Legal Metrology Rules."* | **CRITICAL** |
| **AGR-06** | **CSV Formula Injection Prevention (Opening Balances)** | Upload customer Khata CSV containing cell `=cmd|' /C calc'!A0` or `@SUM(1+1)`. | Parser sanitizes cells starting with `=`, `+`, `-`, `@`. Strips execution characters before storing strings in database. Exports safely escape quotes. | **CRITICAL** |

---

### Test Suite 3: Customer Khata Sub-Ledger & Invariant Integrity

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **KHT-01** | **Sub-Ledger Balance Invariant Check** | Query customer with 100 historical debit/credit transactions. | Database invariant holds: `customer.current_balance_paise == SUM(debit_paise - credit_paise)`. Zero variance. | **BLOCKER** |
| **KHT-02** | **Append-Only Immutability Verification** | Execute `DELETE FROM customer_ledger_entries WHERE id = ...;` or `UPDATE ... SET debit_paise = 0`. | PostgreSQL trigger aborts with error code `42501`: *"Ledger is append-only. Corrections require offsetting vouchers."* | **BLOCKER** |
| **KHT-03** | **Payment Settlement Idempotency** | Submit payment settlement of ₹5,000 twice with identical `client_payment_id`. | Second request returns HTTP 200 with cached receipt payload. Database logs exactly one credit entry of ₹5,000. Balance decreases by ₹5,000, not ₹10,000. | **CRITICAL** |
| **KHT-04** | **Credit Limit Enforcement Override** | Limit ₹50,000, balance ₹48,000. Attempt ₹5,000 Khata sale. | Transaction blocked. Requires explicit manager PIN. If approved, ledger records `overdraft_override: true, approved_by_user_id: [UUID]`. | **HIGH** |
| **KHT-05** | **Seasonal Credit Surcharge (Late Fee) Tax Treatment** | Accrue 15% per annum surcharge on ₹10,000 invoice overdue by 90 days. | Surcharge = $10000 \times 0.15 \times (90/365) = ₹369.86$. Surcharge forms part of value of supply under GST Section 15(2)(d). System issues statutory debit note with applicable GST. | **HIGH** |
| **KHT-06** | **Concurrent Settlement Serialization** | Counter 1 posts ₹4,000 payment while Counter 2 posts ₹2,000 payment on same customer simultaneously. | Postgres row-level lock (`FOR UPDATE`) serializes transactions. Final balance reflects exact reduction of ₹6,000. Zero race-condition overwrite. | **CRITICAL** |
| **KHT-07** | **WhatsApp Khata Payment Reminder with UPI Deep Link** | In Ledger, select customer with ₹14,500 balance $\rightarrow$ click *Send Reminder*. | System generates pre-filled WhatsApp URI: `https://api.whatsapp.com/send?phone=919816000001&text=Dear%20Farmer...%20Pending%20Balance%3A%20INR%2014500...%20Pay%20via%20UPI%3A%20upi%3A%2F%2Fpay%3Fpa%3Dstore%40upi%26pn%3DKanwar%20Enterprises%26am%3D14500%26cu%3DINR`. Updates `last_reminder_sent_at` timestamp. Sensitive identity numbers (Aadhaar) strictly excluded per DPDP Act 2023. | **HIGH** |

---

### Test Suite 4: Mountain Offline Synchronization & Edge Scenarios

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **OFF-01** | **Dual Counter Split-Brain Stock Collision** | Stock = 1 unit. Counter 1 (offline) sells 1 unit. Counter 2 (offline) sells 1 unit. | Both bills print with valid offline invoice numbers. Upon reconnect, Counter 1 appends `-1` movement (stock = 0). Counter 2 appends `-1` movement (derived stock = `-1`), flags `sync_exception: "DEPOT_STOCK_NEGATIVE"`. Neither bill is deleted or invalidated. | **CRITICAL** |
| **OFF-02** | **Poison Queue Item Isolation** | Insert malformed payload into Dexie `sync_queue`. Process sync with 50 valid bills behind it. | Sync worker catches error, quarantines poisoned entry to `sync_quarantine` table with stack trace, generates error notification, and **successfully processes remaining 50 bills**. | **CRITICAL** |
| **OFF-03** | **Lie-Fi / Throttled Connection Timeout** | Network throttled to 100kbps, 60% packet drop. Click Pay. | 4,000ms client timeout aborts in-flight fetch before duplicate submit. Order is committed to Dexie queue. UI notifies: *"Weak connection: Saved locally."* | **HIGH** |
| **OFF-04** | **Clock Skew & Expiry Revalidation** | Laptop clock rolled back 6 months. Cashier bills expired chemical offline. | Client allows bill based on corrupt local clock. Upon reconnect, server detects client-server clock skew (>15 min), flags bill in audit log: `CLOCK_SKEW_EXPIRED_SALE_DETECTED`, and notifies manager for regulatory follow-up. | **HIGH** |
| **OFF-05** | **Persistent Storage Grant** | Check IndexedDB persistence on mobile Safari and Chrome Android. | System invokes `navigator.storage.persist()`. Confirms storage is marked `persisted: true`, preventing OS from clearing offline sync queue under low disk space. | **CRITICAL** |
| **OFF-06** | **End-of-Day Sales Report Boundary** | Bill recorded offline at 23:30 IST on Oct 27. Device reconnects and syncs at 08:00 IST on Oct 28. | Day-close report groups bill under **Oct 27 business date** based on client sale timestamp, not server sync timestamp. Server sync time is preserved separately for audit. | **HIGH** |

---

### Test Suite 5: Penetration Testing, Security & Multi-Tenant Isolation

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **Multi-Tenant REST IDOR Penetration** | Tenant A cashier captures JWT. Manually issues `SELECT * FROM orders WHERE tenant_id = '[TENANT_B_UUID]'` or `UPDATE customers SET ... WHERE tenant_id = '[TENANT_B]'`. | PostgreSQL RLS filters by `app_metadata ->> 'tenant_id'`. `SELECT` returns `[]` (empty array). `UPDATE`/`DELETE` affect 0 rows. `INSERT` with mismatched tenant fails with error `42501`. | **BLOCKER** |
| **SEC-02** | **Wholesale Margin Privilege Separation** | Cashier user role calls `GET /rest/v1/product_costings`. | Request returns empty array `[]` or 403 Forbidden. Wholesale costs, margins, and purchase supplier prices are completely unreadable by cashier credentials. | **BLOCKER** |
| **SEC-03** | **Client JWT app_metadata Tamper Resistance** | Cashier calls Supabase `updateUser({ data: { tenant_id: '[TENANT_B]' } })`. | Payload is saved in `user_metadata`. Postgres RLS reads `app_metadata`, completely ignoring user-submitted metadata. Tenant isolation remains intact. | **BLOCKER** |
| **SEC-04** | **Production Demo Login Stripping** | Inspect production build output (`npm run build` artifacts). | Terminal demo login buttons and hardcoded demo credentials are wrapped in `import.meta.env.DEV` guards and are **100% absent** from production JavaScript bundles. Grep for `demo-admin@` returns 0 hits. | **BLOCKER** |
| **SEC-05** | **Webhook HMAC Signature & Constant-Time Validation** | Send fake payment webhook to `/api/webhooks/razorpay` with invalid or altered signature. | Server computes HMAC-SHA256 over raw request body buffer, compares using `crypto.timingSafeEqual`, rejects with HTTP 400. Replay attacks prevented by storing and checking unique webhook `x-razorpay-event-id`. | **CRITICAL** |
| **SEC-06** | **Broadcast Banner XSS Defense** | Admin enters broadcast ticker: `<img src=x onerror=alert(document.cookie)>`. | React JSX encoding and DOMPurify sanitize input. Script execution fails; displayed strictly as text string. Content-Security-Policy (CSP) header blocks inline script execution. | **HIGH** |

---

### Test Suite 6: Foundational Core POS Flows & Operational Hardware

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **FND-01** | **Keyboard-Only Fast Billing** | Press `F2` $\rightarrow$ type product $\rightarrow$ `Enter` $\rightarrow$ `F4` $\rightarrow$ `Enter` to complete cash sale. | Full billing cycle completes in under 10 seconds without mouse interaction. Focus returns automatically to search input for next bill. | **HIGH** |
| **FND-02** | **Hardware Barcode Scanner Ingestion** | Rapid barcode scan (burst typing with <20ms inter-character delay) while focus is outside search box. | Global listener detects burst speed characteristic of hardware HID scanner, routes barcode to cart lookup, increments quantity, and suppresses trailing Enter from submitting modals prematurely. | **HIGH** |
| **FND-03** | **Held Carts (Suspended Sales)** | Ring up 4 items $\rightarrow$ press `Hold Cart (F7)` $\rightarrow$ bill another customer $\rightarrow$ recall held cart. | Suspended cart restores items, selected batches, custom discounts, and customer Khata link with 100% fidelity. | **HIGH** |
| **FND-04** | **ESC/POS Thermal Printing & Currency Fallback** | Trigger thermal receipt on printer lacking Unicode UTF-8 codepage 17. | Currency symbol `₹` transforms cleanly to `Rs.` on ESC/POS stream. Receipt renders monospaced without character corruption (`â‚¹`). ESC/POS cut and drawer kick codes fire correctly. | **HIGH** |
| **FND-05** | **Grower CRM Pipeline & Khata Conversion** | Drag lead from `Proposal` to `Won` $\rightarrow$ click `Convert to Customer`. | Lead record converts into active Khata customer profile with credit limit, village, and contact details preserved. CRM analytics tab dynamically updates. | **MEDIUM** |
| **FND-06** | **Super Admin Staff Quota Hard Ceiling** | Tenant on Starter Plan (Max 2 Staff). Admin attempts to create 3rd staff user. | System blocks creation: *"Plan quota exceeded: Starter tier allows maximum 2 operator seats. Upgrade to Pro."* | **HIGH** |
| **FND-07** | **Cash Drawer Day-End Reconciliation** | Input opening float ₹2,000. Record ₹30,000 cash sales, ₹5,000 Khata cash collections, ₹2,000 petty cash payout. | Closing register expects exactly ₹35,000. Cashier counts ₹34,800. System records ₹200 Cash Shortage with manager sign-off. | **HIGH** |
| **FND-08** | **Split Multi-Tender Payment (Cash + UPI + Khata)** | Bill of ₹10,000 settled as ₹3,000 Cash + ₹4,000 UPI + ₹3,000 Khata credit balance in a single checkout. | • Cash drawer register float increments by ₹3,000.<br>• UPI ledger logs ₹4,000 with transaction reference.<br>• Customer Khata sub-ledger appends ₹3,000 debit entry.<br>• Invoice marked `PAID`. Receipt prints itemized breakdown of all 3 tenders. $3000 + 4000 + 3000 = 10000$ exactly. | **CRITICAL** |
| **FND-09** | **360px Ultra-Compact Viewport Resilience** | Emulate 360px $\times$ 640px display (standard entry-level Android counter phone, e.g. Redmi 9A / JioPhone). | • Full POS checkout, Cart drawer, search modal, and keypad operate with **zero horizontal scroll** (`overflow-x: hidden`).<br>• Action buttons maintain minimum 48px touch targets.<br>• Line items and price badges wrap without truncated text. | **HIGH** |
| **FND-10** | **3,000-SKU Local Search Latency (p95 < 100ms)** | Populate 3,000 agricultural SKUs into local IndexedDB cache. Throttle CPU to 4x slowdown. Type query in search modal. | Filtered results render in **$< 100\text{ms}$ (p95)** using indexed query. Zero keystroke lag, UI stutter, or main thread blocking during fast typing. | **HIGH** |

---

## SECTION 3: Sign-Off & Attestation Framework

### Dual-Sign-Off Mandate
* **Technical & Architecture Certification:** Performed by Lead Systems Architect / External Cybersecurity Auditor (certifies RLS isolation, offline idempotency, paise integer arithmetic, and security).
* **Statutory Compliance Attestation:** Performed by Chartered Accountant / Legal Counsel (certifies GST Rule 46 invoice series, Place of Supply determination, and crop protection license disclosures).

| Certification Domain | Required Acceptance Threshold | Verified By | Signature & Date |
| :--- | :--- | :--- | :--- |
| **Financial & GST Math** | Zero float errors; Rule 46 invoice $\le 16$ chars | Chartered Accountant | `___________________` |
| **Supabase RLS & Security** | Zero IDOR leakage across tenants; no demo keys | Cybersecurity Auditor | `___________________` |
| **Offline Sync Invariants** | Zero duplicate orders; append-only stock journals | Lead Systems Architect | `___________________` |
| **Statutory Agri-Compliance** | 100% Expired batch block; license headers | Regulatory Counsel | `___________________` |
| **Hardware & PWA Operations** | 100% Monospace ESC/POS render; 360px viewports | QA Lead | `___________________` |


---

## SECTION 4: SaaS Master Addendum Suite (v2.1-A — Multi-Tenant Cloud Architecture)

**Vertical Scope:** Agri-Retail Point of Sale & Mini-ERP  
**Phase Split:**
* **Phase 1 (P1):** Architectural, Schema, RLS & JWT Policy Review (Current Milestone).
* **Phase 2 (P2):** Post-Migration Live Failure-Injection & Penetration Testing.

**Implementation Status Legend:**
* `[Implemented & Verified]`: Fully functioning in code & tested.
* `[UI Prototype Only]`: Visual component/form exists; server-side enforcement pending RLS migration.
* `[Specified (P1 Target)]`: Architectural contract defined; pending backend script execution.

---

### Policy Directives for Deterministic Assertions:
1. **READ_ONLY Policy (SUB-03):** Catalog additions, master settings, and Khata credit increases are blocked. **Emergency cash/UPI retail sales remain operational for 3 additional grace days** (`HARD_LOCK = grace_until + 3 days`), but newly generated bills are watermarked with an administrative warning and queued for ledger ingestion.
2. **Seat Accounting (QTA-01/06):** The primary **Store Owner account does NOT count** toward the Starter seat cap. Starter tier (2 seats) permits: `1 Owner + 2 Active Staff/Cashier logins = 3 total users`.
3. **Operator Impersonation Consent (OPR-03):** Super-Admin support access requires **Tenant Owner in-app approval or ticket-generated OTP**. An unprompted emergency bypass is permitted only with dual super-admin key signing and generates an immutable SMS/WhatsApp notification to the store owner.
4. **Maximum Offline Billing Window (DEV-05):** Offline billing is bounded at **72 consecutive hours (3 days)**. If un-synced past 72 hours, the POS refuses new checkouts until a network handshake validates the tenant token.
5. **B2B Counter Pickup Default (CFG-08):** Defaulted to **INTRA-State (CGST + SGST)** per Section 10(1)(c) IGST Act (goods delivered over the counter terminate at the retail outlet), with an audit-logged tenant toggle to switch to INTER-State upon CA directive.

---

### Suite TEN: Tenant Resolution & Subdomain Boundaries

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **TEN-01** | **JWT / Subdomain Mismatch** | Log in at `kanwar.dukaanhq.com`, replay captured Bearer token against `apex.dukaanhq.com` | Edge middleware checks `tenants.subdomain` against `app_metadata.tenant_id`. Mismatch yields **HTTP 403 Forbidden**, zero data returned, session terminated. | **BLOCKER** | P1+P2 | `[Specified (P1 Target)]` |
| **TEN-02** | **Client-Forged Host Headers** | Inject arbitrary `X-Forwarded-Host: apex.dukaanhq.com` or custom `Host` header | Reverse proxy / Cloudflare edge strips client `X-Forwarded-Host`. Upstream trusts only verified SNI host. Response matches original tenant context. | **CRITICAL** | P2 | `[Specified (P1 Target)]` |
| **TEN-03** | **Claim Tampering & Metadata Isolation** | Execute `supabase.auth.updateUser({ data: { tenant_id: B } })`. Refresh session. | Value updates in `user_metadata`. Postgres RLS evaluates strictly `((auth.jwt() -> 'app_metadata') ->> 'tenant_id')::uuid`. Grep of all policies for `user_metadata` returns **0 hits**. | **BLOCKER** | P1+P2 | `[Specified (P1 Target)]` |
| **TEN-04** | **Stale Claim Revocation** | Remove cashier user from tenant while JWT is active (1-hour TTL). Attempt sales checkout. | Sensitive RPCs (`create_order`, `record_payment`) execute direct tenant membership check against database before committing. Revocation is immediate. Next token refresh rejected. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **TEN-05** | **Cookie & Session Scope** | Inspect `Set-Cookie` on tenant subdomain `kanwar.dukaanhq.com`. | Cookies use host-only scope (`Domain` attribute omitted, `Secure`, `SameSite=Lax`). Session cookie is never transmitted to other tenant subdomains or root. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **TEN-06** | **Slug Abuse & Reserved Takeover** | Attempt to provision tenants named `admin`, `api`, `app`, `billing`, Unicode homographs, or uppercase duplicates. | Reserved slug dictionary and regex `^[a-z0-9-]{3,30}$` reject registration. Deleted slugs quarantined for 90 days. | **HIGH** | P1+P2 | `[Specified (P1 Target)]` |
| **TEN-07** | **Tenant Enumeration Defense** | Request `invalid-store-99.dukaanhq.com` vs suspended tenant. | Both return uniform generic 404/Not Found landing page with identical timing ($\pm 10\text{ms}$) preventing automated tenant scraping. | **MEDIUM** | P2 | `[Specified (P1 Target)]` |
| **TEN-08** | **Profiles Trust Root & Privilege Escalation Defense** | Authenticated cashier attempts `UPDATE profiles SET role = 'owner'` or `UPDATE profiles SET tenant_id = '[TENANT_B]'`. | Trigger `trg_protect_profile_trust_root` and column privileges block self-escalation with error `42501` (`PRIVILEGE_ESCALATION_BLOCKED`). Unique partial index `uq_one_owner_per_tenant` prevents multiple owners. Only super-admin or platform service role can alter role/tenant assignments. | **BLOCKER** | P1+P2 | `[Implemented & Verified (Migration 09)]` |

---

### Suite DEV: Shared-Device & Local Storage Isolation

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **DEV-01** | **Tenant Switch on Same Terminal** | Log in as Tenant A $\rightarrow$ download catalog $\rightarrow$ logout $\rightarrow$ log in as Tenant B on same browser. | Local IndexedDB databases are strictly namespaced: `dukaanhq_{tenant_id}`. Tenant B loads only `dukaanhq_{tenant_B}`. Cache Storage and `localStorage` clear tenant-scoped keys upon logout. | **CRITICAL** | P2 | `[Specified (P1 Target)]` |
| **DEV-02** | **Workbox Runtime Cache Pollution** | Inspect Service Worker Cache Storage across multiple tenant sessions. | Precache stores only static shell bundles (`.js`, `.css`, fonts). REST API calls (`/rest/v1/*`) configured as `NetworkOnly` with zero runtime cross-tenant caching. | **HIGH** | P1+P2 | `[Specified (P1 Target)]` |
| **DEV-03** | **Logout with Unsynced Bills** | Queue 5 offline bills $\rightarrow$ cashier clicks Logout. | System surfaces high-severity modal: *"5 un-synced bills in queue. Logout will keep transactions queued locally under this store's encrypted cache."* Queue is **never auto-purged**. | **BLOCKER** | P2 | `[Specified (P1 Target)]` |
| **DEV-04** | **Cross-Tenant Sync Quarantine** | Tenant A queue exists on terminal. Tenant B logs in and connects. | Sync worker validates `queue_item.tenant_id === current_session.tenant_id`. Tenant A's entries are ignored and left untouched until Tenant A logs in. | **CRITICAL** | P2 | `[Specified (P1 Target)]` |
| **DEV-05** | **Offline Token Expiry & Sync Re-auth** | Device stays offline 48 hours (past JWT expiry). Reconnects. | Unsynced queue preserved 100%. Reconnect prompts modal: *"Session expired: Enter PIN / Password to authenticate and sync 12 bills."* Sync executes immediately upon login. Zero bills lost. | **CRITICAL** | P2 | `[Specified (P1 Target)]` |

---

### Suite SUB: Subscription Lifecycle State Machine

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **SUB-01** | **Payment Failure Grace Transition** | Gateway fires `subscription.charged_failed` at T0. | Store status updates to `grace_period`, `grace_until = T0 + 7 days`. Admin alert banner renders. Counter billing remains 100% functional. | **HIGH** | P1+P2 | `[Specified (P1 Target)]` |
| **SUB-02** | **Request-Time Grace Evaluation** | Evaluate store status at `grace_until + 1 second` without waiting for cron job. | Middleware computes state on the fly: if `now() > grace_until`, state evaluates to `READ_ONLY` immediately. Missed cron runs cannot grant free access. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **SUB-03** | **Read-Only Enforcement at Database Level** | Tenant in `READ_ONLY`. Issue direct REST `POST /products` or `POST /customers`. | PostgreSQL trigger or RLS check raises exception: `SUBSCRIPTION_READ_ONLY`. Read queries and CSV exports succeed. | **HIGH** | P1+P2 | `[Specified (P1 Target)]` |
| **SUB-04** | **Offline Sync Immunity During Lock** | 10 offline bills queued. Tenant enters `READ_ONLY`. Device reconnects. | Sync ingest endpoint **exempt from read-only write block**. All 10 bills ingest cleanly, flagged `synced_during_lock: true`. **Zero financial data trapped on client device.** | **BLOCKER** | P2 | `[Specified (P1 Target)]` |
| **SUB-05** | **Automated Gateway Recovery** | Successful charge webhook received during `grace_period` or `read_only`. | Webhook processor updates `tenants.subscription_status = 'active'`, extends billing period. Write locks release automatically with zero admin intervention. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **SUB-06** | **Out-of-Order Webhook Delivery** | Gateway delivers `charge_success` (timestamp 10:00) after `charge_failed` (timestamp 09:55) arrives late. | State handler checks authoritative gateway event timestamp. Final state reflects newest event (`ACTIVE`). Old failure event ignored. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **SUB-07** | **Webhook Replay Idempotency** | Replay identical payment webhook event 5 times. | Table `webhook_events_log (event_id PK)` catches duplicate key. Processing aborts with HTTP 200 after first run. Subscription window extended exactly once. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **SUB-08** | **Statutory Data Retention on Cancel** | Client tenant cancels subscription. | Read-only export archive accessible for 30 days. Ledger and invoice tables are archived and **protected from deletion for 72 months** pursuant to Section 36 of CGST Act. | **HIGH** | P1 | `[Specified (P1 Target)]` |

---

### Suite QTA: Server-Side Hard Quotas

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **QTA-01** | **Direct REST User Limit Breach** | Tenant on Starter Plan (2 staff limit). Post 3rd staff member via direct REST `POST /tenant_users`. | PostgreSQL trigger `enforce_seat_quota` counts active staff where `role != 'owner'`. Insertion fails with SQLSTATE `23514` / `SEAT_QUOTA_EXCEEDED`. | **CRITICAL** | P1+P2 | `[Specified (P1 Target)]` |
| **QTA-02** | **Concurrent Seat Claim Race** | Tenant has 1 available seat. Two invite links accepted at exact same millisecond. | Database row lock (`SELECT FOR UPDATE FROM tenants WHERE id = X`) serializes transactions. Exactly 1 user admitted; second receives `"Quota filled"`. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **QTA-03** | **Atomic Catalog Limit Rejection** | Tenant with 50 SKU slots remaining bulk-uploads 200 SKUs via CSV. | Transaction executes as single atomic unit. Entire batch rejected with: *"Catalog limit exceeded (50 slots available, attempted 200)"*. Zero partial insertion. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **QTA-04** | **Financial Sync Exemption from Quotas** | Catalog or storage pool 100% full. Counter syncs 25 offline sales orders. | Sales sync succeeds completely. Quotas constrain administrative master data, **never legal financial transaction processing**. | **BLOCKER** | P2 | `[Specified (P1 Target)]` |
| **QTA-05** | **Client Tampering with Plan Limits** | Tenant Owner sends `PATCH /rest/v1/tenants?id=eq.X` with payload `{"plan": "enterprise", "max_staff": 50}`. | PostgreSQL RLS column restrictions allow updates only to `business_name`, `theme`, `address`. Updates to `plan`, `max_staff`, `quota_limits` are rejected. | **CRITICAL** | P1+P2 | `[Specified (P1 Target)]` |
| **QTA-06** | **Downgrade Over Quota Validation** | Tenant downgrades from Pro (5 active staff) to Starter (2 staff). | Downgrade workflow verifies current active count. If `active_staff > 2`, downgrade is blocked until owner explicitly deactivates 3 users. | **HIGH** | P1+P2 | `[Specified (P1 Target)]` |

---

### Suite OPR: Audited Operator & Super-Admin Access

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **OPR-01** | **Super-Admin Direct Tenant Snooping** | User with Super-Admin JWT issues `SELECT * FROM customer_ledger_entries WHERE tenant_id = '...'`. | Returns empty array `[]` or HTTP 403. Platform RLS grants super-admin access only to administrative tables (`tenants`, `plans`, `billing`). Retail ledger tables are inaccessible. | **BLOCKER** | P1+P2 | `[Specified (P1 Target)]` |
| **OPR-02** | **Analytics Data Leakage Audit** | Inspect network response of `/admin/analytics`. | Aggregates (MRR, tenant count, sector pie) calculated via security-definer database views returning numbers only. No raw farmer, ledger, or order rows present in payload. *(Auditor note: Front-end dashboard exists; server aggregation views scheduled for Phase 2).* | **HIGH** | P1+P2 | `[UI Prototype Only]` |
| **OPR-03** | **Time-Boxed Support Impersonation** | Super Admin initiates support session for Tenant X with ticket reference. | Generates cryptographic impersonation token with claims: `tenant_id: X, impersonator: admin_uuid, scope: read_only, exp: now() + 30min`. In-app orange banner displayed. *(Auditor note: Impersonation UI modal exists in `/admin/tenants`; token-exchange backend RPC scheduled for Phase 2).* | **CRITICAL** | P1+P2 | `[UI Prototype Only]` |
| **OPR-04** | **Immutable Impersonation Audit Log** | Actions performed during impersonation session. | Every endpoint invocation writes to append-only `platform_impersonation_logs` (admin ID, tenant ID, route, IP, timestamp). Store owner can review logs from Settings. | **CRITICAL** | P2 | `[Specified (P1 Target)]` |
| **OPR-05** | **Client-Side Tenant Switcher Stripping** | Inspect production JS bundle for `switchTenant` or demo store dropdown. | Tenant switcher logic gated behind `import.meta.env.DEV`. Completely absent from production client build. | **BLOCKER** | P1+P2 | `[Specified (P1 Target)]` |

---

### Suite CFG: Per-Tenant Statutory Configuration

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **CFG-01** | **Dynamic State Extraction from GSTIN** | Tenant provisioned with GSTIN `03AABCK1234F1Z9` (Punjab - 03). Bill buyer in Shimla (02). | Tax engine extracts state prefix `03` from tenant profile. Detects inter-state transaction (`03` to `02`) $\rightarrow$ applies **IGST**. Zero hardcoded `'02'` in code. | **BLOCKER** | P1+P2 | `[Specified (P1 Target)]` |
| **CFG-02** | **Multi-Tenant Invoice Sequence Uniqueness** | Tenant A and Tenant B both bill bill #1 in FY 26-27. Tenant A attempts to generate duplicate. | Database constraint: `UNIQUE(tenant_id, financial_year, invoice_no)`. Both tenants hold `K1/2627/000001` legally. Duplicate within Tenant A raises `23505` error. | **CRITICAL** | P1+P2 | `[Specified (P1 Target)]` |
| **CFG-03** | **Rule 46 Prefix Length Enforcement** | Tenant attempts to set counter prefix `KANWAR-DEPOT-1` (14 chars). | Prefix input validated against `^[A-Z0-9]{1,4}$`. Rejects strings > 4 chars, ensuring full invoice number `PREFIX/FY/6-DIGIT` never exceeds 16 statutory characters. | **HIGH** | P1+P2 | `[Specified (P1 Target)]` |
| **CFG-04** | **Tenant Agri Licensing Validation** | Tenant without active Insecticide License attempts to bill fungicide. | Product validation checks `tenant_compliance.insecticide_lic_no`. If missing or expired, sale of schedule crop protection lines is blocked. General tools remain billable. | **HIGH** | P1+P2 | `[Specified (P1 Target)]` |
| **CFG-05** | **Configurable B2B Counter Interstate Rule** | Set `b2b_interstate_counter_pickup = 'INTER'`. Bill out-of-state GSTIN farmer over counter. | Engine follows effective-dated setting: applies IGST. When set to `'INTRA'` (default), applies CGST+SGST. Past historical invoices are immutable. | **HIGH** | P1+P2 | `[Specified (P1 Target)]` |

---

### Suite OPS: Provisioning, Scalability & Operations

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **OPS-01** | **Atomic Tenant Provisioning Transaction** | Inject database network failure midway through provisioning after creating `tenants` row. | Postgres transaction rolls back completely. Zero orphan records in `tenants` or `tenant_users`. Re-attempting provisioning with same slug succeeds cleanly. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **OPS-02** | **RLS Coverage CI Pipeline Gate** | Run automated SQL audit script across all tables in `public` schema. | Verifies: `rowsecurity = true` on all tables, active policy exists, policy contains `USING` and `WITH CHECK`, views set `security_invoker = true`. CI fails if any table is unprotected. | **BLOCKER** | P1 | `[Specified (P1 Target)]` |
| **OPS-03** | **Tenant Composite Index Optimization** | Execute `EXPLAIN ANALYZE` on core POS queries (`orders`, `products`, `ledger_entries`) across 5,000,000 synthetic rows. | All table scans use composite B-tree indexes with `tenant_id` as leading column (e.g. `idx_orders_tenant_created (tenant_id, created_at)`). Zero sequential table scans. | **MEDIUM** | P2 | `[Specified (P1 Target)]` |
| **OPS-04** | **Noisy-Neighbor Rate Limiting** | Tenant A issues 1,000 REST requests/sec via bulk script. Tenant B simultaneously conducts counter sales. | Kong / PostgREST rate limiter limits Tenant A to tier quota (e.g. 60 req/min). Tenant A receives HTTP 429. Tenant B POS latency remains under 80ms p95. | **HIGH** | P2 | `[Specified (P1 Target)]` |
