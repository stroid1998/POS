/**
 * Central Feature Configuration for Kanwar ERP & Business Suite
 * Enables progressive activation of modular applications (CRM, Store, Finance, etc.)
 */

export const FEATURES = {
  // Core Retail POS (Always Active)
  POS: true,
  KHATA_LEDGER: true,
  INVENTORY: true,
  PURCHASES: true,
  AUDIT: true,

  // Modular Business Suite Additions
  CRM: true,              // Phase 2: Lead tracking, grower conversion, interactions
  ONLINE_STORE: true,     // Phase 3: Public catalog and e-commerce portal
  MARKETING: true,        // Phase 4: Campaign manager, loyalty points & coupons
  FINANCE: false,         // Phase 5: Chart of accounts, journal entries, AP/AR
  WAREHOUSE: false,       // Phase 6: Multi-depot & stock transfer management
  PURCHASE_PLANNING: false,// Phase 7: Auto-reorder & supplier self-service portal
  FIELD_SALES: false,     // Phase 8: Mobile field agent offline order capture
  DELIVERY: false,        // Phase 9: Route planning & delivery tracking
  BI_DASHBOARD: false,    // Phase 10: Deep analytics & business intelligence
  HELP_DESK: false,       // Phase 11: Support tickets & farmer queries
  PUBLIC_API: false,      // Phase 12: Partner read-only integration API
  VERIFICATION: false,    // Phase 13: External verification edge functions
} as const;

export type FeatureKey = keyof typeof FEATURES;

export function isFeatureEnabled(key: FeatureKey): boolean {
  return Boolean(FEATURES[key]);
}
