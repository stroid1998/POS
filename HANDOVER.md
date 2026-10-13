# 🍎 KANWAR ENTERPRISES — TECHNICAL HANDOVER & ARCHITECTURE SPECIFICATION
**Autonomous Point of Sale (POS) & Modular Agri-Retail Mini-ERP**  
*Location: Shali Bazar, Theog, Shimla, Himachal Pradesh (Elevation: 2,200m / 7,200 ft)*  
*Repository:* [https://github.com/stroid1998/POS.git](https://github.com/stroid1998/POS.git) • *Branch:* `main`

---

## 1. Executive Summary

This document serves as the comprehensive technical handover for the custom agri-retail enterprise suite designed and engineered for **Kanwar Enterprises**. The application is tailored specifically for the apple-growing belt of Shimla (Theog, Sandhu, Narkanda, Kotkhai, Rohru), providing full-spectrum retail operations, high-altitude mountain delivery routing, multi-depot inventory tracking, seasonal Khata ledgering, double-entry financial accounting, and agronomy disease diagnosis.

### Core Architectural Highlights
- **100% Offline-First Resilience:** Zero-latency POS operation during high-altitude network dropouts via Dexie IndexedDB mirror and background idempotency queues (`client_order_id`).
- **Complete Business Modularity:** 13 progressively activated business suite applications spanning retail, warehouse, wholesale, field sales, and partner APIs.
- **Strict Indian Agronomy Localization:** Native measures (`BAG`, `KG`, `GM`, `LTR`, `ML`, `PACK`, `UNIT`), Indian Rupee formatting (`₹ / en-IN`), and IST (`Asia/Kolkata`) fallback time calculation.
- **Security & Data Immutability:** Financial ledger entries and inventory movements are append-only. Wholesale costs and supplier margins are isolated behind PostgreSQL Row Level Security (RLS).

---

## 2. Technology Stack & Lock-in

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

## 3. Demo Credentials & Access Tiers

The system implements Role-Based Access Control (RBAC) across three operational personas. The login screen features **1-Click Demo Authentication** buttons for instant testing:

| Role | Demo Email | Password | Access Rights & Route Gating |
|---|---|---|---|
| 👑 **Owner** | `demo-owner@kanwar.com` | `demo` | Unrestricted access across all modules + **Owner Audit (`/audit`)** (wholesale costs, gross margins, risk exposure, P&L statements). |
| 💼 **Manager** | `demo-manager@kanwar.com` | `demo` | Inward Purchases (`/purchases`), Suppliers (`/suppliers`), Multi-Depots (`/warehouse`), Finance (`/finance`), BI Analytics (`/bi-analytics`), Public API (`/integrations`). |
| 🛒 **Cashier / Staff** | `demo-staff@kanwar.com` | `demo` | Daily Terminal POS (`/pos`), Khata Ledger (`/ledger`), Products (`/products`), CRM (`/crm`), Online Store (`/store`), Marketing (`/marketing`), Field-Sales (`/field-sales`), Delivery (`/delivery`), Help-Desk (`/help-desk`). |

---

## 4. Complete Application Directory & Code Map

### Core POS & Retail Foundations
- **Cashier POS Terminal (`/pos`):**
  - Page: [`src/pages/PosPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/PosPage.tsx)
  - State: [`src/store/useCartStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useCartStore.ts)
  - Receipt Engine: [`src/lib/receipt.ts`](file:///d:/Antigravity/Kanwar/src/lib/receipt.ts)
  - Features: Barcode & formulation search, multi-pay (Cash, UPI, Khata), sound & haptic feedback, split billing, offline queuing.
- **Khata Ledger (`/ledger`):**
  - Page: [`src/pages/LedgerPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/LedgerPage.tsx)
  - Features: Customer khata balance tracking, seasonal harvest billing, WhatsApp statement generator, repayment settlement modal.
- **Inventory & Batches (`/products`):**
  - Page: [`src/pages/ProductsPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/ProductsPage.tsx)
  - Features: Real-time stock counts, pesticide expiry alerts, technical formulation matching, barcode label printing.
- **Inward Purchases & AI OCR (`/purchases`):**
  - Page: [`src/pages/PurchasesPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/PurchasesPage.tsx)
  - Service: [`src/services/aiInvoiceService.ts`](file:///d:/Antigravity/Kanwar/src/services/aiInvoiceService.ts)
  - Features: Distributor invoice ingestion, OCR line-item extraction, GST input credit logging.
- **Suppliers & Depots (`/suppliers`):**
  - Page: [`src/pages/SuppliersPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/SuppliersPage.tsx)
  - Features: Payables management for Bayer, Syngenta, Yara, HPCL, and regional distributor depots.
- **Owner Audit (`/audit`):**
  - Page: [`src/pages/AuditPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/AuditPage.tsx)
  - Security: Gated via `OwnerRoute.tsx` and Postgres RLS to prevent staff access to wholesale costs and dealer margins.

---

### The 13 Progressive Business Suite Modules

#### Phase 1 & 2: Grower CRM (`/crm`)
- **Files:** [`src/pages/CrmPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/CrmPage.tsx), [`src/services/crmService.ts`](file:///d:/Antigravity/Kanwar/src/services/crmService.ts), [`src/store/useCrmStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useCrmStore.ts)
- **Database Tables:** `leads`, `crm_interactions`
- **Features:** Orchard acreage profiling, high-altitude village tagging (Sandhu, Narkanda, Kotkhai), tree age bracket tracking, lead-to-khata conversion.

#### Phase 3: Online Store & Public E-Commerce (`/store`)
- **Files:** [`src/pages/StorePage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/StorePage.tsx), [`src/services/storeService.ts`](file:///d:/Antigravity/Kanwar/src/services/storeService.ts), [`src/store/useStoreCartStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useStoreCartStore.ts)
- **Components:** `ProductCard.tsx`, `StoreCartDrawer.tsx`, `StoreCheckoutModal.tsx`, `OrderConfirmationModal.tsx`
- **Features:** Unified product catalog, dynamic cart drawer, COD and UPI checkout, instant POS order bridge.

#### Phase 4: Marketing Automation & Loyalty (`/marketing`)
- **Files:** [`src/pages/MarketingPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/MarketingPage.tsx), [`src/services/marketingService.ts`](file:///d:/Antigravity/Kanwar/src/services/marketingService.ts), [`src/store/useMarketingStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useMarketingStore.ts)
- **Database Tables:** `loyalty_points`, `discount_codes`
- **Features:** Discount coupon generator with validity bounds, 1 pt per ₹100 loyalty point ledger, SMS/WhatsApp broadcast simulator.

#### Phase 5: Finance & General Ledger (`/finance`)
- **Files:** [`src/pages/FinancePage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/FinancePage.tsx), [`src/services/financeService.ts`](file:///d:/Antigravity/Kanwar/src/services/financeService.ts), [`src/store/useFinanceStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useFinanceStore.ts)
- **Database Tables:** `accounts`, `journal_entries`
- **Features:** 5-category Chart of Accounts (Asset, Liability, Equity, Revenue, Expense), balanced double-entry journal vouchers, Accounts Payable/Receivable aging, GST summary engine.

#### Phase 6: Multi-Depot Warehouses (`/warehouse`)
- **Files:** [`src/pages/WarehousePage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/WarehousePage.tsx), [`src/services/warehouseService.ts`](file:///d:/Antigravity/Kanwar/src/services/warehouseService.ts), [`src/store/useWarehouseStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useWarehouseStore.ts)
- **Database Tables:** `warehouses`, `stock_movements`
- **Features:** Multi-godown tracking (Theog Shali Bazar Main Godown, Sandhu Depot, Kotkhai Valley Hub), inter-depot stock transfers, transit status workflow (`PENDING` ➔ `IN_TRANSIT` ➔ `RECEIVED`).

#### Phase 7: Purchase Planning & Auto-Reorder (`/purchase-planning`)
- **Files:** [`src/pages/PurchasePlanningPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/PurchasePlanningPage.tsx), [`src/services/purchasePlanningService.ts`](file:///d:/Antigravity/Kanwar/src/services/purchasePlanningService.ts), [`src/store/usePurchasePlanningStore.ts`](file:///d:/Antigravity/Kanwar/src/store/usePurchasePlanningStore.ts)
- **Features:** 30-day seasonal run-rate forecasting, auto-indent purchase order generator, distributor self-service portal preview.

#### Phase 8: Mobile Field-Sales & Village Order Capture (`/field-sales`)
- **Files:** [`src/pages/FieldSalesPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/FieldSalesPage.tsx), [`src/services/fieldSalesService.ts`](file:///d:/Antigravity/Kanwar/src/services/fieldSalesService.ts), [`src/store/useFieldSalesStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useFieldSalesStore.ts)
- **Components:** `FieldOrderModal.tsx`, `OrchardVisitModal.tsx`
- **Features:** 100% offline order booking directly inside farmer orchards, GPS coordinates tagging, crop stage scouting logs, background synchronization.

#### Phase 9: Delivery & Route Management (`/delivery`)
- **Files:** [`src/pages/DeliveryPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/DeliveryPage.tsx), [`src/services/deliveryService.ts`](file:///d:/Antigravity/Kanwar/src/services/deliveryService.ts), [`src/store/useDeliveryStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useDeliveryStore.ts), [`src/types/delivery.ts`](file:///d:/Antigravity/Kanwar/src/types/delivery.ts)
- **Components:** `CreateRunModal.tsx`, `ProofOfDeliveryModal.tsx`
- **Features:** Mountain fleet dispatch (Bolero Camper 4x4, Mahindra Pickup), high-altitude route stop sequencing, Proof of Delivery (POD) with digital signature confirmation, live Cash on Delivery (COD) cash-in-transit reconciliation.

#### Phase 10: BI Dashboard & Deep Agri Analytics (`/bi-analytics`)
- **Files:** [`src/pages/BiDashboardPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/BiDashboardPage.tsx), [`src/services/biService.ts`](file:///d:/Antigravity/Kanwar/src/services/biService.ts), [`src/store/useBiStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useBiStore.ts), [`src/types/bi.ts`](file:///d:/Antigravity/Kanwar/src/types/bi.ts)
- **Features:** Apple phenological revenue curves (Dormancy, Green Tip, Pink Bud, Petal Fall, Fruit Growth, Harvest), category profitability matrix, village market share heatmap, product runout velocity warnings, CSV report export.

#### Phase 11: Farmer Help-Desk & Support Ticketing (`/help-desk`)
- **Files:** [`src/pages/HelpDeskPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/HelpDeskPage.tsx), [`src/services/helpDeskService.ts`](file:///d:/Antigravity/Kanwar/src/services/helpDeskService.ts), [`src/store/useHelpDeskStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useHelpDeskStore.ts), [`src/types/helpDesk.ts`](file:///d:/Antigravity/Kanwar/src/types/helpDesk.ts)
- **Components:** `CreateTicketModal.tsx`, `ResolveTicketModal.tsx`
- **Database Tables:** `support_tickets`
- **Features:** Triage for Apple Scab outbreaks, Marssonina premature defoliation, chemical spray phytotoxicity, power sprayer workshop repairs, agronomy prescription workflows.

#### Phase 12: Public API & Partner Integrations (`/integrations`)
- **Files:** [`src/pages/IntegrationsPage.tsx`](file:///d:/Antigravity/Kanwar/src/pages/IntegrationsPage.tsx), [`src/services/apiIntegrationService.ts`](file:///d:/Antigravity/Kanwar/src/services/apiIntegrationService.ts), [`src/store/useApiIntegrationStore.ts`](file:///d:/Antigravity/Kanwar/src/store/useApiIntegrationStore.ts), [`src/types/apiIntegration.ts`](file:///d:/Antigravity/Kanwar/src/types/apiIntegration.ts)
- **Components:** `GenerateKeyModal.tsx`, `WebhookModal.tsx`
- **Features:** Read-only partner API key token issuance (`knw_live_...`), rate-limit enforcement, webhook subscriptions (`order.created`, `ticket.urgent`, `stock.low`), interactive live API testing console with JSON responses (`GET /api/v1/catalog`, `GET /api/v1/mandi-rates`, `GET /api/v1/weather-advisory`).

#### Phase 13: External Agricultural Data Verification (`/settings` Tab 4)
- **Data Folder:** [`data/extra/`](file:///d:/Antigravity/Kanwar/data/extra/)
  - [`data/extra/apple_spray_schedule_2026.json`](file:///d:/Antigravity/Kanwar/data/extra/apple_spray_schedule_2026.json): Official Dr. YS Parmar UHF Nauni / HP State apple spray schedule.
  - [`data/extra/fertilizer_dosage_guidelines.json`](file:///d:/Antigravity/Kanwar/data/extra/fertilizer_dosage_guidelines.json): Tree nutrition matrix by age bracket (1-3 yrs, 4-7 yrs, 10+ yrs).
- **Automation CLI:** [`scripts/importExtraData.ts`](file:///d:/Antigravity/Kanwar/scripts/importExtraData.ts)
- **Verification UI:** [`src/components/verification/ExternalDataVerificationCard.tsx`](file:///d:/Antigravity/Kanwar/src/components/verification/ExternalDataVerificationCard.tsx)
- **Service:** [`src/services/verificationService.ts`](file:///d:/Antigravity/Kanwar/src/services/verificationService.ts)
- **Features:** Audits store inventory against university spray schedules, computes inventory coverage readiness percentage, flags missing curative molecules, supports custom JSON drag-and-drop.

---

## 5. Database Schema & Migration Sequence

The backend runs on PostgreSQL 15+ hosted on Supabase. Migrations are executed in sequential order:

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

### PostgreSQL Row Level Security (RLS)
- All business suite tables (`leads`, `loyalty_points`, `warehouses`, `stock_movements`, `accounts`, `journal_entries`, `support_tickets`) have RLS enabled.
- Authenticated staff/managers have full access for operational mutations.
- `product_margins` is restricted strictly to authenticated `owner` profiles.

---

## 6. How to Run, Test, and Verify

### Prerequisites
- Node.js 18+ (tested on Node.js v24)
- npm / npx

### Installation & Local Development
```powershell
# Navigate to workspace
cd d:\Antigravity\Kanwar

# Install dependencies (if not already installed)
npm install

# Start local development server
npm run dev
# -> Terminal will provide URL (typically http://localhost:5173)
```

### Production Build Verification
```powershell
# Type-check and build production bundle
npm run build
# -> Verifies zero TypeScript errors and compiles PWA service worker into dist/
```

### Standalone CLI Knowledge Verification Script
```powershell
# Run the automated university spray schedule audit script
npx tsx scripts/importExtraData.ts
```

---

## 7. Operational Guardrails Followed

1. **Zero Data Loss:** All financial vouchers and inventory movements are append-only.
2. **Aadhaar Protection:** Indian national identity numbers are strictly prohibited from storage. Identifiers are restricted to Phone Numbers, GSTIN, or generated Customer UUIDs.
3. **Idempotency:** Every order generates a client-side `client_order_id` UUID prior to persistence to ensure network retries never produce duplicate billing charges.
4. **Git Integrity:** All 13 phases have been committed non-destructively and pushed to `origin/main`.
