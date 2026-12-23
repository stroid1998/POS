/**
 * Central Feature Configuration for Kanwar ERP & Business Suite
 * Enables progressive activation of modular applications (CRM, Store, Finance, etc.)
 */

import { TenantFeatures } from '../types/tenant';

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
  FINANCE: true,          // Phase 5: Chart of accounts, journal entries, AP/AR
  WAREHOUSE: true,        // Phase 6: Multi-depot & stock transfer management
  PURCHASE_PLANNING: true,// Phase 7: Auto-reorder & supplier self-service portal
  FIELD_SALES: true,      // Phase 8: Mobile field agent offline order capture
  DELIVERY: true,         // Phase 9: Route planning & delivery tracking
  BI_DASHBOARD: true,     // Phase 10: Deep analytics & business intelligence
  HELP_DESK: true,        // Phase 11: Support tickets & farmer queries
  PUBLIC_API: true,       // Phase 12: Partner read-only integration API
  VERIFICATION: true,     // Phase 13: External verification edge functions

  // Sector-Specific Modules (Opt-in per tenant; disabled by default)
  AGRI_ADVISORY: false,
  ORCHARD_MANAGEMENT: false,
} as const;

export type FeatureKey = keyof typeof FEATURES;

export function isFeatureEnabled(key: FeatureKey, tenantFeatures?: Partial<TenantFeatures>): boolean {
  if (tenantFeatures && (key in tenantFeatures)) {
    return Boolean((tenantFeatures as any)[key]);
  }
  return Boolean(FEATURES[key]);
}
