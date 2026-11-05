import { TenantSector } from '../types/tenant';

export interface ThemePreset {
  id: string;
  name: string;
  category: string;
  description: string;
  primary: string;
  primary_dark: string;
  primary_light: string;
  accent: string;
  sidebar_bg: string;
  sidebar_text: string;
  login_bg: string;
  previewClass: string;
}

export const STRATA_THEME_PRESETS: ThemePreset[] = [
  {
    id: 'emerald_valley',
    name: 'Emerald Valley',
    category: 'Agri & Organics',
    description: 'Fresh mountain emerald green with deep alpine teal accents for pesticide & orchard hubs',
    primary: '#16a34a',
    primary_dark: '#15803d',
    primary_light: '#dcfce7',
    accent: '#0e525b',
    sidebar_bg: '#0f172a',
    sidebar_text: '#f8fafc',
    login_bg: '#020617',
    previewClass: 'from-emerald-600 to-teal-800',
  },
  {
    id: 'sapphire_mart',
    name: 'Sapphire Mart',
    category: 'Grocery & Supermarket',
    description: 'High-trust royal sapphire blue with crisp snow surfaces for modern FMCG supermarkets',
    primary: '#2563eb',
    primary_dark: '#1d4ed8',
    primary_light: '#dbeafe',
    accent: '#0f172a',
    sidebar_bg: '#0b1329',
    sidebar_text: '#f8fafc',
    login_bg: '#020817',
    previewClass: 'from-blue-600 to-indigo-900',
  },
  {
    id: 'apothecary_teal',
    name: 'Apothecary Teal',
    category: 'Pharmacy & Healthcare',
    description: 'Clinical medical cyan-teal with alert rose accents for drugstores and healthcare depots',
    primary: '#0891b2',
    primary_dark: '#0e7490',
    primary_light: '#cffafe',
    accent: '#be123c',
    sidebar_bg: '#082f49',
    sidebar_text: '#f8fafc',
    login_bg: '#020617',
    previewClass: 'from-cyan-600 to-teal-900',
  },
  {
    id: 'amber_forge',
    name: 'Amber Forge',
    category: 'Hardware & Auto Spares',
    description: 'Tough industrial amber with carbon slate styling for machine parts, tools & construction',
    primary: '#d97706',
    primary_dark: '#b45309',
    primary_light: '#fef3c7',
    accent: '#334155',
    sidebar_bg: '#1c1917',
    sidebar_text: '#f8fafc',
    login_bg: '#0c0a09',
    previewClass: 'from-amber-600 to-stone-900',
  },
  {
    id: 'obsidian_luxe',
    name: 'Obsidian Luxe',
    category: 'Electronics & Luxury',
    description: 'Ultra-modern carbon black with hyper-blue neon highlights for premium tech and gadgets',
    primary: '#3b82f6',
    primary_dark: '#2563eb',
    primary_light: '#eff6ff',
    accent: '#18181b',
    sidebar_bg: '#18181b',
    sidebar_text: '#fafafa',
    login_bg: '#09090b',
    previewClass: 'from-zinc-800 to-black',
  },
  {
    id: 'berry_boutique',
    name: 'Berry Boutique',
    category: 'Apparel & Lifestyle',
    description: 'Vibrant plum berry with rose gold accents for fashion garments, cosmetics and bakeries',
    primary: '#9333ea',
    primary_dark: '#7e22ce',
    primary_light: '#f3e8ff',
    accent: '#ec4899',
    sidebar_bg: '#2e1065',
    sidebar_text: '#f8fafc',
    login_bg: '#10002b',
    previewClass: 'from-purple-600 to-pink-900',
  },
];

export interface SectorDictionary {
  sector: TenantSector;
  name: string;
  taglineDefault: string;
  customerLabel: string;
  ledgerLabel: string;
  productLabel: string;
  posLabel: string;
  identifierLabel: string;
  batchLabel: string;
  unitTypes: string[];
  defaultPaperWidth: '58mm' | '80mm';
  featuresRecommended: Record<string, boolean>;
}

export const STRATA_SECTOR_DICTIONARIES: Record<TenantSector, SectorDictionary> = {
  agri: {
    sector: 'agri',
    name: 'Agri-Inputs & Farm Depots',
    taglineDefault: 'Orchard Inputs, Fertilizers & Crop Care Hub',
    customerLabel: 'Grower / Orchardist',
    ledgerLabel: 'Grower Credit Khata',
    productLabel: 'Chemicals, Seeds & Inputs',
    posLabel: 'Counter POS',
    identifierLabel: 'SKU / Batch Code',
    batchLabel: 'Manufacturing Batch',
    unitTypes: ['BAG', 'KG', 'GM', 'LTR', 'ML', 'PACK', 'UNIT'],
    defaultPaperWidth: '80mm',
    featuresRecommended: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: true,
      BI_DASHBOARD: true,
      PURCHASE_PLANNING: true,
      WAREHOUSE: true,
    },
  },
  general: {
    sector: 'general',
    name: 'FMCG Grocery & Supermarkets',
    taglineDefault: 'Daily Essentials, Staples & Supermarket',
    customerLabel: 'Customer',
    ledgerLabel: 'Customer Credit Book',
    productLabel: 'Grocery & Packaged Goods',
    posLabel: 'Express Checkout',
    identifierLabel: 'EAN-13 / Barcode',
    batchLabel: 'Lot / Expiry',
    unitTypes: ['KG', 'GM', 'LTR', 'ML', 'PACK', 'UNIT'],
    defaultPaperWidth: '80mm',
    featuresRecommended: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: false,
      BI_DASHBOARD: true,
      DELIVERY: true,
      ONLINE_STORE: true,
    },
  },
  pharmacy: {
    sector: 'pharmacy',
    name: 'Retail Pharmacy & Chemists',
    taglineDefault: '24x7 Medicines & Healthcare Store',
    customerLabel: 'Patient / Buyer',
    ledgerLabel: 'Patient Account',
    productLabel: 'Medicines & Generic Salts',
    posLabel: 'Dispensary Register',
    identifierLabel: 'Barcode / Batch No.',
    batchLabel: 'Mfg / Expiry Date',
    unitTypes: ['PACK', 'UNIT', 'STRIP', 'BOTTLE', 'BOX'],
    defaultPaperWidth: '80mm',
    featuresRecommended: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: false,
      FINANCE: true,
      PURCHASE_PLANNING: true,
    },
  },
  hardware: {
    sector: 'hardware',
    name: 'Hardware, Sanitary & Auto Parts',
    taglineDefault: 'Tools, Electrical, Plumbing & OEM Parts',
    customerLabel: 'Contractor / Mechanic',
    ledgerLabel: 'Contractor Khata',
    productLabel: 'Tools & Spare Parts',
    posLabel: 'Sales Desk',
    identifierLabel: 'Part No. / SKU',
    batchLabel: 'Bin / Rack Location',
    unitTypes: ['UNIT', 'PACK', 'KG', 'METER', 'SET'],
    defaultPaperWidth: '80mm',
    featuresRecommended: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      WAREHOUSE: true,
      FINANCE: true,
    },
  },
  garments: {
    sector: 'garments',
    name: 'Apparel & Footwear',
    taglineDefault: 'Fashion Clothing & Lifestyle Store',
    customerLabel: 'Client / Shopper',
    ledgerLabel: 'Customer Khata',
    productLabel: 'Styles & Apparel',
    posLabel: 'Billing Counter',
    identifierLabel: 'Barcode / Tag',
    batchLabel: 'Color / Size',
    unitTypes: ['UNIT', 'PACK', 'PAIR'],
    defaultPaperWidth: '58mm',
    featuresRecommended: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: true,
      ONLINE_STORE: true,
      MARKETING: true,
    },
  },
  electronics: {
    sector: 'electronics',
    name: 'Electronics & Mobiles',
    taglineDefault: 'Mobiles, Gadgets & Accessories',
    customerLabel: 'Customer',
    ledgerLabel: 'EMI & Credit Ledger',
    productLabel: 'Devices & Accessories',
    posLabel: 'Sales Terminal',
    identifierLabel: 'IMEI / Serial No.',
    batchLabel: 'Serial / Model',
    unitTypes: ['UNIT', 'PACK'],
    defaultPaperWidth: '80mm',
    featuresRecommended: {
      POS: true,
      KHATA_LEDGER: true,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      CRM: true,
      FINANCE: true,
      HELP_DESK: true,
    },
  },
  restaurant: {
    sector: 'restaurant',
    name: 'Cafes & Quick Service Dining',
    taglineDefault: 'Food, Beverages & Fresh Kitchen',
    customerLabel: 'Guest / Table',
    ledgerLabel: 'Pending Tabs',
    productLabel: 'Menu Items',
    posLabel: 'KOT Order Desk',
    identifierLabel: 'Item Code',
    batchLabel: 'Kitchen Station',
    unitTypes: ['UNIT', 'PORTION', 'GLASS', 'PLATE'],
    defaultPaperWidth: '58mm',
    featuresRecommended: {
      POS: true,
      KHATA_LEDGER: false,
      INVENTORY: true,
      PURCHASES: true,
      AUDIT: true,
      DELIVERY: true,
    },
  },
};
