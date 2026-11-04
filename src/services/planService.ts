export interface SaasPlanQuotaLimits {
  max_products: number;
  max_staff: number;
  max_monthly_bills: number;
  max_storage_mb: number;
}

export interface SaasPlanTier {
  id: string;
  name: string;
  price: number;               // monthly price in INR (e.g. 999, 1999, 3999)
  period: string;              // '/ month'
  badge?: string;              // e.g. 'MOST POPULAR', 'ENTERPRISE'
  description: string;
  quota_limits: SaasPlanQuotaLimits;
  features: string[];
  is_active: boolean;
  is_default?: boolean;
}

export const DEFAULT_PLANS: SaasPlanTier[] = [
  {
    id: 'starter',
    name: 'Starter Retailer',
    price: 999,
    period: '/ month',
    badge: 'STARTER',
    description: 'Essential fast counter billing & customer khata ledger for single-counter retail shops',
    quota_limits: {
      max_products: 1000,
      max_staff: 2,
      max_monthly_bills: 2000,
      max_storage_mb: 512,
    },
    features: [
      '1,000 Max Products / SKUs',
      '2 Counter Cashiers',
      '2,000 Monthly Invoices',
      'Fast-Finger Keyboard POS (F1-F12)',
      'Customer Khata Udhar Ledger',
      'Silent ESC/POS Thermal Printing (58/80mm)',
      '100% Offline Dexie Engine',
    ],
    is_active: true,
    is_default: true,
  },
  {
    id: 'pro',
    name: 'Pro Merchant',
    price: 1999,
    period: '/ month',
    badge: 'MOST POPULAR',
    description: 'Designed for fast-growing stores, busy wholesale depots, and multi-depot businesses',
    quota_limits: {
      max_products: 5000,
      max_staff: 5,
      max_monthly_bills: 10000,
      max_storage_mb: 1024,
    },
    features: [
      '5,000 Max Products / SKUs',
      '5 Cashiers & Field Sales Agents',
      '10,000 Monthly Invoices',
      'Everything in Starter',
      '1-Tap NPCI UPI WhatsApp Reminders',
      'Inward Supplier Bill AI OCR Scanner',
      'Customer & Grower CRM Pipeline',
      'Delivery Route Sheets & Proof of Delivery',
      'Chemical Molecule & Salt Substitute Finder',
    ],
    is_active: true,
    is_default: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise Depot / Chain',
    price: 3999,
    period: '/ month',
    badge: 'ENTERPRISE',
    description: 'For large distributors, mandi arhtiyas, agro dealers, and multi-branch retail enterprises',
    quota_limits: {
      max_products: 25000,
      max_staff: 15,
      max_monthly_bills: 50000,
      max_storage_mb: 2048,
    },
    features: [
      '25,000 Max Products / SKUs',
      '15 Cashiers & Depots Operators',
      '50,000 Monthly Invoices',
      'Everything in Pro',
      'Multi-Godown Warehouse Transfers',
      'Chart of Accounts & General Ledger (CA Export)',
      'BI Seasonality Curves & Forecasting',
      'Developer REST APIs & Webhooks',
      'Dedicated Account Manager & Priority Line',
    ],
    is_active: true,
    is_default: true,
  },
];

const PLANS_STORAGE_KEY = 'dukaanhq_saas_platform_plans';

export const planService = {
  getAll(): SaasPlanTier[] {
    if (typeof window === 'undefined') return DEFAULT_PLANS;
    try {
      const saved = localStorage.getItem(PLANS_STORAGE_KEY);
      if (!saved) return DEFAULT_PLANS;
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      return DEFAULT_PLANS;
    } catch {
      return DEFAULT_PLANS;
    }
  },

  saveAll(plans: SaasPlanTier[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(plans));
  },

  getById(id: string): SaasPlanTier | undefined {
    return this.getAll().find((p) => p.id === id);
  },

  save(plan: SaasPlanTier): void {
    const list = this.getAll();
    const idx = list.findIndex((p) => p.id === plan.id);
    if (idx >= 0) {
      list[idx] = plan;
    } else {
      list.push(plan);
    }
    this.saveAll(list);
  },

  create(data: Omit<SaasPlanTier, 'id'>): SaasPlanTier {
    const slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 20);

    const newId = `${slug}-${Date.now().toString().slice(-4)}`;
    const newPlan: SaasPlanTier = {
      ...data,
      id: newId,
    };

    const list = this.getAll();
    list.push(newPlan);
    this.saveAll(list);
    return newPlan;
  },

  delete(id: string): boolean {
    const plan = this.getById(id);
    if (!plan || plan.is_default) {
      // Cannot delete default starter, pro, enterprise
      return false;
    }
    const list = this.getAll().filter((p) => p.id !== id);
    this.saveAll(list);
    return true;
  },

  reset(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(PLANS_STORAGE_KEY);
  },
};
