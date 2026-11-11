import { StoreSettings } from '../types/database';
import { tenantStorage } from './tenantStorage';

/**
 * Calculates current Indian Financial Year string (e.g. "26-27" if April 2026 - March 2027)
 */
export function getCurrentFinancialYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed (0 is Jan, 3 is April)
  const startYear = month >= 3 ? year : year - 1;
  const endYear = startYear + 1;
  return `${String(startYear).slice(-2)}-${String(endYear).slice(-2)}`;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  store_name: '',
  tagline: '',
  address: '',
  phone: '',
  email: '',
  gstin: '',
  license_no: '',
  upi_vpa: '',
  bank_name: '',
  bank_account_no: '',
  bank_ifsc: '',
  bank_account_holder: '',
  invoice_prefix: `INV/${getCurrentFinancialYear()}`,
  default_invoice_format: 'bill_of_supply',
  invoice_theme_id: 'classic_gst',
  terms_and_conditions: 'Thank you for your business!',
  state: '',
  state_code: '',
  pincode: '',
  default_paper_width: '80mm',
  sound_enabled: true,
  default_credit_markup: 15,
};

const SETTINGS_KEY = 'store_settings';

/**
 * Retrieve active store settings from tenant-scoped storage with fallback to empty defaults.
 * Strictly avoids reading cross-tenant or hardcoded merchant identity.
 */
export function getStoreSettings(): StoreSettings {
  if (typeof window === 'undefined') return DEFAULT_STORE_SETTINGS;
  try {
    const raw = tenantStorage.getItem(SETTINGS_KEY);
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
  } catch (err) {
    console.error('Failed to save store settings:', err);
  }
}

/**
 * Format invoice number using configured store prefix (e.g. KE/SL/26-27/706)
 */
export function formatInvoiceNumber(
  invoiceNo?: number | string | null,
  prefix?: string
): string {
  const activePrefix = prefix || getStoreSettings().invoice_prefix || `INV/${getCurrentFinancialYear()}`;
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
