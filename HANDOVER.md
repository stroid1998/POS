# 🍎 KANWAR ENTERPRISES — TECHNICAL HANDOVER & ARCHITECTURE SPECIFICATION
**Autonomous Point of Sale (POS) & Modular Agri-Retail Mini-ERP**  
*Location: Shali Bazar, Theog, Shimla, Himachal Pradesh (Elevation: 2,200m / 7,200 ft)*  
*Repository:* [https://github.com/stroid1998/POS.git](https://github.com/stroid1998/POS.git) • *Branch:* `main`

---

## 1. Executive Summary & Purpose

This handover document provides a complete technical evaluation and operational reference for the custom Agri-Retail POS and Mini-ERP system built for **Kanwar Enterprises**. The application is designed to solve the real-world operational challenges of the high-altitude apple belt in Shimla, Himachal Pradesh:

1. **Mountain Network Drops:** Operates 100% offline via client-side IndexedDB mirroring and background idempotency queues (`client_order_id`).
2. **Apple Crop Lifecycle Integration:** Features modules customized for apple phenological stages (Dormancy, Green Tip, Pink Bud, Petal Fall, Fruit Growth, Harvest).
3. **Seasonal Credit Realization:** Integrates native Indian Khata credit ledgering with WhatsApp statement generation and post-harvest payment settlement.
4. **All-in-One Modularity:** Encompasses 13 modular business subsystems from retail counter billing to multi-depot godown transfers, mobile orchard order capture, route delivery with COD proof, and public REST API integrations.

---

## 2. Technology Stack & Architecture

| Layer | Technology | Key Implementation Role |
|---|---|---|
| **Frontend Framework** | **Vite + React 18 (TypeScript)** | Single Page Application with strict TS configuration and route code-splitting. |
| **PWA & Offline Engine** | **vite-plugin-pwa (Workbox)** | Full Service Worker caching of client bundle (5 MiB limit) and offline asset persistence. |
| **Styling & Components** | **Tailwind CSS + Radix UI + Lucide Icons** | Ultra-responsive mountain UI, high-contrast POS typography, mobile bottom sheets. |
| **Client Database** | **Dexie.js (IndexedDB)** | Local catalog mirroring, search indexing, offline order queue (`sync_queue`), projected stock. |
| **Client State** | **Zustand** | Transaction carts, active filters, responsive navigation drawers, and module stores. |
| **Backend & Cloud DB** | **Supabase (PostgreSQL 15+)** | Cloud persistence, Supabase Auth, Row Level Security (RLS), atomic stored procedures. |
| **Hardware & Peripherals** | **Web APIs & html5-qrcode** | USB/Bluetooth barcode scanning, mobile camera scanning, 58mm/80mm thermal receipt printing. |

---

## 3. Demo Credentials & Operational Personas

The application features **1-Click Quick Login** buttons on the [`/login`](src/pages/LoginPage.tsx) screen for instant testing:

| Persona | Demo Email | Password | Access Rights & Route Permissions |
|---|---|---|---|
| 👑 **Owner** | `demo-owner@kanwar.com` | `demo` | Unrestricted access across all 13 modules + **Owner Audit (`/audit`)** to view sensitive wholesale distributor costs, dealer margins, and P&L statements. |
| 💼 **Manager** | `demo-manager@kanwar.com` | `demo` | Inward Purchases (`/purchases`), Suppliers (`/suppliers`), Multi-Depots (`/warehouse`), Finance (`/finance`), BI Analytics (`/bi-analytics`), Public API (`/integrations`). |
| 🛒 **Cashier / Staff** | `demo-staff@kanwar.com` | `demo` | Terminal POS (`/pos`), Khata Ledger (`/ledger`), Products (`/products`), CRM (`/crm`), Online Store (`/store`), Marketing (`/marketing`), Field-Sales (`/field-sales`), Delivery (`/delivery`), Help-Desk (`/help-desk`). |

---

## 4. Complete Code Map & URL Route Directory

### Core Retail POS Engine
| Feature | URL Route | Key Files | Capabilities |
|---|---|---|---|
| **Cashier POS Terminal** | `/pos` | `src/pages/PosPage.tsx`<br>`src/store/useCartStore.ts`<br>`src/lib/receipt.ts` | High-speed barcode/item search, voice checklist, multi-payment (Cash, UPI, Khata), sound & haptic feedback, split payments, 58mm/80mm thermal receipts. |
| **Khata Ledger** | `/ledger` | `src/pages/LedgerPage.tsx`<br>`src/lib/db.ts` | Farmer credit balance tracking, seasonal harvest billing, WhatsApp statement generator, repayment settlement modal. |
| **Products & Inventory** | `/products` | `src/pages/ProductsPage.tsx` | Batch expiry alerts, barcode label printing, technical formulation matching, native agri units (BAG, KG, GM, LTR, ML). |
| **Inward Purchases & OCR** | `/purchases` | `src/pages/PurchasesPage.tsx`<br>`src/services/aiInvoiceService.ts` | Distributor bill ingestion, AI OCR line-item extraction, GST input credit logging. |
| **Suppliers & Depots** | `/suppliers` | `src/pages/SuppliersPage.tsx` | Payables tracking for Bayer, Syngenta, Yara, HPCL, and regional distributor godowns. |
| **Owner Audit & Margins** | `/audit` | `src/pages/AuditPage.tsx` | Wholesale costs, landed cost calculations, margin percentages, sensitive business audit controls (RLS protected). |

---

### The 13 Modular Business Applications
| Phase | Module | URL Route | Primary Code Files | Business Capability |
|---|---|---|---|---|
| **Phase 1-2** | **Grower CRM** | `/crm` | `src/pages/CrmPage.tsx`<br>`src/services/crmService.ts`<br>`src/store/useCrmStore.ts` | Orchard acreage profiling, high-altitude village tagging (Sandhu, Narkanda, Kotkhai), tree age tracking, lead-to-khata conversion. |
| **Phase 3** | **Online Store & E-Commerce** | `/store` | `src/pages/StorePage.tsx`<br>`src/services/storeService.ts`<br>`src/store/useStoreCartStore.ts` | Public web catalog, dynamic cart drawer, Cash on Delivery & UPI checkout, instant POS order bridge. |
| **Phase 4** | **Marketing Automation & Loyalty** | `/marketing` | `src/pages/MarketingPage.tsx`<br>`src/services/marketingService.ts`<br>`src/store/useMarketingStore.ts` | Coupon code generator, 1 point per ₹100 loyalty ledger, WhatsApp/SMS broadcast simulator. |
| **Phase 5** | **Finance & General Ledger** | `/finance` | `src/pages/FinancePage.tsx`<br>`src/services/financeService.ts`<br>`src/store/useFinanceStore.ts` | 5-category Chart of Accounts (Asset, Liability, Equity, Revenue, Expense), double-entry journal vouchers, AP/AR aging, GST engine. |
| **Phase 6** | **Multi-Depot Warehouses** | `/warehouse` | `src/pages/WarehousePage.tsx`<br>`src/services/warehouseService.ts`<br>`src/store/useWarehouseStore.ts` | Theog Shali Bazar Godown, Sandhu Depot, Kotkhai Valley Hub, stock transfer dispatches & receipts with transit tracking. |
| **Phase 7** | **Purchase Planning & Indents** | `/purchase-planning` | `src/pages/PurchasePlanningPage.tsx`<br>`src/services/purchasePlanningService.ts` | 30-day run-rate forecasting, auto-indent PO generator, distributor self-service extranet view. |
| **Phase 8** | **Mobile Field-Sales & Orders** | `/field-sales` | `src/pages/FieldSalesPage.tsx`<br>`src/services/fieldSalesService.ts`<br>`src/store/useFieldSalesStore.ts` | Offline order booking in orchards, GPS tagging, and crop scouting logs with background sync. |
| **Phase 9** | **Delivery & Route Management** | `/delivery` | `src/pages/DeliveryPage.tsx`<br>`src/services/deliveryService.ts`<br>`src/store/useDeliveryStore.ts` | Mountain fleet dispatch (Bolero Camper, Pickup), stop sequence, Proof of Delivery (POD) with COD cash tally. |
| **Phase 10** | **BI Dashboard & Analytics** | `/bi-analytics` | `src/pages/BiDashboardPage.tsx`<br>`src/services/biService.ts`<br>`src/store/useBiStore.ts` | Phenological curves (Dormancy to Harvest), category gross margins, village market share, stock runout velocity. |
| **Phase 11** | **Farmer Support & Help-Desk** | `/help-desk` | `src/pages/HelpDeskPage.tsx`<br>`src/services/helpDeskService.ts`<br>`src/store/useHelpDeskStore.ts` | Apple Scab outbreak tickets, spray burns, power sprayer repair workshop logs, and curative spray prescriptions. |
| **Phase 12** | **Public API & Webhooks** | `/integrations` | `src/pages/IntegrationsPage.tsx`<br>`src/services/apiIntegrationService.ts` | Read-only API key issuance (`knw_live_...`), webhooks (`order.created`, `ticket.urgent`), interactive test console. |
| **Phase 13** | **Data Verification & Upload** | `/settings` *(Tab 4)* | `src/components/verification/ExternalDataVerificationCard.tsx`<br>`scripts/importExtraData.ts` | Verification of store inventory against Dr. YS Parmar UHF Nauni spray calendars and custom JSON/CSV spreadsheets. |

---

## 5. PostgreSQL Schema & Migrations

All migrations reside in `supabase/migrations/`:

```
supabase/migrations/
├── 01_initial_schema.sql                  # Core profiles, products, orders, order_items, khata_transactions, sync_queue
├── 02_allow_anon_read.sql                 # Public read policies for offline client bootstrapping
├── 03_phase5_pricing_and_mandi.sql        # Mandi rate caching and wholesale pricing tiers
├── 04_custom_spray_bundles.sql            # Agronomy combo spray bundles (Nativo + Boron + Calcium)
├── 05_phase6_erp_features.sql             # Distributor bills, OCR metadata, and purchase tracking
├── 06_real_catalog_seed.sql               # 380 KB seed catalog of real Himachal apple fungicides/fertilizers
└── 07_auxiliary_business_suite_schema.sql # Leads, CRM, Loyalty, Discounts, Warehouses, Accounts, Vouchers, Tickets
```

---

## 6. How to Run, Test, and Verify

### 1. Launch the Local Development Server
```powershell
npm run dev
```
Open your browser at `http://localhost:5173`. Click any 1-Click login button (`Owner`, `Manager`, `Cashier`) to explore the system.

### 2. Verify Production Build & TypeScript Strictness
```powershell
npm run build
```
Executes `tsc && vite build`. Compiles the PWA service worker with zero TypeScript errors.

### 3. Run Standalone Agricultural Schedule Verification Script
```powershell
npx tsx scripts/importExtraData.ts
```
Directly verifies the Dr. YS Parmar UHF Nauni apple spray schedule from `data/extra/apple_spray_schedule_2026.json` against product formulations with 100% schema conformance.

---

## 7. Key Operational Guardrails

- **Zero Data Loss:** All financial records and ledger entries are strictly append-only.
- **Aadhaar Privacy:** Indian national identity numbers are never collected or stored. Farmers are identified by Phone Number, GSTIN, or Customer UUIDs.
- **Offline Idempotency:** Every order generates a client-side `client_order_id` UUID to prevent duplicate charging during network reconnections.
- **Full Version Control:** All work has been committed to branch `main` and pushed to remote `origin`.
