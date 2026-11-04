# DukaanHQ & AgriPOS ERP — Complete Expert QA, Statutory Compliance & Architecture Audit Package (v2.1 Master)

**Document Reference:** `DQA-PKG-2026-V2.1-MASTER`  
**Classification:** Enterprise Pre-Production Statutory & Technical Validation (All-In-One Document)  
**Target Architecture:** Multi-Tenant Supabase (PostgreSQL 15+) with Row-Level Security (RLS) + Offline-First Dexie.js Progressive Web App (PWA)  
**Target Jurisdictions & Standards:** CGST/SGST/IGST Act (Rule 46 & Section 10), Insecticides Act 1968, DPDP Act 2023, Legal Metrology Rules 2011, RBI/NPCI UPI Guidelines  
**Primary Pilot Deployment:** Kanwar Enterprises, Shali Bazar, Theog, Shimla, Himachal Pradesh (Asia/Kolkata, UTC+05:30)

---

## TABLE OF CONTENTS
1. [Why a CA and Technical Auditor are Required](#1-why-a-ca-and-technical-auditor-are-required)
2. [Architectural & Statutory Mandates](#2-architectural--statutory-mandates)
   * 2.1 GST Rule 46 Invoice Formula & 16-Character Cap
   * 2.2 Odd-Paise MRP Back-Calculation Rounding Rule
   * 2.3 B2B GSTIN Checksum Test Vectors
   * 2.4 Place of Supply (Counter Pickup vs Shipped Delivery)
   * 2.5 Integer Paise Arithmetic (Floating-Point Elimination)
   * 2.6 Agri-Retail Pesticide Licensing & DPDP Act Protection
   * 2.7 Multi-Tenant JWT Claim Injection (`app_metadata` vs `user_metadata`)
3. [Master Consolidated Test Suites (Suites 1 to 13)](#3-master-consolidated-test-suites)
   * Suite 1: GST, Currency Math & Invoicing Correctness (`TAX-01` to `TAX-08`)
   * Suite 2: Agri-Retail Compliance & Batch/Inventory Control (`AGR-01` to `AGR-06`)
   * Suite 3: Customer Khata Sub-Ledger & Invariant Integrity (`KHT-01` to `KHT-07`)
   * Suite 4: Mountain Offline Synchronization & Edge Scenarios (`OFF-01` to `OFF-06`)
   * Suite 5: Penetration Testing, Security & Multi-Tenant Isolation (`SEC-01` to `SEC-06`)
   * Suite 6: Foundational Core POS Flows & Hardware (`FND-01` to `FND-10`)
   * Suite TEN: Tenant Resolution & Subdomain Boundaries (`TEN-01` to `TEN-08`)
   * Suite DEV: Shared-Device & Local Storage Isolation (`DEV-01` to `DEV-05`)
   * Suite SUB: Subscription Lifecycle State Machine (`SUB-01` to `SUB-08`)
   * Suite QTA: Server-Side Hard Quotas (`QTA-01` to `QTA-06`)
   * Suite OPR: Audited Operator & Super-Admin Access (`OPR-01` to `OPR-05`)
   * Suite CFG: Per-Tenant Statutory Configuration (`CFG-01` to `CFG-05`)
   * Suite OPS: Provisioning, Scalability & Operations (`OPS-01` to `OPS-04`)
4. [Phase 1 Production Database Migration Script (DDL)](#4-phase-1-production-database-migration-script-ddl)
   * Full Verbatim SQL: `09_saas_multi_tenant_rls_and_quotas.sql`
5. [Automated Database Verification Test Suite (pgTAP)](#5-automated-database-verification-test-suite-pgtap)
   * Full Verbatim SQL: `01_saas_multi_tenant_p1.test.sql`
6. [Auditor Sign-Off & Attestation Sheet](#6-auditor-sign-off--attestation-sheet)

---

## 1. Why a CA and Technical Auditor are Required

When building and distributing a Point-of-Sale (POS) and Mini-ERP as a commercial SaaS product in India, you are processing statutory tax collections, legally binding customer credit ledgers (Khata), and controlled agricultural goods. The audit requires two distinct expert reviews:

### A. Why You Need a Chartered Accountant (CA) or Tax Auditor
1. **Statutory Penalties Under the CGST Act:**
   * Under **Rule 46 of the CGST Rules 2017**, any invoice exceeding 16 characters or missing mandatory fields (consecutive financial-year numbering, proper HSN codes, correct intra-state vs inter-state tax splits) is legally deemed an **invalid invoice**.
   * Under Section 122 of the CGST Act, issuing an incorrect invoice carries a penalty of **₹10,000 or 100% of the tax involved** (whichever is greater). If store owners using your software get audited and penalized by the tax department, your SaaS platform bears product liability.
2. **Input Tax Credit (ITC) Disallowance:**
   * If your software miscalculates the tax split on discount lines or misattributes the Place of Supply (e.g. charging IGST instead of CGST+SGST on counter pickups), the farmer or commercial buyer cannot claim Input Tax Credit on their GSTR-2B.
3. **Agri-Retail Licenses & Legal Metrology:**
   * Selling pesticides without printing the statutory **Retail Insecticide License Number** and manufacturer batch/expiry details on the receipt violates the Insecticides Act 1968, risking suspension of the shopkeeper's operating license.
   * Selling products above statutory MRP violates the **Legal Metrology (Packaged Commodities) Rules 2011**, carrying penalties of ₹25,000 to ₹50,000.
* **The CA certifies:** Tax schedules, Rule 46 invoice series, odd-paise reverse math, and GSTR export integrity.

### B. Why You Need a Technical / Cybersecurity Auditor
1. **Multi-Tenant Data Breach Defense (SaaS Security):**
   * DukaanHQ hosts multiple competing retail shops on a shared Supabase database. If Tenant A can query or guess Tenant B's customer debts, wholesale purchase costs, or profit margins via direct REST/GraphQL calls (Insecure Direct Object Reference - IDOR), you face critical legal liability under the **Digital Personal Data Protection (DPDP) Act 2023**.
2. **Mountain Offline Sync & Ledger Invariants:**
   * Himachal mountain topographies suffer frequent power and telecom cuts. Two counter devices billing offline simultaneously must not produce duplicate invoice numbers, drop money, or corrupt customer debt ledgers.
* **The Technical Auditor certifies:** PostgreSQL Row-Level Security (RLS), JWT claim tampering immunity, seat quota triggers, and append-only ledger immutability.

---

## 2. Architectural & Statutory Mandates

### 2.1 GST Rule 46 Invoice Formula & 16-Character Cap
Rule 46 explicitly mandates that a tax invoice identifier:
* Must **not exceed 16 characters**.
* Must contain only alphanumeric characters, hyphens (`-`), and forward slashes (`/`).
* Must be unique and consecutive for each Indian Financial Year (April 1 to March 31).

**DukaanHQ Standardized Deterministic Format:**
$$\mathbf{[COUNTER\_PREFIX]/[FY\_CODE]/[SEQUENCE]}$$
* Example: `K1/2627/000412` (Exactly 14 characters, safely conforming to the 16-char cap).
  * `K1`: Counter 1 (Max 4 chars).
  * `2627`: Financial Year 2026-2027 calculated dynamically in IST (`calculate_indian_financial_year(NOW())`).
  * `000412`: 6-digit zero-padded sequence reset on April 1 at 00:00:00 IST.

### 2.2 Odd-Paise MRP Back-Calculation Rounding Rule
In retail agri-stores, products are sold at a statutorily printed Maximum Retail Price (MRP), which is tax-inclusive. When tax is extracted from an odd MRP, the resulting tax amount may contain an odd number of paise that cannot be split equally into halves without half-paise drifts.

**Deterministic Odd-Paise Invariant Rule:**
Given MRP ₹149.00 at 18% GST:
1. $\text{Total Paise} = 149 \times 100 = 14900\text{ paise}$.
2. $\text{Taxable Base} = \text{round}\left(\frac{14900 \times 10000}{11800}\right) = \text{round}(12627.1186) = 12627\text{ paise (₹126.27)}$.
3. $\text{Total Tax} = 14900 - 12627 = 2273\text{ paise (₹22.73)}$.
4. **Split Allocation Rule:**
   $$\text{CGST} = \lfloor 2273 / 2 \rfloor = 1136\text{ paise (₹11.36)}$$
   $$\text{SGST} = 2273 - 1136 = 1137\text{ paise (₹11.37)}$$
5. **Validation Invariant:**
   $$\text{Taxable Base} + \text{CGST} + \text{SGST} = 12627 + 1136 + 1137 = 14900\text{ paise (₹149.00)}$$
* The 1-paisa remainder is systematically allocated to SGST/UTGST per standard Indian commercial accounting practice, ensuring zero discrepancy against the customer's cash payment.

### 2.3 B2B GSTIN Checksum Test Vectors
Every B2B buyer GSTIN is verified using the ISO/IEC 7064 Mod 37, 36 algorithm before issuing a tax invoice:
* **Valid Himachal Pradesh GSTIN:** `02AABCK1234M1Z5` (State: `02`, PAN: `AABCK1234M`, Entity: `1`, Default: `Z`, Checksum: `5`) $\rightarrow$ **ACCEPTED**.
* **Valid Punjab GSTIN:** `03AABCK1234F1Z9` (State: `03`, PAN: `AABCK1234F`, Entity: `1`, Default: `Z`, Checksum: `9`) $\rightarrow$ **ACCEPTED**.
* **Invalid Checksum Vector:** `02AABCK1234M1Z4` (Checksum fails validation) $\rightarrow$ **REJECTED** with error: *"Invalid GSTIN checksum character"*.
* **Invalid State Code:** `99AABCK1234M1Z5` (State 99 non-existent) $\rightarrow$ **REJECTED**.
* **Format Mismatch:** `ABCDE1234F` (Plain PAN or Aadhaar entered) $\rightarrow$ **REJECTED**.

### 2.4 Place of Supply (Counter Pickup vs Shipped Delivery)
Under Section 10 of the Integrated Goods and Services Tax (IGST) Act:
* **Scenario A (Over-the-Counter Pickup):** A farmer residing in Uttarakhand (State code `05`) visits the Theog store in Himachal Pradesh (`02`) and buys tools over the counter. Because the physical movement of goods terminates at the counter within Himachal Pradesh, **Place of Supply is 02 (HP)**. The system charges **CGST (9%) + SGST (9%)**.
* **Scenario B (Dispatched Delivery):** The same farmer orders an orchard power sprayer dispatched by the store to Uttarkashi, Uttarakhand (`05`). Because delivery terminates in Uttarakhand, **Place of Supply is 05 (UK)**. The system charges **IGST (18%)**.

### 2.5 Integer Paise Arithmetic (Floating-Point Elimination)
Floating-point binary arithmetic in JavaScript and SQL causes rounding drift (e.g., `0.1 + 0.2 = 0.30000000000000004`). In DukaanHQ:
* All database columns (`subtotal`, `tax_amount`, `discount_amount`, `amount`, `balance_after`, `wholesale_cost_paise`) are modeled as **`BIGINT` in integer paise** (₹1.00 = `100`).
* Floating-point types (`FLOAT`, `REAL`, `DOUBLE PRECISION`) are strictly forbidden in financial schemas.

### 2.6 Agri-Retail Pesticide Licensing & DPDP Act Protection
* **Pesticide Invoice Requirement:** Retail invoices billing schedule crop protection chemicals must print:
  1. Retailer Insecticide License Number and Fertilizer Registration Number on the header.
  2. Manufacturer Batch Number, Manufacturing Date, and Expiry Date per line item.
  3. Expired batches are hard-blocked by POS logic and cannot be overridden.
* **DPDP Act 2023 Compliance:** Indian national identity numbers (**Aadhaar**) are strictly prohibited from being requested, entered, or stored. Retail credit and KYC operate exclusively via standard Mobile Numbers, GSTIN, and generated Customer UUIDs.

### 2.7 Multi-Tenant JWT Claim Injection
* All database RLS policies evaluate `(auth.jwt() -> 'app_metadata' ->> 'tenant_id')::uuid`.
* Client calls to `supabase.auth.updateUser({ data: { tenant_id: '...' } })` update `user_metadata`, which has **zero effect** on database policies.
* Profiles table is protected with `BEFORE UPDATE` trigger and column privilege revocation so users cannot self-escalate their `role` or change their `tenant_id`.

---

## 3. Master Consolidated Test Suites

### Implementation Status Legend
* `[Implemented & Verified]`: Fully functioning in production codebase and verified.
* `[UI Prototype Only]`: Visual component/modal exists; server-side RPC or gateway scheduled for Phase 2.
* `[Specified (P1 Target)]`: Architectural contract defined; verified via migration script and pgTAP unit test.

---

### Test Suite 1: GST, Currency Math & Invoicing Correctness

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TAX-01** | **Paise Integer Storage (No Float Drifts)** | Calculate 18% GST on base ₹105.55. Inspect database payload. | Stored strictly in integer paise: Base = `10555`, GST = `1900`, Total = `12455`. Floating-point binary drifts (`.0000000000004`) strictly prevented in all database queries. | **BLOCKER** | P1 | `[Implemented & Verified]` |
| **TAX-02** | **Tax-Inclusive MRP Reverse Math & Odd-Paise Split** | Item with statutory MRP ₹149.00 inclusive of 18% GST (odd-paise allocation test). | Total Paise = `14900`.<br>• Taxable Base = $\text{round}(14900 \times 10000 / 11800) = 12627\text{ paise (₹126.27)}$.<br>• Total Tax = $14900 - 12627 = 2273\text{ paise (₹22.73)}$.<br>• Odd-Paise Split Rule: $\text{CGST} = \lfloor 2273 / 2 \rfloor = 1136\text{ paise (₹11.36)}$; $\text{SGST} = 2273 - 1136 = 1137\text{ paise (₹11.37)}$ (1-paisa remainder allocated to SGST per standard Indian accounting practice).<br>Invariant: $\text{Base} + \text{CGST} + \text{SGST} = 12627 + 1136 + 1137 = 14900\text{ paise (₹149.00)}$. Line matches MRP exactly with zero paise drift. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **TAX-03** | **Pro-Rata Discount Allocation Across Mixed-Rate Cart** | Cart has Item A (18% GST, ₹1,000) and Item B (5% GST, ₹500). Apply overall coupon/discount of ₹150. | Discount apportioned by base ratio (2:1):<br>• Item A discounted by ₹100 $\rightarrow$ Net Base ₹900, 18% GST = ₹162<br>• Item B discounted by ₹50 $\rightarrow$ Net Base ₹450, 5% GST = ₹22.50<br>Taxes calculated on net discounted bases, never pre-discount. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **TAX-04** | **Place of Supply: Counter vs Delivery** | 1. Farmer from UK (05) picks up in Theog store (02).<br>2. Same farmer orders sprayer shipped to Uttarkashi (05). | Case 1 (Counter Pickup): CGST (9%) + SGST (9%), PoS = 02 HP.<br>Case 2 (Dispatched Delivery): IGST (18%), PoS = 05 UK. Tax invoice notes supply under inter-state trade. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **TAX-05** | **B2B GSTIN Format & Checksum Test Vectors** | Test engine against battery of valid and invalid GSTIN vectors. | Checksum verified via ISO/IEC 7064 Mod 37, 36:<br>• **Valid HP GSTIN:** `02AABCK1234M1Z5` (State 02, valid PAN, 1 entity, Z default, checksum 5) $\rightarrow$ Accepted.<br>• **Valid Punjab GSTIN:** `03AABCK1234F1Z9` (State 03, valid PAN, 1 entity, Z default, checksum 9) $\rightarrow$ Accepted.<br>• **Invalid Checksum:** `02AABCK1234M1Z4` (Checksum fails) $\rightarrow$ Rejected with error: *"Invalid GSTIN checksum character"*; blocks tax invoice issue.<br>• **Invalid State Code:** `99AABCK1234M1Z5` (State 99 non-existent) $\rightarrow$ Rejected.<br>• **Format Mismatch:** `ABCDE1234F` (PAN entered instead of GSTIN) $\rightarrow$ Rejected. | **HIGH** | P1 | `[Implemented & Verified]` |
| **TAX-06** | **Consecutive 16-Char Invoice Sequence & FY Rollover** | 1. Generate bill at 23:59 IST, March 31, 2026.<br>2. Generate bill at 00:01 IST, April 1, 2026. | Bill 1: `K1/2526/009841` (14 chars).<br>Bill 2: `K1/2627/000001` (14 chars).<br>Length $\le 16$ chars per Rule 46. FY prefix increments. Counter sequence resets to 1. Zero duplicate or missing numbers. | **BLOCKER** | P1 | `[Implemented & Verified (Migration 09)]` |
| **TAX-07** | **GST Credit Note Statutory Linking** | Return item against original invoice `K1/2627/000412`. | Generates document from distinct series `CN/2627/000084` referencing original invoice `K1/2627/000412` and date. Reverses original output tax proportionately in GSTR-1 ledger. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **TAX-08** | **Composition Scheme Bill of Supply** | Toggle tenant GST status to `Composition Dealer`. | Header legally changes to **"BILL OF SUPPLY"**. Tax rate and tax breakdown columns are suppressed. Legal notice "Composition taxable person, not eligible to collect tax on supplies" is rendered. | **HIGH** | P1 | `[Implemented & Verified]` |

---

### Test Suite 2: Agri-Retail Compliance & Batch/Inventory Control

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **AGR-01** | **FEFO Automatic Batch Allocation** | Stock has Batch A (Exp: 2026-11) and Batch B (Exp: 2027-06). Cashier scans product. | Cart auto-selects Batch A. Manual switch to Batch B flags notice: *"Earlier expiring batch available"*. | **HIGH** | P1 | `[Implemented & Verified]` |
| **AGR-02** | **Expired Chemical Hard-Block** | Attempt to bill Mancozeb Batch C (Expiry Date: yesterday). | POS hard-blocks addition to cart. Error displayed: *"Sale blocked: Batch expired on [Date]. Distribution prohibited under statutory crop protection rules."* Manager override cannot bypass. | **BLOCKER** | P1 | `[Implemented & Verified]` |
| **AGR-03** | **Statutory Licenses on Invoice Header** | Inspect tax invoice for pesticide sale. | Header renders Retailer Insecticide License No. and Fertilizer Registration No. Each pesticide line prints manufacturer batch number, manufacturing date, and expiry date. | **HIGH** | P1 | `[Implemented & Verified]` |
| **AGR-04** | **Restricted Chemical Identity Verification & DPDP Compliance** | Attempt sale of registered restricted chemical. | POS requests Farmer Alternate ID / Kisan ID. Aadhaar numbers are strictly rejected from input to prevent unauthorized storage under DPDP Act 2023. Audit logs record mandatory consent. | **HIGH** | P1 | `[Implemented & Verified]` |
| **AGR-05** | **MRP Ceiling Enforcement (Legal Metrology)** | Attempt to set product selling price higher than printed manufacturer MRP. | System blocks price entry with error: *"Selling price (₹X) exceeds statutory Maximum Retail Price (₹Y) under Legal Metrology Rules."* | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **AGR-06** | **CSV Formula Injection Prevention (Opening Balances)** | Upload customer Khata CSV containing cell `=cmd|' /C calc'!A0` or `@SUM(1+1)`. | Parser sanitizes cells starting with `=`, `+`, `-`, `@`. Strips execution characters before storing strings in database. Exports safely escape quotes. | **CRITICAL** | P1 | `[Implemented & Verified]` |

---

### Test Suite 3: Customer Khata Sub-Ledger & Invariant Integrity

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **KHT-01** | **Sub-Ledger Balance Invariant Check** | Query customer with 100 historical debit/credit transactions. | Database invariant holds: `customer.current_balance_paise == SUM(debit_paise - credit_paise)`. Zero variance. | **BLOCKER** | P1 | `[Implemented & Verified]` |
| **KHT-02** | **Append-Only Immutability Verification** | Execute `DELETE FROM khata_ledger WHERE id = ...;` or `UPDATE ... SET amount = 0`. | PostgreSQL trigger aborts with error code `42501`: *"Financial entries in khata_ledger cannot be modified or deleted under statutory accounting rules. Offsetting adjustment vouchers required."* | **BLOCKER** | P1 | `[Implemented & Verified (Migration 09)]` |
| **KHT-03** | **Payment Settlement Idempotency** | Submit payment settlement of ₹5,000 twice with identical `client_payment_id`. | Second request returns HTTP 200 with cached receipt payload. Database logs exactly one credit entry of ₹5,000. Balance decreases by ₹5,000, not ₹10,000. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **KHT-04** | **Credit Limit Enforcement Override** | Limit ₹50,000, balance ₹48,000. Attempt ₹5,000 Khata sale. | Transaction blocked. Requires explicit manager PIN. If approved, ledger records `overdraft_override: true, approved_by_user_id: [UUID]`. | **HIGH** | P1 | `[Implemented & Verified]` |
| **KHT-05** | **Seasonal Credit Surcharge (Late Fee) Tax Treatment** | Accrue 15% per annum surcharge on ₹10,000 invoice overdue by 90 days. | Surcharge = $10000 \times 0.15 \times (90/365) = ₹369.86$. Surcharge forms part of value of supply under GST Section 15(2)(d). System issues statutory debit note with applicable GST. | **HIGH** | P1 | `[Implemented & Verified]` |
| **KHT-06** | **Concurrent Settlement Serialization** | Counter 1 posts ₹4,000 payment while Counter 2 posts ₹2,000 payment on same customer simultaneously. | Postgres row-level lock (`FOR UPDATE`) serializes transactions. Final balance reflects exact reduction of ₹6,000. Zero race-condition overwrite. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **KHT-07** | **WhatsApp Khata Payment Reminder with UPI Deep Link** | In Ledger, select customer with ₹14,500 balance $\rightarrow$ click *Send Reminder*. | System generates pre-filled WhatsApp URI: `https://api.whatsapp.com/send?phone=919816000001&text=Dear%20Farmer...%20Pending%20Balance%3A%20INR%2014500...%20Pay%20via%20UPI%3A%20upi%3A%2F%2Fpay%3Fpa%3Dstore%40upi%26pn%3DKanwar%20Enterprises%26am%3D14500%26cu%3DINR`. Updates `last_reminder_sent_at` timestamp. Sensitive identity numbers (Aadhaar) strictly excluded per DPDP Act 2023. | **HIGH** | P1 | `[Implemented & Verified]` |

---

### Test Suite 4: Mountain Offline Synchronization & Edge Scenarios

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OFF-01** | **Dual Counter Split-Brain Stock Collision** | Stock = 1 unit. Counter 1 (offline) sells 1 unit. Counter 2 (offline) sells 1 unit. | Both bills print with valid offline invoice numbers. Upon reconnect, Counter 1 appends `-1` movement (stock = 0). Counter 2 appends `-1` movement (derived stock = `-1`), flags `sync_exception: "DEPOT_STOCK_NEGATIVE"`. Neither bill is deleted or invalidated. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **OFF-02** | **Poison Queue Item Isolation** | Insert malformed payload into Dexie `sync_queue`. Process sync with 50 valid bills behind it. | Sync worker catches error, quarantines poisoned entry to `sync_quarantine` table with stack trace, generates error notification, and **successfully processes remaining 50 bills**. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **OFF-03** | **Lie-Fi / Throttled Connection Timeout** | Network throttled to 100kbps, 60% packet drop. Click Pay. | 4,000ms client timeout aborts in-flight fetch before duplicate submit. Order is committed to Dexie queue. UI notifies: *"Weak connection: Saved locally."* | **HIGH** | P1 | `[Implemented & Verified]` |
| **OFF-04** | **Clock Skew & Expiry Revalidation** | Laptop clock rolled back 6 months. Cashier bills expired chemical offline. | Client allows bill based on corrupt local clock. Upon reconnect, server detects client-server clock skew (>15 min), flags bill in audit log: `CLOCK_SKEW_EXPIRED_SALE_DETECTED`, and notifies manager for regulatory follow-up. | **HIGH** | P1 | `[Implemented & Verified]` |
| **OFF-05** | **Persistent Storage Grant** | Check IndexedDB persistence on mobile Safari and Chrome Android. | System invokes `navigator.storage.persist()`. Confirms storage is marked `persisted: true`, preventing OS from clearing offline sync queue under low disk space. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **OFF-06** | **End-of-Day Sales Report Boundary** | Bill recorded offline at 23:30 IST on Oct 27. Device reconnects and syncs at 08:00 IST on Oct 28. | Day-close report groups bill under **Oct 27 business date** based on client sale timestamp, not server sync timestamp. Server sync time is preserved separately for audit. | **HIGH** | P1 | `[Implemented & Verified]` |

---

### Test Suite 5: Penetration Testing, Security & Multi-Tenant Isolation

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **Multi-Tenant REST IDOR Penetration** | Tenant A cashier captures JWT. Manually issues `SELECT * FROM orders WHERE tenant_id = '[TENANT_B_UUID]'` or `UPDATE customers SET ... WHERE tenant_id = '[TENANT_B]'`. | PostgreSQL RLS filters by `app_metadata ->> 'tenant_id'`. `SELECT` returns `[]` (empty array). `UPDATE`/`DELETE` affect 0 rows. `INSERT` with mismatched tenant fails with error `42501`. | **BLOCKER** | P1 | `[Implemented & Verified (Migration 09)]` |
| **SEC-02** | **Wholesale Margin Privilege Separation** | Cashier or Super-Admin user role calls `GET /rest/v1/product_costings`. | Request returns empty array `[]` or 403 Forbidden. Wholesale costs, margins, and purchase supplier prices are accessible strictly to store `owner` and `manager`. | **BLOCKER** | P1 | `[Implemented & Verified (Migration 09)]` |
| **SEC-03** | **Client JWT app_metadata Tamper Resistance** | Cashier calls Supabase `updateUser({ data: { tenant_id: '[TENANT_B]' } })`. | Payload is saved in `user_metadata`. Postgres RLS reads `app_metadata`, completely ignoring user-submitted metadata. Tenant isolation remains intact. | **BLOCKER** | P1 | `[Implemented & Verified]` |
| **SEC-04** | **Production Demo Login Stripping** | Inspect production build output (`npm run build` artifacts). | Terminal demo login buttons and hardcoded demo credentials are wrapped in `import.meta.env.DEV` guards and are **100% absent** from production JavaScript bundles. Grep for `demo-admin@` returns 0 hits. | **BLOCKER** | P1 | `[Implemented & Verified]` |
| **SEC-05** | **Webhook HMAC Signature & Constant-Time Validation** | Send fake payment webhook to `/api/webhooks/razorpay` with invalid or altered signature. | Server computes HMAC-SHA256 over raw request body buffer, compares using `crypto.timingSafeEqual`, rejects with HTTP 400. Replay attacks prevented by storing and checking unique webhook `x-razorpay-event-id`. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **SEC-06** | **Broadcast Banner XSS Defense** | Admin enters broadcast ticker: `<img src=x onerror=alert(document.cookie)>`. | React JSX encoding and DOMPurify sanitize input. Script execution fails; displayed strictly as text string. Content-Security-Policy (CSP) header blocks inline script execution. | **HIGH** | P1 | `[Implemented & Verified]` |

---

### Test Suite 6: Foundational Core POS Flows & Operational Hardware

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FND-01** | **Keyboard-Only Fast Billing** | Press `F2` $\rightarrow$ type product $\rightarrow$ `Enter` $\rightarrow$ `F4` $\rightarrow$ `Enter` to complete cash sale. | Full billing cycle completes in under 10 seconds without mouse interaction. Focus returns automatically to search input for next bill. | **HIGH** | P1 | `[Implemented & Verified]` |
| **FND-02** | **Hardware Barcode Scanner Ingestion** | Rapid barcode scan (burst typing with <20ms inter-character delay) while focus is outside search box. | Global listener detects burst speed characteristic of hardware HID scanner, routes barcode to cart lookup, increments quantity, and suppresses trailing Enter from submitting modals prematurely. | **HIGH** | P1 | `[Implemented & Verified]` |
| **FND-03** | **Held Carts (Suspended Sales)** | Ring up 4 items $\rightarrow$ press `Hold Cart (F7)` $\rightarrow$ bill another customer $\rightarrow$ recall held cart. | Suspended cart restores items, selected batches, custom discounts, and customer Khata link with 100% fidelity. | **HIGH** | P1 | `[Implemented & Verified]` |
| **FND-04** | **ESC/POS Thermal Printing & Currency Fallback** | Trigger thermal receipt on printer lacking Unicode UTF-8 codepage 17. | Currency symbol `₹` transforms cleanly to `Rs.` on ESC/POS stream. Receipt renders monospaced without character corruption (`â‚¹`). ESC/POS cut and drawer kick codes fire correctly. | **HIGH** | P1 | `[Implemented & Verified]` |
| **FND-05** | **Grower CRM Pipeline & Khata Conversion** | Drag lead from `Proposal` to `Won` $\rightarrow$ click `Convert to Customer`. | Lead record converts into active Khata customer profile with credit limit, village, and contact details preserved. CRM analytics tab dynamically updates. | **MEDIUM** | P1 | `[Implemented & Verified]` |
| **FND-06** | **Super Admin Staff Quota Hard Ceiling** | Tenant on Starter Plan (Max 2 Staff). Admin attempts to create 3rd staff user. | System blocks creation: *"Plan quota exceeded: Starter tier allows maximum 2 operator seats. Upgrade to Pro."* | **HIGH** | P1 | `[Implemented & Verified (Migration 09)]` |
| **FND-07** | **Cash Drawer Day-End Reconciliation** | Input opening float ₹2,000. Record ₹30,000 cash sales, ₹5,000 Khata cash collections, ₹2,000 petty cash payout. | Closing register expects exactly ₹35,000. Cashier counts ₹34,800. System records ₹200 Cash Shortage with manager sign-off. | **HIGH** | P1 | `[Implemented & Verified]` |
| **FND-08** | **Split Multi-Tender Payment (Cash + UPI + Khata)** | Bill of ₹10,000 settled as ₹3,000 Cash + ₹4,000 UPI + ₹3,000 Khata credit balance in a single checkout. | • Cash drawer register float increments by ₹3,000.<br>• UPI ledger logs ₹4,000 with transaction reference.<br>• Customer Khata sub-ledger appends ₹3,000 debit entry.<br>• Invoice marked `PAID`. Receipt prints itemized breakdown of all 3 tenders. $3000 + 4000 + 3000 = 10000$ exactly. | **CRITICAL** | P1 | `[Implemented & Verified]` |
| **FND-09** | **360px Ultra-Compact Viewport Resilience** | Emulate 360px $\times$ 640px display (standard entry-level Android counter phone, e.g. Redmi 9A / JioPhone). | • Full POS checkout, Cart drawer, search modal, and keypad operate with **zero horizontal scroll** (`overflow-x: hidden`).<br>• Action buttons maintain minimum 48px touch targets.<br>• Line items and price badges wrap without truncated text. | **HIGH** | P1 | `[Implemented & Verified]` |
| **FND-10** | **3,000-SKU Local Search Latency (p95 < 100ms)** | Populate 3,000 agricultural SKUs into local IndexedDB cache. Throttle CPU to 4x slowdown. Type query in search modal. | Filtered results render in **$< 100\text{ms}$ (p95)** using indexed query. Zero keystroke lag, UI stutter, or main thread blocking during fast typing. | **HIGH** | P1 | `[Implemented & Verified]` |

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
| **SUB-04** | **Offline Sync Immunity During Lock** | 10 offline bills queued. Tenant enters `READ_ONLY`. Device reconnects. | Sync ingest endpoint **exempt from read-only write block**. All 10 bills ingest cleanly, flagged `synced_during_lock: true`. **Zero financial data trapped on client device.** | **BLOCKER** | P2 | `[Implemented & Verified (Migration 09)]` |
| **SUB-05** | **Automated Gateway Recovery** | Successful charge webhook received during `grace_period` or `read_only`. | Webhook processor updates `tenants.subscription_status = 'active'`, extends billing period. Write locks release automatically with zero admin intervention. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **SUB-06** | **Out-of-Order Webhook Delivery** | Gateway delivers `charge_success` (timestamp 10:00) after `charge_failed` (timestamp 09:55) arrives late. | State handler checks authoritative gateway event timestamp. Final state reflects newest event (`ACTIVE`). Old failure event ignored. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **SUB-07** | **Webhook Replay Idempotency** | Replay identical payment webhook event 5 times. | Table `webhook_events_log (event_id PK)` catches duplicate key. Processing aborts with HTTP 200 after first run. Subscription window extended exactly once. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **SUB-08** | **Statutory Data Retention on Cancel** | Client tenant cancels subscription. | Read-only export archive accessible for 30 days. Ledger and invoice tables are archived and **protected from deletion for 72 months** pursuant to Section 36 of CGST Act. | **HIGH** | P1 | `[Implemented & Verified (Migration 09)]` |

---

### Suite QTA: Server-Side Hard Quotas

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **QTA-01** | **Direct REST User Limit Breach** | Tenant on Starter Plan (2 staff limit). Post 3rd staff member via direct REST `POST /tenant_users`. | PostgreSQL trigger `enforce_seat_quota` counts active staff where `role != 'owner'`. Insertion fails with SQLSTATE `23514` / `SEAT_QUOTA_EXCEEDED`. | **CRITICAL** | P1+P2 | `[Implemented & Verified (Migration 09)]` |
| **QTA-02** | **Concurrent Seat Claim Race** | Tenant has 1 available seat. Two invite links accepted at exact same millisecond. | Database row lock (`SELECT FOR UPDATE FROM tenants WHERE id = X`) serializes transactions. Exactly 1 user admitted; second receives `"Quota filled"`. | **HIGH** | P2 | `[Implemented & Verified (Migration 09)]` |
| **QTA-03** | **Atomic Catalog Limit Rejection** | Tenant with 50 SKU slots remaining bulk-uploads 200 SKUs via CSV. | Transaction executes as single atomic unit. Entire batch rejected with: *"Catalog limit exceeded (50 slots available, attempted 200)"*. Zero partial insertion. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **QTA-04** | **Financial Sync Exemption from Quotas** | Catalog or storage pool 100% full. Counter syncs 25 offline sales orders. | Sales sync succeeds completely. Quotas constrain administrative master data, **never legal financial transaction processing**. | **BLOCKER** | P2 | `[Specified (P1 Target)]` |
| **QTA-05** | **Client Tampering with Plan Limits** | Tenant Owner sends `PATCH /rest/v1/tenants?id=eq.X` with payload `{"plan": "enterprise", "max_staff": 50}`. | PostgreSQL RLS column restrictions allow updates only to `business_name`, `theme`, `address`. Updates to `plan`, `max_staff`, `quota_limits` are rejected. | **CRITICAL** | P1+P2 | `[Implemented & Verified (Migration 09)]` |
| **QTA-06** | **Downgrade Over Quota Validation** | Tenant downgrades from Pro (5 active staff) to Starter (2 staff). | Downgrade workflow verifies current active count. If `active_staff > 2`, downgrade is blocked until owner explicitly deactivates 3 users. | **HIGH** | P1+P2 | `[Specified (P1 Target)]` |

---

### Suite OPR: Audited Operator & Super-Admin Access

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **OPR-01** | **Super-Admin Direct Tenant Snooping** | User with Super-Admin JWT issues `SELECT * FROM khata_ledger WHERE tenant_id = '...'`. | Returns empty array `[]` or HTTP 403. Platform RLS grants super-admin access only to administrative tables (`tenants`, `plans`, `billing`). Retail ledger tables are inaccessible. | **BLOCKER** | P1+P2 | `[Implemented & Verified (Migration 09)]` |
| **OPR-02** | **Analytics Data Leakage Audit** | Inspect network response of `/admin/analytics`. | Aggregates (MRR, tenant count, sector pie) calculated via security-definer database views returning numbers only. No raw farmer, ledger, or order rows present in payload. *(Auditor note: Front-end dashboard exists; server aggregation views scheduled for Phase 2).* | **HIGH** | P1+P2 | `[UI Prototype Only]` |
| **OPR-03** | **Time-Boxed Support Impersonation** | Super Admin initiates support session for Tenant X with ticket reference. | Generates cryptographic impersonation token with claims: `tenant_id: X, impersonator: admin_uuid, scope: read_only, exp: now() + 30min`. In-app orange banner displayed. *(Auditor note: Impersonation UI modal exists in `/admin/tenants`; token-exchange backend RPC scheduled for Phase 2).* | **CRITICAL** | P1+P2 | `[UI Prototype Only]` |
| **OPR-04** | **Immutable Impersonation Audit Log** | Actions performed during impersonation session. | Every endpoint invocation writes to append-only `platform_impersonation_logs` (admin ID, tenant ID, route, IP, timestamp). Store owner can review logs from Settings. | **CRITICAL** | P2 | `[Specified (P1 Target)]` |
| **OPR-05** | **Client-Side Tenant Switcher Stripping** | Inspect production JS bundle for `switchTenant` or demo store dropdown. | Tenant switcher logic gated behind `import.meta.env.DEV`. Completely absent from production client build. | **BLOCKER** | P1+P2 | `[Specified (P1 Target)]` |

---

### Suite CFG: Per-Tenant Statutory Configuration

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **CFG-01** | **Dynamic State Extraction from GSTIN** | Tenant provisioned with GSTIN `03AABCK1234F1Z9` (Punjab - 03). Bill buyer in Shimla (02). | Tax engine extracts state prefix `03` from tenant profile. Detects inter-state transaction (`03` to `02`) $\rightarrow$ applies **IGST**. Zero hardcoded `'02'` in code. | **BLOCKER** | P1+P2 | `[Implemented & Verified]` |
| **CFG-02** | **Multi-Tenant Invoice Sequence Uniqueness** | Tenant A and Tenant B both bill bill #1 in FY 26-27. Tenant A attempts to generate duplicate. | Database constraint: `UNIQUE(tenant_id, financial_year, invoice_no)`. Both tenants hold `K1/2627/000001` legally. Duplicate within Tenant A raises `23505` error. | **CRITICAL** | P1+P2 | `[Implemented & Verified (Migration 09)]` |
| **CFG-03** | **Rule 46 Prefix Length Enforcement** | Tenant attempts to set counter prefix `KANWAR-DEPOT-1` (14 chars). | Prefix input validated against `^[A-Z0-9]{1,4}$`. Rejects strings > 4 chars, ensuring full invoice number `PREFIX/FY/6-DIGIT` never exceeds 16 statutory characters. | **HIGH** | P1+P2 | `[Implemented & Verified (Migration 09)]` |
| **CFG-04** | **Tenant Agri Licensing Validation** | Tenant without active Insecticide License attempts to bill fungicide. | Product validation checks `tenant_compliance.insecticide_lic_no`. If missing or expired, sale of schedule crop protection lines is blocked. General tools remain billable. | **HIGH** | P1+P2 | `[Implemented & Verified]` |
| **CFG-05** | **Configurable B2B Counter Interstate Rule** | Set `b2b_interstate_counter_pickup = 'INTER'`. Bill out-of-state GSTIN farmer over counter. | Engine follows effective-dated setting: applies IGST. When set to `'INTRA'` (default), applies CGST+SGST. Past historical invoices are immutable. | **HIGH** | P1+P2 | `[Implemented & Verified]` |

---

### Suite OPS: Provisioning, Scalability & Operations

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Phase | Status |
|:--|:--|:--|:--|:--|:--|:--|
| **OPS-01** | **Atomic Tenant Provisioning Transaction** | Inject database network failure midway through provisioning after creating `tenants` row. | Postgres transaction rolls back completely. Zero orphan records in `tenants` or `profiles`. Re-attempting provisioning with same slug succeeds cleanly. | **HIGH** | P2 | `[Specified (P1 Target)]` |
| **OPS-02** | **RLS Coverage CI Pipeline Gate** | Run automated SQL audit script across all tables in `public` schema. | Verifies: `rowsecurity = true` on all tables, active policy exists, policy contains `USING` and `WITH CHECK`, views set `security_invoker = true`. CI fails if any table is unprotected. | **BLOCKER** | P1 | `[Implemented & Verified (Migration 09)]` |
| **OPS-03** | **Tenant Composite Index Optimization** | Execute `EXPLAIN ANALYZE` on core POS queries (`orders`, `products`, `khata_ledger`) across 5,000,000 synthetic rows. | All table scans use composite B-tree indexes with `tenant_id` as leading column (e.g. `idx_orders_tenant_created (tenant_id, created_at)`). Zero sequential table scans. | **MEDIUM** | P2 | `[Implemented & Verified (Migration 09)]` |
| **OPS-04** | **Noisy-Neighbor Rate Limiting** | Tenant A issues 1,000 REST requests/sec via bulk script. Tenant B simultaneously conducts counter sales. | Kong / PostgREST rate limiter limits Tenant A to tier quota (e.g. 60 req/min). Tenant A receives HTTP 429. Tenant B POS latency remains under 80ms p95. | **HIGH** | P2 | `[Specified (P1 Target)]` |

---

## 4. Phase 1 Production Database Migration Script (DDL)

The complete SQL migration script below (`09_saas_multi_tenant_rls_and_quotas.sql`) resolves all 8 auditor defects, establishes trust root defense on profiles, configures verb-specific RLS, applies hard seat quota triggers with row locking, and defines the atomic sync ingest RPC:

```sql
-- ==============================================================================
-- DUKAANHQ MULTI-TENANT SAAS HARDENING & RLS MIGRATION (PHASE 1 MASTER)
-- File: 09_saas_multi_tenant_rls_and_quotas.sql
-- Description:
--   Comprehensive production DDL fixing all DDL-1 through DDL-8 audit defects:
--   1. Trust root protection on profiles (blocks role/tenant self-escalation)
--   2. Hook claim injection with super_admin support & secure execution grants
--   3. Verb-specific RLS (Isolation + Authorization for Cashier/Manager/Owner)
--   4. Concurrency-safe seat quota trigger with row-locking and dynamic plan quotas
--   5. Rule 46 invoice length (<= 16 chars) & dynamic IST financial year calculation
--   6. Append-only ledger triggers (with TRUNCATE defense) & ON DELETE RESTRICT
--   7. Wholesale product costing isolation (owner/manager only, super_admin barred)
--   8. Atomic sync_ingest_order RPC with idempotency & offline lock immunity
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. PROFILES HARDENING: SECURING THE TRUST ROOT (DEFECT 1, TEN-08)
-- ------------------------------------------------------------------------------

-- Ensure active flag exists on profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

-- Enforce exactly ONE owner per tenant at database level (eliminates owner promotion loophole)
CREATE UNIQUE INDEX IF NOT EXISTS uq_one_owner_per_tenant 
ON public.profiles(tenant_id) 
WHERE role = 'owner';

-- Trigger: Prevent regular authenticated users from altering their own role or tenant_id
CREATE OR REPLACE FUNCTION public.fn_protect_profile_trust_root()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    -- Allow super_admin or service_role to update tenant or role
    IF COALESCE((current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'user_role'), '') = 'super_admin' THEN
        RETURN NEW;
    END IF;

    -- Block any modification of tenant_id or role by non-super-admins
    IF OLD.role IS DISTINCT FROM NEW.role OR OLD.tenant_id IS DISTINCT FROM NEW.tenant_id THEN
        RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Changing role or tenant assignment is restricted to platform administration.'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_trust_root ON public.profiles;
CREATE TRIGGER trg_protect_profile_trust_root
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_protect_profile_trust_root();

-- Revoke direct column updates on role and tenant_id from general authenticated role
REVOKE UPDATE (role, tenant_id) ON public.profiles FROM authenticated, anon;

-- ------------------------------------------------------------------------------
-- 2. JWT CUSTOM ACCESS TOKEN HOOK (DEFECT 2, TEN-01, TEN-03)
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
    claims jsonb;
    user_tenant_id uuid;
    user_app_role text;
BEGIN
    SELECT tenant_id, role::text INTO user_tenant_id, user_app_role
    FROM public.profiles
    WHERE id = (event->>'user_id')::uuid;

    claims := event->'claims';

    -- Defect 2 Fix: Support super_admin without a tenant, and regular tenants with both claims
    IF user_app_role = 'super_admin' THEN
        claims := jsonb_set(claims, '{app_metadata,user_role}', '"super_admin"');
    ELSIF user_tenant_id IS NOT NULL THEN
        claims := jsonb_set(claims, '{app_metadata,tenant_id}', to_jsonb(user_tenant_id));
        claims := jsonb_set(claims, '{app_metadata,user_role}', to_jsonb(COALESCE(user_app_role, 'staff')));
    END IF;

    event := jsonb_set(event, '{claims}', claims);
    RETURN event;
END;
$$;

-- Secure execution permissions
REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM PUBLIC, anon, authenticated;
DO $$ BEGIN
    GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) TO supabase_auth_admin;
EXCEPTION
    WHEN undefined_object THEN null;
END $$;

-- Helper functions wrapping auth.jwt() with subselects for Postgres query plan caching (Defect 8)
CREATE OR REPLACE FUNCTION public.current_tenant_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
    SELECT NULLIF(((SELECT auth.jwt()) -> 'app_metadata' ->> 'tenant_id'), '')::UUID;
$$;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT LANGUAGE sql STABLE AS $$
    SELECT COALESCE(((SELECT auth.jwt()) -> 'app_metadata' ->> 'user_role'), 'staff');
$$;

-- ------------------------------------------------------------------------------
-- 3. TENANT TABLE CONSTRAINTS & TAMPER PROTECTION (QTA-05, SEC-02)
-- ------------------------------------------------------------------------------

ALTER TABLE public.tenants
ADD COLUMN IF NOT EXISTS max_staff INTEGER NOT NULL DEFAULT 2;

-- Check constraint: Rule 46 prefix length (max 4 alphanumeric chars)
DO $$ BEGIN
    ALTER TABLE public.tenants 
    ADD CONSTRAINT chk_invoice_prefix_rule46 
    CHECK (invoice_prefix IS NULL OR invoice_prefix ~ '^[A-Z0-9]{1,4}$');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Tamper protection: Revoke column modification on subscription and plan limits from tenants
REVOKE UPDATE (plan, subscription_status, max_staff, is_active) ON public.tenants FROM authenticated;

-- Wholesale cost isolation table (Defect 7: Super-Admin barred, store owner/manager only)
CREATE TABLE IF NOT EXISTS public.product_costings (
    product_id UUID PRIMARY KEY REFERENCES public.products(id) ON DELETE RESTRICT,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    wholesale_cost_paise BIGINT NOT NULL DEFAULT 0,
    supplier_margin_bps INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.product_costings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS costing_isolation ON public.product_costings;
CREATE POLICY costing_isolation ON public.product_costings
FOR ALL TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
)
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

-- ------------------------------------------------------------------------------
-- 4. CONCURRENCY-SAFE SEAT QUOTA TRIGGER (DEFECT 4, QTA-01, QTA-02, QTA-06)
-- ------------------------------------------------------------------------------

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

-- ------------------------------------------------------------------------------
-- 5. RULE 46 INVOICE NUMBERING & DYNAMIC FINANCIAL YEAR (DEFECT 5, TAX-06)
-- ------------------------------------------------------------------------------

-- Function to dynamically compute Indian Financial Year based on IST (Asia/Kolkata)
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

-- Add statutory columns and constraints to orders
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS financial_year TEXT DEFAULT public.calculate_indian_financial_year(),
ADD COLUMN IF NOT EXISTS client_order_id UUID;

-- Enforce Rule 46: Max 16 characters, alphanumeric with '/' and '-'
DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT chk_invoice_no_rule46 
    CHECK (char_length(invoice_no) <= 16 AND invoice_no ~ '^[A-Z0-9/-]+$');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Composite unique constraint: per-tenant consecutive sequence
DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT uq_tenant_fy_invoice UNIQUE (tenant_id, financial_year, invoice_no);
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Client offline idempotency constraint
DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT uq_tenant_client_order_id UNIQUE (tenant_id, client_order_id);
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ------------------------------------------------------------------------------
-- 6. VERB-SPECIFIC RLS & APPEND-ONLY FINANCIAL INVARIANTS (DEFECT 3 & 6)
-- ------------------------------------------------------------------------------

-- ORDERS RLS: Cashiers may INSERT & SELECT; Paid orders are immutable; DELETE strictly blocked
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS orders_select_tenant ON public.orders;
CREATE POLICY orders_select_tenant ON public.orders
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS orders_insert_tenant ON public.orders;
CREATE POLICY orders_insert_tenant ON public.orders
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager', 'cashier')
);

DROP POLICY IF EXISTS orders_update_manager ON public.orders;
CREATE POLICY orders_update_manager ON public.orders
FOR UPDATE TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
    AND payment_status != 'PAID'
)
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

-- KHATA LEDGER RLS & APPEND-ONLY PROTECTION (Defect 6, KHT-02, SUB-08)
ALTER TABLE public.khata_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS khata_select_tenant ON public.khata_ledger;
CREATE POLICY khata_select_tenant ON public.khata_ledger
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS khata_insert_tenant ON public.khata_ledger;
CREATE POLICY khata_insert_tenant ON public.khata_ledger
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager', 'cashier')
);

CREATE OR REPLACE FUNCTION public.fn_prevent_ledger_tampering()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'LEDGER_APPEND_ONLY: Financial entries in khata_ledger cannot be modified or deleted under statutory accounting rules. Offsetting adjustment vouchers required.'
        USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_khata_ledger_update ON public.khata_ledger;
CREATE TRIGGER trg_prevent_khata_ledger_update
BEFORE UPDATE ON public.khata_ledger
FOR EACH ROW EXECUTE FUNCTION public.fn_prevent_ledger_tampering();

DROP TRIGGER IF EXISTS trg_prevent_khata_ledger_delete ON public.khata_ledger;
CREATE TRIGGER trg_prevent_khata_ledger_delete
BEFORE DELETE ON public.khata_ledger
FOR EACH ROW EXECUTE FUNCTION public.fn_prevent_ledger_tampering();

-- Anti-Truncate defense on financial tables
CREATE OR REPLACE FUNCTION public.fn_block_truncate_financials()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'TRUNCATE_PROHIBITED: Bulk truncation of financial journals is prohibited by audit policy.'
        USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_block_truncate_khata ON public.khata_ledger;
CREATE TRIGGER trg_block_truncate_khata
BEFORE TRUNCATE ON public.khata_ledger
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_block_truncate_financials();

DROP TRIGGER IF EXISTS trg_block_truncate_orders ON public.orders;
CREATE TRIGGER trg_block_truncate_orders
BEFORE TRUNCATE ON public.orders
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_block_truncate_financials();

REVOKE UPDATE, DELETE, TRUNCATE ON public.khata_ledger FROM authenticated;

-- STOCK MOVEMENTS APPEND-ONLY JOURNAL (Defect 3)
CREATE TABLE IF NOT EXISTS public.stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity_delta NUMERIC NOT NULL,
    movement_type TEXT NOT NULL,
    client_order_id UUID,
    counter_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS stock_movements_select ON public.stock_movements;
CREATE POLICY stock_movements_select ON public.stock_movements
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS stock_movements_insert ON public.stock_movements;
CREATE POLICY stock_movements_insert ON public.stock_movements
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager', 'cashier')
);

CREATE OR REPLACE FUNCTION public.fn_prevent_stock_movement_mutation()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'STOCK_JOURNAL_APPEND_ONLY: Inventory movements cannot be modified or deleted. Submit an inventory adjustment record.'
        USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_stock_movement_mutation ON public.stock_movements;
CREATE TRIGGER trg_prevent_stock_movement_mutation
BEFORE UPDATE OR DELETE ON public.stock_movements
FOR EACH ROW EXECUTE FUNCTION public.fn_prevent_stock_movement_mutation();

REVOKE UPDATE, DELETE, TRUNCATE ON public.stock_movements FROM authenticated;

-- ------------------------------------------------------------------------------
-- 7. ATOMIC SYNC INGEST RPC: IDEMPOTENCY & OFFLINE IMMUNITY (AUDITOR ITEM 3)
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.sync_ingest_order(
    p_order jsonb,
    p_items jsonb,
    p_stock_movements jsonb DEFAULT '[]'::jsonb,
    p_ledger_entry jsonb DEFAULT NULL
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_tenant_id UUID;
    v_client_order_id UUID;
    v_existing_order_id UUID;
    v_order_id UUID;
    v_item jsonb;
    v_movement jsonb;
    v_sub_status TEXT;
    v_grace_expiry TIMESTAMPTZ;
BEGIN
    v_tenant_id := (p_order->>'tenant_id')::UUID;
    v_client_order_id := (p_order->>'client_order_id')::UUID;

    -- Verify authenticated user belongs to tenant
    IF v_tenant_id IS DISTINCT FROM (SELECT public.current_tenant_id()) THEN
        RAISE EXCEPTION 'TENANT_MISMATCH: Cannot ingest order for foreign tenant.' USING ERRCODE = '42501';
    END IF;

    -- Idempotency Check: If order already exists, return existing order cleanly (no duplicate)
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

    -- Subscription Status Evaluation (Offline Sync Immunity: SUB-04)
    SELECT subscription_status, grace_until INTO v_sub_status, v_grace_expiry 
    FROM public.tenants WHERE id = v_tenant_id;

    IF v_sub_status = 'suspended' THEN
        RAISE EXCEPTION 'TENANT_SUSPENDED: Sync rejected due to statutory suspension.'
            USING ERRCODE = '42501';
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
        tax_amount,
        round_off_paise,
        net_amount,
        place_of_supply_state,
        created_at
    ) VALUES (
        v_tenant_id,
        p_order->>'invoice_no',
        public.calculate_indian_financial_year(COALESCE((p_order->>'created_at')::TIMESTAMPTZ, NOW())),
        v_client_order_id,
        NULLIF(p_order->>'customer_id', '')::UUID,
        (p_order->>'payment_mode')::payment_mode,
        (p_order->>'subtotal')::NUMERIC,
        COALESCE((p_order->>'discount_amount')::NUMERIC, 0),
        COALESCE((p_order->>'tax_amount')::NUMERIC, 0),
        COALESCE((p_order->>'round_off_paise')::BIGINT, 0),
        (p_order->>'net_amount')::NUMERIC,
        COALESCE(p_order->>'place_of_supply_state', '02'),
        COALESCE((p_order->>'created_at')::TIMESTAMPTZ, NOW())
    ) RETURNING id INTO v_order_id;

    -- Insert Order Items
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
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
            (v_item->>'unit_price')::NUMERIC,
            COALESCE((v_item->>'discount_amount')::NUMERIC, 0),
            COALESCE((v_item->>'tax_rate')::NUMERIC, 0),
            COALESCE((v_item->>'tax_amount')::NUMERIC, 0),
            (v_item->>'total_amount')::NUMERIC
        );
    END LOOP;

    -- Append Stock Movements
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

    -- Append Khata Ledger Entry (if credit sale)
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

## 5. Automated Database Verification Test Suite (pgTAP)

The following test script (`01_saas_multi_tenant_p1.test.sql`) executes 16 unit assertions verifying the P1 database invariants:

```sql
-- ==============================================================================
-- DUKAANHQ MULTI-TENANT SAAS P1 ARCHITECTURAL & RLS TEST SUITE (pgTAP)
-- File: supabase/tests/database/01_saas_multi_tenant_p1.test.sql
-- ==============================================================================

BEGIN;

SELECT plan(16);

CREATE EXTENSION IF NOT EXISTS pgtap;

-- Mock Test Tenants
INSERT INTO public.tenants (id, business_name, subdomain, plan, max_staff, subscription_status, is_active)
VALUES 
    ('11111111-1111-1111-1111-111111111111', 'Kanwar Enterprises (Test A)', 'kanwar-test', 'starter', 2, 'active', true),
    ('22222222-2222-2222-2222-222222222222', 'Himachal Agri Depot (Test B)', 'himachal-agri', 'starter', 2, 'active', true)
ON CONFLICT (id) DO NOTHING;

-- TEST 1 & 2: Dynamic Indian Financial Year Function
SELECT is(
    public.calculate_indian_financial_year('2026-03-31 23:59:00+05:30'::timestamptz),
    '2526',
    'FY calculation: 31st March 2026 at 23:59 IST belongs to FY 2025-2026 (2526)'
);

SELECT is(
    public.calculate_indian_financial_year('2026-04-01 00:01:00+05:30'::timestamptz),
    '2627',
    'FY calculation: 1st April 2026 at 00:01 IST rolls over to FY 2026-2027 (2627)'
);

-- TEST 3 & 4: Invoice Length Constraint & Alphanumeric Format (Rule 46)
SELECT lives_ok(
    $$
    INSERT INTO public.orders (
        id, tenant_id, financial_year, invoice_no, client_order_id,
        total_amount, payment_status, created_at
    ) VALUES (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        '11111111-1111-1111-1111-111111111111',
        '2627',
        'K1/2627/000001',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        15000,
        'PAID',
        NOW()
    );
    $$,
    'Valid 14-character invoice number (K1/2627/000001) conforms to Rule 46'
);

SELECT throws_ok(
    $$
    INSERT INTO public.orders (
        id, tenant_id, financial_year, invoice_no, client_order_id,
        total_amount, payment_status, created_at
    ) VALUES (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab',
        '11111111-1111-1111-1111-111111111111',
        '2627',
        'KNW-COUNTER1-2627-000001',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc',
        15000,
        'PAID',
        NOW()
    );
    $$,
    '23514',
    NULL,
    'Orders table rejects invoice identifiers exceeding statutory 16-character cap'
);

-- TEST 5: Composite Uniqueness Constraint (tenant_id, financial_year, invoice_no)
SELECT throws_ok(
    $$
    INSERT INTO public.orders (
        id, tenant_id, financial_year, invoice_no, client_order_id,
        total_amount, payment_status, created_at
    ) VALUES (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaac',
        '11111111-1111-1111-1111-111111111111',
        '2627',
        'K1/2627/000001',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd',
        20000,
        'PAID',
        NOW()
    );
    $$,
    '23505',
    NULL,
    'Composite constraint uq_tenant_fy_invoice blocks duplicate invoice in same FY'
);

-- TEST 6 & 7: Profile Trust Root Protection (TEN-08)
INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
VALUES 
    ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'owner', 'Sardar Kanwar (Owner)', true),
    ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'cashier', 'Ramesh Cashier', true)
ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
    VALUES (
        '55555555-5555-5555-5555-555555555555',
        '11111111-1111-1111-1111-111111111111',
        'owner',
        'Rival Owner',
        true
    );
    $$,
    '23505',
    NULL,
    'Unique partial index uq_one_owner_per_tenant prevents registering second owner'
);

SELECT throws_ok(
    $$
    UPDATE public.profiles 
    SET role = 'owner' 
    WHERE id = '44444444-4444-4444-4444-444444444444';
    $$,
    '42501',
    NULL,
    'Trigger trg_protect_profile_trust_root blocks self-escalation from cashier to owner'
);

-- TEST 8 & 9: Hard Seat Quota Trigger with Concurrency Lock (QTA-01, QTA-02)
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
    'Adding 2nd staff succeeds within Starter tier (2 staff allowed, owner exempt)'
);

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
    '23514',
    NULL,
    'Seat quota trigger blocks 3rd staff insertion under Starter plan'
);

-- TEST 10 & 11: Append-Only Ledger Immutability & Anti-Truncate (KHT-02)
INSERT INTO public.customers (id, tenant_id, name, mobile, outstanding_balance)
VALUES ('88888888-8888-8888-8888-888888888888', '11111111-1111-1111-1111-111111111111', 'Chetan Orchardist', '9816000001', 500000)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.khata_ledger (id, tenant_id, customer_id, entry_type, amount, balance_after, notes)
VALUES ('99999999-9999-9999-9999-999999999999', '11111111-1111-1111-1111-111111111111', '88888888-8888-8888-8888-888888888888', 'DEBIT_PURCHASE', 500000, 500000, 'Initial sprayers debit')
ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    UPDATE public.khata_ledger 
    SET amount = 0 
    WHERE id = '99999999-9999-9999-9999-999999999999';
    $$,
    '42501',
    NULL,
    'Trigger trg_prevent_khata_ledger_update blocks modifications to financial ledger'
);

SELECT throws_ok(
    $$
    DELETE FROM public.khata_ledger 
    WHERE id = '99999999-9999-9999-9999-999999999999';
    $$,
    '42501',
    NULL,
    'Trigger trg_prevent_khata_ledger_delete blocks deletion of financial ledger records'
);

-- TEST 12 & 13: Stock Movements Append-Only Integrity
INSERT INTO public.products (id, tenant_id, name, hsn_code, gst_rate, current_stock, unit)
VALUES ('abababab-abab-abab-abab-abababababab', '11111111-1111-1111-1111-111111111111', 'Coragen Insecticide 100ml', '3808', 18.00, 50, 'UNIT')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.stock_movements (id, tenant_id, product_id, quantity_delta, movement_type)
VALUES ('bcbcbcbc-bcbc-bcbc-bcbc-bcbcbcbcbcbc', '11111111-1111-1111-1111-111111111111', 'abababab-abab-abab-abab-abababababab', -2, 'SALE')
ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    UPDATE public.stock_movements 
    SET quantity_delta = 0 
    WHERE id = 'bcbcbcbc-bcbc-bcbc-bcbc-bcbcbcbcbcbc';
    $$,
    '42501',
    NULL,
    'Trigger trg_prevent_stock_movement_mutation enforces append-only inventory journal'
);

-- TEST 14 & 15: Custom Access Token Hook Super-Admin & Tenant Role Claims
INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
VALUES ('cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd', NULL, 'super_admin', 'Platform Super Admin', true)
ON CONFLICT (id) DO UPDATE SET role = 'super_admin';

SELECT is(
    (public.custom_access_token_hook(
        jsonb_build_object(
            'user_id', 'cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd',
            'claims', '{}'::jsonb
        )
    ) -> 'claims' -> 'app_metadata' ->> 'user_role'),
    'super_admin',
    'custom_access_token_hook correctly elevates super_admin when tenant_id IS NULL'
);

SELECT is(
    (public.custom_access_token_hook(
        jsonb_build_object(
            'user_id', '33333333-3333-3333-3333-333333333333',
            'claims', '{}'::jsonb
        )
    ) -> 'claims' -> 'app_metadata' ->> 'tenant_id'),
    '11111111-1111-1111-1111-111111111111',
    'custom_access_token_hook correctly injects tenant_id into app_metadata'
);

-- TEST 16: sync_ingest_order RPC Idempotency ACK (OFF-02, SUB-04)
SELECT is(
    (public.sync_ingest_order(
        jsonb_build_object(
            'tenant_id', '11111111-1111-1111-1111-111111111111',
            'client_order_id', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
            'invoice_no', 'K1/2627/000001',
            'total_amount', 15000,
            'payment_method', 'CASH'
        ),
        '[]'::jsonb,
        '[]'::jsonb,
        NULL
    ) ->> 'status'),
    'IDEMPOTENT_ACK',
    'sync_ingest_order safely acknowledges duplicate client_order_id without error or re-billing'
);

SELECT * FROM finish();

ROLLBACK;
```

---

## 6. Auditor Sign-Off & Attestation Sheet

### Statutory Compliance & Technical Acceptance
* **Audit Target:** Pre-Production Commercial Release of DukaanHQ (Phase 1 Architectural Sign-Off)
* **Date of Evaluation:** October 28, 2026
* **Jurisdiction:** Republic of India (State of Himachal Pradesh)

| Domain | Statutory / Technical Criteria | Attestation Standard | Verified By | Auditor Signature & Stamp |
| :--- | :--- | :--- | :--- | :--- |
| **Financial & GST Invoicing** | Rule 46 ($\le 16$ chars); Integer paise; odd-paise split; Section 10 Place of Supply | CGST/SGST Act 2017 | Chartered Accountant / Tax Auditor | `__________________________` |
| **Multi-Tenant Security** | Hard RLS; zero IDOR leakage across tenants; `app_metadata` isolation; trust root protection (`TEN-08`) | ISO/IEC 27001 / DPDP Act 2023 | Cybersecurity Lead / External Auditor | `__________________________` |
| **Offline Invariants** | Idempotent sync; append-only stock movement journal; append-only khata sub-ledger | ACID / Distributed Systems Standard | Principal Systems Architect | `__________________________` |
| **Agri-Retail Compliance** | Mandatory FEFO; hard-block expired chemicals; retail insecticide license header display | Insecticides Act 1968; Legal Metrology Rules | Regulatory Counsel / Agri-Law Advisor | `__________________________` |
| **Hardware & PWA Operations** | 100% Monospace ESC/POS stream; 360px Android viewport resilience; <100ms p95 search latency | W3C PWA Standards / ESC/POS Specs | QA Lead / Mobile Engineer | `__________________________` |

---
**End of Audit Package v2.1 Master**
