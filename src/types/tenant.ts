import { StoreSettings } from './database';

export type TenantSector = 'general' | 'agri' | 'pharmacy' | 'garments' | 'electronics' | 'hardware' | 'restaurant';

export interface TenantTheme {
  primary: string;
  primary_dark: string;
  primary_light: string;
  accent: string;
  sidebar_bg?: string;
  sidebar_text?: string;
  login_bg?: string;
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
    address: 'Shali Bazar , Theog , THEOG, Himachal Pradesh, 171212',
    phone: '8219740484',
    email: 'kanwarenterprises.theog@gmail.com',
    gstin: '02AYPPS3238K1Z2',
    pan_no: 'AYPPS3238K',
    license_no: 'HP-AGRO-LIC-2024-8841',
    upi_vpa: '8219740484@okbizaxis',
    bank_name: 'UCO Bank ,THEOG',
    bank_account_no: '13290500010156',
    bank_ifsc: 'UCBA0001329',
    bank_account_holder: 'Kanwar Enterprises',
    invoice_prefix: 'KE/SL/25-26',
    default_invoice_format: 'bill_of_supply',
    terms_and_conditions: 'Thanks for doing business with us!',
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
];
