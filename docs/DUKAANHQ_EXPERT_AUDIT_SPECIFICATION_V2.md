# DukaanHQ & AgriPOS ERP — Pre-Production Audit Specification & Test Protocol (v2.2)

**Document Reference:** `DQA-SPEC-2026-V2.2`  
**Classification:** Technical & Statutory Audit Protocol (Specification for External Review)  
**Target Platform:** Multi-Tenant Supabase (PostgreSQL 15+) with Row-Level Security (RLS) + Offline-First Dexie.js PWA  
**Pilot Deployment:** Kanwar Enterprises, Theog, Shimla, Himachal Pradesh  
**Evaluated Jurisdictions:** Central Goods & Services Tax (CGST) Act 2017, Insecticides Act 1968, Aadhaar Act 2016, DPDP Act 2023, Legal Metrology Rules 2011

---

## 1. Prioritized Pilot Must-Pass Gate

Before deploying DukaanHQ to live counters in Himachal Pradesh, the system must satisfy the following **Core Pilot Gate**. All secondary SaaS operator and subscription automations are deferred to Phase 2.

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

---

## 2. Statutory Architecture & Decision Principles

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
* **Cancelled Invoices:** Cancelled or voided bills retain their sequential number with `invoice_status = 'CANCELLED'` and offsetting zero lines so that GSTR-1 Table 13 (Documents Issued) reports an unbroken sequence.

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

---

## 3. Master Test Suites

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

## 4. Attestation & Sign-Off Sheet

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
