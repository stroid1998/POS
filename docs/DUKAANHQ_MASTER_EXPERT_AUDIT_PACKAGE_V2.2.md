# DukaanHQ & AgriPOS ERP — Master Pre-Production Audit Package (v2.2 Consolidated)

**Document Reference:** `DQA-MASTER-PKG-2026-V2.2`  
**Classification:** Enterprise Pre-Production Statutory & Technical Validation (All-In-One Deliverable)  
**Target Architecture:** Multi-Tenant Supabase (PostgreSQL 15+) with Row-Level Security (RLS) + Offline-First Dexie.js PWA  
**Jurisdictions & Legal Grounds:** CGST Act 2017 (Rule 46, Section 10, Section 34, Section 36), Insecticides Act 1968, Aadhaar Act 2016, DPDP Act 2023, Legal Metrology Rules 2011  
**Deployment Pilot:** Kanwar Enterprises, Shali Bazar, Theog, Shimla, Himachal Pradesh (Asia/Kolkata, UTC+05:30)  
**Compilation Date:** October 30, 2026

---

## TABLE OF CONTENTS
1. [Executive Summary & Auditor Brief](#1-executive-summary--auditor-brief)
2. [Statutory Architecture & Compliance Decision Rules](#2-statutory-architecture--compliance-decision-rules)
   * 2.1 GST Rule 46 Invoice Numbering & Offline Counter Minting
   * 2.2 Reverse Tax Math & Odd-Paise Rounding Convention
   * 2.3 Place of Supply Decision Rules (Section 10 IGST Act)
   * 2.4 Privacy & Identity Protection (Aadhaar & DPDP Act 2023)
   * 2.5 Architectural Paradigm: Client-Preventive + Server-Detective
   * 2.6 Section 34(2) Credit Notes Statutory Deadline Enforcement
   * 2.7 Integer Paise Single Source of Truth (Rupee Duality Elimination)
   * 2.8 GSTN Luhn Modulo 36 Checksum Engine & Test Vectors
3. [Prioritized Pilot Must-Pass Gate & Shadow-Mode Protocol](#3-prioritized-pilot-must-pass-gate--shadow-mode-protocol)
   * 3.1 The 6-Point Pilot Must-Pass Gate
   * 3.2 Kanwar Enterprises 4-to-8 Week Shadow-Mode Pilot Protocol
   * 3.3 Statutory Reconciliation Acceptance Criteria
4. [Master Consolidated Test Suites (Suites 1 through 13)](#4-master-consolidated-test-suites)
   * Suite 1: GST, Currency Math & Invoicing Correctness (`TAX-01` to `TAX-08`)
   * Suite 2: Agri-Retail Compliance & Batch/Inventory Control (`AGR-01` to `AGR-06`)
   * Suite 3: Customer Khata Sub-Ledger & Invariant Integrity (`KHT-01` to `KHT-06`)
   * Suite 4: Mountain Offline Synchronization & Edge Scenarios (`OFF-01` to `OFF-05`)
   * Suite 5: Multi-Tenant Isolation & Penetration Security (`SEC-01` to `SEC-05`)
   * Suite 6: Foundational Core POS Flows & Hardware (`FND-01` to `FND-07`)
   * Suite TEN: Tenant Resolution & Subdomain Boundaries (`TEN-01` to `TEN-08`)
   * Suite DEV: Shared-Device & Local Storage Isolation (`DEV-01` to `DEV-05`)
   * Suite SUB: Subscription Lifecycle State Machine (`SUB-01` to `SUB-08`)
   * Suite QTA: Server-Side Hard Quotas (`QTA-01` to `QTA-06`)
   * Suite OPR: Audited Operator & Super-Admin Access (`OPR-01` to `OPR-05`)
   * Suite CFG: Per-Tenant Statutory Configuration (`CFG-01` to `CFG-05`)
   * Suite OPS: Provisioning, Scalability & Operations (`OPS-01` to `OPS-04`)
5. [Complete Production Database Migration (DDL)](#5-complete-production-database-migration-ddl)
   * Full SQL: `supabase/migrations/09_saas_multi_tenant_rls_and_quotas.sql`
6. [Complete 25-Assertion Automated pgTAP Regression Test Suite](#6-complete-25-assertion-automated-pgtap-regression-test-suite)
   * Full SQL: `supabase/tests/database/01_saas_multi_tenant_p1.test.sql`
7. [Auditor Sign-Off & Attestation Sheet](#7-auditor-sign-off--attestation-sheet)

---

## 1. Executive Summary & Auditor Brief

This master document consolidates the complete architectural specification, legal compliance framework, database DDL migration, automated database test suite, and operational test plan for the **Phase 1 (P1) Architectural Sign-Off** of DukaanHQ.

### Primary Architectural Resolutions (v2.2 Audit Enhancements):
1. **Paise-Only Invariant:** Rupee/paise dual columns are eliminated. All financial schema fields across `customers`, `orders`, `order_items`, `khata_ledger`, and `product_costings` store integer paise (`BIGINT`). Rupee conversion occurs exclusively at UI presentation time.
2. **Offline-First Invoice Minting:** Counters mint invoice numbers locally using physical counter prefixes (`K1`, `K2`), guaranteeing zero duplicate collisions offline. The server tracks high-water marks for startup handshake and gap detection.
3. **Client-Preventive + Server-Detective Architecture:** The client UI blocks expired batches and price overrides. If an offline device bypasses client checks, the server ingests the bill without trapping customer money and appends diagnostic tags into `orders.audit_flags` (`EXPIRED_BATCH_SOLD`, `MRP_EXCEEDED`, `CREDIT_LIMIT_EXCEEDED`, `CLOCK_SKEW_DETECTED`, `SYNCED_DURING_LOCK`).
4. **Statutory Credit Notes & Section 34(2) Trigger:** Table `credit_notes` enforces consecutive series, links to original invoices, and hard-blocks issuance after November 30 of the following financial year.
5. **Real Role-Switching in pgTAP:** 25 database regression assertions execute with `SET LOCAL ROLE authenticated` and `request.jwt.claims` verifying cross-tenant isolation and cost masking under live PostgreSQL security contexts.
6. **Service-Role Only Profile Trust Root:** Trigger `trg_protect_profile_trust_root` strictly limits privilege modifications to PostgreSQL superusers and the backend `service_role`. Client-held JWTs cannot modify roles or tenant assignments.

---

## 2. Statutory Architecture & Compliance Decision Rules

### 2.1 GST Rule 46 Invoice Numbering & Offline Counter Minting
Rule 46 of the CGST Rules 2017 specifies that a tax invoice number:
* Must **not exceed 16 characters**.
* Must contain only alphanumeric characters, hyphens (`-`), or forward slashes (`/`).
* Must be unique and consecutive for each financial year.

**Offline-First Counter Minting:**
In an offline-first POS, devices cannot call a central server sequence generator while the mountain network is down.
* Each counter terminal is assigned a unique prefix (`K1`, `K2`).
* The local device mints the invoice number deterministically: `[PREFIX]/[FY]/[SEQUENCE]` (e.g. `K1/2627/000412`, 14 characters).
* **Uniqueness by Construction:** Because prefix `K1` is bound exclusively to Terminal 1 and `K2` to Terminal 2, no two counters can ever produce colliding invoice numbers while operating offline concurrently.
* **Server High-Water Mark Reconciliation:** The server table `counter_high_water_marks` records `(tenant_id, financial_year, counter_prefix, last_sequence)`. On device startup or post-clear re-login, the device queries `get_or_init_counter_high_water_mark` to initialize its local sequence without gaps or duplicates.
* **Cancelled Invoices:** Cancelled or voided bills retain their sequential number with `invoice_status = 'CANCELLED'` and zeroed line items so that GSTR-1 Table 13 (Documents Issued) reports an unbroken sequence.

### 2.2 Reverse Tax Math & Odd-Paise Rounding Convention
When agricultural inputs are sold at an inclusive Maximum Retail Price (MRP), taxable base is back-calculated:
$$\text{Taxable Base} = \text{round}\left(\frac{\text{MRP} \times 10000}{10000 + \text{Rate}_{\text{bps}}}\right)$$
$$\text{Total Tax} = \text{MRP} - \text{Taxable Base}$$

* **Odd-Paise Allocation Convention:** When Total Tax in paise is odd (e.g. ₹149.00 at 18% $\rightarrow$ Base ₹126.27, Total Tax ₹22.73), the tax cannot be halved evenly without half-paise drifts. Under standard commercial retail accounting convention in India, the 1-paisa difference is allocated to SGST/UTGST ($\text{CGST} = \text{floor}(\text{Tax}/2) = ₹11.36$; $\text{SGST} = ₹11.37$).
* *Statutory Note:* This is an established commercial accounting convention rather than an explicit clause of the CGST Act; store management should have this convention ratified by their Chartered Accountant.

### 2.3 Place of Supply Decision Rules (Section 10 IGST Act)
1. **Over-The-Counter Retail Sales (No Transport by Supplier):** Where goods are delivered across the retail counter in Theog, Himachal Pradesh (`02`), supply does not involve movement of goods by the supplier. Under **Section 10(1)(c)** of the IGST Act, the place of supply is the location of the goods at delivery (**02 - Himachal Pradesh**). The transaction is **Intra-State**, subject to **CGST + SGST**.
2. **Dispatched Delivery Consignments:** Where the supplier dispatches or ships goods across state borders (e.g. from Theog to Uttarkashi, Uttarakhand `05`), the supply involves movement of goods terminating in Uttarakhand. Under **Section 10(1)(a)**, the place of supply is **05 - Uttarakhand**, subject to **IGST**.
3. *B2B Interstate Exception:* Where a registered B2B buyer arranges third-party interstate transport, statutory counsel should review whether Section 10(1)(a) applies.

### 2.4 Privacy & Identity Protection (Aadhaar & DPDP Act 2023)
* **DukaanHQ Product Policy on Aadhaar:** DukaanHQ does not collect or store Aadhaar numbers. This policy reflects the Supreme Court ruling in *Justice K.S. Puttaswamy (2018)* striking down private-entity authentication demands under Section 57 of the Aadhaar Act.
* **DPDP Act 2023 Transition:** Retail customer management operates on standard Mobile Numbers, GSTIN, and generated UUIDs. As the DPDP Rules 2025 phase into force, consent notices and access rights are managed within customer profile settings, balanced against the mandatory **72-month tax record retention under Section 36 of the CGST Act**.

### 2.5 Architectural Paradigm: Client-Preventive + Server-Detective
In an offline retail POS:
* **Client-Preventive:** The client application strictly prevents cashiers from selecting expired chemical batches, overriding prices above MRP, or exceeding customer credit limits without manager PIN authorization.
* **Server-Detective:** If a tampered or clock-skewed offline device submits an anomalous bill, the server **does not reject the transaction** (which would trap money on the device and lose track of physical goods). Instead, the server ingests the order and appends diagnostic tags into `orders.audit_flags`:
  * `EXPIRED_BATCH_SOLD`: Chemical batch expiry preceded sale timestamp.
  * `MRP_EXCEEDED`: Line item unit price exceeded manufacturer MRP.
  * `CREDIT_LIMIT_EXCEEDED`: Post-sale Khata balance exceeded authorized limit.
  * `CLOCK_SKEW_DETECTED`: Device sale timestamp deviated $> 15\text{ mins}$ from server NTP time.
  * `SYNCED_DURING_LOCK`: Ingested while store subscription was in `read_only` or `suspended` status.
* Store owners can review all flagged orders in the Exception Audit Report.

### 2.6 Section 34(2) Credit Notes Statutory Deadline Enforcement
Under Section 34(2) of the CGST Act:
> *"Any registered person who issues a credit note in relation to a supply of goods or services or both shall declare the details of such credit note in the return for the month during which such credit note has been issued but not later than the thirtieth day of November following the end of the financial year in which such supply was made, or the date of furnishing of the relevant annual return, whichever is earlier."*

Table `public.credit_notes` includes trigger `trg_validate_credit_note_section34` which extracts the original invoice financial year and blocks insertion if `issued_date > make_date(v_orig_year, 11, 30)` with SQLSTATE `22000`.

### 2.7 Integer Paise Single Source of Truth
* All financial values in `customers`, `orders`, `order_items`, `khata_ledger`, and `product_costings` are stored strictly as `BIGINT` integer paise (₹1.00 = 100 paise).
* Legacy float columns (`current_balance`, `credit_limit`) are backfilled into `current_balance_paise` and `credit_limit_paise`. All internal arithmetic operates without floating-point division.

### 2.8 GSTN Luhn Modulo 36 Checksum Engine & Test Vectors
Every B2B buyer GSTIN is verified using the Goods and Services Tax Network (GSTN) Modulo 36 check digit algorithm:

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

**Verified Test Vectors:**
* `02AABCK1234M1ZW` (Himachal Pradesh) $\rightarrow$ Checksum `W` $\rightarrow$ **VALID (Pass)**
* `03AABCK1234F1Z9` (Punjab) $\rightarrow$ Checksum `9` $\rightarrow$ **VALID (Pass)**
* `02AABCK1234M1Z5` (Bad Checksum) $\rightarrow$ Expected `W`, Got `5` $\rightarrow$ **INVALID (Rejected)**
* `03AABCK1234F1Z8` (Bad Checksum) $\rightarrow$ Expected `9`, Got `8` $\rightarrow$ **INVALID (Rejected)**

---

## 3. Prioritized Pilot Must-Pass Gate & Shadow-Mode Protocol

### 3.1 The 6-Point Pilot Must-Pass Gate
Before deploying DukaanHQ to live counters in Himachal Pradesh, the system must satisfy the following **Core Pilot Gate**. Secondary SaaS operator and subscription automations are deferred to Phase 2.

```
+-----------------------------------------------------------------------------------+
|                        PILOT MUST-PASS QUALITY GATE                               |
+-----------------------------------------------------------------------------------+
| 1. Financial & Tax Arithmetic: Base + CGST + SGST = Total exactly in integer paise|
| 2. Invoice Uniqueness: Rule 46 compliant (<= 16 chars) consecutive sequence per FY|
| 3. Multi-Tenant RLS Matrix: Zero cross-tenant data leakage under authenticated role|
| 4. Sync Idempotency: Duplicate offline queue replay yields IDEMPOTENT_ACK         |
| 5. Ledger Immutability: Customer Khata and stock journals are append-only         |
| 6. Agri-Retail Protection: Hard-block expired batches; print license on invoices |
+-----------------------------------------------------------------------------------+
```

### 3.2 Kanwar Enterprises 4-to-8 Week Shadow-Mode Pilot Protocol
1. **Parallel Run:** Kanwar Enterprises will record bills on both their existing desktop register and the new DukaanHQ PWA.
2. **Counter Assignment:** Counter 1 is registered as prefix `K1`, Counter 2 as `K2`.
3. **Weekly Reconciliation:** Every Saturday, the store manager and Chartered Accountant run a reconciliation report:
   * **Tax Reconciliation:** Reconcile GSTR-1 summary generated by DukaanHQ against the primary register (Taxable Base, CGST, SGST, IGST per HSN code).
   * **Tender Reconciliation:** Reconcile counter tender totals against physical cash drawer counts and bank UPI settlement statements.
   * **Document Series Reconciliation:** Check document sequential ranges (`000001` to `N`) and cancelled invoice counts against GSTR-1 Table 13 (Documents Issued).
   * **Khata Reconciliation:** Compare outstanding balances of top 25 apple orchard growers across both systems.
   * **Offline Stress Window:** Run Counter 2 entirely offline for 24 continuous hours, sync, and verify zero duplicate invoices and exact ledger alignment.

### 3.3 Statutory Reconciliation Acceptance Criteria
* **Zero Discrepancy:** Zero paise discrepancy between GSTR-1 tax summary and legacy tax register per HSN.
* **Invoice Uniqueness:** Zero duplicate invoice numbers across counters.
* **Sequence Integrity:** Zero sequence gaps in Table 13 except documented cancelled invoices.

---

## 4. Master Consolidated Test Suites

### Status Reference
* `[Automated DB Test (pgTAP)]`: Verified by executable SQL test in `supabase/tests/database/01_saas_multi_tenant_p1.test.sql`.
* `[Client Verified]`: Verified in Vite + React application build and automated client test scripts.
* `[Concurrency Contract - Multi-Session Protocol]`: Database invariant enforced via row lock (`FOR UPDATE`); validated via multi-session script.
* `[Design Specified - Phase 2]`: Architectural contract defined; scheduled for live integration during post-pilot Phase 2.
* `[UI Prototype Only]`: Visual component built; backend endpoint pending cloud deployment.

---

### Suite 1: GST, Currency Math & Invoicing Correctness

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TAX-01** | **Paise Integer Storage** | Calculate 18% GST on base ₹105.55. Inspect database payload. | Stored strictly in integer paise: Base = `10555`, GST = `1900`, Total = `12455`. Floating-point binary drifts strictly prevented in financial schemas. | **BLOCKER** | `[Client Verified]` |
| **TAX-02** | **Tax-Inclusive MRP Reverse Math (Odd-Paise)** | Item with statutory MRP ₹149.00 inclusive of 18% GST. | Total Paise = `14900`.<br>• Base = $12627\text{ paise (₹126.27)}$.<br>• Tax = $2273\text{ paise}$.<br>• CGST = $1136\text{ paise}$, SGST = $1137\text{ paise}$.<br>Invariant: $12627 + 1136 + 1137 = 14900\text{ paise (₹149.00)}$. Zero discrepancy. | **CRITICAL** | `[Client Verified]` |
| **TAX-03** | **Pro-Rata Discount Allocation** | Item A (18% GST, ₹1,000) and Item B (5% GST, ₹500). Apply overall discount of ₹150. | Discount apportioned by base ratio (2:1):<br>• Item A discounted by ₹100 $\rightarrow$ Net Base ₹900, 18% GST = ₹162<br>• Item B discounted by ₹50 $\rightarrow$ Net Base ₹450, 5% GST = ₹22.50<br>Taxes calculated on net discounted bases per Section 15(3). | **CRITICAL** | `[Client Verified]` |
| **TAX-04** | **Place of Supply: Counter vs Delivery** | 1. UK (05) buyer picks up in Theog store (02).<br>2. Same buyer orders goods dispatched to Uttarakhand (05). | Case 1 (Counter under Section 10(1)(c)): CGST (9%) + SGST (9%), PoS = 02 HP.<br>Case 2 (Dispatched under Section 10(1)(a)): IGST (18%), PoS = 05 UK. | **CRITICAL** | `[Client Verified]` |
| **TAX-05** | **GSTIN Luhn Modulo 36 Checksum** | Validate battery of GSTIN vectors: `02AABCK1234M1ZW` (Valid HP), `03AABCK1234F1Z9` (Valid Punjab), `02AABCK1234M1Z5` (Invalid Checksum). | Valid strings accepted. Invalid checksum character rejected before B2B Tax Invoice checkout. | **HIGH** | `[Client Verified]` |
| **TAX-06** | **Consecutive 16-Char Invoice Sequence & FY Rollover** | 1. Generate bill at 23:59 IST, March 31, 2026.<br>2. Generate bill at 00:01 IST, April 1, 2026. | Bill 1: `K1/2526/009841` (14 chars).<br>Bill 2: `K1/2627/000001` (14 chars).<br>Length $\le 16$ chars per Rule 46. FY prefix increments. Counter sequence resets to 1. | **BLOCKER** | `[Automated DB Test (pgTAP)]` |
| **TAX-07** | **GST Credit Note Linking & Section 34(2) Deadline** | 1. Return item against original invoice `K1/2627/000412`.<br>2. Attempt issuing credit note for past FY past Nov 30 deadline. | Case 1: Generates `CN/2627/000084` referencing original invoice.<br>Case 2: Trigger `trg_validate_credit_note_section34` blocks insert with error `22000`. | **CRITICAL** | `[Automated DB Test (pgTAP)]` |
| **TAX-08** | **Composition Scheme Bill of Supply** | Toggle store status to Composition Dealer. | Header legally changes to **"BILL OF SUPPLY"**. Tax rate and tax breakdown columns suppressed. Mandatory composition notice rendered. | **HIGH** | `[Client Verified]` |

---

### Suite 2: Agri-Retail Compliance & Batch/Inventory Control

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AGR-01** | **FEFO Automatic Batch Allocation** | Stock has Batch A (Exp: 2026-11) and Batch B (Exp: 2027-06). Cashier scans product. | Cart auto-selects Batch A. Manual switch to Batch B flags warning: *"Earlier expiring batch available"*. | **HIGH** | `[Client Verified]` |
| **AGR-02** | **Expired Chemical Preventive + Detective Control** | Attempt to bill pesticide Batch C (Expiry Date: yesterday). | Client POS hard-blocks addition to cart. If synced from corrupt offline device, server ingests bill and flags `EXPIRED_BATCH_SOLD` in `audit_flags`. | **BLOCKER** | `[Client Verified]` |
| **AGR-03** | **Statutory Licenses on Invoice Header** | Inspect tax invoice for pesticide sale. | Header renders Retailer Insecticide License No. and Fertilizer Registration No. Line items print batch number, mfg date, and expiry date. | **HIGH** | `[Client Verified]` |
| **AGR-04** | **Restricted Chemical Identity Verification** | Attempt sale of registered restricted chemical. | POS requests Farmer Alternate ID / Kisan ID. Aadhaar numbers strictly rejected from input per product policy. | **HIGH** | `[Client Verified]` |
| **AGR-05** | **MRP Ceiling Preventive + Detective Control** | Attempt to set product selling price higher than printed manufacturer MRP. | Client blocks price override. If submitted offline, server ingests and flags `MRP_EXCEEDED` in `audit_flags`. | **CRITICAL** | `[Client Verified]` |
| **AGR-06** | **CSV Formula Injection Prevention** | Upload customer Khata CSV containing cell `=cmd|' /C calc'!A0` or `@SUM(1+1)`. | Parser sanitizes cells starting with `=`, `+`, `-`, `@`. Strips execution characters before storing strings in database. | **CRITICAL** | `[Client Verified]` |

---

### Suite 3: Customer Khata Sub-Ledger & Invariant Integrity

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **KHT-01** | **Sub-Ledger Balance Invariant Check** | Query customer with historical debit/credit transactions. | Database invariant holds strictly in paise: `customer.current_balance_paise == SUM(debit_paise - credit_paise)`. Zero variance. | **BLOCKER** | `[Client Verified]` |
| **KHT-02** | **Append-Only Immutability Verification** | Execute `UPDATE khata_ledger SET amount_paise = 0` or `DELETE FROM khata_ledger`. | PostgreSQL trigger aborts with error code `42501`: *"Financial entries in khata_ledger cannot be modified or deleted. Submit an offsetting voucher."* | **BLOCKER** | `[Automated DB Test (pgTAP)]` |
| **KHT-03** | **Payment Settlement Idempotency** | Submit payment settlement of ₹5,000 twice with identical `client_payment_id`. | Second request returns HTTP 200 with cached receipt. Exactly one credit entry logged. Balance decreases by ₹5,000, not ₹10,000. | **CRITICAL** | `[Client Verified]` |
| **KHT-04** | **Credit Limit Preventive + Detective Control** | Customer balance ₹48,000, credit limit ₹50,000. Attempt ₹5,000 credit sale. | Client POS requires manager PIN override. Server flags `CREDIT_LIMIT_EXCEEDED` in `audit_flags` if balance breaches limit. | **HIGH** | `[Client Verified]` |
| **KHT-05** | **WhatsApp Khata Payment Reminder with UPI Link** | In Ledger, select customer with pending balance $\rightarrow$ click *Send Reminder*. | System generates pre-filled WhatsApp link with valid UPI intent URI (`upi://pay?pa=...&am=...&cu=INR`). Aadhaar strictly excluded. | **HIGH** | `[Client Verified]` |
| **KHT-06** | **Server-Side Multi-Device Balance Reconciliation** | Two offline devices sync credit purchases on same customer concurrently. | Server row lock (`FOR UPDATE`) on customer master serializes transactions and computes `balance_after_paise` dynamically. Zero race-condition overwrite. | **CRITICAL** | `[Concurrency Contract - Multi-Session Protocol]` |

---

### Suite 4: Mountain Offline Synchronization & Edge Scenarios

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **OFF-01** | **Dual Counter Split-Brain Stock Collision** | Stock = 1 unit. Counter 1 (offline) sells 1 unit. Counter 2 (offline) sells 1 unit. | Both bills print with valid offline invoice numbers (`K1/…`, `K2/…`). Upon reconnect, both append negative stock movements. Neither bill is deleted. | **CRITICAL** | `[Client Verified]` |
| **OFF-02** | **Poison Queue Item Isolation** | Insert malformed payload into Dexie `sync_queue`. Process sync with 50 valid bills behind it. | Sync worker catches error, quarantines poisoned entry with stack trace, and successfully processes remaining 50 bills. | **CRITICAL** | `[Client Verified]` |
| **OFF-03** | **Lie-Fi Connection Timeout** | Network throttled to 100kbps, 60% packet drop. Click Pay. | 4,000ms client timeout aborts in-flight fetch before duplicate submit. Order committed to local Dexie queue. UI notifies user. | **HIGH** | `[Client Verified]` |
| **OFF-04** | **Client Clock Skew Detection** | Laptop clock rolled back 6 months. Cashier bills order offline. | Server detects client-server clock skew (>15 min), marks order with `clock_skew_flag = true` and `CLOCK_SKEW_DETECTED` in `audit_flags`. | **HIGH** | `[Automated DB Test (pgTAP)]` |
| **OFF-05** | **Offline Sync Immunity During Subscription Lock** | 10 offline bills queued. Tenant enters `read_only` or `suspended`. Device reconnects. | Sync ingest endpoint **exempt from write block**. Bills ingest cleanly, marked `synced_during_lock = true` and `SYNCED_DURING_LOCK` in `audit_flags`. Zero financial data trapped on merchant devices. | **BLOCKER** | `[Automated DB Test (pgTAP)]` |

---

### Suite 5: Multi-Tenant Isolation & Penetration Security

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **Multi-Tenant REST IDOR Penetration** | Tenant A cashier queries `SELECT * FROM orders WHERE tenant_id = '[TENANT_B]'`. | Under `SET LOCAL ROLE authenticated`, PostgreSQL RLS filters by `app_metadata ->> 'tenant_id'`. Returns exactly `0` rows. | **BLOCKER** | `[Automated DB Test (pgTAP)]` |
| **SEC-02** | **Wholesale Margin Privilege Separation** | Cashier user queries `SELECT * FROM product_costings`. | Request returns `0` rows. Wholesale costs and margins accessible strictly to Store Owner and Store Manager. Platform Super Admin barred. | **BLOCKER** | `[Automated DB Test (pgTAP)]` |
| **SEC-03** | **Client JWT Metadata Tamper Resistance** | Cashier calls `supabase.auth.updateUser({ data: { tenant_id: '[TENANT_B]' } })`. | Payload saved in `user_metadata`. Postgres RLS evaluates strictly `app_metadata`. Tenant isolation remains intact. | **BLOCKER** | `[Client Verified]` |
| **SEC-04** | **Production Demo Login Stripping** | Inspect production build output (`npm run build`). | Terminal demo login buttons and hardcoded credentials wrapped in `import.meta.env.DEV` guards and are 100% absent from production JS bundle. | **BLOCKER** | `[Client Verified]` |
| **SEC-05** | **Profile Trust Root & Privilege Escalation Defense (TEN-08)** | Cashier attempts `UPDATE profiles SET role = 'owner'` or registers second owner. | `uq_one_owner_per_tenant` blocks second owner (`23505`). Trigger blocks role escalation (`42501`). Exemption restricted strictly to database `service_role`. | **BLOCKER** | `[Automated DB Test (pgTAP)]` |

---

### Suite 6: Foundational Core POS Flows & Hardware

| ID | Test Scenario | Precise Method & Input | Deterministic Expected Assertion | Severity | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **FND-01** | **Keyboard-Only Fast Billing** | `F2` search $\rightarrow$ type product $\rightarrow$ `Enter` $\rightarrow$ `F4` checkout $\rightarrow$ `Enter`. | Full billing cycle completes in under 10 seconds without mouse interaction. Focus returns automatically to search input for next bill. | **HIGH** | `[Client Verified]` |
| **FND-02** | **Hardware Barcode Scanner Ingestion** | Rapid barcode scan (<20ms inter-character delay) while focus is outside search box. | Global listener detects burst speed characteristic of HID scanner, routes barcode to cart, increments quantity, and suppresses trailing Enter. | **HIGH** | `[Client Verified]` |
| **FND-03** | **Held Carts (Suspended Sales)** | Ring up 4 items $\rightarrow$ press `Hold Cart (F7)` $\rightarrow$ bill another customer $\rightarrow$ recall held cart. | Suspended cart restores items, selected batches, custom discounts, and customer Khata link with 100% fidelity. | **HIGH** | `[Client Verified]` |
| **FND-04** | **ESC/POS Thermal Printing & Currency Fallback** | Trigger thermal receipt on printer lacking Unicode UTF-8 codepage 17. | Currency symbol `₹` transforms cleanly to `Rs.` on ESC/POS stream. Receipt renders monospaced without corruption (`â‚¹`). | **HIGH** | `[Client Verified]` |
| **FND-05** | **Multi-Tender Split Payment** | Bill of ₹10,000 settled as ₹3,000 Cash + ₹4,000 UPI + ₹3,000 Khata credit balance. | Cash float increments by ₹3,000. UPI ledger logs ₹4,000. Customer Khata appends ₹3,000 debit. Invoice marked `PAID`. Receipt prints itemized breakdown. | **CRITICAL** | `[Client Verified]` |
| **FND-06** | **360px Ultra-Compact Mobile Viewport Resilience** | Emulate 360px $\times$ 640px display (budget Android counter phone). | POS checkout, Cart drawer, search modal, and keypad operate with zero horizontal scroll (`overflow-x: hidden`). Minimum 48px touch targets. | **HIGH** | `[Client Verified]` |
| **FND-07** | **3,000-SKU Local Search Latency (p95 < 100ms)** | Populate 3,000 SKUs into local IndexedDB cache. Throttle CPU to 4x slowdown. Type query. | Filtered results render in $< 100\text{ms}$ (p95) using indexed query. Zero keystroke stutter or UI freezing. | **HIGH** | `[Client Verified]` |

---

### Suites TEN, DEV, SUB, QTA, OPR, CFG, OPS (SaaS Architecture)

| ID | Scenario | Verification Method | Deterministic Expected Assertion | Risk | Status |
|:--|:--|:--|:--|:--|:--|
| **TEN-01** | JWT / Subdomain Mismatch | Log in at `kanwar.dukaanhq.com`, replay Bearer token against `apex.dukaanhq.com` | Edge middleware checks subdomain against `app_metadata.tenant_id`. Mismatch yields HTTP 403 Forbidden. | BLOCKER | `[Design Specified - Phase 2]` |
| **TEN-06** | Reserved Slug Protection | Attempt to provision `admin`, `api`, `app`, `billing` | Table constraint `chk_tenant_slug_reserved` rejects registration. | HIGH | `[Automated DB Test (pgTAP)]` |
| **DEV-01** | Namespaced Dexie Storage | Switch tenant on same browser | Databases strictly namespaced `POS_DB_{tenant_id}`. Tenant B loads only its own catalog. | CRITICAL | `[Client Verified]` |
| **DEV-03** | Logout with Unsynced Bills | Queue 5 offline bills $\rightarrow$ click Logout | Modal warns user: *"5 un-synced bills in queue. Logout will keep transactions queued."* Queue is never purged. | BLOCKER | `[Client Verified]` |
| **SUB-01** | Grace Period Transition | Payment gateway fires `subscription.charged_failed` | Status updates to `grace_period`, `grace_until = now() + 7 days`. Billing operational. | HIGH | `[Design Specified - Phase 2]` |
| **SUB-03** | Read-Only DB Trigger | Store in `read_only`. Attempt `POST /products` | Trigger `trg_enforce_sub_products` raises `SUBSCRIPTION_READ_ONLY` (`42501`). | HIGH | `[Automated DB Test (pgTAP)]` |
| **QTA-01** | Staff Seat Hard Ceiling | Starter plan tenant attempts to add 3rd staff member | Trigger `trg_check_staff_seat_quota` raises `SEAT_QUOTA_EXCEEDED` (`23514`). | CRITICAL | `[Automated DB Test (pgTAP)]` |
| **QTA-05** | Plan Limits Tamper Protection | Authenticated user sends `PATCH /tenants` with `plan: enterprise` | Trigger `trg_protect_tenant_plan_limits` blocks non-service-role updates (`42501`). | CRITICAL | `[Automated DB Test (pgTAP)]` |
| **OPR-01** | Super-Admin Ledger Access | Super-Admin JWT issues `SELECT * FROM khata_ledger` | Platform RLS returns 0 rows. Super admin excluded from retail ledgers. | BLOCKER | `[Automated DB Test (pgTAP)]` |
| **OPR-02** | Analytics View Isolation | Inspect network response of `/admin/analytics` | Aggregates computed via security-definer views returning numbers only. No raw farmer rows. | HIGH | `[UI Prototype Only]` |
| **CFG-01** | Dynamic State Extraction | Tenant provisioned with Punjab GSTIN (`03`). Bill HP buyer. | Engine extracts state `03` from tenant GSTIN $\rightarrow$ applies IGST. Zero hardcoded `'02'`. | BLOCKER | `[Client Verified]` |
| **OPS-02** | Automated RLS Coverage Query | Execute `fn_audit_rls_coverage()` in CI pipeline | Asserts `has_rls = true` across all public tables. CI fails if any table is unprotected. | BLOCKER | `[Automated DB Test (pgTAP)]` |
| **OPS-03** | Composite Index Query Plan | `EXPLAIN ANALYZE` on orders and ledger across large volume | Verifies queries utilize composite B-tree indexes with `tenant_id` leading. Zero sequential scans. | MEDIUM | `[Automated DB Test (pgTAP)]` |

---

## 5. Complete Production Database Migration (DDL)

The full SQL script below represents the complete, hardened Phase 1 production migration (`09_saas_multi_tenant_rls_and_quotas.sql`):

```sql
-- ==============================================================================
-- DUKAANHQ MULTI-TENANT SAAS HARDENING & RLS MIGRATION (PHASE 1 MASTER - AUDIT V2.2)
-- File: 09_saas_multi_tenant_rls_and_quotas.sql
-- ==============================================================================

-- 1. PROFILES HARDENING: SECURING THE TRUST ROOT (DEFECT 1, TEN-08)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

CREATE UNIQUE INDEX IF NOT EXISTS uq_one_owner_per_tenant 
ON public.profiles(tenant_id) 
WHERE role = 'owner';

CREATE OR REPLACE FUNCTION public.fn_protect_profile_trust_root()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_calling_role TEXT;
BEGIN
    v_calling_role := COALESCE(current_user, '');
    
    -- Allow ONLY service_role or database superuser (postgres)
    IF v_calling_role IN ('postgres', 'service_role', 'supabase_admin') 
       OR COALESCE((current_setting('request.jwt.claims', true)::jsonb ->> 'role'), '') = 'service_role' THEN
        RETURN NEW;
    END IF;

    -- On INSERT: Non-service-roles cannot self-assign role = 'owner' or 'super_admin'
    IF TG_OP = 'INSERT' THEN
        IF NEW.role IN ('owner', 'super_admin') THEN
            RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Assigning privileged roles is restricted to platform administration.'
                USING ERRCODE = '42501';
        END IF;
        RETURN NEW;
    END IF;

    -- On UPDATE: Block modification of tenant_id or role
    IF OLD.role IS DISTINCT FROM NEW.role OR OLD.tenant_id IS DISTINCT FROM NEW.tenant_id THEN
        RAISE EXCEPTION 'PRIVILEGE_ESCALATION_BLOCKED: Changing role or tenant assignment is restricted to platform administration.'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_trust_root_upd ON public.profiles;
CREATE TRIGGER trg_protect_profile_trust_root_upd
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_protect_profile_trust_root();

DROP TRIGGER IF EXISTS trg_protect_profile_trust_root_ins ON public.profiles;
CREATE TRIGGER trg_protect_profile_trust_root_ins
BEFORE INSERT ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_protect_profile_trust_root();

REVOKE UPDATE ON public.profiles FROM authenticated, anon;
GRANT UPDATE (full_name, phone, avatar_url, updated_at) ON public.profiles TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS profiles_select_policy ON public.profiles;
CREATE POLICY profiles_select_policy ON public.profiles
FOR SELECT TO authenticated
USING (
    tenant_id = (SELECT NULLIF(((SELECT auth.jwt()) -> 'app_metadata' ->> 'tenant_id'), '')::UUID)
    OR COALESCE(((SELECT auth.jwt()) -> 'app_metadata' ->> 'user_role'), '') = 'super_admin'
);

-- 2. JWT CUSTOM ACCESS TOKEN HOOK (DEFECT 2, TEN-01, TEN-03)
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

    claims := COALESCE(event->'claims', '{}'::jsonb);

    IF NOT (claims ? 'app_metadata') THEN
        claims := jsonb_set(claims, '{app_metadata}', '{}'::jsonb);
    END IF;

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

REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM PUBLIC, anon, authenticated;
DO $$ BEGIN
    GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) TO supabase_auth_admin;
EXCEPTION WHEN undefined_object THEN null; END $$;

CREATE OR REPLACE FUNCTION public.current_tenant_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
    SELECT NULLIF(((SELECT auth.jwt()) -> 'app_metadata' ->> 'tenant_id'), '')::UUID;
$$;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT LANGUAGE sql STABLE AS $$
    SELECT COALESCE(((SELECT auth.jwt()) -> 'app_metadata' ->> 'user_role'), 'staff');
$$;

-- 3. TENANT TAMPER DEFENSE & PER-TENANT HARDENING (QTA-05, TEN-06, CFG-03)
ALTER TABLE public.tenants 
ADD COLUMN IF NOT EXISTS subscription_status TEXT NOT NULL DEFAULT 'active',
ADD COLUMN IF NOT EXISTS grace_until TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS max_staff INTEGER NOT NULL DEFAULT 2,
ADD COLUMN IF NOT EXISTS invoice_prefix TEXT DEFAULT 'K1',
ADD COLUMN IF NOT EXISTS b2b_interstate_rule TEXT NOT NULL DEFAULT 'INTRA';

DO $$ BEGIN
    ALTER TABLE public.tenants 
    ADD CONSTRAINT chk_tenant_subscription_status 
    CHECK (subscription_status IN ('active', 'grace_period', 'read_only', 'suspended', 'cancelled'));
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.tenants 
    ADD CONSTRAINT chk_tenant_slug_format 
    CHECK (slug ~ '^[a-z0-9-]{3,30}$');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.tenants 
    ADD CONSTRAINT chk_tenant_slug_reserved 
    CHECK (slug NOT IN ('admin', 'api', 'app', 'auth', 'billing', 'dukaanhq', 'login', 'platform', 'root', 'superadmin', 'support', 'www'));
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.tenants 
    ADD CONSTRAINT chk_invoice_prefix_rule46 
    CHECK (invoice_prefix IS NULL OR invoice_prefix ~ '^[A-Z0-9]{1,4}$');
EXCEPTION WHEN duplicate_object THEN null; END $$;

REVOKE UPDATE ON public.tenants FROM authenticated, anon;
GRANT UPDATE (business_name, invoice_prefix, address, phone) ON public.tenants TO authenticated;

CREATE OR REPLACE FUNCTION public.fn_protect_tenant_plan_limits()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    IF current_user IN ('postgres', 'service_role')
       OR COALESCE((current_setting('request.jwt.claims', true)::jsonb ->> 'role'), '') = 'service_role' THEN
        RETURN NEW;
    END IF;

    IF OLD.plan IS DISTINCT FROM NEW.plan 
       OR OLD.max_staff IS DISTINCT FROM NEW.max_staff
       OR OLD.subscription_status IS DISTINCT FROM NEW.subscription_status
       OR OLD.is_active IS DISTINCT FROM NEW.is_active THEN
        RAISE EXCEPTION 'PLAN_TAMPER_BLOCKED: Modifying subscription plan, status, or staff quotas is restricted to platform administration.'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_tenant_plan_limits ON public.tenants;
CREATE TRIGGER trg_protect_tenant_plan_limits
BEFORE UPDATE ON public.tenants
FOR EACH ROW EXECUTE FUNCTION public.fn_protect_tenant_plan_limits();

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_select_policy ON public.tenants;
CREATE POLICY tenant_select_policy ON public.tenants
FOR SELECT TO authenticated
USING (
    id = (SELECT public.current_tenant_id()) OR (SELECT public.current_user_role()) = 'super_admin'
);

DROP POLICY IF EXISTS tenant_owner_update_policy ON public.tenants;
CREATE POLICY tenant_owner_update_policy ON public.tenants
FOR UPDATE TO authenticated
USING (
    (id = (SELECT public.current_tenant_id()) AND (SELECT public.current_user_role()) = 'owner')
    OR (SELECT public.current_user_role()) = 'super_admin'
)
WITH CHECK (
    (id = (SELECT public.current_tenant_id()) AND (SELECT public.current_user_role()) = 'owner')
    OR (SELECT public.current_user_role()) = 'super_admin'
);

-- 4. CONCURRENCY-SAFE SEAT QUOTA TRIGGER (DEFECT 4, QTA-01, QTA-02)
CREATE OR REPLACE FUNCTION public.fn_enforce_staff_seat_quota()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_current_plan TEXT;
    v_max_allowed_staff INTEGER;
    v_active_staff_count INTEGER;
BEGIN
    IF NEW.role = 'owner' THEN
        RETURN NEW;
    END IF;

    SELECT plan, COALESCE(max_staff, 2)
    INTO v_current_plan, v_max_allowed_staff
    FROM public.tenants 
    WHERE id = NEW.tenant_id 
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'TENANT_NOT_FOUND: Referenced tenant does not exist.' USING ERRCODE = '23503';
    END IF;

    SELECT COUNT(*) INTO v_active_staff_count
    FROM public.profiles
    WHERE tenant_id = NEW.tenant_id 
      AND role != 'owner'
      AND is_active = true
      AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

    IF v_active_staff_count >= v_max_allowed_staff THEN
        RAISE EXCEPTION 'SEAT_QUOTA_EXCEEDED: Plan "%" quota allows a maximum of % active staff seats.', 
            v_current_plan, v_max_allowed_staff
            USING ERRCODE = '23514';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_check_staff_seat_quota ON public.profiles;
CREATE TRIGGER trg_check_staff_seat_quota
BEFORE INSERT OR UPDATE OF role, tenant_id, is_active ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_enforce_staff_seat_quota();

-- 5. SUBSCRIPTION READ-ONLY TRIGGER (SUB-03)
CREATE OR REPLACE FUNCTION public.fn_enforce_subscription_read_only()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_status TEXT;
BEGIN
    SELECT subscription_status INTO v_status FROM public.tenants WHERE id = NEW.tenant_id;
    IF v_status = 'read_only' THEN
        RAISE EXCEPTION 'SUBSCRIPTION_READ_ONLY: Store subscription has expired. Catalog and master modifications are locked.'
            USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
END;
$$;

-- 6. VERB-SPECIFIC RLS: PRODUCTS, CUSTOMERS & WHOLESALE COSTINGS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS products_tenant_select ON public.products;
CREATE POLICY products_tenant_select ON public.products
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS products_manager_write ON public.products;
CREATE POLICY products_manager_write ON public.products
FOR ALL TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
)
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

DROP TRIGGER IF EXISTS trg_enforce_sub_products ON public.products;
CREATE TRIGGER trg_enforce_sub_products
BEFORE INSERT OR UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.fn_enforce_subscription_read_only();

-- PAISE-ONLY INVARIANT ON CUSTOMERS
ALTER TABLE public.customers 
ADD COLUMN IF NOT EXISTS current_balance_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS credit_limit_paise BIGINT NOT NULL DEFAULT 5000000;

DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'customers' AND column_name = 'current_balance') THEN
        UPDATE public.customers 
        SET current_balance_paise = ROUND(COALESCE(current_balance, 0) * 100)::BIGINT 
        WHERE current_balance_paise = 0;
    END IF;
END $$;

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS customers_tenant_select ON public.customers;
CREATE POLICY customers_tenant_select ON public.customers
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS customers_manager_write ON public.customers;
CREATE POLICY customers_manager_write ON public.customers
FOR ALL TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
)
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

DROP TRIGGER IF EXISTS trg_enforce_sub_customers ON public.customers;
CREATE TRIGGER trg_enforce_sub_customers
BEFORE INSERT OR UPDATE ON public.customers
FOR EACH ROW EXECUTE FUNCTION public.fn_enforce_subscription_read_only();

-- Wholesale cost separation (SEC-02: Super-Admin barred, store owner/manager only)
CREATE TABLE IF NOT EXISTS public.product_costings (
    product_id UUID PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    wholesale_cost_paise BIGINT NOT NULL DEFAULT 0,
    supplier_margin_bps INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.product_costings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS costing_owner_manager_select ON public.product_costings;
CREATE POLICY costing_owner_manager_select ON public.product_costings
FOR SELECT TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

DROP POLICY IF EXISTS costing_owner_manager_write ON public.product_costings;
CREATE POLICY costing_owner_manager_write ON public.product_costings
FOR ALL TO authenticated
USING (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
)
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

-- 7. RULE 46 INVOICING, COUNTER HIGH-WATER MARKS & DYNAMIC FY
CREATE OR REPLACE FUNCTION public.calculate_indian_financial_year(ts TIMESTAMPTZ)
RETURNS TEXT LANGUAGE sql IMMUTABLE AS $$
    SELECT CASE 
        WHEN EXTRACT(MONTH FROM ts AT TIME ZONE 'Asia/Kolkata') >= 4 
        THEN to_char(ts AT TIME ZONE 'Asia/Kolkata', 'YY') || to_char((ts AT TIME ZONE 'Asia/Kolkata') + interval '1 year', 'YY')
        ELSE to_char((ts AT TIME ZONE 'Asia/Kolkata') - interval '1 year', 'YY') || to_char(ts AT TIME ZONE 'Asia/Kolkata', 'YY')
    END;
$$;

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

ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS financial_year TEXT,
ADD COLUMN IF NOT EXISTS client_order_id UUID,
ADD COLUMN IF NOT EXISTS subtotal_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS discount_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS round_off_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS net_amount_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS place_of_supply_state TEXT NOT NULL DEFAULT '02',
ADD COLUMN IF NOT EXISTS received_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS client_created_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS clock_skew_flag BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS synced_during_lock BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS audit_flags TEXT[] NOT NULL DEFAULT '{}',
ADD COLUMN IF NOT EXISTS invoice_status TEXT NOT NULL DEFAULT 'ISSUED';

DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT chk_invoice_status 
    CHECK (invoice_status IN ('ISSUED', 'CANCELLED'));
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT chk_invoice_no_rule46 
    CHECK (char_length(invoice_no) <= 16 AND invoice_no ~ '^[A-Z0-9/-]+$');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT uq_tenant_fy_invoice UNIQUE (tenant_id, financial_year, invoice_no);
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE public.orders 
    ADD CONSTRAINT uq_tenant_client_order_id UNIQUE (tenant_id, client_order_id);
EXCEPTION WHEN duplicate_object THEN null; END $$;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS orders_tenant_select ON public.orders;
CREATE POLICY orders_tenant_select ON public.orders
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS orders_tenant_insert ON public.orders;
CREATE POLICY orders_tenant_insert ON public.orders
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager', 'cashier')
);

REVOKE UPDATE, DELETE, TRUNCATE ON public.orders FROM authenticated, anon;

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS order_items_tenant_select ON public.order_items;
CREATE POLICY order_items_tenant_select ON public.order_items
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS order_items_tenant_insert ON public.order_items;
CREATE POLICY order_items_tenant_insert ON public.order_items
FOR INSERT TO authenticated
WITH CHECK (tenant_id = (SELECT public.current_tenant_id()));

REVOKE UPDATE, DELETE, TRUNCATE ON public.order_items FROM authenticated, anon;

-- 8. STATUTORY GST CREDIT NOTES TABLE & SECTION 34(2) DEADLINE (TAX-07)
CREATE TABLE IF NOT EXISTS public.credit_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    credit_note_no TEXT NOT NULL,
    financial_year TEXT NOT NULL,
    original_order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
    customer_id UUID REFERENCES public.customers(id) ON DELETE RESTRICT,
    reason TEXT NOT NULL,
    taxable_amount_paise BIGINT NOT NULL,
    tax_amount_paise BIGINT NOT NULL,
    total_amount_paise BIGINT NOT NULL,
    issued_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT chk_credit_note_no_rule46 CHECK (char_length(credit_note_no) <= 16 AND credit_note_no ~ '^[A-Z0-9/-]+$'),
    CONSTRAINT uq_tenant_fy_credit_note UNIQUE (tenant_id, financial_year, credit_note_no)
);

ALTER TABLE public.credit_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS credit_notes_select_tenant ON public.credit_notes;
CREATE POLICY credit_notes_select_tenant ON public.credit_notes
FOR SELECT TO authenticated
USING (tenant_id = (SELECT public.current_tenant_id()));

DROP POLICY IF EXISTS credit_notes_insert_tenant ON public.credit_notes;
CREATE POLICY credit_notes_insert_tenant ON public.credit_notes
FOR INSERT TO authenticated
WITH CHECK (
    tenant_id = (SELECT public.current_tenant_id())
    AND (SELECT public.current_user_role()) IN ('owner', 'manager')
);

REVOKE UPDATE, DELETE, TRUNCATE ON public.credit_notes FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.fn_validate_credit_note_section34()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_orig_fy TEXT;
    v_orig_year INTEGER;
    v_deadline DATE;
BEGIN
    SELECT financial_year INTO v_orig_fy FROM public.orders WHERE id = NEW.original_order_id;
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

DROP TRIGGER IF EXISTS trg_validate_credit_note_section34 ON public.credit_notes;
CREATE TRIGGER trg_validate_credit_note_section34
BEFORE INSERT ON public.credit_notes
FOR EACH ROW EXECUTE FUNCTION public.fn_validate_credit_note_section34();

-- 9. KHATA LEDGER APPEND-ONLY IMMUTABILITY & TRUNCATE DEFENSE (KHT-02, SUB-08)
ALTER TABLE public.khata_ledger 
DROP CONSTRAINT IF EXISTS khata_ledger_tenant_id_fkey,
ADD CONSTRAINT khata_ledger_tenant_id_fkey 
    FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;

ALTER TABLE public.orders 
DROP CONSTRAINT IF EXISTS orders_tenant_id_fkey,
ADD CONSTRAINT orders_tenant_id_fkey 
    FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;

ALTER TABLE public.khata_ledger 
ADD COLUMN IF NOT EXISTS client_payment_id UUID,
ADD COLUMN IF NOT EXISTS amount_paise BIGINT NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS balance_after_paise BIGINT NOT NULL DEFAULT 0;

DO $$ BEGIN
    ALTER TABLE public.khata_ledger 
    ADD CONSTRAINT uq_tenant_client_payment_id UNIQUE (tenant_id, client_payment_id);
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE OR REPLACE FUNCTION public.fn_prevent_ledger_tampering()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'LEDGER_APPEND_ONLY: Financial entries in khata_ledger cannot be modified or deleted. Submit an offsetting voucher.'
        USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_khata_ledger_tampering ON public.khata_ledger;
CREATE TRIGGER trg_prevent_khata_ledger_tampering
BEFORE UPDATE OR DELETE ON public.khata_ledger
FOR EACH ROW EXECUTE FUNCTION public.fn_prevent_ledger_tampering();

CREATE OR REPLACE FUNCTION public.fn_block_truncate_financials()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'TRUNCATE_PROHIBITED: Financial audit tables cannot be truncated.'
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

REVOKE UPDATE, DELETE, TRUNCATE ON public.khata_ledger FROM authenticated, anon;

-- 10. APPEND-ONLY STOCK MOVEMENTS JOURNAL & BATCH TRACEABILITY
CREATE TABLE IF NOT EXISTS public.stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity_delta NUMERIC NOT NULL,
    movement_type TEXT NOT NULL,
    client_order_id UUID,
    counter_id TEXT,
    batch_id UUID,
    batch_number TEXT,
    expiry_date DATE,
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

DROP TRIGGER IF EXISTS trg_prevent_stock_movement_tampering ON public.stock_movements;
CREATE TRIGGER trg_prevent_stock_movement_tampering
BEFORE UPDATE OR DELETE ON public.stock_movements
FOR EACH ROW EXECUTE FUNCTION public.fn_prevent_ledger_tampering();

REVOKE UPDATE, DELETE, TRUNCATE ON public.stock_movements FROM authenticated, anon;

-- 11. ATOMIC SYNC INGEST RPC: DISTRIBUTED RECONCILIATION & DETECTIVE CONTROLS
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
    SELECT role, is_active INTO v_caller_role, v_caller_active
    FROM public.profiles
    WHERE id = (SELECT auth.uid());

    IF NOT COALESCE(v_caller_active, false) THEN
        RAISE EXCEPTION 'USER_INACTIVE: Account is disabled.' USING ERRCODE = '42501';
    END IF;

    IF v_caller_role NOT IN ('owner', 'manager', 'cashier', 'super_admin') THEN
        RAISE EXCEPTION 'INSUFFICIENT_PRIVILEGE: Only authorized counter staff may ingest sales.' USING ERRCODE = '42501';
    END IF;

    v_tenant_id := (p_order->>'tenant_id')::UUID;
    v_client_order_id := (p_order->>'client_order_id')::UUID;

    IF v_caller_role != 'super_admin' AND v_tenant_id IS DISTINCT FROM (SELECT public.current_tenant_id()) THEN
        RAISE EXCEPTION 'TENANT_MISMATCH: Cannot ingest order for foreign tenant.' USING ERRCODE = '42501';
    END IF;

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

    SELECT subscription_status INTO v_sub_status 
    FROM public.tenants WHERE id = v_tenant_id;

    IF v_sub_status IN ('read_only', 'suspended', 'cancelled') THEN
        v_synced_during_lock := true;
        v_audit_flags := array_append(v_audit_flags, 'SYNCED_DURING_LOCK');
    END IF;

    v_client_created_at := COALESCE((p_order->>'client_created_at')::TIMESTAMPTZ, (p_order->>'created_at')::TIMESTAMPTZ, NOW());
    
    IF ABS(EXTRACT(EPOCH FROM (NOW() - v_client_created_at))) > 900 THEN
        v_clock_skew_flag := true;
        v_audit_flags := array_append(v_audit_flags, 'CLOCK_SKEW_DETECTED');
    END IF;

    v_fy := public.calculate_indian_financial_year(v_client_created_at);

    v_counter_prefix := split_part(p_order->>'invoice_no', '/', 1);
    v_seq_num := (substring(p_order->>'invoice_no' from '[0-9]+$'))::BIGINT;

    IF v_counter_prefix IS NOT NULL AND v_seq_num IS NOT NULL THEN
        INSERT INTO public.counter_high_water_marks (tenant_id, financial_year, counter_prefix, last_sequence, updated_at)
        VALUES (v_tenant_id, v_fy, v_counter_prefix, v_seq_num, NOW())
        ON CONFLICT (tenant_id, financial_year, counter_prefix)
        DO UPDATE SET last_sequence = GREATEST(counter_high_water_marks.last_sequence, EXCLUDED.last_sequence),
                      updated_at = NOW();
    END IF;

    INSERT INTO public.orders (
        tenant_id, invoice_no, financial_year, client_order_id,
        customer_id, payment_mode, subtotal_paise, discount_paise,
        tax_paise, round_off_paise, net_amount_paise,
        place_of_supply_state, client_created_at, received_at,
        clock_skew_flag, synced_during_lock, audit_flags, created_at
    ) VALUES (
        v_tenant_id, p_order->>'invoice_no', v_fy, v_client_order_id,
        NULLIF(p_order->>'customer_id', '')::UUID,
        (p_order->>'payment_mode')::payment_mode,
        (p_order->>'subtotal_paise')::BIGINT,
        COALESCE((p_order->>'discount_paise')::BIGINT, 0),
        COALESCE((p_order->>'tax_paise')::BIGINT, 0),
        COALESCE((p_order->>'round_off_paise')::BIGINT, 0),
        (p_order->>'net_amount_paise')::BIGINT,
        COALESCE(p_order->>'place_of_supply_state', '02'),
        v_client_created_at, NOW(),
        v_clock_skew_flag, v_synced_during_lock, v_audit_flags,
        v_client_created_at
    ) RETURNING id INTO v_order_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
        v_item_unit_price_paise := (v_item->>'unit_price_paise')::BIGINT;
        v_item_mrp_paise := (v_item->>'mrp_paise')::BIGINT;
        v_item_expiry := NULLIF(v_item->>'expiry_date', '')::DATE;

        IF v_item_expiry IS NOT NULL AND v_item_expiry < (v_client_created_at::DATE) THEN
            IF NOT ('EXPIRED_BATCH_SOLD' = ANY(v_audit_flags)) THEN
                v_audit_flags := array_append(v_audit_flags, 'EXPIRED_BATCH_SOLD');
            END IF;
        END IF;

        IF v_item_mrp_paise IS NOT NULL AND v_item_unit_price_paise > v_item_mrp_paise THEN
            IF NOT ('MRP_EXCEEDED' = ANY(v_audit_flags)) THEN
                v_audit_flags := array_append(v_audit_flags, 'MRP_EXCEEDED');
            END IF;
        END IF;

        INSERT INTO public.order_items (
            order_id, tenant_id, product_id, quantity,
            unit_price, discount_amount, tax_rate, tax_amount, total_amount
        ) VALUES (
            v_order_id, v_tenant_id,
            (v_item->>'product_id')::UUID,
            (v_item->>'quantity')::NUMERIC,
            (v_item_unit_price_paise::NUMERIC / 100.0),
            COALESCE(((v_item->>'discount_paise')::BIGINT)::NUMERIC / 100.0, 0),
            COALESCE((v_item->>'tax_rate')::NUMERIC, 0),
            COALESCE(((v_item->>'tax_paise')::BIGINT)::NUMERIC / 100.0, 0),
            ((v_item->>'total_paise')::BIGINT)::NUMERIC / 100.0
        );
    END LOOP;

    UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;

    FOR v_movement IN SELECT * FROM jsonb_array_elements(p_stock_movements) LOOP
        INSERT INTO public.stock_movements (
            tenant_id, product_id, quantity_delta, movement_type,
            client_order_id, counter_id, batch_id, batch_number, expiry_date, created_at
        ) VALUES (
            v_tenant_id,
            (v_movement->>'product_id')::UUID,
            (v_movement->>'quantity_delta')::NUMERIC,
            'SALE', v_client_order_id, v_movement->>'counter_id',
            NULLIF(v_movement->>'batch_id', '')::UUID,
            v_movement->>'batch_number',
            NULLIF(v_movement->>'expiry_date', '')::DATE,
            NOW()
        );
    END LOOP;

    IF p_ledger_entry IS NOT NULL THEN
        v_customer_id := (p_ledger_entry->>'customer_id')::UUID;
        v_ledger_amount_paise := (p_ledger_entry->>'amount_paise')::BIGINT;

        SELECT COALESCE(current_balance_paise, 0), COALESCE(credit_limit_paise, 5000000)
        INTO v_current_balance_paise, v_credit_limit_paise
        FROM public.customers
        WHERE id = v_customer_id AND tenant_id = v_tenant_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'CUSTOMER_NOT_FOUND: Referenced Khata customer does not exist.' USING ERRCODE = '23503';
        END IF;

        v_new_balance_paise := v_current_balance_paise + v_ledger_amount_paise;

        IF v_new_balance_paise > v_credit_limit_paise THEN
            IF NOT ('CREDIT_LIMIT_EXCEEDED' = ANY(v_audit_flags)) THEN
                v_audit_flags := array_append(v_audit_flags, 'CREDIT_LIMIT_EXCEEDED');
                UPDATE public.orders SET audit_flags = v_audit_flags WHERE id = v_order_id;
            END IF;
        END IF;

        UPDATE public.customers
        SET current_balance_paise = v_new_balance_paise, updated_at = NOW()
        WHERE id = v_customer_id AND tenant_id = v_tenant_id;

        INSERT INTO public.khata_ledger (
            tenant_id, customer_id, order_id, entry_type,
            amount_paise, balance_after_paise, notes, created_at
        ) VALUES (
            v_tenant_id, v_customer_id, v_order_id, 'DEBIT_PURCHASE',
            v_ledger_amount_paise, v_new_balance_paise,
            p_ledger_entry->>'notes', NOW()
        );
    END IF;

    RETURN jsonb_build_object(
        'status', 'SYNC_SUCCESS',
        'order_id', v_order_id,
        'clock_skew_flag', v_clock_skew_flag,
        'synced_during_lock', v_synced_during_lock,
        'audit_flags', v_audit_flags,
        'message', 'Order and inventory movements ingested atomically.'
    );
END;
$$;

REVOKE ALL ON FUNCTION public.sync_ingest_order FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_ingest_order TO authenticated;

-- 12. COMPOSITE INDEXES & PERFORMANCE OPTIMIZATION (OPS-03)
CREATE INDEX IF NOT EXISTS idx_orders_tenant_created ON public.orders(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_tenant_fy_inv ON public.orders(tenant_id, financial_year, invoice_no);
CREATE INDEX IF NOT EXISTS idx_products_tenant_name ON public.products(tenant_id, name);
CREATE INDEX IF NOT EXISTS idx_khata_tenant_cust ON public.khata_ledger(tenant_id, customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stock_movements_tenant_prod ON public.stock_movements(tenant_id, product_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_credit_notes_tenant_orig ON public.credit_notes(tenant_id, original_order_id);

-- 13. AUTOMATED RLS COVERAGE AUDIT FUNCTION (OPS-02)
CREATE OR REPLACE FUNCTION public.fn_audit_rls_coverage()
RETURNS TABLE (
    table_name TEXT,
    has_rls BOOLEAN,
    policy_count BIGINT
) LANGUAGE sql STABLE AS $$
    SELECT 
        t.tablename::TEXT AS table_name,
        t.rowsecurity AS has_rls,
        COUNT(p.policyname)::BIGINT AS policy_count
    FROM pg_tables t
    LEFT JOIN pg_policy p ON p.polrelid = (quote_ident(t.schemaname) || '.' || quote_ident(t.tablename))::regclass
    WHERE t.schemaname = 'public'
      AND t.tablename NOT IN ('schema_migrations', 'counter_high_water_marks')
    GROUP BY t.tablename, t.rowsecurity
    ORDER BY t.tablename;
$$;
```

---

## 6. Complete 25-Assertion Automated pgTAP Regression Test Suite

The full SQL script below represents the complete, executable database test suite (`01_saas_multi_tenant_p1.test.sql`):

```sql
-- ==============================================================================
-- DUKAANHQ MULTI-TENANT SAAS P1 ARCHITECTURAL & RLS TEST SUITE (pgTAP)
-- File: supabase/tests/database/01_saas_multi_tenant_p1.test.sql
-- ==============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;

SELECT plan(25);

-- Mock Tenants
INSERT INTO public.tenants (id, business_name, subdomain, slug, plan, max_staff, subscription_status, is_active, invoice_prefix)
VALUES 
    ('11111111-1111-1111-1111-111111111111', 'Kanwar Enterprises (Test A)', 'kanwar-test', 'kanwar-test', 'starter', 2, 'active', true, 'K1'),
    ('22222222-2222-2222-2222-222222222222', 'Himachal Agri Depot (Test B)', 'himachal-agri', 'himachal-agri', 'starter', 2, 'active', true, 'H1')
ON CONFLICT (id) DO UPDATE SET max_staff = 2, subscription_status = 'active';

-- TEST 1 & 2: Dynamic Indian Financial Year Function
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

-- TEST 3: Offline Counter High-Water Mark Handshake
SELECT is(
    public.get_or_init_counter_high_water_mark('11111111-1111-1111-1111-111111111111', 'K1', '2627'),
    0::BIGINT,
    'TEST 3: get_or_init_counter_high_water_mark initializes brand-new counter to sequence 0'
);

-- TEST 4 & 5: Rule 46 Invoice Length Constraints
SELECT lives_ok(
    $$
    INSERT INTO public.orders (
        id, tenant_id, financial_year, invoice_no, client_order_id,
        subtotal_paise, net_amount_paise, payment_mode, created_at
    ) VALUES (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111',
        '2627', 'K1/2627/000001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        1500000, 1500000, 'CASH', NOW()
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
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab', '11111111-1111-1111-1111-111111111111',
        '2627', 'KNW-COUNTER1-2627-000001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc',
        1500000, 1500000, 'CASH', NOW()
    );
    $$,
    '23514', NULL,
    'TEST 5: Orders table rejects invoice numbers exceeding statutory 16-character cap'
);

-- TEST 6: Composite Uniqueness Constraint
SELECT throws_ok(
    $$
    INSERT INTO public.orders (
        id, tenant_id, financial_year, invoice_no, client_order_id,
        subtotal_paise, net_amount_paise, payment_mode, created_at
    ) VALUES (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaad', '11111111-1111-1111-1111-111111111111',
        '2627', 'K1/2627/000001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd',
        1500000, 1500000, 'CASH', NOW()
    );
    $$,
    '23505', NULL,
    'TEST 6: Composite unique constraint uq_tenant_fy_invoice blocks duplicate invoice number'
);

-- TEST 7, 8 & 9: Profile Trust Root Protection (TEN-08)
INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
VALUES 
    ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'owner', 'Sardar Kanwar (Owner)', true),
    ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'cashier', 'Ramesh Cashier', true)
ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
    VALUES ('55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'owner', 'Rival Owner', true);
    $$,
    '23505', NULL,
    'TEST 7: Unique partial index uq_one_owner_per_tenant prevents registering second owner'
);

SELECT throws_ok(
    $$
    UPDATE public.profiles SET role = 'owner' WHERE id = '44444444-4444-4444-4444-444444444444';
    $$,
    '42501', NULL,
    'TEST 8: Trigger trg_protect_profile_trust_root blocks self-escalation from cashier to owner'
);

SELECT throws_ok(
    $$
    UPDATE public.profiles SET tenant_id = '22222222-2222-2222-2222-222222222222' WHERE id = '44444444-4444-4444-4444-444444444444';
    $$,
    '42501', NULL,
    'TEST 9: Trigger trg_protect_profile_trust_root blocks moving profile to another tenant'
);

-- TEST 10 & 11: Seat Quota Trigger with Concurrency Lock (QTA-01, QTA-02)
SELECT lives_ok(
    $$
    INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
    VALUES ('66666666-6666-6666-6666-666666666666', '11111111-1111-1111-1111-111111111111', 'cashier', 'Suresh Staff 2', true);
    $$,
    'TEST 10: Adding 2nd staff succeeds within Starter tier (2 staff allowed, owner exempt)'
);

SELECT throws_ok(
    $$
    INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
    VALUES ('77777777-7777-7777-7777-777777777777', '11111111-1111-1111-1111-111111111111', 'cashier', 'Vikas Staff 3 (Excess)', true);
    $$,
    '23514', NULL,
    'TEST 11: Seat quota trigger blocks 3rd staff insertion under Starter plan'
);

-- TEST 12: Tenant Plan Tamper Defense (QTA-05)
SELECT throws_ok(
    $$
    UPDATE public.tenants SET plan = 'enterprise', max_staff = 50 WHERE id = '11111111-1111-1111-1111-111111111111';
    $$,
    '42501', NULL,
    'TEST 12: Trigger trg_protect_tenant_plan_limits blocks non-service-role modification of plan limits'
);

-- FIXTURE SETUP FOR RLS TESTS
INSERT INTO public.orders (
    id, tenant_id, financial_year, invoice_no, client_order_id,
    subtotal_paise, net_amount_paise, payment_mode, created_at
) VALUES (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe', '22222222-2222-2222-2222-222222222222',
    '2627', 'H1/2627/000001', 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    2500000, 2500000, 'CASH', NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.products (id, tenant_id, name, hsn_code, gst_rate, current_stock, unit)
VALUES ('abababab-abab-abab-abab-abababababab', '11111111-1111-1111-1111-111111111111', 'Coragen Insecticide 100ml', '3808', 18.00, 50, 'UNIT')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_costings (product_id, tenant_id, wholesale_cost_paise, supplier_margin_bps)
VALUES ('abababab-abab-abab-abab-abababababab', '11111111-1111-1111-1111-111111111111', 120000, 800)
ON CONFLICT (product_id) DO UPDATE SET wholesale_cost_paise = 120000;

-- TEST 13, 14 & 15: Real RLS Isolation & Wholesale Cost Privacy (TEN-01, SEC-01, SEC-02)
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

SET LOCAL "request.jwt.claims" = '{"sub": "33333333-3333-3333-3333-333333333333", "app_metadata": {"tenant_id": "11111111-1111-1111-1111-111111111111", "user_role": "owner"}}';

SELECT is(
    (SELECT wholesale_cost_paise FROM public.product_costings WHERE product_id = 'abababab-abab-abab-abab-abababababab'),
    120000::BIGINT,
    'TEST 15: Store Owner can view product wholesale costing (120000 paise)'
);

RESET ROLE;

-- TEST 16, 17, 18 & 19: Immutability of Orders, Khata, and Stock Journals
SELECT throws_ok(
    $$
    UPDATE public.orders SET net_amount_paise = 0 WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
    $$,
    '42501', NULL,
    'TEST 16: UPDATE on issued orders is revoked and prohibited by audit policy'
);

SELECT throws_ok(
    $$
    DELETE FROM public.orders WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
    $$,
    '42501', NULL,
    'TEST 17: DELETE on issued orders is revoked and prohibited'
);

INSERT INTO public.customers (id, tenant_id, name, phone, village, current_balance_paise, credit_limit_paise)
VALUES ('88888888-8888-8888-8888-888888888888', '11111111-1111-1111-1111-111111111111', 'Chetan Orchardist', '9816000001', 'Shali', 500000, 5000000)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.khata_ledger (id, tenant_id, customer_id, entry_type, amount_paise, balance_after_paise, notes)
VALUES ('99999999-9999-9999-9999-999999999999', '11111111-1111-1111-1111-111111111111', '88888888-8888-8888-8888-888888888888', 'DEBIT_PURCHASE', 500000, 500000, 'Initial sprayers debit')
ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    UPDATE public.khata_ledger SET amount_paise = 0 WHERE id = '99999999-9999-9999-9999-999999999999';
    $$,
    '42501', NULL,
    'TEST 18: Trigger trg_prevent_khata_ledger_tampering blocks UPDATE on financial ledger'
);

INSERT INTO public.stock_movements (id, tenant_id, product_id, quantity_delta, movement_type)
VALUES ('bcbcbcbc-bcbc-bcbc-bcbc-bcbcbcbcbcbc', '11111111-1111-1111-1111-111111111111', 'abababab-abab-abab-abab-abababababab', -2, 'SALE')
ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    DELETE FROM public.stock_movements WHERE id = 'bcbcbcbc-bcbc-bcbc-bcbc-bcbcbcbcbcbc';
    $$,
    '42501', NULL,
    'TEST 19: Trigger trg_prevent_stock_movement_tampering blocks DELETE on inventory movements'
);

-- TEST 20 & 21: Custom Access Token Hook Claims
INSERT INTO public.profiles (id, tenant_id, role, full_name, is_active)
VALUES ('cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd', NULL, 'super_admin', 'Platform Super Admin', true)
ON CONFLICT (id) DO UPDATE SET role = 'super_admin';

SELECT is(
    (public.custom_access_token_hook(
        jsonb_build_object('user_id', 'cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd', 'claims', '{}'::jsonb)
    ) -> 'claims' -> 'app_metadata' ->> 'user_role'),
    'super_admin',
    'TEST 20: custom_access_token_hook injects super_admin claim even on empty input claims'
);

SELECT is(
    (public.custom_access_token_hook(
        jsonb_build_object('user_id', '33333333-3333-3333-3333-333333333333', 'claims', '{}'::jsonb)
    ) -> 'claims' -> 'app_metadata' ->> 'tenant_id'),
    '11111111-1111-1111-1111-111111111111',
    'TEST 21: custom_access_token_hook injects store tenant_id into app_metadata'
);

-- TEST 22, 23 & 24: sync_ingest_order RPC Invariants
SELECT is(
    (public.sync_ingest_order(
        jsonb_build_object(
            'tenant_id', '11111111-1111-1111-1111-111111111111',
            'client_order_id', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
            'invoice_no', 'K1/2627/000001', 'subtotal_paise', 1500000,
            'net_amount_paise', 1500000, 'payment_mode', 'CASH'
        ), '[]'::jsonb, '[]'::jsonb, NULL
    ) ->> 'status'),
    'IDEMPOTENT_ACK',
    'TEST 22: sync_ingest_order safely returns IDEMPOTENT_ACK for duplicate client_order_id'
);

SELECT is(
    (public.sync_ingest_order(
        jsonb_build_object(
            'tenant_id', '11111111-1111-1111-1111-111111111111',
            'client_order_id', 'dddddddd-dddd-dddd-dddd-dddddddddddd',
            'invoice_no', 'K1/2627/000002', 'subtotal_paise', 50000,
            'net_amount_paise', 50000, 'payment_mode', 'CASH',
            'client_created_at', NOW() - interval '1 hour'
        ), '[]'::jsonb, '[]'::jsonb, NULL
    ) ->> 'clock_skew_flag'),
    'true',
    'TEST 23: sync_ingest_order detects clock skew > 15 mins and sets clock_skew_flag = true'
);

UPDATE public.tenants SET subscription_status = 'read_only' WHERE id = '11111111-1111-1111-1111-111111111111';

SELECT is(
    (public.sync_ingest_order(
        jsonb_build_object(
            'tenant_id', '11111111-1111-1111-1111-111111111111',
            'client_order_id', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
            'invoice_no', 'K1/2627/000003', 'subtotal_paise', 80000,
            'net_amount_paise', 80000, 'payment_mode', 'CASH'
        ), '[]'::jsonb, '[]'::jsonb, NULL
    ) ->> 'synced_during_lock'),
    'true',
    'TEST 24: sync_ingest_order ingests queued bill during read_only lock without trapping data'
);

UPDATE public.tenants SET subscription_status = 'active' WHERE id = '11111111-1111-1111-1111-111111111111';

-- TEST 25: Section 34(2) Credit Note Deadline Enforcement
INSERT INTO public.orders (
    id, tenant_id, financial_year, invoice_no, client_order_id,
    subtotal_paise, net_amount_paise, payment_mode, created_at
) VALUES (
    'ffffffff-ffff-ffff-ffff-ffffffffffff', '11111111-1111-1111-1111-111111111111',
    '2425', 'K1/2425/009999', '12121212-1212-1212-1212-121212121212',
    50000, 50000, 'CASH', '2025-02-15 10:00:00+05:30'::timestamptz
) ON CONFLICT (id) DO NOTHING;

SELECT throws_ok(
    $$
    INSERT INTO public.credit_notes (
        tenant_id, credit_note_no, financial_year, original_order_id,
        reason, taxable_amount_paise, tax_amount_paise, total_amount_paise, issued_date
    ) VALUES (
        '11111111-1111-1111-1111-111111111111', 'CN/2627/000001', '2627',
        'ffffffff-ffff-ffff-ffff-ffffffffffff', 'Statutory expired return',
        40000, 7200, 47200, '2026-10-30'::DATE
    );
    $$,
    '22000', NULL,
    'TEST 25: Trigger trg_validate_credit_note_section34 blocks credit note issued past Section 34(2) statutory deadline'
);

SELECT * FROM finish();

ROLLBACK;
```

---

## 7. Auditor Sign-Off & Attestation Sheet

*(To be completed and stamped by External Chartered Accountant and Technical Auditor following Shadow-Mode Pilot review)*

### A. Statutory Tax & Financial Accounting Attestation
* **Auditor Name / Firm:** `__________________________________________________`
* **Membership / CA Registration No:** `______________________________________`

| Verification Item | Acceptance Criteria | Auditor Findings & Confirmation | Sign-Off Date |
| :--- | :--- | :--- | :--- |
| **GST Rule 46 Compliance** | Invoice sequence $\le 16$ chars; unique consecutive numbering per FY | `[ ] Satisfied    [ ] Deficient` | `____________` |
| **Reverse Tax Math & Rounding** | Taxable Base + CGST + SGST = Total with zero paise discrepancy | `[ ] Satisfied    [ ] Deficient` | `____________` |
| **Section 10 Place of Supply** | Correct distinction between local counter pickup and dispatched delivery | `[ ] Satisfied    [ ] Deficient` | `____________` |
| **Section 34(2) Credit Notes** | Statutory deadline enforcement (30th Nov) and original invoice linking | `[ ] Satisfied    [ ] Deficient` | `____________` |
| **Agri-Retail Disclosures** | Insecticide License No. and Batch/Expiry printed on pesticide lines | `[ ] Satisfied    [ ] Deficient` | `____________` |

**Chartered Accountant Signature & Official Stamp:**  
`___________________________________________________________`

---

### B. Technical Architecture & Security Attestation
* **Auditor Name / Firm:** `__________________________________________________`
* **Professional Certification (CISSP, CISA, Lead Architect):** `_____________`

| Verification Item | Acceptance Criteria | Auditor Findings & Confirmation | Sign-Off Date |
| :--- | :--- | :--- | :--- |
| **Row-Level Security (RLS)** | 100% isolation between tenants; wholesale costings hidden from cashiers | `[ ] Satisfied    [ ] Deficient` | `____________` |
| **Ledger Immutability** | Financial transactions cannot be modified or deleted via API or SQL | `[ ] Satisfied    [ ] Deficient` | `____________` |
| **Distributed Sync Invariants** | Idempotent ingest; server-side balance reconciliation; no trapped money | `[ ] Satisfied    [ ] Deficient` | `____________` |
| **Quota & Plan Protection** | Server-side seat quotas enforced; client plan tampering blocked | `[ ] Satisfied    [ ] Deficient` | `____________` |
| **Trust Root Security** | Profiles protected by trigger; only backend service_role can alter roles | `[ ] Satisfied    [ ] Deficient` | `____________` |

**Technical Auditor Signature & Official Stamp:**  
`___________________________________________________________`

---
**End of Master Pre-Production Audit Package v2.2**
