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
    },
    labels: {
      customer: 'Customer',
      ledger: 'Credit Book (Udhar)',
      product: 'Products & FMCG',
      pos: 'Counter Billing',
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
      accent: '#0e525b',        // Dark teal
    },
    labels: {
      customer: 'Farmer / Grower',
      ledger: 'Khata Ledger',
      product: 'Pesticides & Inputs',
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
      accent: '#be123c',        // Rose 700
    },
    labels: {
      customer: 'Patient / Buyer',
      ledger: 'Medical Credit Book',
      product: 'Medicines & Drugs',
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
      accent: '#ec4899',        // Pink 500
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
      PUBLIC_API: false,
    },
  },
  electronics: {
    name: 'Electronics & Mobile Store',
    description: 'IMEI/Serial number tracking, accessories, repair management, and warranty records',
    sector: 'electronics',
    theme: {
      primary: '#ea580c',       // Orange 600
      primary_dark: '#c2410c',  // Orange 700
      primary_light: '#ffedd5', // Orange 100
      accent: '#1e293b',        // Slate 800
    },
    labels: {
      customer: 'Customer',
      ledger: 'Dues & EMI Book',
      product: 'Gadgets & Spares',
      pos: 'Counter Billing',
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
      primary: '#d97706',       // Amber 600
      primary_dark: '#b45309',  // Amber 700
      primary_light: '#fef3c7', // Amber 100
      accent: '#334155',        // Slate 700
    },
    labels: {
      customer: 'Contractor / Builder',
      ledger: 'Udhar Khata',
      product: 'Hardware & Tools',
      pos: 'Sales Counter',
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
      primary: '#e11d48',       // Rose 600
      primary_dark: '#be123c',  // Rose 700
      primary_light: '#ffe4e6', // Rose 100
      accent: '#f59e0b',        // Amber 500
    },
    labels: {
      customer: 'Guest / Table',
      ledger: 'Pending Tabs',
      product: 'Menu & Combos',
      pos: 'Order Terminal',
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
