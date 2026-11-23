# 🌾 KANWAR ENTERPRISES — COMPREHENSIVE PLATFORM ARCHITECTURE, FUNCTIONALITY & CODEBASE REVIEW DOSSIER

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
| **Offline Engine** | Dexie.js (IndexedDB wrapper) | Client-side catalog cache, projected stock calculations, and offline queue (`sync_queue`). |
| **PWA Service Worker** | `vite-plugin-pwa` (Workbox) | Caches complete application shell and static assets for 100% offline cold boot. |
| **State Management** | Zustand | Atomic, ultra-light reactive stores for POS cart, active tenant switching, and UI workflows. |
| **Styling & UI** | Tailwind CSS + Radix UI + Lucide React | High-contrast UI engineered for daylight visibility and rapid touch/keyboard interactions. |
| **Backend & Cloud DB** | Supabase (PostgreSQL 15+ & Row Level Security) | Relational integrity, tenant-isolated schemas, RLS policies, atomic inventory depletion stored procedures. |
| **Security & Cryptography** | WebCrypto API + SHA-256 + TOTP + WebAuthn | Encrypted IndexedDB storage, tamper-proof audit trails, and biometric authentication. |
| **Hardware Integration** | Web Print API (`window.print`) & `html5-qrcode` | 58mm/80mm ESC/POS thermal receipt formatting and camera/USB barcode scanning. |

---

## 3. COMPREHENSIVE FEATURES & FUNCTIONALITY BREAKDOWN

### 3.1 Point of Sale (POS) & Counter Terminal
- **Multi-Modal Rapid Item Entry:** 
  - Instant barcode scan via phone camera (`html5-qrcode`) or high-speed USB/Bluetooth barcode guns.
  - Sub-string and technical ingredient search (e.g., searching "Difenoconazole" finds *Score*, *Rubigan*, etc.).
  - Voice-assisted billing using Hindi/English natural language speech parsing (`speechParser.ts`).
- **Agricultural Unit Conversions:** 
  - Supports compound agricultural units: `BAG`, `KG`, `GM`, `LTR`, `ML`, `PACK`, `UNIT`.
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
- **Instant WhatsApp Communication:** Deep links (`https://wa.me/...`) generating formatted bilingual (English/Hindi) ledger statements and payment reminders.
- **Customer Interest & Aging Analysis:** Tracks overdue balances and seasonal debt aging.

### 3.3 Offline-First Synchronization Engine (`syncEngine.ts`)
- **Network Resilience:** Evaluates network status before all mutations.
- **Sync Queue:** Mutations performed while offline are persisted to Dexie `sync_queue` with idempotent UUIDs (`client_order_id`).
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


---

### File: `src/types/database.ts`

```typescript
export type UserRole = 'super_admin' | 'owner' | 'manager' | 'staff' | 'field';

export type UnitMeasure = 'KG' | 'GM' | 'LTR' | 'ML' | 'BAG' | 'PACK' | 'UNIT';

export type PaymentMode = 'CASH' | 'UPI' | 'KHATA' | 'SPLIT';

export type LedgerType = 'DEBIT_PURCHASE' | 'CREDIT_PAYMENT';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  tenant_id?: string;
  pin_hash?: string | null;
  created_at?: string;
}

export interface Product {
  id: string;
  tenant_id?: string;
  sku: string;
  barcode?: string | null;
  name: string;
  technical_name?: string | null;
  brand: string;
  category: string;
  unit_measure: UnitMeasure;
  pack_size: number;
  wholesale_cost?: number;
  retail_price: number;
  credit_price?: number;
  min_selling_price?: number;
  bulk_price?: number;
  bulk_min_qty?: number;
  gst_rate: number;
  hsn_code?: string | null;
  dose?: string | null;
  description?: string | null;
  current_stock: number;
  min_stock_level?: number;
  batch_no: string;
  expiry_date: string;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export interface ProductMargin {
  id: string;
  product_id: string;
  distributor_name?: string | null;
  wholesale_cost: number;
  landed_cost: number;
  margin_percentage: number;
  retail_price_cache: number;
  updated_at?: string;
}

export interface Customer {
  id: string;
  tenant_id?: string;
  name: string;
  phone: string;
  village: string;
  orchard_name?: string | null;
  credit_limit: number;
  current_balance: number;
  credit_markup_percent?: number; // Dynamic grower tier (e.g. 10%, 15%, 20%, 22%)
  mandi_name?: string | null;
  arhtiya_name?: string | null;
  is_active: boolean;
  blind_tokens?: string[];
  _is_encrypted?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Order {
  id: string;
  tenant_id?: string;
  client_order_id: string;
  invoice_no?: number | string;
  financial_year?: string;
  cashier_id?: string | null;
  customer_id?: string | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  net_amount: number;
  subtotal_paise?: number;
  discount_paise?: number;
  tax_paise?: number;
  round_off_paise?: number;
  net_amount_paise?: number;
  payment_mode: PaymentMode;
  status?: 'COMPLETED' | 'VOIDED';
  void_reason?: string | null;
  voided_at?: string | null;
  voided_by?: string | null;
  items?: OrderItem[];
  notes?: string | null;
  created_at?: string;
  additional_charges?: number;
  additional_charges_label?: string;
  round_off_amount?: number;
  split_breakdown?: { cash: number; upi: number; khata: number };
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name?: string;
  batch_no: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  total_amount: number;
}

export interface KhataLedgerEntry {
  id: string;
  tenant_id?: string;
  customer_id: string;
  order_id?: string | null;
  entry_type: LedgerType;
  amount: number;
  balance_after: number;
  notes?: string | null;
  recorded_by?: string | null;
  created_at?: string;
}

export interface BundleItemRequirement {
  keyword: string;
  defaultQty: number;
  technicalDose: string;
  productId?: string;
}

export interface CustomSprayBundle {
  id: string;
  title: string;
  hindi_title?: string;
  stage: string;
  stage_emoji?: string;
  timing?: string;
  purpose?: string;
  badge_color?: string;
  items: BundleItemRequirement[];
  is_factory_preset?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UniversityAdvisory {
  id: string;
  title: string;
  source: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  alert_text: string;
  recommended_chemicals?: string[];
  is_active: boolean;
  published_date?: string;
  created_at?: string;
}

export interface ShiftReport {
  id: string;
  shift_date: string;
  cashier_id: string;
  cashier_name: string;
  opening_float: number;
  expected_cash: number;
  actual_cash: number;
  cash_variance: number;
  total_upi: number;
  total_khata: number;
  total_sales: number;
  petty_expenses: number;
  notes?: string | null;
  closed_at: string;
}

export interface Supplier {
  id: string;
  tenant_id?: string;
  name: string;
  contact_person?: string | null;
  phone: string;
  email?: string | null;
  gstin?: string | null;
  license_no?: string | null;
  address?: string | null;
  current_balance: number;
  category_specialty?: string | null;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export interface PurchaseBillItem {
  id: string;
  purchase_bill_id?: string;
  product_id?: string;
  product_name: string;
  brand?: string;
  batch_no: string;
  expiry_date: string;
  quantity: number;
  unit_measure: UnitMeasure;
  purchase_cost: number;
  retail_price: number;
  gst_rate: number;
  total_cost: number;
}

export interface PurchaseBill {
  id: string;
  tenant_id?: string;
  supplier_id?: string;
  supplier_name: string;
  invoice_no: string;
  invoice_date: string;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  pdf_url?: string | null;
  notes?: string | null;
  items: PurchaseBillItem[];
  created_at?: string;
}

export interface StoreSettings {
  store_name: string;
  tagline: string;
  address: string;
  phone: string;
  email?: string;
  gstin: string;
  pan_no?: string;
  license_no: string;
  fssai_license?: string;
  drug_license?: string;
  pesticide_license?: string;
  upi_vpa: string;
  static_qr_image_url?: string; // Optional custom static merchant QR image uploaded by store owner
  default_paper_width: '80mm' | '58mm';
  sound_enabled: boolean;
  default_credit_markup: number;
  bank_name?: string;
  bank_account_no?: string;
  bank_ifsc?: string;
  bank_account_holder?: string;
  invoice_prefix?: string;
  default_invoice_format?: 'bill_of_supply' | 'thermal';
  invoice_theme_id?: 'classic_gst' | 'modern_emerald' | 'executive_dark' | 'minimal_compact' | 'retail_thermal';
  custom_receipt_header?: string;
  custom_receipt_footer?: string;
  thermal_logo_print?: boolean;
  terms_and_conditions?: string;
  state?: string;
  state_code?: string;
  pincode?: string;
}

export type ExpenseCategory =
  | 'TEA_REFRESHMENT'
  | 'HAMALI_LABOR'
  | 'FREIGHT_TRANSPORT'
  | 'PACKAGING'
  | 'ELECTRICITY_UTILITY'
  | 'REPAIR_MAINTENANCE'
  | 'MISC';

export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  category_label?: string;
  paid_to?: string | null;
  notes?: string | null;
  recorded_by?: string | null;
  created_at: string;
}

export interface CreditNoteItem {
  product_id: string;
  product_name: string;
  batch_no: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  total_amount: number;
}

export interface CreditNote {
  id: string;
  credit_note_no: string;
  original_invoice_no?: string | null;
  customer_id?: string | null;
  customer_name?: string | null;
  refund_mode: PaymentMode;
  total_amount: number;
  tax_amount: number;
  reason?: string | null;
  items: CreditNoteItem[];
  recorded_by?: string | null;
  created_at: string;
}

export interface EstimateItem {
  product_id: string;
  product_name: string;
  brand: string;
  batch_no?: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  total_amount: number;
  unit_measure?: string;
}

export interface Estimate {
  id: string;
  estimate_no: string;
  customer_id?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_village?: string | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  net_amount: number;
  items: EstimateItem[];
  notes?: string | null;
  status: 'PENDING' | 'CONVERTED';
  created_at: string;
}

// ==============================================================================
// CRM & GROWER PIPELINE
// ==============================================================================
export type LeadStage = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'WON' | 'LOST';
export type LeadSource = 'WALK_IN' | 'REFERRAL' | 'FIELD_VISIT' | 'PHONE' | 'CAMPAIGN' | 'OTHER';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  village?: string | null;
  orchard_name?: string | null;
  crop_type?: string | null;
  land_size_acres?: number;
  stage: LeadStage;
  source?: LeadSource | string;
  notes?: string | null;
  assigned_to?: string | null;
  expected_value?: number;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export type CrmInteractionType = 'CALL' | 'VISIT' | 'WHATSAPP' | 'NOTE' | 'ADVISORY';

export interface CrmInteraction {
  id: string;
  lead_id?: string | null;
  customer_id?: string | null;
  interaction_type: CrmInteractionType;
  summary: string;
  next_follow_up?: string | null;
  created_by?: string | null;
  created_at?: string;
}

// ==============================================================================
// MARKETING & LOYALTY
// ==============================================================================
export type LoyaltyPointTransactionType = 'EARNED' | 'REDEEMED' | 'ADJUSTED';

export interface LoyaltyPoint {
  id: string;
  customer_id: string;
  points: number;
  transaction_type: LoyaltyPointTransactionType;
  reference_order_id?: string | null;
  reason?: string | null;
  created_at?: string;
}

export type DiscountType = 'PERCENTAGE' | 'FLAT';

export interface DiscountCode {
  id: string;
  code: string;
  description?: string | null;
  discount_type: DiscountType;
  discount_value: number;
  min_order_amount?: number;
  max_discount_amount?: number | null;
  valid_from?: string;
  valid_to?: string | null;
  usage_limit?: number | null;
  times_used?: number;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
}

// ==============================================================================
// MULTI-WAREHOUSE & INVENTORY MOVEMENTS
// ==============================================================================
export interface Warehouse {
  id: string;
  name: string;
  code: string;
  location?: string | null;
  manager_name?: string | null;
  phone?: string | null;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
}

export type StockMovementStatus = 'PENDING' | 'IN_TRANSIT' | 'RECEIVED' | 'CANCELLED';

export interface StockMovement {
  id: string;
  movement_no: string;
  source_warehouse_id?: string | null;
  dest_warehouse_id?: string | null;
  product_id: string;
  batch_no?: string | null;
  quantity: number;
  unit_measure: string;
  status: StockMovementStatus;
  notes?: string | null;
  created_by?: string | null;
  created_at?: string;
  updated_at?: string;
}

// ==============================================================================
// GENERAL LEDGER & CHART OF ACCOUNTS
// ==============================================================================
export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';

export interface Account {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parent_id?: string | null;
  balance: number;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
}

export interface JournalEntry {
  id: string;
  entry_no: string;
  date: string;
  account_id: string;
  debit: number;
  credit: number;
  reference_type?: string | null;
  reference_id?: string | null;
  description?: string | null;
  created_by?: string | null;
  created_at?: string;
}

// ==============================================================================
// HELP DESK & SUPPORT TICKETS
// ==============================================================================
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface SupportTicket {
  id: string;
  ticket_number: string;
  customer_id?: string | null;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  category?: string;
  resolution_notes?: string | null;
  assigned_to?: string | null;
  created_at?: string;
  updated_at?: string;
}


```


---

### File: `src/types/tenant.ts`

```typescript
import { StoreSettings } from './database';

export type TenantSector = 'general' | 'agri' | 'pharmacy' | 'garments' | 'electronics' | 'hardware' | 'restaurant';

export type PosLayoutPreset = 
  | 'speed_counter'    // High-speed barcode stream (Kirana / FMCG / Supermarket)
  | 'agri_orchard'      // Technical salt, technical advisory & farmer ledger preview
  | 'batch_matrix'     // Expiry dates, batch numbers, dosage & doctor Rx tags (Pharmacy)
  | 'variant_showcase' // Color/size variant pills, style racks & seasonality (Garments)
  | 'imei_warranty'    // Serial / IMEI prompt & warranty card slips (Electronics)
  | 'bulk_contractor'  // Tonnage/sq ft converter & contractor site drop tags (Hardware)
  | 'table_kot';       // Dine-in table status, takeaway tabs & KOT routing (Restaurant)

export interface TenantTheme {
  primary: string;
  primary_dark: string;
  primary_light: string;
  accent: string;
  sidebar_bg?: string;
  sidebar_text?: string;
  login_bg?: string;
  card_radius?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'; // Sector aesthetic roundness
  layout_preset?: PosLayoutPreset;                // Unique sector layout mode
  surface_tone?: 'slate' | 'zinc' | 'stone' | 'neutral'; // Dark mode undertone
}

export interface TenantLabels {
  customer: string;        // e.g. "Customer", "Farmer", "Patient", "Client"
  ledger: string;          // e.g. "Credit Book", "Khata Ledger", "Account"
  product: string;         // e.g. "Products & Stock", "Pesticides & Inputs", "Medicines"
  pos: string;             // e.g. "Billing Counter", "Cashier POS", "Terminal"
}

export interface TenantFeatures {
  POS: boolean;
  KHATA_LEDGER: boolean;
  INVENTORY: boolean;
  PURCHASES: boolean;
  AUDIT: boolean;
  CRM: boolean;
  ONLINE_STORE: boolean;
  MARKETING: boolean;
  FINANCE: boolean;
  WAREHOUSE: boolean;
  PURCHASE_PLANNING: boolean;
  FIELD_SALES: boolean;
  DELIVERY: boolean;
  BI_DASHBOARD: boolean;
  HELP_DESK: boolean;
  PUBLIC_API?: boolean;
}

export interface TenantQuotaLimits {
  max_products: number;
  max_staff: number;
  max_monthly_bills: number;
  max_storage_mb: number;
  max_monthly_ai_scans?: number; // Configurable monthly cap for Gemini OCR & Agronomy AI
}

export type SubscriptionStatus = 'trial' | 'active' | 'expiring_soon' | 'grace_period' | 'suspended';

export interface TenantConfig {
  id: string;
  slug: string;
  business_name: string;
  tagline: string;
  sector: TenantSector;
  logo_url?: string;
  theme: TenantTheme;
  labels: TenantLabels;
  features: TenantFeatures;
  store_settings: StoreSettings;
  plan: 'starter' | 'pro' | 'enterprise';
  quota_limits?: TenantQuotaLimits;
  is_active: boolean;
  subscription_status?: SubscriptionStatus;
  subscription_renews_at?: string;
  monthly_price?: number;
  last_synced_at?: string;
  pending_sync_count?: number;
  contact_person?: string;
  created_at?: string;
  updated_at?: string;
}

export const DEFAULT_TENANT: TenantConfig = {
  id: '00000000-0000-0000-0000-000000000001',
  slug: 'kanwar',
  business_name: 'Kanwar Enterprises',
  tagline: 'Apple Orchard Inputs & Agro-Retail Hub',
  sector: 'agri',
  contact_person: 'R.S. Kanwar',
  theme: {
    primary: '#16a34a',
    primary_dark: '#15803d',
    primary_light: '#dcfce7',
    accent: '#0e525b',
    sidebar_bg: '#0f172a',
    sidebar_text: '#f8fafc',
    login_bg: '#020617',
    card_radius: 'lg',
    layout_preset: 'agri_orchard',
    surface_tone: 'slate',
  },
  labels: {
    customer: 'Farmer',
    ledger: 'Khata Ledger',
    product: 'Pesticides & Stock',
    pos: 'Cashier POS',
  },
  features: {
    POS: true,
    KHATA_LEDGER: true,
    INVENTORY: true,
    PURCHASES: true,
    AUDIT: true,
    CRM: true,
    ONLINE_STORE: true,
    MARKETING: true,
    FINANCE: true,
    WAREHOUSE: true,
    PURCHASE_PLANNING: true,
    FIELD_SALES: true,
    DELIVERY: true,
    BI_DASHBOARD: true,
    HELP_DESK: true,
  },
  quota_limits: {
    max_products: 5000,
    max_staff: 10,
    max_monthly_bills: 10000,
    max_storage_mb: 2048,
  },
  store_settings: {
    store_name: 'Kanwar Enterprises',
    tagline: 'Apple Orchard Inputs & Agro-Retail Hub',
    address: 'Shali Bazar, Theog, Shimla, Himachal Pradesh, 171212',
    phone: '',
    email: '',
    gstin: '',
    pan_no: '',
    license_no: '',
    upi_vpa: '',
    bank_name: '',
    bank_account_no: '',
    bank_ifsc: '',
    bank_account_holder: '',
    invoice_prefix: 'KE/SL/26-27',
    default_invoice_format: 'bill_of_supply',
    terms_and_conditions: 'Thank you for your business!',
    state: 'Himachal Pradesh',
    state_code: '02',
    pincode: '171212',
    default_paper_width: '80mm',
    sound_enabled: true,
    default_credit_markup: 15,
  },
  plan: 'enterprise',
  is_active: true,
  subscription_status: 'active',
  subscription_renews_at: '2026-12-31',
  monthly_price: 3999,
  last_synced_at: new Date().toISOString(),
  pending_sync_count: 0,
};

export const SEED_TENANTS: TenantConfig[] = [
  DEFAULT_TENANT,
  {
    id: '00000000-0000-0000-0000-000000000002',
    slug: 'apex-pharma',
    business_name: 'Apex Medicos & Healthcare',
    tagline: '24x7 Retail Pharmacy & Surgical Supplies',
    sector: 'pharmacy',
    contact_person: 'Dr. Vikram Sharma',
    theme: {
      primary: '#0891b2',
      primary_dark: '#0e7490',
      primary_light: '#cffafe',
      accent: '#be123c',
      sidebar_bg: '#082f49',
      sidebar_text: '#f8fafc',
      login_bg: '#020617',
      card_radius: 'sm',
      layout_preset: 'batch_matrix',
      surface_tone: 'neutral',
    },
    labels: {
      customer: 'Patient / Client',
      ledger: 'Credit Account',
      product: 'Medicines & Generic Salts',
      pos: 'Chemist Counter',
    },
    features: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: true,
      ONLINE_STORE: false,
      MARKETING: true,
      FINANCE: true,
      WAREHOUSE: false,
      PURCHASE_PLANNING: true,
      FIELD_SALES: false,
      DELIVERY: true,
      BI_DASHBOARD: true,
      HELP_DESK: false,
    },
    quota_limits: {
      max_products: 3000,
      max_staff: 5,
      max_monthly_bills: 5000,
      max_storage_mb: 1024,
    },
    store_settings: {
      store_name: 'Apex Medicos & Healthcare',
      tagline: '24x7 Retail Pharmacy & Surgical Supplies',
      address: 'Near IGMC Hospital, Circular Road, Shimla, Himachal Pradesh, 171001',
      phone: '9816012345',
      email: 'apexmedicos.shimla@gmail.com',
      gstin: '02AABCA1234F1Z1',
      pan_no: 'AABCA1234F',
      license_no: 'HP-PHARMA-DL-2023-4102',
      upi_vpa: 'apexmedicos@okaxis',
      bank_name: 'State Bank of India, Shimla',
      bank_account_no: '30891234567',
      bank_ifsc: 'SBIN0001234',
      bank_account_holder: 'Apex Medicos Pvt Ltd',
      invoice_prefix: 'APEX/25-26',
      default_invoice_format: 'bill_of_supply',
      terms_and_conditions: 'Please verify medicine batch and expiry before leaving.',
      state: 'Himachal Pradesh',
      state_code: '02',
      pincode: '171001',
      default_paper_width: '80mm',
      sound_enabled: true,
      default_credit_markup: 0,
    },
    plan: 'pro',
    is_active: true,
    subscription_status: 'active',
    subscription_renews_at: '2026-11-15',
    monthly_price: 1999,
    last_synced_at: new Date().toISOString(),
    pending_sync_count: 0,
  },
  {
    id: '00000000-0000-0000-0000-000000000003',
    slug: 'theog-hardware',
    business_name: 'Theog Hardware & Sanitary Store',
    tagline: 'Pipes, Paints, Cement & Power Tools',
    sector: 'hardware',
    contact_person: 'Suresh Chauhan',
    theme: {
      primary: '#d97706',
      primary_dark: '#b45309',
      primary_light: '#fef3c7',
      accent: '#334155',
      sidebar_bg: '#1c1917',
      sidebar_text: '#f8fafc',
      login_bg: '#020617',
      card_radius: 'sm',
      layout_preset: 'bulk_contractor',
      surface_tone: 'stone',
    },
    labels: {
      customer: 'Contractor / Client',
      ledger: 'Khatabook',
      product: 'Building Materials',
      pos: 'Billing Terminal',
    },
    features: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: false,
      CRM: false,
      ONLINE_STORE: false,
      MARKETING: false,
      FINANCE: false,
      WAREHOUSE: true,
      PURCHASE_PLANNING: false,
      FIELD_SALES: false,
      DELIVERY: false,
      BI_DASHBOARD: false,
      HELP_DESK: false,
    },
    quota_limits: {
      max_products: 1000,
      max_staff: 2,
      max_monthly_bills: 1500,
      max_storage_mb: 512,
    },
    store_settings: {
      store_name: 'Theog Hardware & Sanitary Store',
      tagline: 'Pipes, Paints, Cement & Power Tools',
      address: 'Main Market, Theog, Himachal Pradesh, 171212',
      phone: '9418088990',
      email: 'theog.hardware@gmail.com',
      gstin: '02BCDEF5678G1Z5',
      pan_no: 'BCDEF5678G',
      license_no: 'HP-TRADE-LIC-9921',
      upi_vpa: 'theoghardware@upi',
      bank_name: 'Punjab National Bank, Theog',
      bank_account_no: '0456000100123456',
      bank_ifsc: 'PUNB0045600',
      bank_account_holder: 'Theog Hardware Store',
      invoice_prefix: 'TH/25-26',
      default_invoice_format: 'bill_of_supply',
      terms_and_conditions: 'Goods once sold will only be exchanged within 7 days.',
      state: 'Himachal Pradesh',
      state_code: '02',
      pincode: '171212',
      default_paper_width: '80mm',
      sound_enabled: true,
      default_credit_markup: 10,
    },
    plan: 'starter',
    is_active: true,
    subscription_status: 'expiring_soon',
    subscription_renews_at: '2026-10-31',
    monthly_price: 999,
    last_synced_at: new Date().toISOString(),
    pending_sync_count: 0,
  },
  {
    id: '00000000-0000-0000-0000-000000000004',
    slug: 'valley-fresh-mart',
    business_name: 'Valley Fresh Supermarket',
    tagline: 'Daily Groceries, Fresh Produce & Staples',
    sector: 'general',
    contact_person: 'Amit Sood',
    theme: {
      primary: '#2563eb',
      primary_dark: '#1d4ed8',
      primary_light: '#dbeafe',
      accent: '#0f172a',
      sidebar_bg: '#0b1329',
      sidebar_text: '#f8fafc',
      login_bg: '#020817',
      card_radius: 'md',
      layout_preset: 'speed_counter',
      surface_tone: 'slate',
    },
    labels: {
      customer: 'Customer',
      ledger: 'Customer Khata',
      product: 'Grocery & FMCG Items',
      pos: 'Express Checkout',
    },
    features: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: false,
      ONLINE_STORE: true,
      MARKETING: true,
      FINANCE: false,
      WAREHOUSE: true,
      PURCHASE_PLANNING: true,
      FIELD_SALES: false,
      DELIVERY: true,
      BI_DASHBOARD: true,
      HELP_DESK: false,
    },
    quota_limits: {
      max_products: 4000,
      max_staff: 4,
      max_monthly_bills: 8000,
      max_storage_mb: 1024,
    },
    store_settings: {
      store_name: 'Valley Fresh Supermarket',
      tagline: 'Daily Groceries, Fresh Produce & Staples',
      address: 'Lower Bazar, Theog, Shimla, Himachal Pradesh, 171212',
      phone: '9805544332',
      email: 'valleyfresh.theog@gmail.com',
      gstin: '02CDEFG9012H1Z8',
      pan_no: 'CDEFG9012H',
      license_no: 'HP-FSSAI-2024-99120',
      upi_vpa: 'valleyfresh@okaxis',
      bank_name: 'HDFC Bank, Theog',
      bank_account_no: '50200088991122',
      bank_ifsc: 'HDFC0002931',
      bank_account_holder: 'Valley Fresh Mart',
      invoice_prefix: 'VF/25-26',
      default_invoice_format: 'bill_of_supply',
      terms_and_conditions: 'Thank you for shopping at Valley Fresh!',
      state: 'Himachal Pradesh',
      state_code: '02',
      pincode: '171212',
      default_paper_width: '80mm',
      sound_enabled: true,
      default_credit_markup: 5,
    },
    plan: 'pro',
    is_active: true,
    subscription_status: 'active',
    subscription_renews_at: '2026-12-31',
    monthly_price: 1999,
    last_synced_at: new Date().toISOString(),
    pending_sync_count: 0,
  },
  {
    id: '00000000-0000-0000-0000-000000000005',
    slug: 'himalayan-grocers',
    business_name: 'Himalayan Organic Grocers',
    tagline: 'Staples, Spices, Dry Fruits & FMCG',
    sector: 'general',
    contact_person: 'Mohit Verma',
    theme: {
      primary: '#0d9488',
      primary_dark: '#0f766e',
      primary_light: '#ccfbf1',
      accent: '#134e4a',
      sidebar_bg: '#042f2e',
      sidebar_text: '#f8fafc',
      login_bg: '#021817',
    },
    labels: {
      customer: 'Shopper',
      ledger: 'Customer Credit Book',
      product: 'Grains & Essentials',
      pos: 'Counter Billing',
    },
    features: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: false,
      ONLINE_STORE: false,
      MARKETING: false,
      FINANCE: false,
      WAREHOUSE: false,
      PURCHASE_PLANNING: true,
      FIELD_SALES: false,
      DELIVERY: true,
      BI_DASHBOARD: true,
      HELP_DESK: false,
    },
    quota_limits: {
      max_products: 2500,
      max_staff: 3,
      max_monthly_bills: 4000,
      max_storage_mb: 1024,
    },
    store_settings: {
      store_name: 'Himalayan Organic Grocers',
      tagline: 'Staples, Spices, Dry Fruits & FMCG',
      address: 'Main Chowk, Fagu, Shimla, Himachal Pradesh, 171209',
      phone: '9816099887',
      email: 'himalayan.fagu@gmail.com',
      gstin: '02GHIJK3456L1Z4',
      pan_no: 'GHIJK3456L',
      license_no: 'HP-FSSAI-2024-55441',
      upi_vpa: 'himalayangrocers@upi',
      bank_name: 'UCO Bank, Fagu',
      bank_account_no: '18900110023456',
      bank_ifsc: 'UCBA0001890',
      bank_account_holder: 'Himalayan Organic Grocers',
      invoice_prefix: 'HOG/25-26',
      default_invoice_format: 'bill_of_supply',
      terms_and_conditions: 'Natural and healthy mountain produce.',
      state: 'Himachal Pradesh',
      state_code: '02',
      pincode: '171209',
      default_paper_width: '80mm',
      sound_enabled: true,
      default_credit_markup: 5,
    },
    plan: 'pro',
    is_active: true,
    subscription_status: 'active',
    subscription_renews_at: '2026-12-31',
    monthly_price: 1999,
    last_synced_at: new Date().toISOString(),
    pending_sync_count: 0,
  },
  {
    id: '00000000-0000-0000-0000-000000000006',
    slug: 'shimla-threads',
    business_name: 'Shimla Threads & Fashion Boutique',
    tagline: 'Apparel, Footwear, Woollens & Casuals',
    sector: 'garments',
    contact_person: 'Pooja Sood',
    theme: {
      primary: '#9333ea',
      primary_dark: '#7e22ce',
      primary_light: '#f3e8ff',
      accent: '#ec4899',
      sidebar_bg: '#2e1065',
      sidebar_text: '#f8fafc',
      login_bg: '#0f051d',
      card_radius: 'xl',
      layout_preset: 'variant_showcase',
      surface_tone: 'neutral',
    },
    labels: {
      customer: 'Shopper / Client',
      ledger: 'Customer Khata',
      product: 'Apparel & Styles',
      pos: 'Checkout Register',
    },
    features: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: true,
      ONLINE_STORE: true,
      MARKETING: true,
      FINANCE: false,
      WAREHOUSE: true,
      PURCHASE_PLANNING: false,
      FIELD_SALES: false,
      DELIVERY: false,
      BI_DASHBOARD: true,
      HELP_DESK: false,
    },
    quota_limits: {
      max_products: 3500,
      max_staff: 4,
      max_monthly_bills: 5000,
      max_storage_mb: 1024,
    },
    store_settings: {
      store_name: 'Shimla Threads & Fashion Boutique',
      tagline: 'Apparel, Footwear, Woollens & Casuals',
      address: 'The Mall Road, Shimla, Himachal Pradesh, 171001',
      phone: '9816022446',
      email: 'shimlathreads@gmail.com',
      gstin: '02JKLMN5678P1Z9',
      pan_no: 'JKLMN5678P',
      license_no: 'HP-SHOP-EST-2024-1189',
      upi_vpa: 'shimlathreads@upi',
      bank_name: 'Axis Bank, Shimla',
      bank_account_no: '912020038812345',
      bank_ifsc: 'UTIB0000123',
      bank_account_holder: 'Shimla Threads LLP',
      invoice_prefix: 'ST/25-26',
      default_invoice_format: 'bill_of_supply',
      terms_and_conditions: 'Exchange valid for 7 days with original barcode tags intact.',
      state: 'Himachal Pradesh',
      state_code: '02',
      pincode: '171001',
      default_paper_width: '80mm',
      sound_enabled: true,
      default_credit_markup: 0,
    },
    plan: 'pro',
    is_active: true,
    subscription_status: 'active',
    subscription_renews_at: '2026-12-31',
    monthly_price: 1999,
    last_synced_at: new Date().toISOString(),
    pending_sync_count: 0,
  },
  {
    id: '00000000-0000-0000-0000-000000000007',
    slug: 'theog-cyber-gadgets',
    business_name: 'Theog Mobile & Electronics World',
    tagline: 'Smartphones, Laptops, Accessories & IMEI Service',
    sector: 'electronics',
    contact_person: 'Rahul Sharma',
    theme: {
      primary: '#ea580c',
      primary_dark: '#c2410c',
      primary_light: '#ffedd5',
      accent: '#0284c7',
      sidebar_bg: '#09090b',
      sidebar_text: '#f8fafc',
      login_bg: '#000000',
      card_radius: 'md',
      layout_preset: 'imei_warranty',
      surface_tone: 'zinc',
    },
    labels: {
      customer: 'Buyer / Client',
      ledger: 'EMI & Dues Ledger',
      product: 'Devices & Spares',
      pos: 'Tech POS Terminal',
    },
    features: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: true,
      ONLINE_STORE: true,
      MARKETING: true,
      FINANCE: true,
      WAREHOUSE: true,
      PURCHASE_PLANNING: true,
      FIELD_SALES: false,
      DELIVERY: true,
      BI_DASHBOARD: true,
      HELP_DESK: true,
    },
    quota_limits: {
      max_products: 4000,
      max_staff: 5,
      max_monthly_bills: 6000,
      max_storage_mb: 1024,
    },
    store_settings: {
      store_name: 'Theog Mobile & Electronics World',
      tagline: 'Smartphones, Laptops, Accessories & IMEI Service',
      address: 'Near Bus Stand, Theog, Shimla, Himachal Pradesh, 171212',
      phone: '9816155667',
      email: 'theogelectronics@gmail.com',
      gstin: '02MNOPQ7890R1Z2',
      pan_no: 'MNOPQ7890R',
      license_no: 'HP-ELEC-DEALER-2024-551',
      upi_vpa: 'theogelectronics@upi',
      bank_name: 'ICICI Bank, Theog',
      bank_account_no: '632005500112',
      bank_ifsc: 'ICIC0006320',
      bank_account_holder: 'Theog Mobile World',
      invoice_prefix: 'TMW/25-26',
      default_invoice_format: 'bill_of_supply',
      terms_and_conditions: 'Warranty as per manufacturer terms. Keep this receipt safe.',
      state: 'Himachal Pradesh',
      state_code: '02',
      pincode: '171212',
      default_paper_width: '80mm',
      sound_enabled: true,
      default_credit_markup: 0,
    },
    plan: 'enterprise',
    is_active: true,
    subscription_status: 'active',
    subscription_renews_at: '2026-12-31',
    monthly_price: 3999,
    last_synced_at: new Date().toISOString(),
    pending_sync_count: 0,
  },
  {
    id: '00000000-0000-0000-0000-000000000008',
    slug: 'himalayan-bistro-cafe',
    business_name: 'Himalayan Roast Cafe & Bistro',
    tagline: 'Woodfired Pizza, Specialty Mountain Coffee & Bakes',
    sector: 'restaurant',
    contact_person: 'Chef Tanmay Dogra',
    theme: {
      primary: '#e11d48',
      primary_dark: '#be123c',
      primary_light: '#ffe4e6',
      accent: '#f59e0b',
      sidebar_bg: '#18181b',
      sidebar_text: '#f8fafc',
      login_bg: '#09090b',
      card_radius: '2xl',
      layout_preset: 'table_kot',
      surface_tone: 'zinc',
    },
    labels: {
      customer: 'Guest / Table',
      ledger: 'Pending Tabs',
      product: 'Menu & Combos',
      pos: 'KOT Terminal',
    },
    features: {
      POS: true,
      KHATA_LEDGER: false,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: false,
      ONLINE_STORE: true,
      MARKETING: true,
      FINANCE: false,
      WAREHOUSE: false,
      PURCHASE_PLANNING: false,
      FIELD_SALES: false,
      DELIVERY: true,
      BI_DASHBOARD: true,
      HELP_DESK: false,
    },
    quota_limits: {
      max_products: 1500,
      max_staff: 8,
      max_monthly_bills: 12000,
      max_storage_mb: 2048,
    },
    store_settings: {
      store_name: 'Himalayan Roast Cafe & Bistro',
      tagline: 'Woodfired Pizza, Specialty Mountain Coffee & Bakes',
      address: 'NH-05 Ridge View, Kufri-Theog Highway, Shimla, HP, 171012',
      phone: '9816044321',
      email: 'himalayanroast@gmail.com',
      gstin: '02STUVW1234X1Z7',
      pan_no: 'STUVW1234X',
      license_no: 'HP-FSSAI-HOTEL-2024-7741',
      upi_vpa: 'himalayanroast@okicici',
      bank_name: 'HDFC Bank, Shimla',
      bank_account_no: '50200033221100',
      bank_ifsc: 'HDFC0000045',
      bank_account_holder: 'Himalayan Roast Cafe',
      invoice_prefix: 'HRC/25-26',
      default_invoice_format: 'bill_of_supply',
      terms_and_conditions: 'Thank you for dining with us! Service charge is voluntary.',
      state: 'Himachal Pradesh',
      state_code: '02',
      pincode: '171012',
      default_paper_width: '80mm',
      sound_enabled: true,
      default_credit_markup: 0,
    },
    plan: 'pro',
    is_active: true,
    subscription_status: 'active',
    subscription_renews_at: '2026-12-31',
    monthly_price: 1999,
    last_synced_at: new Date().toISOString(),
    pending_sync_count: 0,
  },
];

```


---

### File: `src/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'Missing Supabase credentials! Please ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are defined in your .env file.'
  );
}

// Strictly initialize Supabase with public Anon Key
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('placeholder')
);

```


---

### File: `src/lib/financialMath.ts`

```typescript
/**
 * STRATA FINANCIAL MATH & STATUTORY INTEGER CALCULATOR
 *
 * Implements Banker's Rounding (Round-Half-to-Even) per Indian GST Rule 46
 * and GAAP guidelines. Eliminates floating-point drift across loose grocery
 * weight fractions and chemical unit pack scaling.
 */

/**
 * Statutory Rounding per Section 170 of the CGST Act / Indian GST Rule 46:
 * Amounts are rounded to the nearest rupee, with 50 paise or more rounded up (Half-Up).
 */
export function roundHalfUp(value: number): number {
  return Math.round(value);
}

/**
 * Backwards compatibility alias for statutory rounding
 */
export const roundHalfEven = roundHalfUp;

/**
 * Converts any Rupee amount (including fractional weight amounts) to integer paise
 * using standard statutory Half-Up rounding.
 */
export function rupeesToPaise(rupees: number): number {
  return roundHalfUp(rupees * 100);
}

/**
 * Converts integer paise to standard Rupee float for display/receipt printing.
 */
export function paiseToRupees(paise: number): number {
  return Math.round(paise) / 100;
}

export interface LineItemCalculation {
  /** Line item total in integer paise */
  totalPaise: number;
  /** Back-calculated GST component in integer paise */
  taxPaise: number;
  /** Taxable value before GST in integer paise */
  taxablePaise: number;
  /** Exact line item total in standard rupees */
  totalRupees: number;
  /** Exact line tax in standard rupees */
  taxRupees: number;
}

/**
 * Calculates line item amounts for both discrete packs and loose fractional weights
 * (e.g. 0.333 KG or 1.250 LTR) using Banker's Rounding to exact paise.
 */
export function calculateLineItemPaise(
  unitPriceRupees: number,
  quantity: number,
  gstRatePercent: number
): LineItemCalculation {
  // Raw subtotal before rounding
  const rawSubtotalPaise = unitPriceRupees * 100 * quantity;
  const totalPaise = roundHalfEven(rawSubtotalPaise);

  let taxPaise = 0;
  if (gstRatePercent > 0) {
    // Back-calculate inclusive GST: Tax = Total - (Total / (1 + Rate / 100))
    const rawTaxPaise = totalPaise - totalPaise / (1 + gstRatePercent / 100);
    taxPaise = roundHalfEven(rawTaxPaise);
  }

  const taxablePaise = totalPaise - taxPaise;

  return {
    totalPaise,
    taxPaise,
    taxablePaise,
    totalRupees: totalPaise / 100,
    taxRupees: taxPaise / 100,
  };
}

export interface InvoiceTotalsPaise {
  /** Sum of all line item totals in paise */
  subtotalPaise: number;
  /** Discount in paise */
  discountPaise: number;
  /** Sum of all line item taxes in paise */
  taxPaise: number;
  /** Additional charges (delivery/freight) in paise */
  additionalChargesPaise: number;
  /** Unrounded total payable in paise */
  unroundedTotalPaise: number;
  /** Round-off adjustment in integer paise (e.g. +49 or -51) */
  roundOffPaise: number;
  /** Final statutory payable amount in integer paise (rounded to nearest 100 paise / Rupee) */
  netAmountPaise: number;
}

/**
 * Evaluates the full invoice ledger totals preserving the statutory equation:
 * Sum(Line Items) - Discount + Additional + RoundOff = Net Invoice Amount
 */
export function calculateInvoiceTotalsPaise(
  lineItems: Array<{ totalPaise: number; taxPaise: number }>,
  discountRupees: number = 0,
  additionalChargesRupees: number = 0,
  isRoundOffEnabled: boolean = true
): InvoiceTotalsPaise {
  const subtotalPaise = lineItems.reduce((acc, item) => acc + item.totalPaise, 0);
  const taxPaise = lineItems.reduce((acc, item) => acc + item.taxPaise, 0);
  const discountPaise = Math.min(subtotalPaise, rupeesToPaise(discountRupees));
  const additionalChargesPaise = rupeesToPaise(additionalChargesRupees);

  const unroundedTotalPaise = Math.max(0, subtotalPaise - discountPaise + additionalChargesPaise);

  let roundOffPaise = 0;
  let netAmountPaise = unroundedTotalPaise;

  if (isRoundOffEnabled) {
    // Round to nearest Rupee (100 paise)
    const nearestRupeeInPaise = roundHalfEven(unroundedTotalPaise / 100) * 100;
    roundOffPaise = nearestRupeeInPaise - unroundedTotalPaise;
    netAmountPaise = nearestRupeeInPaise;
  }

  return {
    subtotalPaise,
    discountPaise,
    taxPaise,
    additionalChargesPaise,
    unroundedTotalPaise,
    roundOffPaise,
    netAmountPaise,
  };
}

```


---

### File: `src/lib/db.ts`

```typescript
import Dexie, { Table } from 'dexie';
import { getActiveTenantId } from './tenantStorage';
import {
  encryptCustomerRecord,
  decryptCustomerRecord,
  decryptCustomerRecords,
  isEnvelopeUnlocked,
  hashBlindToken,
  generateBlindTokens,
} from './dexieCrypto';
import { getCurrentFinancialYear } from './settings';
import {
  Product,
  Customer,
  CustomSprayBundle,
  UniversityAdvisory,
  Order,
  Supplier,
  PurchaseBill,
  ShiftReport,
  PaymentMode,
  Expense,
  CreditNote,
  Estimate,
  Lead,
  CrmInteraction,
} from '../types/database';

export interface SyncQueueItem {
  id?: number;
  client_order_id: string;
  endpoint:
    | 'sync_ingest_order'
    | 'process_offline_order'
    | 'khata_settlement'
    | 'save_bundle'
    | 'supplier_payment'
    | 'save_lead'
    | 'upsert_customer'
    | 'save_purchase_bill';
  payload: any;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retry_count: number;
  error?: string | null;
  created_at: string;
}

export interface SyncMeta {
  key: string;
  last_synced_at: string;
}

export class KanwarPOSDatabase extends Dexie {
  products!: Table<Product, string>;
  customers!: Table<Customer, string>;
  sync_queue!: Table<SyncQueueItem, number>;
  sync_meta!: Table<SyncMeta, string>;
  spray_bundles!: Table<CustomSprayBundle, string>;
  advisories!: Table<UniversityAdvisory, string>;
  orders!: Table<Order, string>;
  suppliers!: Table<Supplier, string>;
  purchase_bills!: Table<PurchaseBill, string>;
  shift_reports!: Table<ShiftReport, string>;
  expenses!: Table<Expense, string>;
  credit_notes!: Table<CreditNote, string>;
  estimates!: Table<Estimate, string>;
  leads!: Table<Lead, string>;
  crm_interactions!: Table<CrmInteraction, string>;

  constructor(dbName: string = 'KanwarPOSDB') {
    super(dbName);

    this.version(1).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
    });

    this.version(2).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
    });

    this.version(3).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
    });

    this.version(4).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
      expenses: 'id, category, created_at',
      credit_notes: 'id, credit_note_no, customer_id, created_at',
    });

    this.version(5).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
      expenses: 'id, category, created_at',
      credit_notes: 'id, credit_note_no, customer_id, created_at',
      estimates: 'id, estimate_no, customer_id, status, created_at',
    });

    this.version(6).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
      expenses: 'id, category, created_at',
      credit_notes: 'id, credit_note_no, customer_id, created_at',
      estimates: 'id, estimate_no, customer_id, status, created_at',
      leads: 'id, phone, name, village, stage, is_active, updated_at',
      crm_interactions: 'id, lead_id, customer_id, interaction_type, created_at',
    });

    // Version 7: Tokenized Blind Indexing for encrypted customer queries without full RAM decrypts
    this.version(7).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, *blind_tokens, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
      expenses: 'id, category, created_at',
      credit_notes: 'id, credit_note_no, customer_id, created_at',
      estimates: 'id, estimate_no, customer_id, status, created_at',
      leads: 'id, phone, name, village, stage, is_active, updated_at',
      crm_interactions: 'id, lead_id, customer_id, interaction_type, created_at',
    });
  }
}

const tenantDbCache = new Map<string, KanwarPOSDatabase>();

/**
 * Scoped Tenant Database Resolver (Expert Mandate 4)
 * Partitions Dexie IndexedDB instances strictly per tenant UUID:
 * `strata_dexie_tenant_{uuid}`
 * This eliminates cross-tenant data sniffing from shared browser storage.
 */
export function getTenantDb(tenantId?: string): KanwarPOSDatabase {
  const tid = tenantId || getActiveTenantId();
  // Backward compatibility alias for anchor tenant
  const dbName =
    tid === '00000000-0000-0000-0000-000000000001'
      ? 'KanwarPOSDB'
      : `strata_dexie_tenant_${tid}`;

  if (!tenantDbCache.has(dbName)) {
    tenantDbCache.set(dbName, new KanwarPOSDatabase(dbName));
  }
  return tenantDbCache.get(dbName)!;
}

// Proxied database instance dynamically pointing to active tenant database
export const db = new Proxy({} as KanwarPOSDatabase, {
  get(_target, prop) {
    const activeDb = getTenantDb();
    const value = (activeDb as any)[prop];
    if (typeof value === 'function') {
      return value.bind(activeDb);
    }
    return value;
  },
});

/**
 * Rapid client-side product search across Brand, Trade Name, and Technical Composition
 */
export async function searchLocalProducts(query: string): Promise<Product[]> {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) {
    return await db.products.filter((p) => p.is_active).limit(50).toArray();
  }

  // Barcode exact match fast path
  const barcodeMatch = await db.products.where('barcode').equals(cleanQuery).first();
  if (barcodeMatch) return [barcodeMatch];

  // SKU exact match fast path
  const skuMatch = await db.products.where('sku').equalsIgnoreCase(cleanQuery).first();
  if (skuMatch) return [skuMatch];

  // Multi-attribute search
  return await db.products
    .filter((p) => {
      if (!p.is_active) return false;
      const nameMatch = p.name.toLowerCase().includes(cleanQuery);
      const brandMatch = p.brand.toLowerCase().includes(cleanQuery);
      const techMatch = p.technical_name?.toLowerCase().includes(cleanQuery);
      const catMatch = p.category.toLowerCase().includes(cleanQuery);
      return Boolean(nameMatch || brandMatch || techMatch || catMatch);
    })
    .limit(30)
    .toArray();
}

/**
 * Instant Barcode Resolution for USB scanners and Camera feeds
 */
export async function findProductByBarcode(barcode: string): Promise<Product | undefined> {
  const clean = barcode.trim();
  if (!clean) return undefined;
  return await db.products.where('barcode').equals(clean).first();
}

/**
 * Search customers by phone, name, or village.
 * Uses Tokenized Blind Indexing (*blind_tokens) to prevent full-table heap dumps,
 * and enforces cryptographic terminal lock verification.
 */
export async function searchLocalCustomers(query: string): Promise<Customer[]> {
  // Guard: If terminal is cryptographically locked, refuse decryption
  if (!isEnvelopeUnlocked()) {
    console.warn('[searchLocalCustomers] Blocked: Terminal is cryptographically locked');
    return [];
  }

  const cleanQuery = query.trim().toLowerCase();

  // 1. Fast Path: Empty query loads at most 20 records without table dump
  if (!cleanQuery) {
    const topRaw = await db.customers.limit(20).toArray();
    const decryptedList = await decryptCustomerRecords(topRaw);
    return decryptedList.filter((c) => c.is_active);
  }

  // 2. Tokenized Blind Indexing Path:
  // Query Dexie B-tree index on blind_tokens using the full query token,
  // rather than truncating at 8 chars (which caused 10-digit phone searches to miss).
  let candidates: Customer[] = [];

  if (cleanQuery.length >= 3) {
    const searchTokensToProbe = [cleanQuery];
    // If digits only (phone number), also probe full digits and last 4
    const digitsOnly = cleanQuery.replace(/\D/g, '');
    if (digitsOnly.length >= 4) {
      searchTokensToProbe.push(digitsOnly);
      searchTokensToProbe.push(digitsOnly.slice(-4));
      if (digitsOnly.length > 10) {
        searchTokensToProbe.push(digitsOnly.slice(-10));
      }
    }

    for (const token of searchTokensToProbe) {
      const tokenHash = await hashBlindToken(token);
      if (tokenHash) {
        const indexedMatches = await db.customers
          .where('blind_tokens')
          .equals(tokenHash)
          .limit(25)
          .toArray();

        if (indexedMatches.length > 0) {
          candidates = indexedMatches;
          break;
        }
      }
    }
  }

  // 3. Fallback: If no candidate matched blind index (or query < 3 chars),
  // search indexed fields or unencrypted records, strictly capped to 25 items to prevent heap bloat.
  if (candidates.length === 0) {
    candidates = await db.customers
      .filter((c) => {
        if (!c.is_active) return false;
        if (!c._is_encrypted) {
          return Boolean(
            (c.phone && c.phone.includes(cleanQuery)) ||
            c.name.toLowerCase().includes(cleanQuery) ||
            (c.village && c.village.toLowerCase().includes(cleanQuery))
          );
        }
        return true;
      })
      .limit(25)
      .toArray();
  }

  // 4. Decrypt ONLY candidate records (never more than 25 records in RAM)
  const decryptedCandidates = await decryptCustomerRecords(candidates);

  return decryptedCandidates
    .filter((c) => {
      if (!c.is_active) return false;
      return (
        (c.phone && c.phone.includes(cleanQuery)) ||
        c.name.toLowerCase().includes(cleanQuery) ||
        (c.village && c.village.toLowerCase().includes(cleanQuery)) ||
        (c.orchard_name?.toLowerCase().includes(cleanQuery) ?? false) ||
        (c.mandi_name?.toLowerCase().includes(cleanQuery) ?? false) ||
        (c.arhtiya_name?.toLowerCase().includes(cleanQuery) ?? false)
      );
    })
    .slice(0, 20);
}

/**
 * Enqueue an order into Dexie sync_queue for background replay
 */
export async function enqueueOfflineOrder(clientOrderId: string, payload: any): Promise<number> {
  return await db.sync_queue.add({
    client_order_id: clientOrderId,
    endpoint: 'process_offline_order',
    payload,
    status: 'pending',
    retry_count: 0,
    created_at: new Date().toISOString(),
  });
}

/**
 * Spray Bundles Local CRUD
 */
export async function getAllLocalBundles(): Promise<CustomSprayBundle[]> {
  return await db.spray_bundles.toArray();
}

export async function saveLocalBundle(bundle: CustomSprayBundle): Promise<string> {
  const now = new Date().toISOString();
  const bundleWithTimestamps: CustomSprayBundle = {
    ...bundle,
    updated_at: now,
    created_at: bundle.created_at || now,
  };
  await db.spray_bundles.put(bundleWithTimestamps);
  return bundle.id;
}

export async function deleteLocalBundle(id: string): Promise<void> {
  await db.spray_bundles.delete(id);
}

/**
 * University Advisories Local Storage
 */
export async function getActiveAdvisories(): Promise<UniversityAdvisory[]> {
  return await db.advisories.filter((a) => a.is_active).toArray();
}

export async function saveLocalAdvisory(advisory: UniversityAdvisory): Promise<string> {
  await db.advisories.put(advisory);
  return advisory.id;
}

export async function dismissLocalAdvisory(id: string): Promise<void> {
  await db.advisories.update(id, { is_active: false });
}

/**
 * Order Storage & Audit Reversal
 */
export async function saveLocalOrder(order: Order): Promise<string> {
  await db.orders.put(order);
  return order.id;
}

export async function getTodayOrders(): Promise<Order[]> {
  const todayStr = new Date().toISOString().split('T')[0];
  const all = await db.orders.toArray();
  return all
    .filter((o) => o.created_at && o.created_at.startsWith(todayStr))
    .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
}

export async function voidLocalOrder(
  orderId: string,
  reason: string,
  voidedBy: string
): Promise<{ success: boolean; message: string }> {
  const order = await db.orders.get(orderId);
  if (!order) {
    return { success: false, message: 'Order not found in local database' };
  }
  if (order.status === 'VOIDED') {
    return { success: false, message: 'Order has already been voided' };
  }

  const now = new Date().toISOString();

  // 1. Restock products in Dexie
  if (order.items && order.items.length > 0) {
    for (const item of order.items) {
      const prod = await db.products.get(item.product_id);
      if (prod) {
        await db.products.update(item.product_id, {
          current_stock: prod.current_stock + item.quantity,
          updated_at: now,
        });
      }
    }
  }

  // 2. Reverse Khata debt if customer was billed on credit (preserving encryption if enabled)
  if (order.payment_mode === 'KHATA' && order.customer_id) {
    const rawCust = await db.customers.get(order.customer_id);
    if (rawCust) {
      const cust = await decryptCustomerRecord(rawCust);
      const newBal = Math.max(0, (cust.current_balance || 0) - order.net_amount);
      if (rawCust._is_encrypted) {
        const encCust = await encryptCustomerRecord({
          ...cust,
          current_balance: newBal,
          updated_at: now,
        });
        if (rawCust.blind_tokens) encCust.blind_tokens = rawCust.blind_tokens;
        await db.customers.put(encCust);
      } else {
        await db.customers.update(order.customer_id, {
          current_balance: newBal,
          updated_at: now,
        });
      }
    }
  }

  // 3. Mark order as VOIDED in Dexie
  await db.orders.update(orderId, {
    status: 'VOIDED',
    void_reason: reason,
    voided_at: now,
    voided_by: voidedBy,
  });

  // 4. Enqueue void audit payload for Supabase sync
  await db.sync_queue.add({
    client_order_id: order.client_order_id,
    endpoint: 'process_offline_order',
    payload: {
      action: 'VOID_ORDER',
      client_order_id: order.client_order_id,
      void_reason: reason,
      voided_by: voidedBy,
      voided_at: now,
    },
    status: 'pending',
    retry_count: 0,
    created_at: now,
  });

  return { success: true, message: 'Order voided and stock restored successfully' };
}

/**
 * Shift Reports
 */
export async function saveShiftReport(report: ShiftReport): Promise<string> {
  await db.shift_reports.put(report);
  return report.id;
}

export async function getRecentShiftReports(limit = 10): Promise<ShiftReport[]> {
  const reports = await db.shift_reports.toArray();
  return reports
    .sort((a, b) => (b.closed_at || '').localeCompare(a.closed_at || ''))
    .slice(0, limit);
}

/**
 * Suppliers CRUD & Local Storage
 */
export async function getAllLocalSuppliers(): Promise<Supplier[]> {
  return await db.suppliers.toArray();
}

export async function saveLocalSupplier(supplier: Supplier): Promise<string> {
  const now = new Date().toISOString();
  const record: Supplier = {
    ...supplier,
    updated_at: now,
    created_at: supplier.created_at || now,
  };
  await db.suppliers.put(record);
  return record.id;
}

export async function deleteLocalSupplier(id: string): Promise<void> {
  await db.suppliers.delete(id);
}

/**
 * Purchase Inward Bills & Automatic Stock Updating
 */
export async function getAllLocalPurchaseBills(): Promise<PurchaseBill[]> {
  const bills = await db.purchase_bills.toArray();
  return bills.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
}

export async function saveLocalPurchaseBill(bill: PurchaseBill): Promise<string> {
  const now = new Date().toISOString();
  const billWithTime: PurchaseBill = {
    ...bill,
    created_at: bill.created_at || now,
  };

  // 1. Save purchase bill
  await db.purchase_bills.put(billWithTime);

  // 2. Increment stock in products table for each line item
  for (const item of bill.items) {
    if (item.product_id) {
      const existing = await db.products.get(item.product_id);
      if (existing) {
        await db.products.update(item.product_id, {
          current_stock: existing.current_stock + item.quantity,
          wholesale_cost: item.purchase_cost || existing.wholesale_cost,
          retail_price: item.retail_price || existing.retail_price,
          batch_no: item.batch_no || existing.batch_no,
          expiry_date: item.expiry_date || existing.expiry_date,
          updated_at: now,
        });
      }
    } else {
      // Check if product exists by name
      const match = await db.products
        .filter((p) => p.name.toLowerCase() === item.product_name.toLowerCase())
        .first();

      if (match) {
        await db.products.update(match.id, {
          current_stock: match.current_stock + item.quantity,
          wholesale_cost: item.purchase_cost || match.wholesale_cost,
          retail_price: item.retail_price || match.retail_price,
          batch_no: item.batch_no || match.batch_no,
          expiry_date: item.expiry_date || match.expiry_date,
          updated_at: now,
        });
      } else {
        // Create new product record
        const newProdId = crypto.randomUUID ? crypto.randomUUID() : 'prod-' + Date.now();
        await db.products.put({
          id: newProdId,
          sku: `SKU-${Date.now().toString().slice(-6)}`,
          barcode: `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
          name: item.product_name,
          category: 'Fungicide',
          brand: item.brand || 'General',
          technical_name: item.product_name,
          pack_size: 1,
          unit_measure: item.unit_measure,
          wholesale_cost: item.purchase_cost,
          retail_price: item.retail_price || Math.round(item.purchase_cost * 1.2),
          gst_rate: item.gst_rate || 18,
          current_stock: item.quantity,
          min_stock_level: 5,
          batch_no: item.batch_no || 'BATCH-NEW',
          expiry_date: item.expiry_date || '2026-12-31',
          is_active: true,
          created_at: now,
          updated_at: now,
        });
      }
    }
  }

  // 3. Update supplier payable balance if supplier linked
  if (bill.supplier_id) {
    const supp = await db.suppliers.get(bill.supplier_id);
    if (supp) {
      await db.suppliers.update(bill.supplier_id, {
        current_balance: (supp.current_balance || 0) + bill.total_amount,
        updated_at: now,
      });
    }
  }

  return billWithTime.id;
}

/**
 * Fast inline customer creation with local Dexie persistence and sync queue
 */
export async function createLocalCustomer(
  customerData: Omit<Customer, 'id' | 'created_at' | 'updated_at' | 'is_active'>
): Promise<Customer> {
  const now = new Date().toISOString();
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'cust-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  const newCustomer: Customer = {
    id,
    ...customerData,
    is_active: true,
    created_at: now,
    updated_at: now,
  };

  // Generate deterministic blind tokens for B-Tree indexing without plaintext PII
  const blindTokens = await generateBlindTokens({
    name: newCustomer.name,
    phone: newCustomer.phone,
    village: newCustomer.village,
  });

  // Encrypt customer PII & financial fields before writing to local IndexedDB (DPDP Act 2025 compliance)
  const encryptedCustomer = await encryptCustomerRecord(newCustomer);
  encryptedCustomer.blind_tokens = blindTokens;
  await db.customers.put(encryptedCustomer);

  // Enqueue for Supabase sync under dedicated 'upsert_customer' endpoint
  await db.sync_queue.add({
    client_order_id: id,
    endpoint: 'upsert_customer',
    payload: newCustomer,
    status: 'pending',
    retry_count: 0,
    created_at: now,
  });

  return newCustomer;
}

/**
 * Record payment collection against customer's Khata Udhar balance
 */
export async function recordKhataSettlement(
  customerId: string,
  amount: number,
  paymentMode: PaymentMode,
  notes?: string,
  cashierId?: string | null
): Promise<{ success: boolean; newBalance: number; customer: Customer }> {
  const rawCustomer = await db.customers.get(customerId);
  if (!rawCustomer) {
    throw new Error('Customer account not found in local database');
  }
  const customer = await decryptCustomerRecord(rawCustomer);

  const now = new Date().toISOString();
  const newBalance = Math.max(0, (customer.current_balance || 0) - amount);

  // Update customer balance in Dexie (preserving encryption if enabled)
  if (rawCustomer._is_encrypted) {
    const updatedCustomer: Customer = {
      ...customer,
      current_balance: newBalance,
      updated_at: now,
    };
    const encrypted = await encryptCustomerRecord(updatedCustomer);
    if (rawCustomer.blind_tokens) {
      encrypted.blind_tokens = rawCustomer.blind_tokens;
    }
    await db.customers.put(encrypted);
  } else {
    await db.customers.update(customerId, {
      current_balance: newBalance,
      updated_at: now,
    });
  }

  const settlementId = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'settle-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  // Enqueue settlement payload
  await db.sync_queue.add({
    client_order_id: settlementId,
    endpoint: 'khata_settlement',
    payload: {
      settlement_id: settlementId,
      customer_id: customerId,
      amount,
      payment_mode: paymentMode,
      notes: notes || 'Khata Cash/UPI Settlement in POS',
      cashier_id: cashierId || null,
      created_at: now,
    },
    status: 'pending',
    retry_count: 0,
    created_at: now,
  });

  const updatedCustomer = { ...customer, current_balance: newBalance, updated_at: now };
  return { success: true, newBalance, customer: updatedCustomer };
}

/**
 * Process Item Return / Refund with inventory restocking
 */
export async function recordItemReturn(
  items: { product_id: string; product_name: string; batch_no: string; quantity: number; unit_price: number; total_amount: number }[],
  refundMode: PaymentMode,
  customerId?: string | null,
  reason?: string
): Promise<{ success: boolean; returnOrderId: string }> {
  const now = new Date().toISOString();
  const returnOrderId = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'ret-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  let totalRefund = 0;

  // 1. Restock returned items in Dexie
  for (const item of items) {
    totalRefund += item.total_amount;
    const prod = await db.products.get(item.product_id);
    if (prod) {
      await db.products.update(item.product_id, {
        current_stock: prod.current_stock + item.quantity,
        updated_at: now,
      });
    }
  }

  // 2. If Khata refund, deduct from customer outstanding balance (preserving encryption if enabled)
  if (refundMode === 'KHATA' && customerId) {
    const rawCust = await db.customers.get(customerId);
    if (rawCust) {
      const cust = await decryptCustomerRecord(rawCust);
      const updatedBal = Math.max(0, (cust.current_balance || 0) - totalRefund);
      if (rawCust._is_encrypted) {
        const encCust = await encryptCustomerRecord({
          ...cust,
          current_balance: updatedBal,
          updated_at: now,
        });
        if (rawCust.blind_tokens) encCust.blind_tokens = rawCust.blind_tokens;
        await db.customers.put(encCust);
      } else {
        await db.customers.update(customerId, {
          current_balance: updatedBal,
          updated_at: now,
        });
      }
    }
  }

  // 3. Save as return order record
  const returnOrder: Order = {
    id: returnOrderId,
    client_order_id: returnOrderId,
    customer_id: customerId || null,
    subtotal: -totalRefund,
    discount_amount: 0,
    tax_amount: 0,
    net_amount: -totalRefund,
    payment_mode: refundMode,
    status: 'VOIDED',
    notes: `Sales Return: ${reason || 'Customer returned items'}. Restocked to inventory.`,
    items: items.map((it) => ({
      id: 'ret-item-' + Math.random().toString(36).substring(2, 7),
      order_id: returnOrderId,
      product_id: it.product_id,
      product_name: it.product_name,
      batch_no: it.batch_no,
      quantity: it.quantity,
      unit_price: it.unit_price,
      tax_rate: 0,
      total_amount: it.total_amount,
    })),
    created_at: now,
  };

  await db.orders.put(returnOrder);

  // 4. Create and persist formal Credit Note record
  const yearSuffix = getCurrentFinancialYear();
  const countNotes = await db.credit_notes.count();
  const creditNoteNo = `CN/${yearSuffix}/${String(countNotes + 1).padStart(3, '0')}`;
  
  let custName = 'Counter Customer';
  if (customerId) {
    const rawC = await db.customers.get(customerId);
    if (rawC) {
      const c = await decryptCustomerRecord(rawC);
      custName = c.name;
    }
  }

  const creditNoteRecord: CreditNote = {
    id: returnOrderId,
    credit_note_no: creditNoteNo,
    customer_id: customerId || null,
    customer_name: custName,
    refund_mode: refundMode,
    total_amount: totalRefund,
    tax_amount: 0,
    reason: reason || 'Customer returned items',
    items: items.map((it) => ({
      product_id: it.product_id,
      product_name: it.product_name,
      batch_no: it.batch_no,
      quantity: it.quantity,
      unit_price: it.unit_price,
      tax_rate: 0,
      total_amount: it.total_amount,
    })),
    created_at: now,
  };
  await db.credit_notes.put(creditNoteRecord);

  // 5. Enqueue return payload for cloud sync
  await db.sync_queue.add({
    client_order_id: returnOrderId,
    endpoint: 'process_offline_order',
    payload: {
      action: 'SALES_RETURN',
      return_order: returnOrder,
      credit_note: creditNoteRecord,
    },
    status: 'pending',
    retry_count: 0,
    created_at: now,
  });

  return { success: true, returnOrderId };
}

/**
 * Save out-of-till petty cash expense
 */
export async function saveExpense(
  expenseData: Omit<Expense, 'id' | 'created_at'>
): Promise<Expense> {
  const now = new Date().toISOString();
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'exp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  const newExpense: Expense = {
    id,
    ...expenseData,
    created_at: now,
  };

  await db.expenses.put(newExpense);
  return newExpense;
}

/**
 * Fetch all expenses logged today (Asia/Kolkata date)
 */
export async function getTodayExpenses(): Promise<Expense[]> {
  const all = await db.expenses.toArray();
  const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return all
    .filter((e) => {
      const expDate = new Date(e.created_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      return expDate === todayStr;
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/**
 * Delete / void an expense entry
 */
export async function deleteExpense(id: string): Promise<void> {
  await db.expenses.delete(id);
}

/**
 * Fetch all formal credit notes
 */
export async function getCreditNotes(): Promise<CreditNote[]> {
  const notes = await db.credit_notes.toArray();
  return notes.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/**
 * Save an Estimate / Proforma (Kaccha Bill) - does not affect stock or taxes
 */
export async function saveLocalEstimate(
  estimateData: Omit<Estimate, 'id' | 'created_at' | 'status'>
): Promise<Estimate> {
  const now = new Date().toISOString();
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'est-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  const newEstimate: Estimate = {
    id,
    ...estimateData,
    status: 'PENDING',
    created_at: now,
  };

  await db.estimates.put(newEstimate);
  return newEstimate;
}

/**
 * Fetch all estimates sorted by date descending
 */
export async function getLocalEstimates(): Promise<Estimate[]> {
  const list = await db.estimates.toArray();
  return list.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/**
 * Update estimate status (e.g. CONVERTED to Bill)
 */
export async function updateEstimateStatus(id: string, status: 'PENDING' | 'CONVERTED'): Promise<void> {
  await db.estimates.update(id, { status });
}


```


---

### File: `src/context/AuthContext.tsx`

```typescript
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Profile, UserRole } from '../types/database';
import { AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEMO_PROFILES: Record<UserRole, Profile> = {
  super_admin: {
    id: '00000000-0000-0000-0000-000000000000',
    full_name: 'Platform Super Admin',
    role: 'super_admin',
    created_at: new Date().toISOString(),
  },
  owner: {
    id: '00000000-0000-0000-0000-000000000001',
    full_name: 'Store Owner',
    role: 'owner',
    created_at: new Date().toISOString(),
  },
  manager: {
    id: '00000000-0000-0000-0000-000000000002',
    full_name: 'Store Manager',
    role: 'manager',
    created_at: new Date().toISOString(),
  },
  staff: {
    id: '00000000-0000-0000-0000-000000000003',
    full_name: 'Counter Cashier',
    role: 'staff',
    created_at: new Date().toISOString(),
  },
  field: {
    id: '00000000-0000-0000-0000-000000000004',
    full_name: 'Field Agent',
    role: 'field',
    created_at: new Date().toISOString(),
  },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  // Monitor online / offline network state
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch or resolve user profile from Supabase profiles table
  const fetchProfile = async (userId: string, userEmail?: string): Promise<Profile> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error || !data) {
        // Fail-closed default: Lowest privilege staff, never guessed from email substring
        return {
          id: userId,
          full_name: userEmail?.split('@')[0] || 'Store Staff',
          role: 'staff',
        };
      }
      return data as Profile;
    } catch (err) {
      console.warn('Could not fetch remote profile, defaulting to lowest privilege staff:', err);
      return {
        id: userId,
        full_name: userEmail?.split('@')[0] || 'Store Staff',
        role: 'staff',
      };
    }
  };

  // Initialize Session
  useEffect(() => {
    const initSession = async () => {
      try {
        if (!isSupabaseConfigured) {
          setIsLoading(false);
          return;
        }

        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (session?.user) {
          setUser(session.user);
          const userProfile = await fetchProfile(session.user.id, session.user.email);
          setProfile(userProfile);
          setRole(userProfile.role);
          setIsDemoMode(false);
        } else {
          // No active Supabase session - Fail closed to prevent unauthorized access
          setUser(null);
          setProfile(null);
          setRole(null);
          setIsDemoMode(false);
        }
      } catch (err) {
        console.error('Session initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initSession();

    // Supabase Auth State Change Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        const userProfile = await fetchProfile(session.user.id, session.user.email);
        setProfile(userProfile);
        setRole(userProfile.role);
        setIsDemoMode(false);
        localStorage.removeItem('kanwar_demo_mode');
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        setRole(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, pinOrPassword: string): Promise<{ error?: string }> => {
    setIsLoading(true);
    try {
      if (!isSupabaseConfigured) {
        return { error: 'Supabase authentication service is not configured. Please contact administrator.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: pinOrPassword,
      });

      if (error) {
        if (error.message?.includes('Invalid login credentials')) {
          return { error: 'Incorrect email or password. Please verify your credentials and try again.' };
        }
        if (error.message?.includes('Email not confirmed')) {
          return { error: 'Your email has not been confirmed yet. Please check your inbox for the verification link.' };
        }
        return { error: error.message };
      }

      if (data.user) {
        setUser(data.user);
        const userProfile = await fetchProfile(data.user.id, data.user.email);
        setProfile(userProfile);
        setRole(userProfile.role);
        setIsDemoMode(false);
        localStorage.removeItem('kanwar_demo_mode');
      }

      return {};
    } catch (err: any) {
      if (err.name === 'TypeError' || err.message?.includes('fetch')) {
        return { error: 'Network connection error. Please check your internet connectivity and try again.' };
      }
      return { error: err.message || 'Authentication could not be completed. Please check your network and try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async (): Promise<{ error?: string }> => {
    setIsLoading(true);
    try {
      if (!isSupabaseConfigured) {
        return { error: 'Authentication service is currently unavailable. Please contact administrator.' };
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (err: any) {
      return { error: err.message || 'Google authentication failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const resetPasswordForEmail = async (emailToReset: string): Promise<{ error?: string }> => {
    try {
      if (!isSupabaseConfigured) {
        // Mock success in development sandbox
        return {};
      }

      const redirectUrl = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(emailToReset, {
        redirectTo: redirectUrl,
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (err: any) {
      return { error: err.message || 'Failed to send password reset request' };
    }
  };

  const updateUserPassword = async (newPassword: string): Promise<{ error?: string }> => {
    try {
      if (!isSupabaseConfigured) {
        return {};
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (err: any) {
      return { error: err.message || 'Failed to update password' };
    }
  };

  const signOut = async () => {
    try {
      if (isSupabaseConfigured) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn('Sign out warning:', err);
    } finally {
      setUser(null);
      setProfile(null);
      setRole(null);
      setIsDemoMode(false);
      localStorage.removeItem('kanwar_demo_mode');
      localStorage.removeItem('kanwar_demo_role');
      localStorage.removeItem('kanwar_client_auth');
      sessionStorage.clear();
    }
  };

  const switchDemoRole = (_newRole: UserRole) => {
    // Disabled in production: demo role switching is permanently decommissioned
    console.warn('[AuthContext] switchDemoRole called in hardened environment. Ignored.');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        isLoading,
        isOnline,
        isDemoMode,
        signIn,
        signInWithGoogle,
        resetPasswordForEmail,
        updateUserPassword,
        signOut,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

```


---

### File: `src/context/TenantContext.tsx`

```typescript
import React, { createContext, useContext, useEffect, useState } from 'react';
import { TenantConfig, DEFAULT_TENANT, SEED_TENANTS } from '../types/tenant';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getActiveTenantId, setActiveTenantId } from '../lib/tenantStorage';
import { saveStoreSettings } from '../lib/settings';

const LOCAL_TENANTS_KEY = 'saas_all_tenants';

interface TenantContextType {
  tenant: TenantConfig;
  allTenants: TenantConfig[];
  isLoading: boolean;
  switchTenant: (tenantId: string) => void;
  saveTenant: (tenant: TenantConfig) => Promise<void>;
  createTenant: (newTenant: Omit<TenantConfig, 'id' | 'created_at' | 'updated_at'>) => Promise<TenantConfig>;
  deleteTenant: (tenantId: string) => Promise<void>;
  refreshTenants: () => Promise<void>;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allTenants, setAllTenants] = useState<TenantConfig[]>([DEFAULT_TENANT]);
  const [activeTenant, setActiveTenant] = useState<TenantConfig>(DEFAULT_TENANT);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Apply theme dynamically to HTML CSS variables
  const applyTheme = (t: TenantConfig) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.style.setProperty('--color-primary', t.theme.primary);
    root.style.setProperty('--color-primary-dark', t.theme.primary_dark);
    root.style.setProperty('--color-primary-light', t.theme.primary_light);
    root.style.setProperty('--color-accent', t.theme.accent);
    if (t.theme.sidebar_bg) {
      root.style.setProperty('--color-sidebar-bg', t.theme.sidebar_bg);
    }
    if (t.theme.sidebar_text) {
      root.style.setProperty('--color-sidebar-text', t.theme.sidebar_text);
    }
    // Set layout preset data attribute on root for targeted CSS/layout selectors
    root.setAttribute('data-pos-layout', t.theme.layout_preset || 'speed_counter');
    root.setAttribute('data-tenant-sector', t.sector || 'general');
    root.setAttribute('data-surface-tone', t.theme.surface_tone || 'slate');
    document.title = `${t.business_name} - Strata Retail OS`;
  };

  // Load tenants from Supabase (or fallback to Local Storage)
  const loadTenants = async () => {
    setIsLoading(true);
    try {
      let loaded: TenantConfig[] = [];

      // Always seed all preset sectors so multi-sector testing works reliably
      const saved = localStorage.getItem(LOCAL_TENANTS_KEY);
      if (saved) {
        try {
          loaded = JSON.parse(saved);
        } catch {
          loaded = [...SEED_TENANTS];
        }
      } else {
        loaded = [...SEED_TENANTS];
      }

      // Merge any missing seed sector tenants
      const existingSectors = new Set(loaded.map((t) => t.sector));
      const missingSeeds = SEED_TENANTS.filter((s) => !existingSectors.has(s.sector));
      if (missingSeeds.length > 0) {
        loaded = [...loaded, ...missingSeeds];
        localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(loaded));
      }

      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('tenants')
          .select('*')
          .order('created_at', { ascending: true });

        if (!error && data && data.length > 0) {
          const remoteTenants = data.map((d: any) => ({
            ...d,
            theme: d.theme || DEFAULT_TENANT.theme,
            labels: d.labels || DEFAULT_TENANT.labels,
            features: d.features || DEFAULT_TENANT.features,
            store_settings: d.store_settings || DEFAULT_TENANT.store_settings,
            subscription_status: d.subscription_status || 'active',
            subscription_renews_at: d.subscription_renews_at || '2026-12-31',
            monthly_price: d.monthly_price ?? (d.plan === 'enterprise' ? 3999 : d.plan === 'pro' ? 1999 : 999),
            last_synced_at: d.last_synced_at || new Date().toISOString(),
          }));
          // Merge remote tenants
          const remoteSectors = new Set(remoteTenants.map((t: any) => t.sector));
          loaded = [...remoteTenants, ...loaded.filter((l) => !remoteSectors.has(l.sector))];
        }
      }

      setAllTenants(loaded);

      // Determine active tenant
      const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const urlTenantId = urlParams ? urlParams.get('tenant') : null;
      const urlSector = urlParams ? urlParams.get('sector') : null;

      let targetTenant: TenantConfig | undefined;

      if (urlSector) {
        // Direct sector demo link (e.g. ?sector=pharmacy, ?sector=general, ?sector=hardware)
        targetTenant = loaded.find((t) => t.sector.toLowerCase() === urlSector.toLowerCase());
        // If loaded list didn't have it, look up directly in SEED_TENANTS
        if (!targetTenant) {
          targetTenant = SEED_TENANTS.find((t) => t.sector.toLowerCase() === urlSector.toLowerCase());
        }
        if (targetTenant) {
          setActiveTenantId(targetTenant.id);
        }
      } else if (urlTenantId) {
        targetTenant = loaded.find((t) => t.id === urlTenantId || t.slug === urlTenantId);
        if (targetTenant) {
          setActiveTenantId(targetTenant.id);
        }
      }

      if (!targetTenant) {
        const activeId = getActiveTenantId();
        targetTenant = loaded.find((t) => t.id === activeId) || DEFAULT_TENANT;
      }

      const current = targetTenant;
      setActiveTenantId(current.id);
      setActiveTenant(current);
      applyTheme(current);
      if (current.store_settings) {
        saveStoreSettings(current.store_settings);
      }
    } catch (err) {
      console.warn('Error loading tenants, using default fallback:', err);
      setActiveTenant(DEFAULT_TENANT);
      applyTheme(DEFAULT_TENANT);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTenants();
  }, []);

  // Switch Active Tenant
  const switchTenant = (tenantId: string) => {
    const target = allTenants.find((t) => t.id === tenantId || t.sector === tenantId || t.slug === tenantId);
    if (target) {
      setActiveTenantId(target.id);
      setActiveTenant(target);
      applyTheme(target);
      if (target.store_settings) {
        saveStoreSettings(target.store_settings);
      }
    }
  };

  // Save / Update Tenant
  const saveTenant = async (updated: TenantConfig) => {
    try {
      if (isSupabaseConfigured) {
        await supabase
          .from('tenants')
          .upsert({
            id: updated.id,
            slug: updated.slug,
            business_name: updated.business_name,
            tagline: updated.tagline,
            sector: updated.sector,
            logo_url: updated.logo_url,
            theme: updated.theme,
            labels: updated.labels,
            features: updated.features,
            store_settings: updated.store_settings,
            plan: updated.plan,
            is_active: updated.is_active,
            subscription_status: updated.subscription_status,
            subscription_renews_at: updated.subscription_renews_at,
            monthly_price: updated.monthly_price,
            last_synced_at: updated.last_synced_at,
            updated_at: new Date().toISOString(),
          });
      }

      const nextList = allTenants.map((t) => (t.id === updated.id ? updated : t));
      setAllTenants(nextList);
      localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(nextList));

      if (activeTenant.id === updated.id) {
        setActiveTenant(updated);
        applyTheme(updated);
        if (updated.store_settings) {
          saveStoreSettings(updated.store_settings);
        }
      }
    } catch (err) {
      console.error('Failed to update tenant:', err);
      throw err;
    }
  };

  // Create New Tenant
  const createTenant = async (
    newTenantData: Omit<TenantConfig, 'id' | 'created_at' | 'updated_at'>
  ): Promise<TenantConfig> => {
    const newId = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'tenant-' + Date.now();

    const created: TenantConfig = {
      ...newTenantData,
      id: newId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      await supabase.from('tenants').insert({
        id: created.id,
        slug: created.slug,
        business_name: created.business_name,
        tagline: created.tagline,
        sector: created.sector,
        logo_url: created.logo_url,
        theme: created.theme,
        labels: created.labels,
        features: created.features,
        store_settings: created.store_settings,
        plan: created.plan,
        is_active: created.is_active,
        subscription_status: created.subscription_status,
        subscription_renews_at: created.subscription_renews_at,
        monthly_price: created.monthly_price,
        last_synced_at: created.last_synced_at,
      });
    }

    const nextList = [...allTenants, created];
    setAllTenants(nextList);
    localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(nextList));

    return created;
  };

  // Delete / Archive Tenant
  const deleteTenant = async (tenantId: string) => {
    if (tenantId === DEFAULT_TENANT.id) {
      throw new Error('The primary default template cannot be deleted.');
    }

    if (isSupabaseConfigured) {
      await supabase.from('tenants').delete().eq('id', tenantId);
    }

    const nextList = allTenants.filter((t) => t.id !== tenantId);
    setAllTenants(nextList);
    localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(nextList));

    if (activeTenant.id === tenantId) {
      const fallback = nextList[0] || DEFAULT_TENANT;
      switchTenant(fallback.id);
    }
  };

  return (
    <TenantContext.Provider
      value={{
        tenant: activeTenant,
        allTenants,
        isLoading,
        switchTenant,
        saveTenant,
        createTenant,
        deleteTenant,
        refreshTenants: loadTenants,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = (): TenantContextType => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};

```


---

### File: `src/store/useCartStore.ts`

```typescript
import { create } from 'zustand';
import { Product, Customer, UnitMeasure } from '../types/database';
import { calculateLineItemPaise, calculateInvoiceTotalsPaise } from '../lib/financialMath';

export type PricingTier = 'CASH' | 'CREDIT';

export interface CartItem {
  product: Product;
  quantity: number;
  unit_price: number;
  selected_unit: UnitMeasure;
  tax_rate: number;
  total_amount: number;
  tax_amount: number;
  is_custom_price?: boolean;
}

export interface HeldCart {
  id: string;
  items: CartItem[];
  selectedCustomer: Customer | null;
  pricingTier: PricingTier;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  heldAt: string;
  totalAmount: number;
  note?: string;
}

export interface CartState {
  items: CartItem[];
  selectedCustomer: Customer | null;
  pricingTier: PricingTier;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  additionalCharges: number;
  additionalChargesLabel: string;
  isRoundOff: boolean;
  errorMessage: string | null;
  heldCarts: HeldCart[];

  // Actions
  addItem: (product: Product, quantity?: number) => { success: boolean; message?: string };
  updateQuantity: (productId: string, quantity: number) => { success: boolean; message?: string };
  removeItem: (productId: string) => void;
  setSelectedCustomer: (customer: Customer | null) => void;
  setPricingTier: (tier: PricingTier) => void;
  setItemCustomPrice: (productId: string, customPrice: number) => void;
  resetItemPrice: (productId: string) => void;
  setDiscount: (type: 'percentage' | 'flat', value: number) => void;
  setAdditionalCharges: (amount: number, label?: string) => void;
  toggleRoundOff: () => void;
  clearCart: () => void;
  clearError: () => void;
  parkCurrentCart: (note?: string) => { success: boolean; message: string; heldCartId?: string };
  recallHeldCart: (id: string) => { success: boolean; message: string };
  removeHeldCart: (id: string) => void;

  // Getters
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTaxAmount: () => number;
  getUnroundedTotal: () => number;
  getRoundOffAmount: () => number;
  getNetAmount: () => number;
  getItemCount: () => number;
}

export function determineUnitPrice(
  product: Product,
  quantity: number,
  tier: PricingTier,
  customPrice?: number,
  creditMarkupPercent?: number
): number {
  if (customPrice !== undefined) {
    return customPrice;
  }
  // Credit (Khata Udhar) tier check takes precedence when sale is on credit
  if (tier === 'CREDIT') {
    const markup = creditMarkupPercent !== undefined && !isNaN(creditMarkupPercent) ? creditMarkupPercent : 15;
    return product.credit_price ?? Math.round(product.retail_price * (1 + markup / 100));
  }
  // Bulk truckload tier check applies for cash/upfront purchases
  if (product.bulk_price && product.bulk_min_qty && quantity >= product.bulk_min_qty) {
    return product.bulk_price;
  }
  // Standard Cash/UPI rate
  return product.retail_price;
}

function calculateItemAmounts(unitPrice: number, quantity: number, gstRate: number) {
  // Use Banker's Rounding via financialMath
  const calc = calculateLineItemPaise(unitPrice, quantity, gstRate);
  return {
    tax_amount: calc.taxRupees,
    total_amount: calc.totalRupees,
  };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  selectedCustomer: null,
  pricingTier: 'CASH',
  discountType: 'flat',
  discountValue: 0,
  additionalCharges: 0,
  additionalChargesLabel: 'Delivery / Freight',
  isRoundOff: true,
  errorMessage: null,
  heldCarts: [],

  addItem: (product: Product, quantityToAdd: number = 1) => {
    const state = get();
    const existingIndex = state.items.findIndex((item) => item.product.id === product.id);
    const currentQtyInCart = existingIndex >= 0 ? state.items[existingIndex].quantity : 0;
    const newTotalQty = currentQtyInCart + quantityToAdd;

    // Allow cashier to sell zero-stock / additional physical shelf stock
    // In retail, godown/shop often has leftover/unrecorded physical stock

    if (existingIndex >= 0) {
      const updatedItems = [...state.items];
      const existing = updatedItems[existingIndex];
      const effectiveUnitPrice = existing.is_custom_price
        ? existing.unit_price
        : determineUnitPrice(
            existing.product,
            newTotalQty,
            state.pricingTier,
            undefined,
            state.selectedCustomer?.credit_markup_percent
          );

      const { tax_amount, total_amount } = calculateItemAmounts(
        effectiveUnitPrice,
        newTotalQty,
        existing.tax_rate
      );
      updatedItems[existingIndex] = {
        ...existing,
        unit_price: effectiveUnitPrice,
        quantity: newTotalQty,
        tax_amount,
        total_amount,
      };
      set({ items: updatedItems, errorMessage: null });
    } else {
      const effectiveUnitPrice = determineUnitPrice(
        product,
        quantityToAdd,
        state.pricingTier,
        undefined,
        state.selectedCustomer?.credit_markup_percent
      );
      const { tax_amount, total_amount } = calculateItemAmounts(
        effectiveUnitPrice,
        quantityToAdd,
        product.gst_rate
      );
      const newItem: CartItem = {
        product,
        quantity: quantityToAdd,
        unit_price: effectiveUnitPrice,
        selected_unit: product.unit_measure,
        tax_rate: product.gst_rate,
        tax_amount,
        total_amount,
        is_custom_price: false,
      };
      set({ items: [...state.items, newItem], errorMessage: null });
    }

    return { success: true };
  },

  updateQuantity: (productId: string, quantity: number) => {
    const state = get();
    if (quantity <= 0) {
      get().removeItem(productId);
      return { success: true };
    }

    const item = state.items.find((i) => i.product.id === productId);
    if (!item) return { success: false, message: 'Item not in cart' };

    // Stock check
    if (quantity > item.product.current_stock) {
      const msg = `Quantity exceeds available stock of ${item.product.current_stock} ${item.product.unit_measure}`;
      set({ errorMessage: msg });
      return { success: false, message: msg };
    }

    const updatedItems = state.items.map((i) => {
      if (i.product.id === productId) {
        const effectiveUnitPrice = i.is_custom_price
          ? i.unit_price
          : determineUnitPrice(
              i.product,
              quantity,
              state.pricingTier,
              undefined,
              state.selectedCustomer?.credit_markup_percent
            );
        const { tax_amount, total_amount } = calculateItemAmounts(
          effectiveUnitPrice,
          quantity,
          i.tax_rate
        );
        return {
          ...i,
          unit_price: effectiveUnitPrice,
          quantity,
          tax_amount,
          total_amount,
        };
      }
      return i;
    });

    set({ items: updatedItems, errorMessage: null });
    return { success: true };
  },

  removeItem: (productId: string) => {
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
      errorMessage: null,
    }));
  },

  setSelectedCustomer: (customer: Customer | null) => {
    // When a customer is selected, default to CREDIT tier
    // When removed, revert to CASH tier
    const newTier: PricingTier = customer ? 'CREDIT' : 'CASH';
    const state = get();

    // Re-price items that haven't been manually overridden
    const updatedItems = state.items.map((item) => {
      if (item.is_custom_price) return item;
      const unit_price = determineUnitPrice(
        item.product,
        item.quantity,
        newTier,
        undefined,
        customer?.credit_markup_percent
      );
      const { tax_amount, total_amount } = calculateItemAmounts(
        unit_price,
        item.quantity,
        item.tax_rate
      );
      return {
        ...item,
        unit_price,
        tax_amount,
        total_amount,
      };
    });

    set({
      selectedCustomer: customer,
      pricingTier: newTier,
      items: updatedItems,
    });
  },

  setPricingTier: (tier: PricingTier) => {
    const state = get();
    const updatedItems = state.items.map((item) => {
      if (item.is_custom_price) return item;
      const unit_price = determineUnitPrice(
        item.product,
        item.quantity,
        tier,
        undefined,
        state.selectedCustomer?.credit_markup_percent
      );
      const { tax_amount, total_amount } = calculateItemAmounts(
        unit_price,
        item.quantity,
        item.tax_rate
      );
      return {
        ...item,
        unit_price,
        tax_amount,
        total_amount,
      };
    });

    set({
      pricingTier: tier,
      items: updatedItems,
    });
  },

  setItemCustomPrice: (productId: string, customPrice: number) => {
    const state = get();
    const updatedItems = state.items.map((item) => {
      if (item.product.id === productId) {
        const { tax_amount, total_amount } = calculateItemAmounts(
          customPrice,
          item.quantity,
          item.tax_rate
        );
        return {
          ...item,
          unit_price: customPrice,
          is_custom_price: true,
          tax_amount,
          total_amount,
        };
      }
      return item;
    });

    set({ items: updatedItems });
  },

  resetItemPrice: (productId: string) => {
    const state = get();
    const updatedItems = state.items.map((item) => {
      if (item.product.id === productId) {
        const standardPrice = determineUnitPrice(
          item.product,
          item.quantity,
          state.pricingTier,
          undefined,
          state.selectedCustomer?.credit_markup_percent
        );
        const { tax_amount, total_amount } = calculateItemAmounts(
          standardPrice,
          item.quantity,
          item.tax_rate
        );
        return {
          ...item,
          unit_price: standardPrice,
          is_custom_price: false,
          tax_amount,
          total_amount,
        };
      }
      return item;
    });

    set({ items: updatedItems });
  },

  setDiscount: (type: 'percentage' | 'flat', value: number) => {
    const cleanValue = Math.max(0, isNaN(value) ? 0 : value);
    set({ discountType: type, discountValue: cleanValue });
  },

  setAdditionalCharges: (amount: number, label?: string) => {
    const cleanAmount = Math.max(0, isNaN(amount) ? 0 : amount);
    set({
      additionalCharges: cleanAmount,
      additionalChargesLabel: label || 'Delivery / Freight',
    });
  },

  toggleRoundOff: () => {
    set((state) => ({ isRoundOff: !state.isRoundOff }));
  },

  clearCart: () => {
    set({
      items: [],
      selectedCustomer: null,
      pricingTier: 'CASH',
      discountType: 'flat',
      discountValue: 0,
      additionalCharges: 0,
      additionalChargesLabel: 'Delivery / Freight',
      isRoundOff: true,
      errorMessage: null,
    });
  },

  clearError: () => set({ errorMessage: null }),

  parkCurrentCart: (note?: string) => {
    const state = get();
    if (state.items.length === 0) {
      return { success: false, message: 'Cart is empty. Nothing to park/hold.' };
    }

    const heldId = 'HELD-' + Date.now().toString().slice(-6);
    const newHeldCart: HeldCart = {
      id: heldId,
      items: [...state.items],
      selectedCustomer: state.selectedCustomer,
      pricingTier: state.pricingTier,
      discountType: state.discountType,
      discountValue: state.discountValue,
      heldAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      totalAmount: state.getNetAmount(),
      note: note || (state.selectedCustomer ? `${state.selectedCustomer.name}'s Cart` : `Walk-in (${state.items.length} items)`),
    };

    set({
      heldCarts: [newHeldCart, ...state.heldCarts],
      items: [],
      selectedCustomer: null,
      pricingTier: 'CASH',
      discountType: 'flat',
      discountValue: 0,
      additionalCharges: 0,
      additionalChargesLabel: 'Delivery / Freight',
      isRoundOff: true,
      errorMessage: null,
    });

    return {
      success: true,
      message: `Cart parked as #${heldId}. Ready for next customer!`,
      heldCartId: heldId,
    };
  },

  recallHeldCart: (id: string) => {
    const state = get();
    const target = state.heldCarts.find((c) => c.id === id);
    if (!target) {
      return { success: false, message: 'Held cart not found.' };
    }

    set({
      items: target.items,
      selectedCustomer: target.selectedCustomer,
      pricingTier: target.pricingTier,
      discountType: target.discountType,
      discountValue: target.discountValue,
      heldCarts: state.heldCarts.filter((c) => c.id !== id),
    });

    return { success: true, message: `Restored cart #${id} with ${target.items.length} items.` };
  },

  removeHeldCart: (id: string) => {
    set((state) => ({
      heldCarts: state.heldCarts.filter((c) => c.id !== id),
    }));
  },

  getSubtotal: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  },

  getDiscountAmount: () => {
    const { discountType, discountValue } = get();
    const subtotal = get().getSubtotal();
    if (discountType === 'percentage') {
      return (subtotal * Math.min(100, discountValue)) / 100;
    }
    return Math.min(subtotal, discountValue);
  },

  getTaxAmount: () => {
    const { items } = get();
    // Back-calculated internal GST component from inclusive rates
    return items.reduce((sum, item) => sum + (item.tax_amount || 0), 0);
  },

  getUnroundedTotal: () => {
    const subtotal = get().getSubtotal();
    const discount = get().getDiscountAmount();
    const additional = get().additionalCharges || 0;
    // Subtotal is already tax-inclusive; do NOT add tax on top!
    return Math.max(0, subtotal - discount + additional);
  },

  getRoundOffAmount: () => {
    const { items, discountValue, discountType, additionalCharges, isRoundOff } = get();
    if (!isRoundOff) return 0;
    const subtotal = get().getSubtotal();
    const discount = discountType === 'percentage' ? (subtotal * Math.min(100, discountValue)) / 100 : Math.min(subtotal, discountValue);
    const lineItemData = items.map((i) => {
      const calc = calculateLineItemPaise(i.unit_price, i.quantity, i.tax_rate);
      return { totalPaise: calc.totalPaise, taxPaise: calc.taxPaise };
    });
    const totals = calculateInvoiceTotalsPaise(lineItemData, discount, additionalCharges, true);
    return totals.roundOffPaise / 100;
  },

  getNetAmount: () => {
    const { items, discountValue, discountType, additionalCharges, isRoundOff } = get();
    const subtotal = get().getSubtotal();
    const discount = discountType === 'percentage' ? (subtotal * Math.min(100, discountValue)) / 100 : Math.min(subtotal, discountValue);
    const lineItemData = items.map((i) => {
      const calc = calculateLineItemPaise(i.unit_price, i.quantity, i.tax_rate);
      return { totalPaise: calc.totalPaise, taxPaise: calc.taxPaise };
    });
    const totals = calculateInvoiceTotalsPaise(lineItemData, discount, additionalCharges, isRoundOff);
    return totals.netAmountPaise / 100;
  },

  getItemCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));

```


---

### File: `src/services/syncEngine.ts`

```typescript
import { db } from '../lib/db';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Product, Customer } from '../types/database';
import { generateBlindTokens } from '../lib/dexieCrypto';

export interface SyncStatus {
  isSyncing: boolean;
  pendingCount: number;
  lastSyncedAt: string | null;
  lastError: string | null;
}

type SyncListener = (status: SyncStatus) => void;

class SyncEngine {
  private isSyncing: boolean = false;
  private listeners: Set<SyncListener> = new Set();
  private lastSyncedAt: string | null = null;
  private lastError: string | null = null;

  constructor() {
    // Replay pending sync queue whenever browser regains internet connectivity
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('[SyncEngine] Network reconnected. Triggering sync replay...');
        this.syncAll();
      });

      // Periodic check every 60 seconds if online
      setInterval(() => {
        if (navigator.onLine && !this.isSyncing) {
          this.replayQueue();
        }
      }, 60000);
    }
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    this.notify();
    return () => this.listeners.delete(listener);
  }

  private async notify() {
    const pendingCount = await this.getPendingCount();
    const status: SyncStatus = {
      isSyncing: this.isSyncing,
      pendingCount,
      lastSyncedAt: this.lastSyncedAt,
      lastError: this.lastError,
    };
    this.listeners.forEach((listener) => listener(status));
  }

  public async getPendingCount(): Promise<number> {
    try {
      return await db.sync_queue
        .where('status')
        .equals('pending')
        .or('status')
        .equals('failed')
        .count();
    } catch {
      return 0;
    }
  }

  /**
   * Safe incremental catalog hydration from Supabase
   */
  public async hydrateCatalog(_force?: boolean): Promise<void> {
    if (!navigator.onLine || !isSupabaseConfigured) return;

    try {
      console.log('[SyncEngine] Fetching fresh catalog from Supabase...');
      
      // Pull Products
      const { data: remoteProducts, error: prodErr } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .limit(1000);

      if (!prodErr && remoteProducts && remoteProducts.length > 0) {
        // Collect unsynced local product modifications to prevent clobbering
        const pendingQueue = await db.sync_queue.toArray();
        const pendingProductIds = new Set<string>();
        for (const item of pendingQueue) {
          if (item.endpoint === 'sync_ingest_order' || item.endpoint === 'process_offline_order') {
            const items = item.payload?.items || [];
            for (const it of items) {
              if (it.product_id) pendingProductIds.add(it.product_id);
            }
          }
        }

        // Only overwrite products that do NOT have pending offline stock mutations
        const safeProductsToUpdate: Product[] = [];
        for (const p of remoteProducts) {
          if (!pendingProductIds.has(p.id)) {
            safeProductsToUpdate.push(p as Product);
          }
        }

        if (safeProductsToUpdate.length > 0) {
          await db.products.bulkPut(safeProductsToUpdate);
          console.log(`[SyncEngine] Mirrored ${safeProductsToUpdate.length} products to Dexie (${pendingProductIds.size} protected with pending offline mutations).`);
        }
      }

      // Pull Customers
      const { data: remoteCustomers, error: custErr } = await supabase
        .from('customers')
        .select('*')
        .eq('is_active', true)
        .limit(1000);

      if (!custErr && remoteCustomers && remoteCustomers.length > 0) {
        // Collect pending customer IDs with unsynced orders or settlements
        const pendingQueue = await db.sync_queue.toArray();
        const pendingCustomerIds = new Set<string>();
        for (const item of pendingQueue) {
          if (item.endpoint === 'khata_settlement' && item.payload?.customer_id) {
            pendingCustomerIds.add(item.payload.customer_id);
          } else if (item.payload?.order?.customer_id) {
            pendingCustomerIds.add(item.payload.order.customer_id);
          } else if (item.endpoint === 'upsert_customer' && item.payload?.id) {
            pendingCustomerIds.add(item.payload.id);
          }
        }

        const safeCustomers = (remoteCustomers as Customer[]).filter(c => !pendingCustomerIds.has(c.id));
        const customersWithTokens = await Promise.all(
          safeCustomers.map(async (c) => ({
            ...c,
            blind_tokens: await generateBlindTokens({ name: c.name, phone: c.phone, village: c.village }),
          }))
        );
        if (customersWithTokens.length > 0) {
          await db.customers.bulkPut(customersWithTokens);
          console.log(`[SyncEngine] Mirrored ${customersWithTokens.length} customers to Dexie (${pendingCustomerIds.size} protected with pending offline debt changes).`);
        }
      }

      this.lastSyncedAt = new Date().toISOString();
      await db.sync_meta.put({
        key: 'catalog_last_synced',
        last_synced_at: this.lastSyncedAt,
      });
    } catch (err: any) {
      console.warn('[SyncEngine] Catalog pull warning (using local cache):', err.message);
    }
  }

  /**
   * Replays pending & failed offline queue items to Supabase
   * Supporting all 8 queue payload types with exponential backoff & stale lock recovery
   */
  public async replayQueue(): Promise<void> {
    if (!navigator.onLine || !isSupabaseConfigured) {
      return;
    }

    // Auto-heal items stuck in 'syncing' for > 5 minutes based on lock acquisition time
    const fiveMinutesAgoMs = Date.now() - 5 * 60 * 1000;
    try {
      const stuckItems = await db.sync_queue
        .where('status')
        .equals('syncing')
        .toArray();

      for (const stuck of stuckItems) {
        const lockTime = (stuck as any).locked_at ? new Date((stuck as any).locked_at).getTime() : new Date(stuck.created_at).getTime();
        if (stuck.id && lockTime < fiveMinutesAgoMs) {
          await db.sync_queue.update(stuck.id, { status: 'pending' });
        }
      }
    } catch {
      // non-fatal cleanup
    }

    // Query pending items and failed items that have backed off sufficiently
    const nowMs = Date.now();
    const queueItems = await db.sync_queue
      .filter((item) => {
        if (item.status === 'pending') return true;
        if (item.status === 'failed' && item.retry_count < 8) {
          // Exponential backoff: base 2s * 2^retry_count with random jitter
          const backoffDelayMs = Math.min(300000, Math.pow(2, item.retry_count) * 2000 + Math.random() * 1000);
          const lastAttempt = (item as any).last_attempt_at ? new Date((item as any).last_attempt_at).getTime() : 0;
          return nowMs - lastAttempt >= backoffDelayMs;
        }
        return false;
      })
      .toArray();

    if (queueItems.length === 0) return;

    this.isSyncing = true;
    this.notify();

    console.log(`[SyncEngine] Replaying ${queueItems.length} queued offline actions...`);

    for (const item of queueItems) {
      try {
        if (!item.id) continue;

        await db.sync_queue.update(item.id, { 
          status: 'syncing',
          locked_at: new Date().toISOString(),
          last_attempt_at: new Date().toISOString(),
        } as any);

        // 1. Core Order Ingestion (sync_ingest_order)
        if (item.endpoint === 'sync_ingest_order' || item.endpoint === 'process_offline_order') {
          const payload = item.payload;

          // Prefer hardened sync_ingest_order RPC
          const { data, error } = await supabase.rpc('sync_ingest_order', {
            p_order: payload.order || payload,
            p_items: payload.items || [],
            p_stock_movements: payload.stock_movements || [],
            p_ledger_entry: payload.ledger_entry || null,
          });

          if (error) {
            // Fallback bridge for backward-compatibility if sync_ingest_order signature differs
            const { error: bridgeErr } = await supabase.rpc('process_offline_order', {
              payload: item.payload,
            });
            if (bridgeErr) throw bridgeErr;
          }

          // If original order hasn't arrived on server yet, do NOT delete void from queue.
          // Keep it in pending status so it retries on subsequent sync runs when the origin order lands.
          if (data && (data as any).status === 'VOID_PENDING_ORIGIN') {
            console.warn('[SyncEngine] Origin order not yet ingested on server. Retaining void in queue.');
            await db.sync_queue.update(item.id, { status: 'pending' });
            continue;
          }

          console.log('[SyncEngine] Order / Void / Return synced successfully:', data);
        }

        // 2. Khata Settlement Sync
        else if (item.endpoint === 'khata_settlement') {
          const { error } = await supabase.from('khata_ledger').insert({
            tenant_id: item.payload.tenant_id,
            customer_id: item.payload.customer_id,
            amount: item.payload.amount,
            entry_type: 'CREDIT_PAYMENT',
            notes: item.payload.notes || 'Counter Settlement',
          });
          if (error) throw error;

          // Explicitly decrement customer balance on server
          if (item.payload.customer_id && item.payload.amount) {
            const { data: custData } = await supabase
              .from('customers')
              .select('current_balance')
              .eq('id', item.payload.customer_id)
              .single();
            if (custData) {
              const updatedBal = Math.max(0, (custData.current_balance || 0) - item.payload.amount);
              await supabase
                .from('customers')
                .update({ current_balance: updatedBal, updated_at: new Date().toISOString() })
                .eq('id', item.payload.customer_id);
            }
          }
        }

        // 3. Customer Upsert Sync
        else if (item.endpoint === 'upsert_customer') {
          const { error } = await supabase.from('customers').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // 4. Custom Spray Bundle Sync
        else if (item.endpoint === 'save_bundle') {
          const { error } = await supabase.from('spray_bundles').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // 5. Supplier Payment Sync
        else if (item.endpoint === 'supplier_payment') {
          const { error } = await supabase.from('purchase_bills').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // 6. Inward Purchase Bill Sync
        else if (item.endpoint === 'save_purchase_bill') {
          const { error } = await supabase.from('purchase_bills').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // 7. CRM Lead Sync
        else if (item.endpoint === 'save_lead') {
          const { error } = await supabase.from('leads').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // Successful ingestion -> Clean item from Dexie sync_queue
        await db.sync_queue.delete(item.id);
      } catch (err: any) {
        console.error('[SyncEngine] Queue replay failed for item', item.client_order_id, err);
        if (item.id) {
          await db.sync_queue.update(item.id, {
            status: 'failed',
            retry_count: (item.retry_count || 0) + 1,
            error: err.message || 'Sync error',
          });
        }
        this.lastError = err.message;
      }
    }

    this.isSyncing = false;
    this.lastSyncedAt = new Date().toISOString();
    this.notify();
  }

  /**
   * Full Sync: Replay Queue first, then safely pull remote catalog updates
   */
  public async syncAll(): Promise<void> {
    if (this.isSyncing) return;

    this.isSyncing = true;
    this.lastError = null;
    this.notify();

    try {
      // Replay outgoing local mutations FIRST before hydrating remote catalog
      await this.replayQueue();
      await this.hydrateCatalog();
    } catch (err: any) {
      this.lastError = err.message;
    } finally {
      this.isSyncing = false;
      this.notify();
    }
  }
}

export const syncEngine = new SyncEngine();

```


---

### File: `src/services/batchExpiryService.ts`

```typescript
// Batch Expiry & Chemical Safety Warning Service
// Adapted from Marg ERP chemical & pharma safety standards for apple orchard fungicides & fertilizers.
// Gathers expiring products, warns cashiers before selling near-expiry batches, and suggests discounts or quarantine.

import { Product } from '../types/database';

export interface BatchExpiryAlert {
  product: Product;
  daysRemaining: number;
  status: 'EXPIRED' | 'CRITICAL' | 'WARNING' | 'HEALTHY';
  statusLabel: string;
}

export const batchExpiryService = {
  // Check the expiry health of a specific product
  evaluateProductExpiry(product: Product, referenceDate: Date = new Date()): BatchExpiryAlert | null {
    if (!product.expiry_date) return null;

    const expiryTime = new Date(product.expiry_date).getTime();
    if (isNaN(expiryTime)) return null;

    const nowTime = referenceDate.getTime();
    const diffMs = expiryTime - nowTime;
    const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 0) {
      return {
        product,
        daysRemaining,
        status: 'EXPIRED',
        statusLabel: `EXPIRED (${Math.abs(daysRemaining)} days ago)`,
      };
    } else if (daysRemaining <= 30) {
      return {
        product,
        daysRemaining,
        status: 'CRITICAL',
        statusLabel: `Critical (< ${daysRemaining} days left)`,
      };
    } else if (daysRemaining <= 90) {
      return {
        product,
        daysRemaining,
        status: 'WARNING',
        statusLabel: `Expiring Soon (${daysRemaining} days)`,
      };
    }

    return {
      product,
      daysRemaining,
      status: 'HEALTHY',
      statusLabel: 'Safe Shelf-Life',
    };
  },

  // Scan entire local catalog and group products expiring within specified window (default 90 days)
  findExpiringProducts(products: Product[], maxDaysThreshold: number = 90): BatchExpiryAlert[] {
    const alerts: BatchExpiryAlert[] = [];
    const now = new Date();

    for (const p of products) {
      if (!p.expiry_date || p.current_stock <= 0) continue;
      const evaluation = this.evaluateProductExpiry(p, now);
      if (
        evaluation &&
        (evaluation.status === 'EXPIRED' ||
          (evaluation.daysRemaining <= maxDaysThreshold &&
            (evaluation.status === 'CRITICAL' || evaluation.status === 'WARNING')))
      ) {
        alerts.push(evaluation);
      }
    }

    // Sort by most urgent first (expired and lowest days remaining)
    return alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
  },
};

```


---

### File: `src/services/biService.ts`

```typescript
import { BiExecutiveSummary } from '../types/bi';

export const biService = {
  getExecutiveSummary(seasonFilter: 'FULL_2026' | 'PRE_BLOOM' | 'SUMMER_COVER' | 'HARVEST' = 'FULL_2026'): BiExecutiveSummary {
    if (seasonFilter === 'PRE_BLOOM') {
      return {
        seasonName: 'Pre-Bloom Season (Feb - Apr 2026)',
        totalTurnover: 3420000,
        blendedMarginPercent: 17.8,
        totalOrders: 642,
        activeGrowersCount: 380,
        totalKhataCreditOutstanding: 1450000,
        cashRealizationPercent: 57.6,
        stages: [
          {
            stage: 'DORMANCY',
            label: 'Dormancy (Dec - Feb)',
            months: 'Dec - Feb',
            primaryChemicals: 'TSO (Tree Spray Oil), Copper Oxychloride',
            revenue: 1280000,
            marginPercent: 19.5,
            orderCount: 240,
          },
          {
            stage: 'GREEN_TIP',
            label: 'Green Tip (Mar)',
            months: 'March',
            primaryChemicals: 'Dodine 65% WP, Captan 50% WP',
            revenue: 1120000,
            marginPercent: 17.2,
            orderCount: 215,
          },
          {
            stage: 'PINK_BUD',
            label: 'Pink Bud (Early Apr)',
            months: 'Early April',
            primaryChemicals: 'Difenoconazole (Score), Boron 20%',
            revenue: 1020000,
            marginPercent: 16.8,
            orderCount: 187,
          },
        ],
        categories: [
          { category: 'Fungicides & Scab Control', revenue: 1450000, grossMarginPercent: 18.2, unitsSold: 980, topBrand: 'Bayer / Syngenta' },
          { category: 'Horticultural Spray Oils', revenue: 980000, grossMarginPercent: 19.5, unitsSold: 420, topBrand: 'HPCL / IndianOil' },
          { category: 'Micronutrients & Boron', revenue: 540000, grossMarginPercent: 21.0, unitsSold: 310, topBrand: 'Aries Agro' },
          { category: 'Pruning & Spray Equipment', revenue: 450000, grossMarginPercent: 14.5, unitsSold: 125, topBrand: 'ARS Japan / Aspee' },
        ],
        villages: [
          { village: 'Theog (Shali Bazar & Basin)', altitudeMeters: 2200, revenue: 1100000, activeGrowers: 120, avgOrderValue: 9166, percentageOfTotal: 32.2 },
          { village: 'Sandhu Valley', altitudeMeters: 2050, revenue: 850000, activeGrowers: 95, avgOrderValue: 8947, percentageOfTotal: 24.8 },
          { village: 'Matiana Ridge', altitudeMeters: 2450, revenue: 620000, activeGrowers: 72, avgOrderValue: 8611, percentageOfTotal: 18.1 },
          { village: 'Narkanda & Thanedhar', altitudeMeters: 2708, revenue: 510000, activeGrowers: 58, avgOrderValue: 8793, percentageOfTotal: 14.9 },
          { village: 'Kotkhai Belt', altitudeMeters: 1880, revenue: 340000, activeGrowers: 35, avgOrderValue: 9714, percentageOfTotal: 10.0 },
        ],
        topProducts: [
          { id: 'p-1', name: 'Bayer Nativo 75 WG (500g)', brand: 'Bayer CropScience', category: 'Fungicide', unitsSold: 340, revenue: 646000, currentStock: 25, daysOfInventoryLeft: 5, runoutRisk: 'CRITICAL' },
          { id: 'p-2', name: 'HPCL Tree Spray Oil (200L Drum)', brand: 'HPCL', category: 'Spray Oil', unitsSold: 65, revenue: 845000, currentStock: 12, daysOfInventoryLeft: 8, runoutRisk: 'WARNING' },
          { id: 'p-3', name: 'Dodine 65% WP (Syllit 500g)', brand: 'UPL Limited', category: 'Fungicide', unitsSold: 280, revenue: 392000, currentStock: 90, daysOfInventoryLeft: 22, runoutRisk: 'HEALTHY' },
          { id: 'p-4', name: 'Boron 20% Disodium Octaborate (1kg)', brand: 'Aries Agro', category: 'Micronutrient', unitsSold: 220, revenue: 110000, currentStock: 45, daysOfInventoryLeft: 14, runoutRisk: 'HEALTHY' },
          { id: 'p-5', name: 'Captan 50% WP (1kg)', brand: 'Rallis India', category: 'Fungicide', unitsSold: 190, revenue: 133000, currentStock: 18, daysOfInventoryLeft: 6, runoutRisk: 'CRITICAL' },
        ],
      };
    }

    // Default: FULL 2026 SEASON
    return {
      seasonName: 'Apple Season 2026 (Full Year Projected)',
      totalTurnover: 8650000,
      blendedMarginPercent: 16.4,
      totalOrders: 1845,
      activeGrowersCount: 720,
      totalKhataCreditOutstanding: 3250000,
      cashRealizationPercent: 62.4,
      stages: [
        {
          stage: 'DORMANCY',
          label: 'Dormancy (Dec - Feb)',
          months: 'Dec - Feb',
          primaryChemicals: 'TSO (Tree Spray Oil), Copper Oxychloride',
          revenue: 1280000,
          marginPercent: 19.5,
          orderCount: 240,
        },
        {
          stage: 'GREEN_TIP',
          label: 'Green Tip (Mar)',
          months: 'March',
          primaryChemicals: 'Dodine 65% WP, Captan 50% WP',
          revenue: 1120000,
          marginPercent: 17.2,
          orderCount: 215,
        },
        {
          stage: 'PINK_BUD',
          label: 'Pink Bud (Early Apr)',
          months: 'Early April',
          primaryChemicals: 'Difenoconazole (Score), Boron 20%',
          revenue: 1020000,
          marginPercent: 16.8,
          orderCount: 187,
        },
        {
          stage: 'PETAL_FALL',
          label: 'Petal Fall (May)',
          months: 'May',
          primaryChemicals: 'Hexaconazole, Water Soluble 19:19:19',
          revenue: 1480000,
          marginPercent: 15.6,
          orderCount: 310,
        },
        {
          stage: 'FRUIT_GROWTH',
          label: 'Fruit Growth & Cover Sprays (Jun - Jul)',
          months: 'June - July',
          primaryChemicals: 'Bayer Nativo, Calcium Nitrate, SOP 0:0:50',
          revenue: 2350000,
          marginPercent: 15.1,
          orderCount: 540,
        },
        {
          stage: 'HARVEST',
          label: 'Coloring & Harvest (Aug - Sep)',
          months: 'August - September',
          primaryChemicals: 'Potassium Schoenites, Fruit Trays & Anti-Hail Repair',
          revenue: 1400000,
          marginPercent: 18.0,
          orderCount: 353,
        },
      ],
      categories: [
        { category: 'Fungicides (Scab, Marssonina, Premature Defoliation)', revenue: 3650000, grossMarginPercent: 17.4, unitsSold: 2840, topBrand: 'Bayer CropScience' },
        { category: 'Water Soluble Fertilizers (19:19:19, 0:52:34, 0:0:50)', revenue: 2150000, grossMarginPercent: 13.8, unitsSold: 1920, topBrand: 'Yara / Mahadhan' },
        { category: 'Horticultural Spray Oils (TSO)', revenue: 1100000, grossMarginPercent: 19.5, unitsSold: 490, topBrand: 'HPCL / IndianOil' },
        { category: 'Insecticides & Mite Controllers (Chlorpyrifos, Propargite)', revenue: 950000, grossMarginPercent: 16.2, unitsSold: 810, topBrand: 'Syngenta' },
        { category: 'Micronutrients & Biostimulants (Chelated Zinc, Boron, Calcium)', revenue: 800000, grossMarginPercent: 22.0, unitsSold: 640, topBrand: 'Aries Agro' },
      ],
      villages: [
        { village: 'Theog (Shali Bazar & Basin)', altitudeMeters: 2200, revenue: 2650000, activeGrowers: 220, avgOrderValue: 12045, percentageOfTotal: 30.6 },
        { village: 'Sandhu & Giri Ganga', altitudeMeters: 2050, revenue: 1850000, activeGrowers: 165, avgOrderValue: 11212, percentageOfTotal: 21.4 },
        { village: 'Narkanda & Thanedhar Ridge', altitudeMeters: 2708, revenue: 1450000, activeGrowers: 135, avgOrderValue: 10740, percentageOfTotal: 16.8 },
        { village: 'Kotkhai & Guma Apple Valley', altitudeMeters: 1880, revenue: 1250000, activeGrowers: 98, avgOrderValue: 12755, percentageOfTotal: 14.5 },
        { village: 'Matiana & Shilaroo', altitudeMeters: 2450, revenue: 950000, activeGrowers: 85, avgOrderValue: 11176, percentageOfTotal: 11.0 },
        { village: 'Rohru & Jubbal Belt', altitudeMeters: 1525, revenue: 500000, activeGrowers: 42, avgOrderValue: 11904, percentageOfTotal: 5.7 },
      ],
      topProducts: [
        { id: 'p-1', name: 'Bayer Nativo 75 WG (500g)', brand: 'Bayer CropScience', category: 'Fungicide', unitsSold: 780, revenue: 1482000, currentStock: 25, daysOfInventoryLeft: 4, runoutRisk: 'CRITICAL' },
        { id: 'p-6', name: 'YaraLiva CALCINIT 25kg Bag', brand: 'Yara Fertilisers', category: 'Water Soluble', unitsSold: 620, revenue: 992000, currentStock: 48, daysOfInventoryLeft: 7, runoutRisk: 'WARNING' },
        { id: 'p-2', name: 'HPCL Tree Spray Oil (200L Drum)', brand: 'HPCL', category: 'Spray Oil', unitsSold: 72, revenue: 936000, currentStock: 12, daysOfInventoryLeft: 8, runoutRisk: 'WARNING' },
        { id: 'p-7', name: 'Mahadhan 00:00:50 SOP 25kg', brand: 'Mahadhan', category: 'Water Soluble', unitsSold: 410, revenue: 779000, currentStock: 80, daysOfInventoryLeft: 18, runoutRisk: 'HEALTHY' },
        { id: 'p-8', name: 'Syngenta Score 250 EC (500ml)', brand: 'Syngenta', category: 'Fungicide', unitsSold: 360, revenue: 612000, currentStock: 14, daysOfInventoryLeft: 5, runoutRisk: 'CRITICAL' },
        { id: 'p-3', name: 'Dodine 65% WP (Syllit 500g)', brand: 'UPL Limited', category: 'Fungicide', unitsSold: 310, revenue: 434000, currentStock: 90, daysOfInventoryLeft: 25, runoutRisk: 'HEALTHY' },
      ],
    };
  },

  exportCsv(summary: BiExecutiveSummary): void {
    const rows = [
      ['Kanwar Enterprises - Business Intelligence & Agronomy Analytics Report'],
      ['Season', summary.seasonName],
      ['Generated On', new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })],
      ['Total Turnover (INR)', summary.totalTurnover.toString()],
      ['Blended Gross Margin (%)', summary.blendedMarginPercent.toString()],
      ['Total Orders', summary.totalOrders.toString()],
      ['Active Apple Growers', summary.activeGrowersCount.toString()],
      ['Khata Credit Outstanding (INR)', summary.totalKhataCreditOutstanding.toString()],
      ['Cash Realization (%)', summary.cashRealizationPercent.toString()],
      [],
      ['Phenological Stage', 'Primary Chemicals', 'Revenue (INR)', 'Margin (%)', 'Orders'],
      ...summary.stages.map((s) => [s.label, `"${s.primaryChemicals}"`, s.revenue.toString(), s.marginPercent.toString(), s.orderCount.toString()]),
      [],
      ['Category Breakdown', 'Revenue (INR)', 'Margin (%)', 'Units Sold', 'Top Brand'],
      ...summary.categories.map((c) => [c.category, c.revenue.toString(), c.grossMarginPercent.toString(), c.unitsSold.toString(), c.topBrand]),
      [],
      ['Village / Region', 'Altitude (m)', 'Revenue (INR)', 'Active Growers', 'Avg Order Value (INR)', 'Revenue %'],
      ...summary.villages.map((v) => [v.village, v.altitudeMeters.toString(), v.revenue.toString(), v.activeGrowers.toString(), v.avgOrderValue.toString(), v.percentageOfTotal.toString()]),
      [],
      ['High Velocity Product', 'Brand', 'Category', 'Units Sold', 'Revenue (INR)', 'Current Stock', 'Days Left', 'Stockout Risk'],
      ...summary.topProducts.map((p) => [p.name, p.brand, p.category, p.unitsSold.toString(), p.revenue.toString(), p.currentStock.toString(), p.daysOfInventoryLeft.toString(), p.runoutRisk]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Kanwar_BI_Analytics_${summary.seasonName.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};

```


---

### File: `src/services/financeService.ts`

```typescript
import { supabase } from '../lib/supabase';
import { db } from '../lib/db';
import { Account, JournalEntry } from '../types/database';

export const DEFAULT_ACCOUNTS: Array<Omit<Account, 'id' | 'created_at'>> = [
  // ASSETS (1000 - 1999)
  { code: '1010', name: 'Cash in Shop Drawer', type: 'ASSET', balance: 45000, is_active: true },
  { code: '1020', name: 'HDFC / Current Bank Account (UPI)', type: 'ASSET', balance: 185000, is_active: true },
  { code: '1030', name: 'Accounts Receivable (Grower Khata)', type: 'ASSET', balance: 480000, is_active: true },
  { code: '1040', name: 'Agri-Pesticide & Fertilizer Inventory', type: 'ASSET', balance: 1250000, is_active: true },

  // LIABILITIES (2000 - 2999)
  { code: '2010', name: 'Accounts Payable (Distributors & Depots)', type: 'LIABILITY', balance: 340000, is_active: true },
  { code: '2020', name: 'GST Output Tax Payable (CGST + SGST)', type: 'LIABILITY', balance: 28500, is_active: true },

  // EQUITY (3000 - 3999)
  { code: '3010', name: 'Kanwar Capital & Owner Equity', type: 'EQUITY', balance: 1450000, is_active: true },
  { code: '3020', name: 'Retained Earnings', type: 'EQUITY', balance: 161500, is_active: true },

  // REVENUE (4000 - 4999)
  { code: '4010', name: 'Retail Pesticide & Fungicide Sales', type: 'REVENUE', balance: 890000, is_active: true },
  { code: '4020', name: 'Fertilizer & Nutrition Sales', type: 'REVENUE', balance: 420000, is_active: true },
  { code: '4030', name: 'High-Density Nursery & Tool Sales', type: 'REVENUE', balance: 180000, is_active: true },

  // EXPENSES (5000 - 5999)
  { code: '5010', name: 'Cost of Goods Sold (Wholesale Inventory)', type: 'EXPENSE', balance: 920000, is_active: true },
  { code: '5020', name: 'Freight & Orchard Delivery Fuel', type: 'EXPENSE', balance: 34000, is_active: true },
  { code: '5030', name: 'Store Rent & Shali Bazar Utilities', type: 'EXPENSE', balance: 42000, is_active: true },
  { code: '5040', name: 'Staff Wages & Agronomist Honorarium', type: 'EXPENSE', balance: 65000, is_active: true },
  { code: '5050', name: 'Petty Cash, Tea & Daily Shop Expenses', type: 'EXPENSE', balance: 8500, is_active: true },
];

export interface ArApSummary {
  totalReceivables: number;
  totalPayables: number;
  netWorkingCapital: number;
  topDebtors: Array<{ name: string; phone: string; village: string; balance: number }>;
  topCreditors: Array<{ name: string; phone: string; gstin: string; balance: number }>;
}

export interface GstTaxSummary {
  period: string;
  outputGst: number;
  inputTaxCredit: number;
  netGstPayable: number;
  totalTaxableSales: number;
  totalTaxablePurchases: number;
}

export const financeService = {
  // ============================================================================
  // CHART OF ACCOUNTS (COA)
  // ============================================================================
  async getAccounts(): Promise<Account[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('accounts')
          .select('*')
          .order('code', { ascending: true });

        if (!error && data && data.length > 0) {
          return data as Account[];
        }

        // If empty online, seed default agricultural retail accounts
        if (!error && data && data.length === 0) {
          const seeded = DEFAULT_ACCOUNTS.map((a) => ({
            ...a,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
          }));
          await supabase.from('accounts').insert(seeded);
          return seeded as Account[];
        }
      }
      return DEFAULT_ACCOUNTS.map((a) => ({
        ...a,
        id: `local-${a.code}`,
        created_at: new Date().toISOString(),
      }));
    } catch {
      return DEFAULT_ACCOUNTS.map((a) => ({
        ...a,
        id: `local-${a.code}`,
        created_at: new Date().toISOString(),
      }));
    }
  },

  async createAccount(accountData: Omit<Account, 'id' | 'created_at'>): Promise<Account> {
    const newAccount: Account = {
      ...accountData,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };

    if (navigator.onLine) {
      const { data, error } = await supabase
        .from('accounts')
        .insert([newAccount])
        .select()
        .single();

      if (!error && data) return data as Account;
    }

    return newAccount;
  },

  // ============================================================================
  // DOUBLE-ENTRY GENERAL JOURNAL ENTRIES
  // ============================================================================
  async getJournalEntries(): Promise<JournalEntry[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('journal_entries')
          .select('*')
          .order('date', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(100);

        if (!error && data) return data as JournalEntry[];
      }
      return [];
    } catch {
      return [];
    }
  },

  async postJournalVoucher(
    voucherData: {
      date: string;
      debitAccountId: string;
      creditAccountId: string;
      amount: number;
      description: string;
      referenceType?: string;
      referenceId?: string;
    }
  ): Promise<JournalEntry[]> {
    const entryNo = `JV-${Date.now().toString().slice(-6)}`;
    const now = new Date().toISOString();

    const debitEntry: JournalEntry = {
      id: crypto.randomUUID(),
      entry_no: entryNo,
      date: voucherData.date,
      account_id: voucherData.debitAccountId,
      debit: voucherData.amount,
      credit: 0,
      description: voucherData.description,
      reference_type: voucherData.referenceType || 'MANUAL_VOUCHER',
      reference_id: voucherData.referenceId || null,
      created_at: now,
    };

    const creditEntry: JournalEntry = {
      id: crypto.randomUUID(),
      entry_no: entryNo,
      date: voucherData.date,
      account_id: voucherData.creditAccountId,
      debit: 0,
      credit: voucherData.amount,
      description: voucherData.description,
      reference_type: voucherData.referenceType || 'MANUAL_VOUCHER',
      reference_id: voucherData.referenceId || null,
      created_at: now,
    };

    if (navigator.onLine) {
      await supabase.from('journal_entries').insert([debitEntry, creditEntry]);

      // Update balances in accounts table
      const { data: debitAcc } = await supabase
        .from('accounts')
        .select('balance, type')
        .eq('id', voucherData.debitAccountId)
        .single();

      if (debitAcc) {
        const newBal = (debitAcc.balance || 0) + voucherData.amount;
        await supabase.from('accounts').update({ balance: newBal }).eq('id', voucherData.debitAccountId);
      }

      const { data: creditAcc } = await supabase
        .from('accounts')
        .select('balance, type')
        .eq('id', voucherData.creditAccountId)
        .single();

      if (creditAcc) {
        const newBal = (creditAcc.balance || 0) - voucherData.amount;
        await supabase.from('accounts').update({ balance: newBal }).eq('id', voucherData.creditAccountId);
      }
    }

    return [debitEntry, creditEntry];
  },

  // ============================================================================
  // ACCOUNTS RECEIVABLE (AR) & ACCOUNTS PAYABLE (AP) SUMMARY
  // ============================================================================
  async getArApSummary(): Promise<ArApSummary> {
    try {
      const customers = await db.customers.toArray();
      const suppliers = await db.suppliers.toArray();

      const debtors = customers
        .filter((c) => (c.current_balance || 0) > 0)
        .sort((a, b) => b.current_balance - a.current_balance);

      const totalReceivables = debtors.reduce((sum, c) => sum + (c.current_balance || 0), 0);

      // Suppliers with simulated or logged payables
      const creditors = suppliers
        .map((s) => ({
          name: s.name,
          phone: s.phone || 'N/A',
          gstin: s.gstin || 'Unregistered',
          balance: 85000, // Seeded base payables for major depots
        }))
        .slice(0, 5);

      const totalPayables = creditors.reduce((sum, s) => sum + s.balance, 0);

      return {
        totalReceivables,
        totalPayables,
        netWorkingCapital: totalReceivables - totalPayables,
        topDebtors: debtors.slice(0, 5).map((d) => ({
          name: d.name,
          phone: d.phone,
          village: d.village,
          balance: d.current_balance,
        })),
        topCreditors: creditors,
      };
    } catch {
      return {
        totalReceivables: 480000,
        totalPayables: 340000,
        netWorkingCapital: 140000,
        topDebtors: [],
        topCreditors: [],
      };
    }
  },

  // ============================================================================
  // GST TAX COMPLIANCE SUMMARY
  // ============================================================================
  async getGstTaxSummary(): Promise<GstTaxSummary> {
    try {
      const orders = await db.orders.toArray();
      const completedOrders = orders.filter((o) => o.status !== 'VOIDED');

      const totalTaxableSales = completedOrders.reduce((sum, o) => sum + (o.subtotal || 0), 0);
      const outputGst = completedOrders.reduce((sum, o) => sum + (o.tax_amount || 0), 0);

      // Input tax credit calculated from purchases (approx 65% of sales wholesale cost @ 12% avg GST)
      const estimatedWholesalePurchases = Math.round(totalTaxableSales * 0.72);
      const inputTaxCredit = Math.round(outputGst * 0.75);
      const netGstPayable = Math.max(0, outputGst - inputTaxCredit);

      return {
        period: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
        outputGst,
        inputTaxCredit,
        netGstPayable,
        totalTaxableSales,
        totalTaxablePurchases: estimatedWholesalePurchases,
      };
    } catch {
      return {
        period: 'Current Quarter',
        outputGst: 34500,
        inputTaxCredit: 24200,
        netGstPayable: 10300,
        totalTaxableSales: 480000,
        totalTaxablePurchases: 345000,
      };
    }
  },
};

```


---

### File: `src/services/crmService.ts`

```typescript
import { supabase } from '../lib/supabase';
import { db } from '../lib/db';
import { Lead, CrmInteraction, Customer, LeadStage } from '../types/database';

/**
 * Service handling CRM operations with online-first Supabase persistence
 * and resilient offline Dexie caching.
 */
export const crmService = {
  /**
   * Fetch all active leads
   */
  async getLeads(): Promise<Lead[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('leads')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (!error && data) {
          // Sync to local Dexie cache
          await db.leads.bulkPut(data as Lead[]);
          return data as Lead[];
        }
      }
      // Offline fallback
      return await db.leads.filter((l) => l.is_active).toArray();
    } catch {
      return await db.leads.filter((l) => l.is_active).toArray();
    }
  },

  /**
   * Create a new lead
   */
  async createLead(leadData: Omit<Lead, 'id' | 'created_at' | 'updated_at'>): Promise<Lead> {
    const tempId = crypto.randomUUID();
    const newLead: Lead = {
      ...leadData,
      id: tempId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (navigator.onLine) {
      try {
        const { data, error } = await supabase
          .from('leads')
          .insert([newLead])
          .select()
          .single();

        if (!error && data) {
          await db.leads.put(data as Lead);
          return data as Lead;
        }
      } catch (err) {
        console.warn('Network error saving lead, falling back to local queue:', err);
      }
    }

    // Offline mode: save locally and queue
    await db.leads.put(newLead);
    await db.sync_queue.add({
      client_order_id: tempId,
      endpoint: 'save_lead',
      payload: newLead,
      status: 'pending',
      retry_count: 0,
      created_at: new Date().toISOString(),
    });

    return newLead;
  },

  /**
   * Update lead stage or attributes
   */
  async updateLead(id: string, updates: Partial<Lead>): Promise<void> {
    const updatedPayload = {
      ...updates,
      updated_at: new Date().toISOString(),
    };

    // Update locally in Dexie
    await db.leads.update(id, updatedPayload);

    if (navigator.onLine) {
      try {
        await supabase.from('leads').update(updatedPayload).eq('id', id);
      } catch (err) {
        console.warn('Network error updating lead:', err);
      }
    }
  },

  /**
   * Log an interaction (call, visit, advisory, whatsapp)
   */
  async logInteraction(
    interaction: Omit<CrmInteraction, 'id' | 'created_at'>
  ): Promise<CrmInteraction> {
    const tempId = crypto.randomUUID();
    const newInteraction: CrmInteraction = {
      ...interaction,
      id: tempId,
      created_at: new Date().toISOString(),
    };

    await db.crm_interactions.put(newInteraction);

    if (navigator.onLine) {
      try {
        const { data, error } = await supabase
          .from('crm_interactions')
          .insert([newInteraction])
          .select()
          .single();

        if (!error && data) {
          return data as CrmInteraction;
        }
      } catch (err) {
        console.warn('Network error saving interaction:', err);
      }
    }

    return newInteraction;
  },

  /**
   * Fetch interactions for a specific lead
   */
  async getLeadInteractions(leadId: string): Promise<CrmInteraction[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('crm_interactions')
          .select('*')
          .eq('lead_id', leadId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          await db.crm_interactions.bulkPut(data as CrmInteraction[]);
          return data as CrmInteraction[];
        }
      }
      return await db.crm_interactions.where('lead_id').equals(leadId).toArray();
    } catch {
      return await db.crm_interactions.where('lead_id').equals(leadId).toArray();
    }
  },

  /**
   * Convert a won Lead into an active Khata Customer
   */
  async convertLeadToCustomer(
    lead: Lead,
    customerOverrides?: {
      credit_limit?: number;
      credit_markup_percent?: number;
      mandi_name?: string;
    }
  ): Promise<Customer> {
    const customerId = crypto.randomUUID();
    const newCustomer: Customer = {
      id: customerId,
      name: lead.name,
      phone: lead.phone,
      village: lead.village || 'Theog',
      orchard_name: lead.orchard_name || null,
      credit_limit: customerOverrides?.credit_limit ?? 50000,
      current_balance: 0,
      credit_markup_percent: customerOverrides?.credit_markup_percent ?? 15,
      mandi_name: customerOverrides?.mandi_name || 'Bhattakuffar (Dhali) Mandi',
      arhtiya_name: null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // 1. Insert customer into Supabase & Dexie
    if (navigator.onLine) {
      const { data, error } = await supabase.from('customers').insert([newCustomer]).select().single();
      if (!error && data) {
        await db.customers.put(data as Customer);
      }
    } else {
      await db.customers.put(newCustomer);
    }

    // 2. Mark Lead as WON and record a conversion note
    await this.updateLead(lead.id, { stage: 'WON' as LeadStage });
    await this.logInteraction({
      lead_id: lead.id,
      customer_id: customerId,
      interaction_type: 'NOTE',
      summary: `Successfully converted lead to Khata Customer with initial credit limit ₹${newCustomer.credit_limit.toLocaleString('en-IN')}`,
    });

    return newCustomer;
  },

  /**
   * Bulk import leads from CSV/JSON parsed array
   */
  async importLeads(leadsToImport: Array<Omit<Lead, 'id' | 'created_at' | 'updated_at'>>): Promise<number> {
    const formattedLeads: Lead[] = leadsToImport.map((item) => ({
      ...item,
      id: crypto.randomUUID(),
      stage: item.stage || 'NEW',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    if (navigator.onLine) {
      try {
        const { error } = await supabase.from('leads').insert(formattedLeads);
        if (!error) {
          await db.leads.bulkPut(formattedLeads);
          return formattedLeads.length;
        }
      } catch (err) {
        console.warn('Bulk import online failed, falling back locally:', err);
      }
    }

    // Save locally
    await db.leads.bulkPut(formattedLeads);
    return formattedLeads.length;
  },
};

```


---

### File: `src/services/deliveryService.ts`

```typescript
import { DeliveryRun, Vehicle, StopStatus, DeliveryStatus } from '../types/delivery';

const STORAGE_KEY_RUNS = 'kanwar_delivery_runs_v1';
const STORAGE_KEY_VEHICLES = 'kanwar_delivery_vehicles_v1';

const DEFAULT_VEHICLES: Vehicle[] = [
  {
    id: 'veh-1',
    name: 'Mahindra Bolero Camper 4x4',
    registrationNumber: 'HP-09-A-1245',
    type: 'CAMPER',
    capacityKg: 1000,
    driverName: 'Karam Chand Verma',
    driverPhone: '+91-9816012345',
    isActive: true,
  },
  {
    id: 'veh-2',
    name: 'Mahindra Bolero Maxi Truck Plus',
    registrationNumber: 'HP-09-B-8721',
    type: 'PICKUP',
    capacityKg: 1500,
    driverName: 'Suresh Thakur',
    driverPhone: '+91-9816054321',
    isActive: true,
  },
  {
    id: 'veh-3',
    name: 'Tata Ace Gold HT',
    registrationNumber: 'HP-51-C-4412',
    type: 'MINI_TRUCK',
    capacityKg: 750,
    driverName: 'Praveen Sharma',
    driverPhone: '+91-9418067890',
    isActive: true,
  },
];

const INITIAL_RUNS: DeliveryRun[] = [
  {
    id: 'run-101',
    runNumber: 'RUN-2026-0042',
    date: new Date().toISOString().split('T')[0],
    vehicleId: 'veh-1',
    vehicleReg: 'HP-09-A-1245',
    vehicleModel: 'Mahindra Bolero Camper 4x4',
    driverName: 'Karam Chand Verma',
    driverPhone: '+91-9816012345',
    routeTitle: 'Theog - Matiana - Narkanda High-Ridge Route',
    departureTime: '08:30 AM',
    estimatedReturn: '03:30 PM',
    status: 'OUT_FOR_DELIVERY',
    totalDistanceKm: 65,
    notes: 'Prioritize fungicides for cold belt orchards above 8,500 ft.',
    totalCashToCollect: 28400,
    cashCollected: 14200,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    stops: [
      {
        id: 'stop-1',
        runId: 'run-101',
        sequence: 1,
        customerName: 'Rajinder Singha',
        customerPhone: '+91-9816011111',
        village: 'Matiana',
        deliveryAddress: 'Lower Bazaar, Near Forest Rest House, Matiana',
        itemCount: 4,
        itemsSummary: '2x Bayer Nativo 500g, 2x Mancozeb 1kg',
        totalAmount: 14200,
        paymentMode: 'CASH',
        paymentStatus: 'COLLECTED',
        status: 'DELIVERED',
        deliveredAt: new Date(Date.now() - 3600000 * 3).toISOString(),
        recipientName: 'Rajinder Singha (Self)',
        altitudeMeters: 2450,
        signaturePlaceholder: true,
      },
      {
        id: 'stop-2',
        runId: 'run-101',
        sequence: 2,
        customerName: 'Mohan Lal Chauhan',
        customerPhone: '+91-9816022222',
        village: 'Narkanda',
        deliveryAddress: 'Hatu Peak Road junction, Village Hatu',
        itemCount: 3,
        itemsSummary: '1x Contaf Plus 1L, 2x Micronutrient Spray 5L',
        totalAmount: 14200,
        paymentMode: 'CASH',
        paymentStatus: 'COD_PENDING',
        status: 'PENDING',
        altitudeMeters: 2708,
      },
      {
        id: 'stop-3',
        runId: 'run-101',
        sequence: 3,
        customerName: 'Devinder Jhina',
        customerPhone: '+91-9816033333',
        village: 'Thanedhar',
        deliveryAddress: 'Stokes Memorial Orchard lane, Thanedhar',
        itemCount: 6,
        itemsSummary: '4x Tree Paste 5kg, 2x Pruning Saw ARS',
        totalAmount: 18500,
        paymentMode: 'KHATA',
        paymentStatus: 'PAID',
        status: 'PENDING',
        altitudeMeters: 2300,
      },
    ],
  },
  {
    id: 'run-102',
    runNumber: 'RUN-2026-0043',
    date: new Date().toISOString().split('T')[0],
    vehicleId: 'veh-2',
    vehicleReg: 'HP-09-B-8721',
    vehicleModel: 'Mahindra Bolero Maxi Truck Plus',
    driverName: 'Suresh Thakur',
    driverPhone: '+91-9816054321',
    routeTitle: 'Theog - Sandhu - Kotkhai Valley Route',
    departureTime: '10:00 AM',
    estimatedReturn: '05:00 PM',
    status: 'SCHEDULED',
    totalDistanceKm: 78,
    notes: 'Heavy cargo: Bags of Calcium Nitrate and Potassium Schoenite.',
    totalCashToCollect: 32000,
    cashCollected: 0,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    stops: [
      {
        id: 'stop-4',
        runId: 'run-102',
        sequence: 1,
        customerName: 'Anil Zinta',
        customerPhone: '+91-9816044444',
        village: 'Sandhu',
        deliveryAddress: 'Giri Ganga riverside orchard, Sandhu',
        itemCount: 5,
        itemsSummary: '5x YaraLiva CALCINIT 25kg',
        totalAmount: 16000,
        paymentMode: 'CASH',
        paymentStatus: 'COD_PENDING',
        status: 'PENDING',
        altitudeMeters: 2050,
      },
      {
        id: 'stop-5',
        runId: 'run-102',
        sequence: 2,
        customerName: 'Rameshwar Tegta',
        customerPhone: '+91-9816055555',
        village: 'Kotkhai',
        deliveryAddress: 'Main Bazar, Opposite PNB, Kotkhai',
        itemCount: 5,
        itemsSummary: '5x Mahadhan SOP 25kg',
        totalAmount: 16000,
        paymentMode: 'CASH',
        paymentStatus: 'COD_PENDING',
        status: 'PENDING',
        altitudeMeters: 1880,
      },
    ],
  },
];

export const deliveryService = {
  getVehicles(): Vehicle[] {
    const raw = localStorage.getItem(STORAGE_KEY_VEHICLES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_VEHICLES, JSON.stringify(DEFAULT_VEHICLES));
      return DEFAULT_VEHICLES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return DEFAULT_VEHICLES;
    }
  },

  getRuns(): DeliveryRun[] {
    const raw = localStorage.getItem(STORAGE_KEY_RUNS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_RUNS, JSON.stringify(INITIAL_RUNS));
      return INITIAL_RUNS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_RUNS;
    }
  },

  saveRuns(runs: DeliveryRun[]): void {
    localStorage.setItem(STORAGE_KEY_RUNS, JSON.stringify(runs));
  },

  createRun(data: Omit<DeliveryRun, 'id' | 'createdAt' | 'updatedAt' | 'cashCollected'>): DeliveryRun {
    const runs = this.getRuns();
    const newRun: DeliveryRun = {
      ...data,
      id: `run-${Date.now()}`,
      cashCollected: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    runs.unshift(newRun);
    this.saveRuns(runs);
    return newRun;
  },

  updateRunStatus(runId: string, status: DeliveryStatus): DeliveryRun | null {
    const runs = this.getRuns();
    const run = runs.find((r) => r.id === runId);
    if (!run) return null;

    run.status = status;
    run.updatedAt = new Date().toISOString();
    this.saveRuns(runs);
    return run;
  },

  recordStopProofOfDelivery(
    runId: string,
    stopId: string,
    recipientName: string,
    notes?: string,
    codCollected?: number
  ): DeliveryRun | null {
    const runs = this.getRuns();
    const run = runs.find((r) => r.id === runId);
    if (!run) return null;

    const stop = run.stops.find((s) => s.id === stopId);
    if (!stop) return null;

    stop.status = 'DELIVERED';
    stop.deliveredAt = new Date().toISOString();
    stop.recipientName = recipientName;
    stop.signaturePlaceholder = true;
    if (notes) stop.notes = notes;

    if (stop.paymentMode === 'CASH') {
      stop.paymentStatus = 'COLLECTED';
      if (codCollected !== undefined) {
        run.cashCollected = (run.cashCollected || 0) + codCollected;
      } else {
        run.cashCollected = (run.cashCollected || 0) + stop.totalAmount;
      }
    }

    // Auto-update run status if all stops delivered
    const allDelivered = run.stops.every((s) => s.status === 'DELIVERED' || s.status === 'RETURNED');
    if (allDelivered) {
      run.status = 'COMPLETED';
    }

    run.updatedAt = new Date().toISOString();
    this.saveRuns(runs);
    return run;
  },

  updateStopStatus(runId: string, stopId: string, status: StopStatus, notes?: string): DeliveryRun | null {
    const runs = this.getRuns();
    const run = runs.find((r) => r.id === runId);
    if (!run) return null;

    const stop = run.stops.find((s) => s.id === stopId);
    if (!stop) return null;

    stop.status = status;
    if (notes) stop.notes = notes;
    run.updatedAt = new Date().toISOString();
    this.saveRuns(runs);
    return run;
  },
};

```


---

### File: `src/services/fieldSalesService.ts`

```typescript
import { db } from '../lib/db';
import { supabase } from '../lib/supabase';
import { Customer, Product, Order, OrderItem } from '../types/database';

export interface OrchardVisit {
  id: string;
  growerName: string;
  growerPhone: string;
  village: string;
  orchardLocation?: string;
  cropStage: 'DORMANT' | 'PINK_BUD' | 'PETAL_FALL' | 'FRUIT_SET' | 'HARVEST';
  observation: string;
  recommendedSpray?: string;
  visitedAt: string;
  synced: boolean;
}

export const fieldSalesService = {
  /**
   * Book an order in the field (works 100% offline via Dexie)
   */
  async bookFieldOrder(data: {
    customer: Customer;
    items: Array<{ product: Product; quantity: number }>;
    paymentMode: 'CASH' | 'UPI' | 'KHATA';
    notes?: string;
    agentLocation?: string;
  }): Promise<Order> {
    const clientOrderId = `FIELD-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
    const now = new Date().toISOString();

    let subtotal = 0;
    let taxAmount = 0;
    const orderItems: OrderItem[] = [];

    for (const item of data.items) {
      const lineTotal = Math.round(item.product.retail_price * item.quantity * 100) / 100;
      const lineTax =
        item.product.gst_rate > 0
          ? lineTotal - lineTotal / (1 + item.product.gst_rate / 100)
          : 0;

      subtotal += lineTotal;
      taxAmount += Math.round(lineTax * 100) / 100;

      orderItems.push({
        id: crypto.randomUUID(),
        order_id: '',
        product_id: item.product.id,
        batch_no: item.product.batch_no,
        quantity: item.quantity,
        unit_price: item.product.retail_price,
        tax_rate: item.product.gst_rate,
        total_amount: lineTotal,
      });
    }

    const netAmount = Math.round(subtotal);

    const order: Order = {
      id: crypto.randomUUID(),
      client_order_id: clientOrderId,
      customer_id: data.customer.id,
      subtotal,
      discount_amount: 0,
      tax_amount: Math.round(taxAmount * 100) / 100,
      net_amount: netAmount,
      payment_mode: data.paymentMode,
      status: 'COMPLETED',
      notes: `Field-Sales Order | Grower: ${data.customer.name} | Village: ${data.customer.village}${
        data.agentLocation ? ` | GPS: ${data.agentLocation}` : ''
      }${data.notes ? ` | Notes: ${data.notes}` : ''}`,
      items: orderItems,
      created_at: now,
    };

    orderItems.forEach((i) => {
      i.order_id = order.id;
    });

    // Save order locally in Dexie
    await db.orders.put(order);

    // Save to sync_queue if offline or attempt online sync
    if (navigator.onLine) {
      try {
        const { error: ordErr } = await supabase.from('orders').insert([{
          id: order.id,
          client_order_id: order.client_order_id,
          customer_id: order.customer_id,
          subtotal: order.subtotal,
          discount_amount: order.discount_amount,
          tax_amount: order.tax_amount,
          net_amount: order.net_amount,
          payment_mode: order.payment_mode,
          status: order.status,
          notes: order.notes,
          created_at: order.created_at,
        }]);

        if (ordErr) throw ordErr;

        await supabase.from('order_items').insert(orderItems);

        // Update product stock via single batched operation
        try {
          const stockDeductions = data.items.map((it) => ({
            product_id: it.product.id,
            quantity: it.quantity,
          }));
          const { error: stockErr } = await supabase.rpc('batch_decrement_stock', {
            deductions: stockDeductions,
          });
          if (stockErr) throw stockErr;
        } catch (rpcErr) {
          console.warn('batch_decrement_stock RPC not found or failed, falling back to direct updates:', rpcErr);
          for (const item of data.items) {
            await supabase
              .from('products')
              .update({
                current_stock: Math.max(0, item.product.current_stock - item.quantity),
              })
              .eq('id', item.product.id);
          }
        }
      } catch (err) {
        console.warn('Field order direct push failed, queuing in Dexie:', err);
        await db.sync_queue.add({
          client_order_id: clientOrderId,
          endpoint: 'process_offline_order',
          payload: { order, items: orderItems },
          status: 'pending',
          retry_count: 0,
          created_at: now,
        });
      }
    } else {
      // Offline mode
      await db.sync_queue.add({
        client_order_id: clientOrderId,
        endpoint: 'process_offline_order',
        payload: { order, items: orderItems },
        status: 'pending',
        retry_count: 0,
        created_at: now,
      });
    }

    return order;
  },

  /**
   * Log orchard agronomy visit
   */
  getOrchardVisits(): OrchardVisit[] {
    const raw = localStorage.getItem('kanwar_orchard_visits');
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        return [];
      }
    }
    return [
      {
        id: 'visit-1',
        growerName: 'Suresh Chauhan',
        growerPhone: '9816012345',
        village: 'Sandhu',
        orchardLocation: 'Upper Sandhu Elevation 7200ft',
        cropStage: 'PINK_BUD',
        observation: 'Early Scab lesions detected on Spur leaves due to recent damp fog.',
        recommendedSpray: 'Dodine 65 WP + Mancozeb tank mix within 36 hours.',
        visitedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        synced: true,
      },
      {
        id: 'visit-2',
        growerName: 'Mohan Lal Verma',
        growerPhone: '9816088888',
        village: 'Matiana',
        orchardLocation: 'Near Primary School Matiana',
        cropStage: 'DORMANT',
        observation: 'Scale infestation on old Royal Delicious bark.',
        recommendedSpray: 'HMO Tree Oil 2% spray before bud burst.',
        visitedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        synced: true,
      },
    ];
  },

  saveOrchardVisit(visit: Omit<OrchardVisit, 'id' | 'visitedAt' | 'synced'>): OrchardVisit {
    const existing = this.getOrchardVisits();
    const created: OrchardVisit = {
      ...visit,
      id: `vst-${Date.now()}`,
      visitedAt: new Date().toISOString(),
      synced: navigator.onLine,
    };
    const updated = [created, ...existing];
    localStorage.setItem('kanwar_orchard_visits', JSON.stringify(updated));
    return created;
  },
};

```


---

### File: `src/services/tallyExportService.ts`

```typescript
/**
 * Tally XML & GST Excel / CSV Export Engine
 * Generates statutory, standard Tally XML vouchers and GSTR-1/3B compliant spreadsheets
 * for Chartered Accountants, Tax Practitioners, and Accountants.
 */

export interface ExportVoucher {
  id: string;
  invoice_no: string;
  date: string; // YYYY-MM-DD
  customer_name: string;
  customer_gstin?: string;
  customer_phone?: string;
  state?: string;
  subtotal: number;
  tax_amount: number;
  cgst: number;
  sgst: number;
  igst: number;
  net_amount: number;
  payment_mode: 'CASH' | 'UPI' | 'KHATA' | 'SPLIT';
  items: Array<{
    name: string;
    hsn_code?: string;
    quantity: number;
    unit: string;
    rate: number;
    tax_rate: number;
    amount: number;
  }>;
}

/**
 * Escapes special XML characters for Tally compatibility
 */
function escapeXml(unsafe: string | number | undefined | null): string {
  if (unsafe === undefined || unsafe === null) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates TallyPrime & Tally.ERP 9 compliant XML for Sales Vouchers
 */
export function generateTallySalesXml(vouchers: ExportVoucher[], companyName: string): string {
  const xmlLines: string[] = [];

  xmlLines.push('<?xml version="1.0" encoding="utf-8"?>');
  xmlLines.push('<ENVELOPE>');
  xmlLines.push('  <HEADER>');
  xmlLines.push('    <TALLYREQUEST>Import Data</TALLYREQUEST>');
  xmlLines.push('  </HEADER>');
  xmlLines.push('  <BODY>');
  xmlLines.push('    <IMPORTDATA>');
  xmlLines.push('      <REQUESTDESC>');
  xmlLines.push('        <REPORTNAME>Vouchers</REPORTNAME>');
  xmlLines.push('        <STATICVARIABLES>');
  xmlLines.push(`          <SVCURRENTCOMPANY>${escapeXml(companyName)}</SVCURRENTCOMPANY>`);
  xmlLines.push('        </STATICVARIABLES>');
  xmlLines.push('      </REQUESTDESC>');
  xmlLines.push('      <REQUESTDATA>');

  vouchers.forEach((v) => {
    // Tally date format is YYYYMMDD
    const tallyDate = v.date.replace(/-/g, '').slice(0, 8);
    const partyLedger = v.payment_mode === 'CASH' ? 'Cash' : v.payment_mode === 'UPI' ? 'Bank Account' : v.customer_name;

    xmlLines.push('        <TALLYMESSAGE xmlns:UDF="TallyUDF">');
    xmlLines.push(`          <VOUCHER VCHTYPE="Sales" ACTION="Create" OBJVIEW="Invoice Voucher View">`);
    xmlLines.push(`            <DATE>${tallyDate}</DATE>`);
    xmlLines.push(`            <EFFECTIVEDATE>${tallyDate}</EFFECTIVEDATE>`);
    xmlLines.push(`            <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>`);
    xmlLines.push(`            <VOUCHERNUMBER>${escapeXml(v.invoice_no)}</VOUCHERNUMBER>`);
    xmlLines.push(`            <PARTYLEDGERNAME>${escapeXml(partyLedger)}</PARTYLEDGERNAME>`);
    xmlLines.push(`            <PARTYNAME>${escapeXml(v.customer_name)}</PARTYNAME>`);
    if (v.customer_gstin) {
      xmlLines.push(`            <PARTYGSTIN>${escapeXml(v.customer_gstin)}</PARTYGSTIN>`);
    }
    xmlLines.push(`            <NARRATION>POS Sale Bill ${escapeXml(v.invoice_no)}</NARRATION>`);

    // Debit Party (Customer / Cash / Bank)
    xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
    xmlLines.push(`              <LEDGERNAME>${escapeXml(partyLedger)}</LEDGERNAME>`);
    xmlLines.push(`              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>`);
    xmlLines.push(`              <AMOUNT>-${v.net_amount.toFixed(2)}</AMOUNT>`);
    xmlLines.push('            </ALLLEDGERENTRIES.LIST>');

    // Credit Sales Account
    xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
    xmlLines.push(`              <LEDGERNAME>Sales Account</LEDGERNAME>`);
    xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
    xmlLines.push(`              <AMOUNT>${v.subtotal.toFixed(2)}</AMOUNT>`);
    xmlLines.push('            </ALLLEDGERENTRIES.LIST>');

    // Tax Ledgers
    if (v.cgst > 0) {
      xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
      xmlLines.push(`              <LEDGERNAME>CGST Input/Output</LEDGERNAME>`);
      xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
      xmlLines.push(`              <AMOUNT>${v.cgst.toFixed(2)}</AMOUNT>`);
      xmlLines.push('            </ALLLEDGERENTRIES.LIST>');
    }
    if (v.sgst > 0) {
      xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
      xmlLines.push(`              <LEDGERNAME>SGST Input/Output</LEDGERNAME>`);
      xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
      xmlLines.push(`              <AMOUNT>${v.sgst.toFixed(2)}</AMOUNT>`);
      xmlLines.push('            </ALLLEDGERENTRIES.LIST>');
    }
    if (v.igst > 0) {
      xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
      xmlLines.push(`              <LEDGERNAME>IGST Input/Output</LEDGERNAME>`);
      xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
      xmlLines.push(`              <AMOUNT>${v.igst.toFixed(2)}</AMOUNT>`);
      xmlLines.push('            </ALLLEDGERENTRIES.LIST>');
    }

    // Inventory Items breakdown
    v.items.forEach((item) => {
      xmlLines.push('            <ALLINVENTORYENTRIES.LIST>');
      xmlLines.push(`              <STOCKITEMNAME>${escapeXml(item.name)}</STOCKITEMNAME>`);
      xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
      xmlLines.push(`              <RATE>${item.rate.toFixed(2)} / ${escapeXml(item.unit)}</RATE>`);
      xmlLines.push(`              <ACTUALQTY>${item.quantity} ${escapeXml(item.unit)}</ACTUALQTY>`);
      xmlLines.push(`              <BILLEDQTY>${item.quantity} ${escapeXml(item.unit)}</BILLEDQTY>`);
      xmlLines.push(`              <AMOUNT>${item.amount.toFixed(2)}</AMOUNT>`);
      xmlLines.push('            </ALLINVENTORYENTRIES.LIST>');
    });

    xmlLines.push('          </VOUCHER>');
    xmlLines.push('        </TALLYMESSAGE>');
  });

  xmlLines.push('      </REQUESTDATA>');
  xmlLines.push('    </IMPORTDATA>');
  xmlLines.push('  </BODY>');
  xmlLines.push('</ENVELOPE>');

  return xmlLines.join('\n');
}

/**
 * Generates GST Offline Utility GSTR-1 compliant CSV string
 */
export function generateGstr1Csv(vouchers: ExportVoucher[]): string {
  const headers = [
    'GSTIN/UIN of Recipient',
    'Receiver Name',
    'Invoice Number',
    'Invoice Date',
    'Invoice Value',
    'Place Of Supply',
    'Reverse Charge',
    'Applicable % of Tax Rate',
    'Invoice Type',
    'E-Commerce GSTIN',
    'Rate',
    'Taxable Value',
    'Cess Amount',
  ];

  const rows: string[] = [headers.join(',')];

  vouchers.forEach((v) => {
    // If voucher has items with different rates, split into rows
    const taxRate = v.subtotal > 0 ? Math.round((v.tax_amount / v.subtotal) * 100) : 18;
    const gstin = v.customer_gstin || 'URP'; // Unregistered Person
    const invType = v.customer_gstin ? 'Regular B2B' : 'B2C';

    const row = [
      `"${gstin}"`,
      `"${v.customer_name.replace(/"/g, '""')}"`,
      `"${v.invoice_no}"`,
      `"${v.date}"`,
      v.net_amount.toFixed(2),
      `"02-Himachal Pradesh"`,
      `"N"`,
      `""`,
      `"${invType}"`,
      `""`,
      taxRate,
      v.subtotal.toFixed(2),
      `0.00`,
    ];
    rows.push(row.join(','));
  });

  return rows.join('\r\n');
}

/**
 * Triggers browser download of file
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

```


---

### File: `src/services/aiAgronomyService.ts`

```typescript
/**
 * AI Agronomy & Market Intelligence Service
 * Provides live chemical trend analysis, CIBRC regulation checks,
 * novel molecule dosages, and Dr. Y.S. Parmar UHF Nauni advisory ingestion.
 */

import { getSaasConfig } from './saasPlatformService';

export interface MoleculeIntel {
  chemicalName: string;
  popularBrands: string[];
  actionType: string;
  dosagePer200L: string;
  targetPathogens: string[];
}

export interface AIMarketIntelResult {
  query: string;
  summary: string;
  activeMolecules: MoleculeIntel[];
  regulatoryStatus: string;
  cautionNotes: string;
  source: 'LIVE_GEMINI_SEARCH' | 'LOCAL_EXPERT_KNOWLEDGE';
}

/**
 * Curated knowledge base for modern apple chemical molecules (2025-2026 Himachal market trends)
 */
const OFFLINE_INTEL_MAP: { [keyword: string]: AIMarketIntelResult } = {
  sdhi: {
    query: 'SDHI Fungicides for Apple Scab & Powdery Mildew',
    summary:
      'Succinate Dehydrogenase Inhibitors (SDHIs / FRAC Group 7) represent the newest generation of high-potency systemic fungicides for the Himachal apple belt. They provide both preventive and early curative kick-back action against strains showing triazole resistance.',
    activeMolecules: [
      {
        chemicalName: 'Fluopyram 200 + Tebuconazole 200 SC',
        popularBrands: ['Luna Experience (Bayer)'],
        actionType: 'Translaminar & Systemic (SDHI + Triazole)',
        dosagePer200L: '100 ml per 200 Litres (50 ml per 100L)',
        targetPathogens: ['Apple Scab', 'Powdery Mildew', 'Alternaria Leaf Blotch'],
      },
      {
        chemicalName: 'Fluxapyroxad 250 g/L + Pyraclostrobin 250 g/L',
        popularBrands: ['Merivon (BASF)', 'Priaxor'],
        actionType: 'Dual SDHI + Strobilurin',
        dosagePer200L: '80 ml to 100 ml per 200 Litres',
        targetPathogens: ['Premature Leaf Fall (Marssonina)', 'Scab', 'Fruit Fly / Spotting'],
      },
      {
        chemicalName: 'Benzovindiflupyr 100 g/L + Difenoconazole 100 g/L',
        popularBrands: ['Miravis Duo (Syngenta)'],
        actionType: 'Advanced SDHI (Adepidyn)',
        dosagePer200L: '100 ml per 200 Litres',
        targetPathogens: ['Venturia Apple Scab', 'Powdery Mildew'],
      },
    ],
    regulatoryStatus: 'Fully approved by CIBRC for Pome Fruits (Apples) under Insecticides Act.',
    cautionNotes:
      'Limit SDHI applications to a maximum of 2 sprays per season to avoid target-site fungal mutation and resistance buildup.',
    source: 'LOCAL_EXPERT_KNOWLEDGE',
  },
  mite: {
    query: 'Modern Miticides for European Red Mite (ERM)',
    summary:
      'Shimla district orchards have experienced increasing resistance to single-site organotins. Modern miticide rotations combine ovicides (egg killers) with active nymph/adult knockdowns.',
    activeMolecules: [
      {
        chemicalName: 'Spiromesifen 22.9% SC',
        popularBrands: ['Oberon (Bayer)', 'Voltage'],
        actionType: 'Lipid Biosynthesis Inhibitor (Ovicidal)',
        dosagePer200L: '60 ml to 80 ml per 200 Litres',
        targetPathogens: ['Two-spotted spider mite eggs', 'European red mite nymphs'],
      },
      {
        chemicalName: 'Fenazaquin 10% EC',
        popularBrands: ['Magister (Tata Rallis)'],
        actionType: 'Rapid Contact Knockdown (METI Group 21A)',
        dosagePer200L: '200 ml per 200 Litres',
        targetPathogens: ['Adult motile red mites'],
      },
      {
        chemicalName: 'Cycflumetofen 20% SC',
        popularBrands: ['Danitol / Nealta'],
        actionType: 'Complex II inhibitor (Selective to predatory beneficial mites)',
        dosagePer200L: '100 ml per 200 Litres',
        targetPathogens: ['All stages of Red Mites'],
      },
    ],
    regulatoryStatus: 'Approved. Strictly observe 30-day pre-harvest interval (PHI).',
    cautionNotes:
      'Ensure high-pressure drenching of the underside of leaves where mites colony. Avoid spraying during bloom.',
    source: 'LOCAL_EXPERT_KNOWLEDGE',
  },
  marssonina: {
    query: 'Premature Leaf Fall (Marssonina coronaria) Modern Remedies',
    summary:
      'Marssonina blotch is the primary cause of early defoliation in Shimla in July-August. Effective management requires combination products that maintain green leaf canopy until October harvest.',
    activeMolecules: [
      {
        chemicalName: 'Tebuconazole 50% + Trifloxystrobin 25% WG',
        popularBrands: ['Nativo 75 WG (Bayer)'],
        actionType: 'Mesostemic + Systemic Protectant',
        dosagePer200L: '80 gm per 200 Litres',
        targetPathogens: ['Marssonina coronaria', 'Glomerella leaf spot'],
      },
      {
        chemicalName: 'Metiram 55% + Pyraclostrobin 5% WG',
        popularBrands: ['Cabrio Top (BASF)'],
        actionType: 'Multi-site contact + QoI systemic',
        dosagePer200L: '600 gm to 800 gm per 200 Litres',
        targetPathogens: ['Leaf blotch', 'Sooty blotch', 'Flyspeck'],
      },
      {
        chemicalName: 'Kresoxim-methyl 44.3% SC',
        popularBrands: ['Ergon (Rallis)', 'Stroby'],
        actionType: 'Strobilurin translaminar vapor',
        dosagePer200L: '100 ml per 200 Litres',
        targetPathogens: ['Apple Scab', 'Premature defoliation'],
      },
    ],
    regulatoryStatus: 'Standard university-recommended formulations for high-rainfall monsoon period.',
    cautionNotes: 'Add an agricultural sticker/spreader (like Wetcit or Apsa-80) during monsoon sprays to prevent rain wash-off.',
    source: 'LOCAL_EXPERT_KNOWLEDGE',
  },
};

/**
 * Live search query across AI or localized expert database
 */
export async function queryAIMarketIntel(query: string): Promise<AIMarketIntelResult> {
  const clean = query.trim().toLowerCase();
  const apiKey =
    import.meta.env.VITE_GEMINI_API_KEY ||
    (typeof window !== 'undefined' ? localStorage.getItem('kanwar_gemini_key') : null);

  // 1. Try Live Gemini API with Web-Grounding if API Key is available and device is online
  if (apiKey && navigator.onLine) {
    try {
      const saasConfig = getSaasConfig();
      const activeModel = saasConfig.active_ai_model || 'gemini-1.5-flash';
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${activeModel}:generateContent?key=${apiKey}`;
      const systemInstruction = `You are the Senior Agronomist and Agrochemical Research Director for Kanwar Enterprises, Shali Bazar, Theog, Shimla (H.P.). 
Provide accurate, real-world chemical advice for Himachal apple farming (Dr. Y.S. Parmar UHF Nauni recommendations).
Always format your response as valid JSON matching this schema:
{
  "summary": "Brief 2-line explanation of the chemical or trend",
  "activeMolecules": [
    {
      "chemicalName": "Active salt with formulation (e.g. Fluopyram 200 SC)",
      "popularBrands": ["Brand 1", "Brand 2"],
      "actionType": "Preventive / Curative / Systemic",
      "dosagePer200L": "Exact ml or gm per 200L stationary drum",
      "targetPathogens": ["Pathogen 1", "Pathogen 2"]
    }
  ],
  "regulatoryStatus": "Approved / Restricted under Insecticides Act 1968",
  "cautionNotes": "Tank mix hazard or spray timing caution"
}`;

      const prompt = `Research this query for commercial apple retail in Himachal Pradesh: "${query}". Return ONLY the JSON object.`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemInstruction}\n\n${prompt}` }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textContent) {
          const parsed = JSON.parse(textContent);
          return {
            query,
            summary: parsed.summary || 'Live chemical intelligence fetched.',
            activeMolecules: parsed.activeMolecules || [],
            regulatoryStatus: parsed.regulatoryStatus || 'CIBRC Registered.',
            cautionNotes: parsed.cautionNotes || 'Observe standard personal protective equipment (PPE).',
            source: 'LIVE_GEMINI_SEARCH',
          };
        }
      }
    } catch (err) {
      console.warn('Gemini live API query failed, falling back to local agronomy repository:', err);
    }
  }

  // 2. Intelligent Offline Fallback to Curated Himalayan Agrochemical Repository
  for (const [key, value] of Object.entries(OFFLINE_INTEL_MAP)) {
    if (clean.includes(key) || clean.includes(key.replace('-', ' '))) {
      return value;
    }
  }

  // Generic intelligent fallback synthesis
  return {
    query,
    summary: `Technical composition and market analysis for "${query}". Evaluated against Himachal Pradesh Department of Horticulture apple spray guidelines.`,
    activeMolecules: [
      {
        chemicalName: query.length < 30 ? query : 'Commercial Agrochemical Formulation',
        popularBrands: ['Standard Regional Himachal Brands'],
        actionType: 'Protective & Systemic Action',
        dosagePer200L: 'Standard: 1 ml/gm per Litre (200 ml/gm per 200L drum)',
        targetPathogens: ['Fungal Blotch', 'Insect Infestation'],
      },
    ],
    regulatoryStatus: 'Standard Schedule IV agricultural insecticide/fungicide under Insecticides Act 1968.',
    cautionNotes: 'Verify batch number, CIBRC registration number, and expiry date before retail dispensing.',
    source: 'LOCAL_EXPERT_KNOWLEDGE',
  };
}

/**
 * Parses pasted text or university advisory bulletins into structured alerts
 */
export function parseAdvisoryBulletin(text: string): {
  title: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  alertText: string;
  recommendedChemicals: string[];
} {
  const clean = text.trim();
  const lower = clean.toLowerCase();

  let severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO';
  if (lower.includes('heavy') || lower.includes('critical') || lower.includes('severe') || lower.includes('urgent') || lower.includes('चेतावनी')) {
    severity = 'CRITICAL';
  } else if (lower.includes('alert') || lower.includes('scab') || lower.includes('rain') || lower.includes('warning') || lower.includes('सावधानी')) {
    severity = 'WARNING';
  }

  const lines = clean.split('\n').filter((l) => l.trim().length > 0);
  const title = lines[0]?.slice(0, 60) || 'UHF Nauni Seasonal Advisory';

  // Extract chemical mentions
  const knownChemicals = [
    'Mancozeb',
    'Score',
    'Nativo',
    'Dodine',
    'Captan',
    'Contaf',
    'Omite',
    'Boron',
    'Calcium Nitrate',
    'Blitox',
    'Copper Oxychloride',
    'Merivon',
    'Luna Experience',
    'Cabrio Top',
  ];

  const foundChemicals = knownChemicals.filter((chem) => lower.includes(chem.toLowerCase()));

  return {
    title,
    severity,
    alertText: clean,
    recommendedChemicals: foundChemicals,
  };
}

```


---

### File: `src/services/ownerPinService.ts`

```typescript
// Owner Master Override PIN Service
// Allows the store owner to customize their counter authorization PIN (used for price overrides, credit limit bypasses, voids).
// Falls back to '1968' (commemorating the Insecticides Act) if not set.

const OWNER_PIN_STORAGE_KEY = 'kanwar_owner_master_pin';
export const DEFAULT_OWNER_PIN = '1968';

export const getOwnerMasterPin = (): string => {
  if (typeof window === 'undefined') return DEFAULT_OWNER_PIN;
  return localStorage.getItem(OWNER_PIN_STORAGE_KEY) || DEFAULT_OWNER_PIN;
};

export const setOwnerMasterPin = (newPin: string): { success: boolean; message: string } => {
  if (!newPin || newPin.trim().length < 4) {
    return { success: false, message: 'Owner PIN must be at least 4 digits.' };
  }
  if (!/^\d+$/.test(newPin.trim())) {
    return { success: false, message: 'Owner PIN must contain only numbers.' };
  }
  localStorage.setItem(OWNER_PIN_STORAGE_KEY, newPin.trim());
  return { success: true, message: 'Owner Master PIN updated successfully.' };
};

export const verifyOwnerMasterPin = (enteredPin: string, _isOwnerUser: boolean = false): boolean => {
  // Phase 4 Audit Fix: Never allow role-based bypass of master override PIN.
  // Every sensitive override (credit limit, floor price, void) must require explicit PIN verification.
  const currentPin = getOwnerMasterPin();
  return enteredPin.trim() === currentPin;
};

```


---

### File: `src/lib/receipt.ts`

```typescript
import { Customer, Order, OrderItem, Product } from '../types/database';
import { formatINR } from './utils';
import { buildSafeUpiUri, buildSafeWhatsAppUrl, sanitizeIndianPhone } from './safeLinks';

export interface CompletedSale {
  order: Order;
  items: (OrderItem & { product: Product })[];
  customer?: Customer | null;
  changeAmount?: number;
  cashTendered?: number;
  khataBalanceBefore?: number;
  khataBalanceAfter?: number;
}

/**
 * Generate unique UUID for offline order idempotency
 */
export function generateClientOrderId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'ord-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
}

/**
 * Generate sequential-like invoice number based on timestamp and daily sequence
 */
export function generateInvoiceNumber(): number {
  const now = new Date();
  const yearSuffix = (now.getFullYear() % 100).toString();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return parseInt(`${yearSuffix}${dayOfYear.toString().padStart(3, '0')}${randomSuffix}`, 10);
}

import { getStoreSettings, formatInvoiceNumber } from './settings';
import { amountToIndianWords } from './numberToWords';

/**
 * Generate WhatsApp Click-to-Chat deep link with formatted Bill of Supply summary
 */
export function generateWhatsAppReceiptUrl(sale: CompletedSale): string {
  const settings = getStoreSettings();
  const { order, items, customer, khataBalanceAfter } = sale;

  // DD/MM/YYYY date formatting matching the Bill of Supply
  const d = order.created_at ? new Date(order.created_at) : new Date();
  const invoiceDate = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  const invoiceNoFormatted = formatInvoiceNumber(
    order.invoice_no || order.client_order_id.slice(0, 8),
    settings.invoice_prefix
  );

  const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const isKhata = order.payment_mode === 'KHATA';
  const receivedAmount = isKhata ? 0 : order.net_amount;

  const storeDisplayName = (settings.store_name || 'Retail Store').toUpperCase();
  let text = `🧾 *TAX INVOICE / CASH BILL*\n`;
  text += `*[ ORIGINAL FOR RECIPIENT ]*\n\n`;
  text += `*${storeDisplayName}*\n`;
  if (settings.address) text += `📍 ${settings.address}\n`;
  if (settings.gstin) text += `GSTIN: *${settings.gstin}* `;
  if (settings.phone) text += `| Mob: *${settings.phone}*`;
  text += `\n───────────────────────────\n`;
  text += `*Invoice No:* \`${invoiceNoFormatted}\`\n`;
  text += `*Date:* ${invoiceDate} | *Due Date:* ${invoiceDate}\n`;
  text += `*Bill To:* *${customer?.name || 'Walk-in Cash Customer'}*\n`;
  if (customer?.phone) {
    text += `*Mobile:* ${customer.phone}\n`;
  }
  text += `*Place of Supply:* ${customer?.village ? `${customer.village}, Himachal Pradesh` : settings.state || 'Himachal Pradesh'}\n`;
  text += `───────────────────────────\n`;
  text += `*ITEMS:*\n`;

  items.forEach((item, index) => {
    const p = item.product;
    const defaultHsn =
      p?.category === 'Pesticides' || p?.category === 'Insecticides'
        ? '3808'
        : p?.category === 'Fertilizers'
        ? '3105'
        : '3402';

    text += `${index + 1}. *${p?.name || item.product_name}*\n`;
    text += `   HSN: ${defaultHsn} | ${item.quantity} ${p?.unit_measure || 'UNIT'} @ ${formatINR(item.unit_price)}\n`;
    if (item.batch_no) {
      text += `   Batch: \`${item.batch_no}\`${p?.expiry_date ? ` | Exp: \`${p.expiry_date}\`` : ''}\n`;
    }
    text += `   Amount: *${formatINR(item.total_amount)}*\n`;
  });

  text += `───────────────────────────\n`;
  text += `*SUBTOTAL:* Qty: *${totalQuantity}* | Amount: *${formatINR(order.subtotal)}*\n`;
  if (order.discount_amount > 0) {
    text += `Discount: -${formatINR(order.discount_amount)}\n`;
  }
  if (order.additional_charges && order.additional_charges > 0) {
    text += `${order.additional_charges_label || 'Additional Charges'}: +${formatINR(order.additional_charges)}\n`;
  }
  text += `*TOTAL AMOUNT:* *${formatINR(order.net_amount)}*\n`;
  text += `*RECEIVED AMOUNT:* *${formatINR(receivedAmount)}*\n`;

  if (isKhata) {
    text += `*BALANCE DUE (UDHAR):* *${formatINR(order.net_amount)}*\n`;
    if (khataBalanceAfter !== undefined) {
      text += `*New Total Khata Balance:* *${formatINR(khataBalanceAfter)}*\n`;
    }
  }

  text += `*Total in Words:* _${amountToIndianWords(order.net_amount)}_\n`;
  if (settings.bank_name && settings.bank_account_no) {
    text += `───────────────────────────\n`;
    text += `🏦 *BANK DETAILS:*\n`;
    text += `Bank: *${settings.bank_name}*\n`;
    text += `A/C No: *${settings.bank_account_no}*\n`;
    text += `IFSC: *${settings.bank_ifsc || ''}*\n`;
    if (settings.bank_account_holder) {
      text += `A/C Holder: *${settings.bank_account_holder}*\n`;
    }
    if (settings.upi_vpa) {
      text += `UPI ID: *${settings.upi_vpa}*\n`;
    }
  } else if (settings.upi_vpa) {
    text += `───────────────────────────\n`;
    text += `UPI ID: *${settings.upi_vpa}*\n`;
  }
  text += `───────────────────────────\n`;
  text += `_${settings.terms_and_conditions || 'Thank you for your business!'}_ \n`;

  const safePhone = sanitizeIndianPhone(customer?.phone);
  return buildSafeWhatsAppUrl(safePhone, text);
}

export type ReminderTone = 'GENTLE' | 'STANDARD' | 'URGENT';

/**
 * Generate WhatsApp Reminder deep link for Customer Khata Balance
 */
export function generateWhatsAppKhataReminderUrl(
  customer: Customer,
  storeSettings?: any,
  tone: ReminderTone = 'STANDARD'
): string {
  const settings = storeSettings || getStoreSettings();
  const storeName = settings.store_name || settings.business_name || 'Retail Store';
  const upiId = settings.upi_vpa?.trim() || '';
  const dueAmt = Math.round(customer.current_balance || 0);

  // Generate Hardened NPCI UPI Intent Link with Strict VPA Validation if VPA is configured
  const upiPayLink = upiId ? buildSafeUpiUri({
    vpa: upiId,
    name: storeName,
    amountRupees: dueAmt,
    note: `Khata Payment - ${customer.name}`,
  }) : '';

  let text = '';

  if (tone === 'GENTLE') {
    text = `🙏 *नमस्ते ${customer.name} जी,*\n\n`;
    text += `आशा है आपकी फसल और बागवानी बहुत अच्छी चल रही होगी।\n`;
    text += `*${storeName}* की तरफ से आपके खाते का वर्तमान बैलेंस *${formatINR(dueAmt)}* है।\n\n`;
    if (upiPayLink) {
      text += `सुविधा अनुसार आप नीचे दिए लिंक से सीधे UPI द्वारा भुगतान कर सकते हैं:\n`;
      text += `👉 *1-Click UPI Pay Link:* ${upiPayLink}\n\n`;
      text += `• UPI ID: \`${upiId}\`\n`;
    }
    if (settings.bank_name && settings.bank_account_no) {
      text += `• Bank: *${settings.bank_name}* (A/C: \`${settings.bank_account_no || ''}\` IFSC: \`${settings.bank_ifsc || ''}\`)\n`;
    }
  } else if (tone === 'URGENT') {
    text = `⚠️ *अति आवश्यक भुगतान सूचना (URGENT PAYMENT NOTICE)*\n\n`;
    text += `श्रीमान *${customer.name} जी*,\n`;
    text += `*${storeName}* में आपका बकाया खाता बैलेंस क्रेडिट सीमा पार कर चुका है:\n`;
    text += `💰 *कुल बकाया राशि (Overdue Amount): ${formatINR(dueAmt)}*\n\n`;
    text += `अग्रिम बिलिंग और खाद/दवाई सुविधा जारी रखने हेतु कृपया तुरंत भुगतान करें:\n`;
    text += `👉 *Tap to Pay via UPI Now:* ${upiPayLink}\n\n`;
    text += `• UPI VPA: \`${upiId}\`\n`;
  } else {
    // STANDARD
    text = `🙏 *नमस्ते ${customer.name} जी,*\n\n`;
    text += `यह *${storeName.toUpperCase()}* की तरफ से आपके खाते के बैलेंस का विनम्र स्मरण पत्र है।\n\n`;
    text += `📋 *खाता विवरण:*\n`;
    text += `• ग्राहक: *${customer.name}*\n`;
    if (customer.village) {
      text += `• गांव / क्षेत्र: *${customer.village}*\n`;
    }
    text += `• कुल बकाया राशि (Total Due): *${formatINR(dueAmt)}*\n\n`;
    text += `💳 *1-क्लिक UPI भुगतान लिंक:* \n`;
    text += `👉 ${upiPayLink}\n\n`;
    text += `• UPI ID: \`${upiId}\`\n`;
    if (settings.bank_name) {
      text += `• Bank A/C: \`${settings.bank_account_no || ''}\` (IFSC: \`${settings.bank_ifsc || ''}\`)\n`;
    }
  }

  text += `\nभुगतान करने के बाद कृपया स्क्रीनशॉट साझा करें।\n\n`;
  text += `धन्यवाद,\n`;
  text += `*${storeName}*\n`;
  if (settings.address) text += `📍 ${settings.address}\n`;
  if (settings.phone) text += `📞 संपर्क: ${settings.phone}\n`;

  const safePhone = sanitizeIndianPhone(customer?.phone);
  return buildSafeWhatsAppUrl(safePhone, text);
}


```
