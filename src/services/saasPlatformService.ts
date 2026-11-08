import { TenantConfig } from '../types/tenant';

export interface SaasPlatformConfig {
  platform_name: string;             // e.g. "DukaanHQ"
  company_legal_name: string;        // e.g. "DukaanHQ Cloud Technologies"
  owner_name: string;                // e.g. "SaaS Platform Owner"
  support_whatsapp: string;          // e.g. "918219740484"
  support_email: string;             // e.g. "billing@dukaanhq.com"
  upi_vpa: string;                   // e.g. "dukaanhq.billing@okaxis" (where merchants pay subscription fees)
  bank_name: string;                 // e.g. "HDFC Bank, Shimla Branch"
  bank_account_no: string;           // e.g. "50200088991122"
  bank_ifsc: string;                 // e.g. "HDFC0001234"
  bank_account_holder: string;       // e.g. "DukaanHQ Cloud Technologies"
  gemini_api_key?: string;
  active_ai_model?: string;          // e.g. "gemini-1.5-flash", "gemini-2.0-flash", "gemini-1.5-pro"
}

export const DEFAULT_SAAS_CONFIG: SaasPlatformConfig = {
  platform_name: 'DukaanHQ',
  company_legal_name: 'DukaanHQ Cloud Technologies Pvt Ltd',
  owner_name: 'SaaS Platform Administrator',
  support_whatsapp: '918219740484',
  support_email: 'billing@dukaanhq.com',
  upi_vpa: 'dukaanhq.billing@okaxis',
  bank_name: 'HDFC Bank, Shimla Branch',
  bank_account_no: '50200088991122',
  bank_ifsc: 'HDFC0001234',
  bank_account_holder: 'DukaanHQ Cloud Technologies Pvt Ltd',
  gemini_api_key: '',
  active_ai_model: 'gemini-1.5-flash',
};

const SAAS_CONFIG_KEY = 'dukaanhq_saas_platform_config';

/**
 * Retrieve the SaaS Platform Owner configuration
 */
export function getSaasConfig(): SaasPlatformConfig {
  if (typeof window === 'undefined') return DEFAULT_SAAS_CONFIG;
  try {
    const raw = localStorage.getItem(SAAS_CONFIG_KEY);
    if (!raw) return DEFAULT_SAAS_CONFIG;
    return { ...DEFAULT_SAAS_CONFIG, ...JSON.parse(raw) };
  } catch (err) {
    console.warn('Failed to parse SaaS platform config, using defaults:', err);
    return DEFAULT_SAAS_CONFIG;
  }
}

/**
 * Save SaaS Platform Owner configuration
 */
export function saveSaasConfig(config: SaasPlatformConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SAAS_CONFIG_KEY, JSON.stringify(config));
  } catch (err) {
    console.error('Failed to save SaaS platform config:', err);
  }
}

/**
 * Generate 1-Click WhatsApp SaaS Subscription Invoice
 * Sends payment request to the CLIENT asking them to pay the SAAS PLATFORM OWNER
 */
export function generateSaaSInvoiceWhatsAppUrl(
  tenant: TenantConfig,
  customConfig?: SaasPlatformConfig
): string {
  const config = customConfig || getSaasConfig();
  const phone = (tenant.store_settings?.phone || '').replace(/\D/g, '');
  if (!phone) return '#';

  const cleanPhone = phone.length === 10 ? `91${phone}` : phone;
  const amount = tenant.monthly_price ?? (tenant.plan === 'enterprise' ? 3999 : tenant.plan === 'pro' ? 1999 : 999);
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

  const renewDate = tenant.subscription_renews_at
    ? new Date(tenant.subscription_renews_at).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Upcoming Renewal';

  // NPCI standard UPI payment URI
  const upiLink = `upi://pay?pa=${encodeURIComponent(config.upi_vpa)}&pn=${encodeURIComponent(config.company_legal_name)}&am=${amount}&cu=INR&tn=${encodeURIComponent(config.platform_name + ' ' + tenant.slug + ' Renewal')}`;

  const message = [
    `🏛️ *${config.platform_name} Cloud ERP — SaaS Subscription Bill*`,
    `----------------------------------------`,
    `Hello *${tenant.business_name}*${tenant.contact_person ? ` (Attn: ${tenant.contact_person})` : ''},`,
    ``,
    `Your monthly ${config.platform_name} software subscription renewal summary:`,
    `• *Client Store:* ${tenant.business_name}`,
    `• *Plan Tier:* ${tenant.plan.toUpperCase()}`,
    `• *Billing Cycle:* Monthly`,
    `• *Renewal Date:* ${renewDate}`,
    `• *Amount Due:* ${formattedAmount}`,
    ``,
    `⚡ *Pay Instantly via UPI (0% Transaction Fee):*`,
    `${upiLink}`,
    `Platform UPI VPA: \`${config.upi_vpa}\``,
    ``,
    `🏦 *Or Direct NEFT / IMPS Bank Transfer to SaaS Platform:*`,
    `• Beneficiary: ${config.bank_account_holder}`,
    `• Bank: ${config.bank_name}`,
    `• A/C No: ${config.bank_account_no}`,
    `• IFSC: ${config.bank_ifsc}`,
    ``,
    `Once the payment is completed, please reply with the transaction screenshot / UTR number for automated license renewal.`,
    ``,
    `Thank you for powering your business with *${config.platform_name}*! 🚀`,
  ].join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
