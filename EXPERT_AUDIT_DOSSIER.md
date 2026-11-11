# 📦 KANWAR ENTERPRISES — EXPERT TECHNICAL AUDIT & ARCHITECTURE DOSSIER

**System:** Autonomous Agri-Retail Point of Sale (POS) & Modular Mini-ERP  
**Primary Pilot Client:** Kanwar Enterprises (Shali Bazar, Theog, Shimla, Himachal Pradesh — Elev. 2,200m)  
**Repository Branch:** `feature/role-dashboard-pos-refactor` (Base: `main`)  
**Evaluation Target:** Production Readiness, Offline Integrity, Multi-Tenant Architecture & Cloud Sync

---

## 1. Executive Summary & Purpose

This dossier provides external technical auditors, lead systems architects, and security reviewers with a comprehensive audit trail of the application. It highlights the architectural design decisions, data flow, compliance controls, and offline-first state handling tailored for mountain retail businesses where network cuts are frequent.

---

## 2. Technology Stack & Component Architecture

| Layer | Technology | Operational Justification |
|---|---|---|
| **Client Engine** | Vite + React 18 (TypeScript strict mode) | Single Page Application with zero runtime type ambiguities. Fast bundle execution. |
| **Offline Persistence** | Dexie.js (IndexedDB wrapper) | Client-side catalog cache, projected stock calculations, and offline idempotency queue (`sync_queue`). |
| **PWA Service Worker** | `vite-plugin-pwa` (Workbox) | Pre-caches core application shell (51 assets, ~3.2 MB) for 100% offline access when fiber breaks occur. |
| **State Management** | Zustand | Ultra-light reactive state for cart sessions, active tenant configs, and layout toggles. |
| **UI Framework** | Tailwind CSS + Radix UI + Lucide React | High-contrast UI optimized for outdoor sunlight and busy cashier counter environments. |
| **Backend & Cloud DB**| Supabase (PostgreSQL 15+ & Row Level Security) | Relational integrity, tenant-isolated schemas, RLS policies, atomic inventory reduction stored procedures. |
| **Hardware APIs** | Web Print (`window.print`) & `html5-qrcode` | Native thermal receipt generation (58mm/80mm media styles) and high-speed USB/Bluetooth barcode gun stream. |

---

## 3. Directory & File Blueprint for Technical Review

```
Kanwar/
├── src/
│   ├── components/
│   │   ├── checkout/        # Multi-mode payment: Cash, UPI, Khata Ledger, Split
│   │   ├── inventory/       # Product form, CSV upload parsing, master catalog
│   │   ├── pos/             # Counter terminal, voice billing, cart panel, sector layouts
│   │   ├── scanner/         # Camera and USB barcode capture
│   │   └── ui/              # Radix UI primitives, empty states, skeletons
│   ├── context/
│   │   ├── AuthContext.tsx  # Multi-role authentication & offline session persistence
│   │   └── TenantContext.tsx# Dynamic multi-tenant switching & sector theming
│   ├── lib/
│   │   ├── db.ts            # Dexie.js schema definition and IndexedDB tables
│   │   ├── supabase.ts      # Cloud client initialized with VITE_SUPABASE_URL
│   │   └── receipt.ts       # 58mm/80mm ESC/POS compatible thermal receipt renderer
│   ├── pages/
│   │   ├── PosPage.tsx      # Terminal counter billing (Speed stream / technical advisory)
│   │   ├── ProductsPage.tsx # Master inventory catalog and stock adjustments
│   │   ├── LedgerPage.tsx   # Farmer Khata credit management & WhatsApp statements
│   │   ├── PurchasesPage.tsx# Inward distributor bills & GST input credits
│   │   └── SettingsPage.tsx # Shop details, tax profiles, UPI VPA, backup engine
│   └── __tests__/           # Vitest automated test suites
├── supabase/
│   ├── migrations/          # 10 incremental database migrations
│   │   ├── 01_initial_schema.sql
│   │   ├── 06_real_catalog_seed.sql
│   │   ├── 08_multi_tenant.sql
│   │   └── 09_saas_multi_tenant_rls_and_quotas.sql
│   └── consolidated_schema.sql # Unified PostgreSQL reference
├── product_import_template.csv  # Standardized blank CSV for merchant catalog bulk upload
├── products_catalog_backup.csv  # 473 agrochemical product archive (Syngenta, Bayer, Rallis)
└── products_backup.json         # Raw JSON backup of extracted product entities
```

---

## 4. Key Verification & Test Vectors

The test suite runs using `npm run test` (Vitest) with 100% pass rates across 5 critical subsystems:

1. **Security & Gating (`securityHardening.test.ts`):** Validates RBAC permissions between `owner`, `manager`, and `staff`. Ensures unprivileged staff cannot access confidential wholesale margins or audit logs.
2. **Financial Precision (`financialEngine.test.ts`):** Tests fractional Indian currency math (Rupees / Paise), multi-tier GST rates (0%, 5%, 12%, 18%), and split-payment balance reconciliations.
3. **Batch Expiry & Pesticide Tracking (`batchExpiryEngine.test.ts`):** Validates shelf-life warnings, expired batch locking, and FIFO inventory depletion.
4. **Input Sanitization & Magic-Byte Validation (`inputAndFileValidation.test.ts`):** Guards against malicious uploads (invoice PDFs, distributor Excel sheets, QR codes) through strict binary signature inspection and Zod schema validation.
5. **Local Backup & Recovery Engine (`backupEngine.test.ts`):** Tests client-side encrypted JSON state exports and Dexie database restoration.

---

## 5. Merchant Onboarding & Deployment Readiness Status

### Production Client Profile:
* **Business:** Kanwar Enterprises
* **Location:** Shali Bazar, Theog, Shimla, HP (171212)
* **Designated Owner Account:** `Thakur3664@gmail.com`
* **Default Store Tenant UUID:** `00000000-0000-0000-0000-000000000001`

### Offline vs Cloud Sync State:
* **Client Device:** The application boots into offline-first mode immediately upon login. Transactions can be rung up with zero internet connectivity.
* **Cloud Sync:** Transactions queue into `sync_queue` table in IndexedDB and replicate upstream with idempotency keys (`client_order_id`) as soon as Supabase connectivity is established.
