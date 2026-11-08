// Batch Expiry & Chemical Safety Warning Service
// Adapted from Marg ERP chemical & pharma safety standards for apple orchard fungicides & fertilizers.
// Gathers expiring products, warns cashiers before selling near-expiry batches, and suggests discounts or quarantine.

import { Product } from '../types/database';

export interface BatchExpiryAlert {
  product: Product;
  daysRemaining: number;
  status: 'EXPIRED' | 'CRITICAL' | 'WARNING' | 'HEALTHY';
  statusLabel: string;
}

export const batchExpiryService = {
  // Check the expiry health of a specific product
  evaluateProductExpiry(product: Product, referenceDate: Date = new Date()): BatchExpiryAlert | null {
    if (!product.expiry_date) return null;

    const expiryTime = new Date(product.expiry_date).getTime();
    if (isNaN(expiryTime)) return null;

    const nowTime = referenceDate.getTime();
    const diffMs = expiryTime - nowTime;
    const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 0) {
      return {
        product,
        daysRemaining,
        status: 'EXPIRED',
        statusLabel: `EXPIRED (${Math.abs(daysRemaining)} days ago)`,
      };
    } else if (daysRemaining <= 30) {
      return {
        product,
        daysRemaining,
        status: 'CRITICAL',
        statusLabel: `Critical (< ${daysRemaining} days left)`,
      };
    } else if (daysRemaining <= 90) {
      return {
        product,
        daysRemaining,
        status: 'WARNING',
        statusLabel: `Expiring Soon (${daysRemaining} days)`,
      };
    }

    return {
      product,
      daysRemaining,
      status: 'HEALTHY',
      statusLabel: 'Safe Shelf-Life',
    };
  },

  // Scan entire local catalog and group products expiring within specified window (default 90 days)
  findExpiringProducts(products: Product[], maxDaysThreshold: number = 90): BatchExpiryAlert[] {
    const alerts: BatchExpiryAlert[] = [];
    const now = new Date();

    for (const p of products) {
      if (!p.expiry_date || p.current_stock <= 0) continue;
      const evaluation = this.evaluateProductExpiry(p, now);
      if (
        evaluation &&
        (evaluation.status === 'EXPIRED' ||
          (evaluation.daysRemaining <= maxDaysThreshold &&
            (evaluation.status === 'CRITICAL' || evaluation.status === 'WARNING')))
      ) {
        alerts.push(evaluation);
      }
    }

    // Sort by most urgent first (expired and lowest days remaining)
    return alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
  },
};
