import { describe, it, expect } from 'vitest';
import { batchExpiryService } from '../services/batchExpiryService';
import { Product } from '../types/database';

describe('Batch Expiry & Chemical Safety Warning Engine', () => {
  const baseProduct: Product = {
    id: 'prod-test-01',
    sku: 'SKU-001',
    name: 'Antracol 70% WP Fungicide',
    brand: 'Bayer',
    category: 'FUNGICIDE',
    batch_no: 'BAT-2026-X',
    expiry_date: '2026-11-20',
    pack_size: 1,
    wholesale_cost: 450,
    retail_price: 600,
    current_stock: 25,
    unit_measure: 'KG',
    gst_rate: 12,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  it('flags items past their expiry date as EXPIRED', () => {
    const expiredProduct: Product = {
      ...baseProduct,
      expiry_date: '2026-10-01', // past relative to Nov 8, 2026
    };
    const referenceDate = new Date('2026-11-08T00:00:00Z');
    const alert = batchExpiryService.evaluateProductExpiry(expiredProduct, referenceDate);

    expect(alert).not.toBeNull();
    expect(alert?.status).toBe('EXPIRED');
    expect(alert?.daysRemaining).toBeLessThanOrEqual(0);
  });

  it('flags items within 30 days as CRITICAL', () => {
    const criticalProduct: Product = {
      ...baseProduct,
      expiry_date: '2026-11-25', // 17 days relative to Nov 8
    };
    const referenceDate = new Date('2026-11-08T00:00:00Z');
    const alert = batchExpiryService.evaluateProductExpiry(criticalProduct, referenceDate);

    expect(alert).not.toBeNull();
    expect(alert?.status).toBe('CRITICAL');
    expect(alert?.daysRemaining).toBe(17);
  });

  it('flags items within 90 days as WARNING (FIFO inventory clearance candidate)', () => {
    const warningProduct: Product = {
      ...baseProduct,
      expiry_date: '2026-12-31', // ~53 days
    };
    const referenceDate = new Date('2026-11-08T00:00:00Z');
    const alert = batchExpiryService.evaluateProductExpiry(warningProduct, referenceDate);

    expect(alert).not.toBeNull();
    expect(alert?.status).toBe('WARNING');
  });

  it('marks items with healthy shelf lives (> 90 days) as HEALTHY', () => {
    const healthyProduct: Product = {
      ...baseProduct,
      expiry_date: '2027-10-31',
    };
    const referenceDate = new Date('2026-11-08T00:00:00Z');
    const alert = batchExpiryService.evaluateProductExpiry(healthyProduct, referenceDate);

    expect(alert).not.toBeNull();
    expect(alert?.status).toBe('HEALTHY');
  });
});
