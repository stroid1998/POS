import { TenantConfig, TenantSector } from '../types/tenant';

export interface SectorPreset {
  name: string;
  description: string;
  sector: TenantSector;
  theme: TenantConfig['theme'];
  labels: TenantConfig['labels'];
  features: TenantConfig['features'];
}

export const SECTOR_TEMPLATES: Record<TenantSector, SectorPreset> = {
  general: {
    name: 'General Store / Kirana',
    description: 'FMCG, groceries, packaged goods, and daily retail with fast barcode counter',
    sector: 'general',
    theme: {
      primary: '#2563eb',       // Blue 600
      primary_dark: '#1d4ed8',  // Blue 700
      primary_light: '#dbeafe', // Blue 100
      accent: '#0f172a',        // Slate 900
      sidebar_bg: '#0b1329',    // High-trust Navy
      sidebar_text: '#f8fafc',
      login_bg: '#020817',
      card_radius: 'md',
      layout_preset: 'speed_counter',
      surface_tone: 'slate',
    },
    labels: {
      customer: 'Customer',
      ledger: 'Credit Book (Udhar)',
      product: 'Products & FMCG',
      pos: 'Speed Counter',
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
      WAREHOUSE: false,
      PURCHASE_PLANNING: false,
      FIELD_SALES: false,
      DELIVERY: true,
      BI_DASHBOARD: false,
      HELP_DESK: false,
      PUBLIC_API: false,
    },
  },
  agri: {
    name: 'Agri-Retail & Inputs',
    description: 'Pesticides, fertilizers, seeds, orchard credit ledger & seasonal spraying schedules',
    sector: 'agri',
    theme: {
      primary: '#16a34a',       // Emerald 600
      primary_dark: '#15803d',  // Emerald 700
      primary_light: '#dcfce7', // Emerald 100
      accent: '#0e525b',        // Dark alpine teal
      sidebar_bg: '#0f172a',    // Alpine Slate
      sidebar_text: '#f8fafc',
      login_bg: '#020617',
      card_radius: 'lg',
      layout_preset: 'agri_orchard',
      surface_tone: 'slate',
    },
    labels: {
      customer: 'Farmer / Grower',
      ledger: 'Khata Ledger',
      product: 'Pesticides & Inputs',
      pos: 'Agro Billing Counter',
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
      PUBLIC_API: true,
    },
  },
  pharmacy: {
    name: 'Pharmacy / Medical Store',
    description: 'Chemist billing, doctor prescriptions, batch/expiry controls and patient accounts',
    sector: 'pharmacy',
    theme: {
      primary: '#0891b2',       // Cyan 600
      primary_dark: '#0e7490',  // Cyan 700
      primary_light: '#cffafe', // Cyan 100
      accent: '#be123c',        // Medical alert rose
      sidebar_bg: '#082f49',    // Deep Clinical Cyan
      sidebar_text: '#f8fafc',
      login_bg: '#020617',
      card_radius: 'sm',
      layout_preset: 'batch_matrix',
      surface_tone: 'neutral',
    },
    labels: {
      customer: 'Patient / Buyer',
      ledger: 'Medical Credit Book',
      product: 'Medicines & Generic Salts',
      pos: 'Dispensing Counter',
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
      FINANCE: true,
      WAREHOUSE: false,
      PURCHASE_PLANNING: true,
      FIELD_SALES: false,
      DELIVERY: true,
      BI_DASHBOARD: true,
      HELP_DESK: false,
      PUBLIC_API: false,
    },
  },
  garments: {
    name: 'Clothing & Garments',
    description: 'Apparel, footwear, size/color variant tracking, seasonal offers & loyalty points',
    sector: 'garments',
    theme: {
      primary: '#9333ea',       // Purple 600
      primary_dark: '#7e22ce',  // Purple 700
      primary_light: '#f3e8ff', // Purple 100
      accent: '#ec4899',        // Fashion Pink 500
      sidebar_bg: '#1e1b4b',    // Royal Velvet Indigo
      sidebar_text: '#f8fafc',
      login_bg: '#0f0a1e',
      card_radius: 'xl',
      layout_preset: 'variant_showcase',
      surface_tone: 'neutral',
    },
    labels: {
      customer: 'Shopper / Client',
      ledger: 'Customer Khata',
      product: 'Apparel & Styles',
      pos: 'Fashion Checkout Register',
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
      PUBLIC_API: false,
    },
  },
  electronics: {
    name: 'Electronics & Mobile Store',
    description: 'IMEI/Serial number tracking, accessories, repair management, and warranty records',
    sector: 'electronics',
    theme: {
      primary: '#ea580c',       // High-Tech Orange 600
      primary_dark: '#c2410c',  // Orange 700
      primary_light: '#ffedd5', // Orange 100
      accent: '#0284c7',        // Cyber Sky 600
      sidebar_bg: '#09090b',    // Cyber Zinc Jet Black
      sidebar_text: '#f8fafc',
      login_bg: '#000000',
      card_radius: 'md',
      layout_preset: 'imei_warranty',
      surface_tone: 'zinc',
    },
    labels: {
      customer: 'Customer',
      ledger: 'Dues & EMI Book',
      product: 'Gadgets & Spares',
      pos: 'Tech Terminal',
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
      PUBLIC_API: false,
    },
  },
  hardware: {
    name: 'Hardware & Sanitary Store',
    description: 'Paints, electrical fittings, construction supplies, weight/length measurements',
    sector: 'hardware',
    theme: {
      primary: '#d97706',       // Industrial Amber 600
      primary_dark: '#b45309',  // Amber 700
      primary_light: '#fef3c7', // Amber 100
      accent: '#334155',        // Cast Iron Slate 700
      sidebar_bg: '#1c1917',    // Heavy Stone Charcoal
      sidebar_text: '#f8fafc',
      login_bg: '#0c0a09',
      card_radius: 'sm',
      layout_preset: 'bulk_contractor',
      surface_tone: 'stone',
    },
    labels: {
      customer: 'Contractor / Builder',
      ledger: 'Udhar Khata',
      product: 'Hardware & Tools',
      pos: 'Contractor Dispatch Desk',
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
      FINANCE: true,
      WAREHOUSE: true,
      PURCHASE_PLANNING: true,
      FIELD_SALES: false,
      DELIVERY: true,
      BI_DASHBOARD: true,
      HELP_DESK: false,
      PUBLIC_API: false,
    },
  },
  restaurant: {
    name: 'Cafe & Fast Food',
    description: 'Quick table or takeaway orders, KOT printing, combo items, and daily cash shifts',
    sector: 'restaurant',
    theme: {
      primary: '#e11d48',       // Crimson Rose 600
      primary_dark: '#be123c',  // Rose 700
      primary_light: '#ffe4e6', // Rose 100
      accent: '#f59e0b',        // Food Amber 500
      sidebar_bg: '#18181b',    // Midnight Charcoal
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
      PUBLIC_API: false,
    },
  },
};
