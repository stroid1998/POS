# DukaanHQ & AgriPOS ERP — Expert QA & System Test Protocol

**Document Version:** 1.0 (Production Candidate Review)  
**System Target:** Retail POS & Mini-ERP SaaS for High-Volume Counter & Multi-Tenant Retail  
**Primary Reference Deployment:** Shali Bazar, Theog, Shimla, Himachal Pradesh  
**Currency & Localization:** Indian Rupee (₹ / INR, `en-IN`), Asia/Kolkata (IST, UTC+05:30)

---

## 1. Executive Overview & Test Objectives

This document provides a comprehensive test suite for Quality Assurance (QA) engineers, ERP audit specialists, and retail systems consultants evaluating the **DukaanHQ SaaS Platform** and the **Kanwar Agri-Retail Point of Sale (POS) / Mini-ERP** application.

### Key Evaluation Dimensions:
1. **High-Speed Counter POS Execution** (Fast-finger keyboard navigation, barcode scanner input, split payment, returns, thermal printing).
2. **Double-Entry Khata Udhar Ledger** (Credit limits, partial settlements, interest markups, statement audit).
3. **Grower CRM & Sales Pipeline** (Kanban stage transitions, spray schedule proposals, Khata conversion).
4. **Offline Resilience & Data Integrity** (Dexie IndexedDB client queue, network drop recovery, idempotency).
5. **Super Admin Platform HQ** (Multi-tenant isolation, subscription tiers, staff seat quotas, trade vertical templates).
6. **Mobile PWA & Hardware Interop** (58mm/80mm thermal receipt rendering, camera barcode scanning, touch viewports).

---

## 2. Test Environment Setup & Credentials

### Local Dev Server
* **URL:** `http://localhost:5173`
* **PWA Status:** Installable via browser omnibox or mobile Add to Home Screen.

### Quick Persona Login Test Matrix (from `/login`):
| Persona Role | Quick Login Identifier | Scope of Access | Expected Landing Route |
| :--- | :--- | :--- | :--- |
| **Super Admin HQ** | `demo-admin@dukaanhq.com` | Full SaaS platform management, tenant provisioning, plan quotas, platform analytics | `/admin/analytics` |
| **Store Owner** | `demo-owner@kanwar.com` | Complete retail store operations, profit margins, staff quotas, finance, BI | `/` (Home Dashboard) |
| **Store Manager** | `demo-manager@kanwar.com` | Daily retail operations, purchase orders, inventory reconciliation, customer ledger | `/pos` |
| **Cashier / Staff** | `demo-staff@kanwar.com` | Fast checkout, returns, cash register sessions, basic customer lookup | `/pos` |
| **Field Sales Agent**| `demo-field@kanwar.com` | Remote orchard farmer visit logging, inquiry creation, order indents | `/field-sales` |

---

## 3. Module-by-Module Test Matrix

---

### Test Suite A: POS High-Speed Counter Billing Engine
*Target Route:* [`/pos`](http://localhost:5173/pos)

| Test ID | Test Scenario | Step-by-Step Execution | Expected Outcome | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- |
| **POS-01** | **Keyboard-Only Fast Billing** | 1. Press `F2` or `/` to focus product search.<br>2. Type item name (e.g., `Mancozeb`).<br>3. Use arrow keys to select, press `Enter` to add to cart.<br>4. Press `F4` to jump to payment modal. | Entire transaction should complete in <10 seconds without requiring a mouse click. | [ ] |
| **POS-02** | **Barcode Scanner Input** | 1. Ensure focus or enable auto-scan.<br>2. Input standard EAN/UPC barcode or use camera scanner button.<br>3. Scan identical item twice. | First scan adds item with Qty 1; second scan increments Qty to 2 without duplicating cart rows. | [ ] |
| **POS-03** | **Split & Credit (Udhar) Settlement** | 1. Add ₹10,000 worth of agrochemicals.<br>2. Select customer with ₹50,000 limit.<br>3. In payment modal, choose split: ₹4,000 UPI, ₹6,000 Khata Udhar.<br>4. Confirm checkout. | Cash/UPI registers ₹4,000; customer ledger balance increments by exactly ₹6,000; receipt reflects split. | [ ] |
| **POS-04** | **Credit Limit Enforcement** | 1. Select a customer with ₹5,000 remaining credit.<br>2. Attempt to check out an order of ₹8,000 on 100% Khata Udhar. | System surfaces high-exposure warning badge and prevents or requests owner override. | [ ] |
| **POS-05** | **Held Carts (Suspended Sales)** | 1. Ring up 5 items for Customer A.<br>2. Customer forgets wallet; press `Hold Cart` (`F7`).<br>3. Ring up and complete sale for Customer B.<br>4. Open `Held Carts` and recall Customer A. | Customer A's cart items, batches, and selected discounts are restored 100% accurately. | [ ] |
| **POS-06** | **In-POS Sales Return & Credit Note** | 1. Open Return drawer in POS.<br>2. Enter original invoice number or select product.<br>3. Process refund to Cash or Customer Khata Credit. | Inventory increases by returned quantity; customer balance or cash register is debited accordingly. | [ ] |
| **POS-07** | **Thermal Receipt Rendering** | 1. Complete order.<br>2. Trigger thermal print preview (`58mm` and `80mm`). | Monospace layout, formatted in ₹ (INR), clear breakdown of HSN codes, GST summary, and total balance due. | [ ] |

---

### Test Suite B: Customer Khata Udhar & Debt Ledger
*Target Route:* [`/ledger`](http://localhost:5173/ledger)

| Test ID | Test Scenario | Step-by-Step Execution | Expected Outcome | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- |
| **KHT-01** | **Credit Risk Donut & Top Debtor Charts** | 1. Load `/ledger` on desktop.<br>2. Verify default state is clean and unencumbered.<br>3. Click `[📊 View Credit Risk & Debt Charts]`. | Donut chart renders credit segments (Settled, Safe, Moderate, Critical); Bar graph plots top 5 debtors in ₹. | [ ] |
| **KHT-02** | **Mobile Collapsible Safeties** | 1. Switch browser to mobile viewport (iPhone/Android width < 768px).<br>2. Verify charts are tucked inside `[📊 Customer Credit Risk & Top Debts Charts]` accordion. | Counter cashiering view stays compact; charts expand only upon tap without disrupting bill entries. | [ ] |
| **KHT-03** | **Customer Account Settlement** | 1. Select customer with ₹25,000 balance.<br>2. Click `Record Payment / Settlement`.<br>3. Enter ₹10,000 via Bank Transfer / Cheque.<br>4. Save entry. | Balance updates immediately to ₹15,000; append-only ledger transaction logged with running balance. | [ ] |
| **KHT-04** | **1-Click WhatsApp Payment Reminder** | 1. Click WhatsApp reminder button for an overdue customer.<br>2. Inspect generated URL. | Pre-filled localized message with outstanding balance in ₹, bank account UPI details, and polite reminder copy. | [ ] |

---

### Test Suite C: Grower CRM & Sales Pipeline
*Target Route:* [`/crm`](http://localhost:5173/crm)

| Test ID | Test Scenario | Step-by-Step Execution | Expected Outcome | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- |
| **CRM-01** | **Kanban Pipeline Drag & Drop** | 1. Open `Pipeline Board` tab.<br>2. Drag lead from `New Inquiries` to `Qualified Growers` or `Spray Proposal`. | Lead stage updates smoothly; stage counters and header statistics recalculate dynamically. | [ ] |
| **CRM-02** | **Dedicated Pipeline Analytics Tab** | 1. Click `[📊 Pipeline Analytics]` tab.<br>2. Verify view. | Full-width dedicated analytics view loads with Stage Distribution Donut and Expected Deal Value Bar Graph. | [ ] |
| **CRM-03** | **Lead-to-Khata Conversion** | 1. On a lead in `Proposal` stage, click `Convert to Customer`.<br>2. Set credit limit and Mandi / Arhtiya details.<br>3. Confirm conversion. | Lead stage changes to `WON`; customer record is created in Khata with identical name, village, and phone. | [ ] |
| **CRM-04** | **Interaction Logging** | 1. Open lead details modal.<br>2. Log an orchard visit interaction with follow-up date. | Interaction timeline updates with timestamp and scheduled date appears in `Follow-ups` tab. | [ ] |

---

### Test Suite D: Super Admin HQ Platform (Multi-Tenant Architecture)
*Target Route:* [`/admin`](http://localhost:5173/admin) *(Login as Super Admin)*

| Test ID | Test Scenario | Step-by-Step Execution | Expected Outcome | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- |
| **ADM-01** | **Platform Analytics Overview** | 1. Open `/admin/analytics`.<br>2. Review MRR Run-Rate Bar Graph and Trade Sector Donut. | Displays macro-level metrics across all tenants (MRR, active stores, industry breakdown) without leaking ledger details. | [ ] |
| **ADM-02** | **Plans, Pricing & Staff Quotas** | 1. Open `/admin/plans`.<br>2. Review Staff User Seats Donut and Tenant Quotas Bar Graph.<br>3. Click `Add New Plan` or `Edit Plan`. | Shows operator seats allocated across Starter (2), Pro (5), Enterprise (15) tiers; allows dynamic limits configuration. | [ ] |
| **ADM-03** | **Tenant Provisioning & Switcher** | 1. Open `/admin/tenants`.<br>2. Click `Add New Store`.<br>3. Select template: Pharmacy, Kirana, or Hardware.<br>4. Switch active tenant. | New tenant initializes with designated color palette, currency, and sector-specific catalog defaults. | [ ] |
| **ADM-04** | **APIs & Webhooks Configuration** | 1. Open `/admin/integrations`.<br>2. Inspect API key generation and mock webhook events (`order.created`, `payment.received`). | UI presents secure copyable tokens and payload schemas for external ERP / Tally connectors. | [ ] |
| **ADM-05** | **Emergency Store Broadcasts** | 1. Open `/admin/broadcasts`.<br>2. Publish high-priority advisory banner (e.g., "Apple Scab Alert"). | Ticker immediately appears across all tenant POS screens and customer-facing drawers. | [ ] |

---

### Test Suite E: Mountain Offline Resilience & Dexie Sync
*Target Route:* Entire Application

| Test ID | Test Scenario | Step-by-Step Execution | Expected Outcome | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- |
| **OFF-01** | **Offline Counter Transaction Queuing** | 1. Open DevTools $\rightarrow$ Network $\rightarrow$ Set to `Offline`.<br>2. Ring up a new bill in `/pos` and click Pay.<br>3. Check Dexie IndexedDB `orders` / `sync_queue`. | Bill completes locally; non-intrusive offline badge displays; receipt prints; order is stored in Dexie. | [ ] |
| **OFF-02** | **Reconnection & Idempotent Sync** | 1. While transactions are pending in queue, switch Network back to `Online`.<br>2. Inspect network tab. | Background worker triggers sync; orders commit with `client_order_id` preventing duplicate bills. | [ ] |
| **OFF-03** | **Offline Product Search Performance** | 1. In offline mode, search across 3,000+ cached products in POS. | Search returns sub-millisecond results from Dexie local indexed tables with zero network latency. | [ ] |

---

## 4. Defect Reporting Template

If an issue or bug is identified during testing, record it using this standard structure:

```markdown
### [DEFECT-ID] Short Descriptive Title
- **Severity:** [Critical (System Crash/Data Loss) | Major (Workflow Blocked) | Minor (Visual/Formatting)]
- **Module:** [POS | Khata Ledger | CRM | Super Admin | Offline Sync | Thermal Print]
- **Environment:** [Chrome Desktop / Safari iOS / Android PWA]
- **Steps to Reproduce:**
  1. Go to route `/...`
  2. Perform action `...`
  3. Observe behavior
- **Expected Result:** [What the system should have done]
- **Actual Result:** [What actually happened + Console error message]
- **Screenshot / Error Log:** [Attach image or stack trace]
```

---

## 5. Sign-Off & Evaluation Criteria

An evaluation pass requires:
* **Zero Critical Severity Defects** in financial calculations (INR rounding, GST sums, ledger balances).
* **Zero Layout Breaks** on 360px mobile viewports (portrait) and 1920x1080 desktop.
* **100% Offline Survival** for consecutive cashier billing operations during network disconnection.
* **Strict Tenant Isolation**: Zero cross-tenant data leakage between DukaanHQ Super Admin and tenant stores.
