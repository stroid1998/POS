import { StoreSettings } from '../types/database';
import { tenantStorage } from './tenantStorage';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  store_name: 'Kanwar Enterprises',
  tagline: 'Apple Orchard Inputs & Agro-Retail Hub',
  address: 'Shali Bazar , Theog , THEOG, Himachal Pradesh, 171212',
  phone: '8219740484',
  email: 'kanwarenterprises.theog@gmail.com',
  gstin: '02AYPPS3238K1Z2',
  license_no: 'HP-AGRO-LIC-2024-8841',
  upi_vpa: '8219740484@okbizaxis',
  bank_name: 'UCO Bank ,THEOG',
  bank_account_no: '13290500010156',
  bank_ifsc: 'UCBA0001329',
  bank_account_holder: 'Kanwar Enterprises',
  invoice_prefix: 'KE/SL/25-26',
  default_invoice_format: 'bill_of_supply',
  invoice_theme_id: 'classic_gst',
  terms_and_conditions: 'Thanks for doing business with us!',
  state: 'Himachal Pradesh',
  state_code: '02',
  pincode: '171212',
  default_paper_width: '80mm',
  sound_enabled: true,
  default_credit_markup: 15,
};

const SETTINGS_KEY = 'store_settings';

/**
 * Retrieve active store settings from tenant-scoped storage with fallback to defaults
 */
export function getStoreSettings(): StoreSettings {
  if (typeof window === 'undefined') return DEFAULT_STORE_SETTINGS;
  try {
    const raw = tenantStorage.getItem(SETTINGS_KEY) || localStorage.getItem('kanwar_store_settings');
    if (!raw) return DEFAULT_STORE_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STORE_SETTINGS, ...parsed };
  } catch (err) {
    console.warn('Failed to parse store settings from storage, using defaults:', err);
    return DEFAULT_STORE_SETTINGS;
  }
}

/**
 * Save store settings to tenant-scoped storage
 */
export function saveStoreSettings(settings: StoreSettings): void {
  if (typeof window === 'undefined') return;
  try {
    tenantStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem('kanwar_store_settings', JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save store settings:', err);
  }
}

/**
 * Format invoice number using configured store prefix (e.g. KE/SL/25-26/706)
 */
export function formatInvoiceNumber(
  invoiceNo?: number | string | null,
  prefix?: string
): string {
  const activePrefix = prefix || getStoreSettings().invoice_prefix || 'KE/SL/25-26';
  if (!invoiceNo) return `${activePrefix}/001`;

  const str = String(invoiceNo).trim();
  // If already formatted with slashes or hyphens matching the prefix
  if (str.includes('/')) return str;

  // If short sequential number like 706 or 12
  if (str.length <= 4) {
    return `${activePrefix}/${str.padStart(3, '0')}`;
  }

  // If generated timestamp-based number
  const suffix = str.slice(-4);
  return `${activePrefix}/${suffix}`;
}
