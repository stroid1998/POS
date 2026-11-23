import fs from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const outputFile = path.join(projectRoot, 'MASTER_PLATFORM_REVIEW_AND_CODEBASE.md');

const coreFiles = [
  'src/types/database.ts',
  'src/types/tenant.ts',
  'src/lib/supabase.ts',
  'src/lib/financialMath.ts',
  'src/lib/db.ts',
  'src/context/AuthContext.tsx',
  'src/context/TenantContext.tsx',
  'src/store/useCartStore.ts',
  'src/services/syncEngine.ts',
  'src/services/batchExpiryService.ts',
  'src/services/biService.ts',
  'src/services/financeService.ts',
  'src/services/crmService.ts',
  'src/services/deliveryService.ts',
  'src/services/fieldSalesService.ts',
  'src/services/tallyExportService.ts',
  'src/services/aiAgronomyService.ts',
  'src/services/ownerPinService.ts',
  'src/lib/receipt.ts'
];

let doc = `# 🌾 KANWAR ENTERPRISES — COMPREHENSIVE PLATFORM ARCHITECTURE, FUNCTIONALITY & CODEBASE REVIEW DOSSIER

**System Name:** Kanwar Agri-Retail Point of Sale (POS) & Modular Mini-ERP  
**Operating Location:** Shali Bazar, Theog, Shimla, Himachal Pradesh (Altitude: 2,200m AMSL)  
**Primary Target Sector:** High-Altitude Apple Orchard Agrochemical & Input Retail  
**Intended Recipient:** Lead Systems Architect, Security Auditor, and Expert Review Board  
**Document Generation Date:** November 2026  
**Status:** Pre-Deployment Production Review & Multi-Tenant Audit  

---

## 1. EXECUTIVE SUMMARY & PLATFORM AIM

### 1.1 The Operational Context
Kanwar Enterprises is an established agricultural retail enterprise situated in Shali Bazar, Theog (Upper Shimla district, Himachal Pradesh). The region is world-renowned for apple, cherry, and stone-fruit production. Orchardists across Theog, Kotkhai, Narkanda, Rohru, and Rampur rely on agricultural supply counters for:
- Fungicides (Scab, Marssonina blotch, Powdery mildew control)
- Insecticides and Acaricides (San Jose scale, Red spider mite, Thrips)
- Plant Growth Regulators (PGRs) and Bio-stimulants
- Water-soluble fertilizers & micro-nutrients (Calcium Nitrate, Boron, Zinc)
- Professional pruning equipment and grading/packing materials

### 1.2 Core Business Pain Points Solved
1. **Seasonal Credit Cycle ("Khata"):** Apple farming operates on an annual cashflow cycle. Orchardists purchase inputs on credit between February and July (the spray and growing season) and settle dues post-harvest (August to November) via apple commission agents (*Arhtiyas*) at Dhalli/Theog Mandis or direct bank transfers. Traditional paper ledgers (*bahi-khata*) suffer from untracked credit limits, lost invoices, tally disputes, and cashflow bleed.
2. **Mountain Connectivity Disruptions:** Frequent broadband and cellular outages in Theog halt standard cloud POS systems. The platform must guarantee zero-downtime billing during complete internet dropouts.
3. **Statutory Agrochemical Compliance:** The Insecticides Act (1968) and Fertilizer Control Order mandate rigorous tracking of Batch Numbers, Manufacturing Dates, Expiry Dates, and Active Chemical Ingredients. Selling expired chemicals leads to severe crop damage, legal penalties, and license revocation.
4. **Wholesale Margin Protection:** Business owners need to conceal distributor purchase costs and supplier margins from counter cashiers, while retaining immediate audit visibility into gross margins, distributor payables, and batch age.
5. **Zero Licensing Cost Overhead:** Designed to run with $0 cloud infrastructure spend utilizing Supabase (Free Tier PostgreSQL + Auth + RLS), Vercel/Netlify PWA edge distribution, and client-side IndexedDB persistence.

---

## 2. SYSTEM ARCHITECTURE & TECHNICAL STACK

| Layer | Technology | Operational Justification |
|---|---|---|
| **Runtime & Framework** | Vite + React 18 (TypeScript Strict Mode) | Single Page Application (SPA) with zero runtime type ambiguity and sub-millisecond local execution. |
| **Offline Engine** | Dexie.js (IndexedDB wrapper) | Client-side catalog cache, projected stock calculations, and offline queue (\`sync_queue\`). |
| **PWA Service Worker** | \`vite-plugin-pwa\` (Workbox) | Caches complete application shell and static assets for 100% offline cold boot. |
| **State Management** | Zustand | Atomic, ultra-light reactive stores for POS cart, active tenant switching, and UI workflows. |
| **Styling & UI** | Tailwind CSS + Radix UI + Lucide React | High-contrast UI engineered for daylight visibility and rapid touch/keyboard interactions. |
| **Backend & Cloud DB** | Supabase (PostgreSQL 15+ & Row Level Security) | Relational integrity, tenant-isolated schemas, RLS policies, atomic inventory depletion stored procedures. |
| **Security & Cryptography** | WebCrypto API + SHA-256 + TOTP + WebAuthn | Encrypted IndexedDB storage, tamper-proof audit trails, and biometric authentication. |
| **Hardware Integration** | Web Print API (\`window.print\`) & \`html5-qrcode\` | 58mm/80mm ESC/POS thermal receipt formatting and camera/USB barcode scanning. |

---

## 3. COMPREHENSIVE FEATURES & FUNCTIONALITY BREAKDOWN

### 3.1 Point of Sale (POS) & Counter Terminal
- **Multi-Modal Rapid Item Entry:** 
  - Instant barcode scan via phone camera (\`html5-qrcode\`) or high-speed USB/Bluetooth barcode guns.
  - Sub-string and technical ingredient search (e.g., searching "Difenoconazole" finds *Score*, *Rubigan*, etc.).
  - Voice-assisted billing using Hindi/English natural language speech parsing (\`speechParser.ts\`).
- **Agricultural Unit Conversions:** 
  - Supports compound agricultural units: \`BAG\`, \`KG\`, \`GM\`, \`LTR\`, \`ML\`, \`PACK\`, \`UNIT\`.
  - Automatic pricing computation based on selected packaging units without manual decimal errors.
- **Batch Expiry & FEFO Protocol:**
  - Automated First-Expired, First-Out (FEFO) batch allocation.
  - Critical visual alert when a batch is within 30 days of expiry; hard locking of expired chemicals.
- **Split & Flexible Payments:**
  - Cash, Instant Dynamic UPI QR Code (with merchant VPA and bill total), and Farmer Khata credit.
  - Split transactions (e.g., ₹5,000 bill paid as ₹2,000 cash and ₹3,000 Khata).
- **Owner Override Security:**
  - Prompt for encrypted Owner PIN when a customer exceeds credit limit or receives excessive discounts.

### 3.2 Farmer Khata & Ledger Management
- **Seasonal Credit Tracking:** Complete chronological transaction history for every registered orchardist.
- **Mandi Arhtiya Settlement:** Link payments directly to fruit commission agents who settle on behalf of farmers during apple harvest.
- **Instant WhatsApp Communication:** Deep links (\`https://wa.me/...\`) generating formatted bilingual (English/Hindi) ledger statements and payment reminders.
- **Customer Interest & Aging Analysis:** Tracks overdue balances and seasonal debt aging.

### 3.3 Offline-First Synchronization Engine (\`syncEngine.ts\`)
- **Network Resilience:** Evaluates network status before all mutations.
- **Sync Queue:** Mutations performed while offline are persisted to Dexie \`sync_queue\` with idempotent UUIDs (\`client_order_id\`).
- **Automatic Replay:** On network restoration, transactions replay upstream to Supabase with conflict detection and retry backoff.
- **Optimistic Stock Projection:** Local stock counts update instantly in IndexedDB so cashiers can keep billing without waiting for server confirmation.

### 3.4 Agrochemical Regulatory & Inventory Management
- **Distributor Inward Purchases:** Inward bill logging, GST breakdown (CGST, SGST, IGST), and input tax credit calculation.
- **Supplier Margin Masking:** Strict PostgreSQL RLS policies ensure store cashiers cannot access distributor wholesale purchase costs.
- **Bulk CSV Upload & Sanitization:** Bulk import engine with schema validation for onboarding hundreds of SKU lines.
- **Tally Prime & ERP Export:** One-click XML export compatible with Tally ERP 9 / Tally Prime for accountant filing.

### 3.5 Extended Enterprise Suite
- **Field Sales & Orchard Scouting:** Mobile agent interface for logging orchard visits, disease inspections, and field orders.
- **Agronomy Knowledge Engine:** Compendium of apple crop stages (Dormant, Silver Tip, Pink Bud, Petal Fall, Fruit Development) with recommended chemical interventions.
- **Logistics & Delivery Fleet Management:** Delivery run creation, route tracking, and proof-of-delivery signatures.
- **Business Intelligence (BI) & Analytics:** Real-time Gross Margin analysis, dead stock detection, and seasonal trend forecasts.
- **Multi-Tenant SaaS Foundation:** Tenant isolation via PostgreSQL schemas and Row Level Security, allowing multiple independent retail branches or external franchisees.

---

## 4. CRITICAL CODEBASE SAMPLES FOR EXPERT REVIEW

Below are verbatim excerpts of the most critical modules that define the platform's security, mathematical precision, database contracts, and offline synchronization.
`;

for (const relPath of coreFiles) {
  const fullPath = path.join(projectRoot, relPath);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const ext = path.extname(relPath).replace('.', '');
    const lang = ext === 'ts' || ext === 'tsx' ? 'typescript' : ext;
    doc += `\n\n---\n\n### File: \`${relPath}\`\n\n\`\`\`${lang}\n${content}\n\`\`\`\n`;
  }
}

fs.writeFileSync(outputFile, doc, 'utf8');
console.log(`Document successfully generated at: ${outputFile} (Size: ${fs.statSync(outputFile).size} bytes)`);
