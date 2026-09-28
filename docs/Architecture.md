# Kanwar Enterprises – Agri-Retail ERP & POS Modular Architecture

## 1. Executive Summary & Design Principles

Kanwar Enterprises (Shali Bazar, Theog, Himachal Pradesh) operates an Agri-retail POS and Mini-ERP system specialized for apple orchards and high-altitude mountain topography.

### Key Architectural Pillars
- **Single Master Database**: All modules (POS, CRM, E-Commerce, Marketing, Accounting, Warehousing) read from and write to a single Supabase PostgreSQL instance.
- **Append-Only & Zero Data Loss**: In financial transactions, ledgers, and inventory, records are append-only. No destructive `DROP`, `TRUNCATE`, or destructive column updates.
- **Single-Page Application with Multi-Window Capabilities**: Built on Vite + React + TypeScript with React Router. Each module lives on a dedicated route (e.g., `/pos`, `/crm`, `/store`), allowing staff to open modules in separate browser tabs/windows while preserving unified state.
- **Offline-First Resilience**: Given frequent connectivity drops in mountain terrains, Dexie (IndexedDB) caches products, customers, and leads locally. Network mutations queue into `sync_queue` and background-sync with idempotency keys (`client_order_id`).
- **Domain & Regional Precision**:
  - Currency: Strictly Indian Rupee (₹ / INR) formatted with Indian numbering (`en-IN`).
  - Units: Native agricultural measures (`BAG`, `KG`, `GM`, `LTR`, `ML`, `PACK`, `UNIT`).
  - Timezone: Indian Standard Time (`Asia/Kolkata`, UTC+05:30).

---

## 2. Shared Database Topology

```mermaid
flowchart TD
    subgraph MasterDB["Supabase PostgreSQL (Master DB)"]
        Products["products\n(SKU, Stock, Margin, HSN)"]
        Customers["customers\n(Khata, Orchard, Tier)"]
        Orders["orders & order_items\n(POS & Store Sales)"]
        Suppliers["suppliers & purchase_bills\n(Inward Stock, Ledger)"]
        Leads["leads & crm_interactions\n(CRM Pipeline)"]
        Loyalty["loyalty_points & discount_codes\n(Marketing Engine)"]
        Warehouse["warehouses & stock_movements\n(Depot Transfers)"]
        Accounts["accounts & journal_entries\n(Double-Entry Ledger)"]
        Tickets["support_tickets\n(Grower Support)"]
    end

    subgraph ClientApp["PWA Client (Vite + React)"]
        Router["React Router\n(/pos, /crm, /store, etc.)"]
        Zustand["Zustand Global State Stores"]
        Dexie["Dexie IndexedDB Cache & Offline Queue"]
    end

    ClientApp <--> MasterDB
```

---

## 3. Modular Rollout & Priority Matrix

| Phase | Module | Route | Status | Key Responsibility |
|---|---|---|---|---|
| **Phase 0** | Cashier POS & Khata Ledger | `/pos`, `/ledger`, `/products` | **Active** | Fast barcode sales, grower credit khata, voice billing, thermal print |
| **Phase 1** | Foundation & Auxiliary Schema | Migrations & Types | **Active** | Shared schemas for CRM, Finance, Warehouse, and Marketing |
| **Phase 2** | CRM & Grower Pipeline | `/crm` | **In Progress** | Grower leads, orchard acreage, contact history, conversion to customer |
| **Phase 3** | Online Store (E-Commerce) | `/store` | Queued | Public storefront sharing products & inventory |
| **Phase 4** | Marketing & Loyalty | `/marketing` | Queued | Discount coupons, grower loyalty points, SMS/Email broadcasts |
| **Phase 5** | Finance & General Ledger | `/finance` | Queued | Chart of accounts, journal entries, AP/AR, automated GST computation |
| **Phase 6** | Multi-Warehouse & Transfer | `/warehouse` | Queued | Inter-depot stock transfers, batch tracking per location |
| **Phase 7** | Purchase Planning & Supplier Portal | `/purchases/reorder` | Queued | Low-stock auto-reorder triggers & distributor self-service portal |
| **Phase 8** | Mobile Field-Sales (Offline PWA) | `/field` | Queued | Offline order capture on grower orchards |
| **Phase 9** | Route & Delivery Management | `/delivery` | Queued | Driver assignment and delivery dispatch |
| **Phase 10** | Business Intelligence & Reporting | `/bi` | Queued | Margin analysis, inventory turnover, seasonal apple trend metrics |
| **Phase 11** | Help Desk & Farmer Support | `/support` | Queued | Agronomy problem tickets, spray advisory tracking |
| **Phase 12** | Public API & Integration Hub | Edge Functions | Queued | Read-only partner endpoints for ERP integrations |
| **Phase 13** | External Verification Engine | Edge Functions | Queued | Public product API and GSTIN automated verification |

---

## 4. Multi-Screen & Tab Navigation Flow
1. **Isolated Tab State**: Each browser tab executes an independent React runtime and local Zustand store.
2. **Synchronized Master Store**: All tabs listen to Supabase real-time invalidations and share the IndexedDB storage instance.
3. **Deep Linking**: Direct routes allow bookmarking specific workflows (e.g., pinning `/pos` on the counter terminal, `/crm` on the field tablet, and `/audit` on the owner laptop).
