import { describe, it, expect, vi, beforeEach } from 'vitest';
import { commitBillToInventoryAndGodown } from '../services/billInwardSyncService';
import * as dbModule from '../lib/db';
import { warehouseService } from '../services/warehouseService';
import type { PurchaseBill } from '../types/database';

vi.mock('../lib/db', () => ({
  saveLocalPurchaseBill: vi.fn().mockResolvedValue(undefined),
  db: {
    products: {
      where: vi.fn(() => ({
        equalsIgnoreCase: vi.fn(() => ({
          first: vi.fn().mockResolvedValue(undefined),
        })),
      })),
    },
  },
}));

vi.mock('../services/warehouseService', () => ({
  warehouseService: {
    recordStockAdjustment: vi.fn().mockResolvedValue({}),
  },
}));

describe('commitBillToInventoryAndGodown', () => {
  const sampleBill: PurchaseBill = {
    id: 'bill-1',
    supplier_name: 'Bayer CropScience',
    invoice_no: 'INV-2026-001',
    invoice_date: '2026-12-30',
    subtotal: 10000,
    tax_amount: 1800,
    total_amount: 11800,
    items: [
      {
        id: 'item-1',
        product_name: 'Roundup 1L',
        batch_no: 'B-101',
        expiry_date: '2027-12-31',
        quantity: 10,
        unit_measure: 'LTR',
        purchase_cost: 500,
        retail_price: 620,
        gst_rate: 18,
        total_cost: 5000,
      },
      {
        id: 'item-2',
        product_name: 'Confidor 100ml',
        batch_no: 'B-102',
        expiry_date: '2027-10-15',
        quantity: 20,
        unit_measure: 'ML',
        purchase_cost: 250,
        retail_price: 310,
        gst_rate: 18,
        total_cost: 5000,
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(globalThis, 'navigator', {
      value: { onLine: false },
      configurable: true,
    });
  });

  it('saves bill locally and records godown stock adjustments for each item', async () => {
    const result = await commitBillToInventoryAndGodown(sampleBill, 'wh-main');

    expect(dbModule.saveLocalPurchaseBill).toHaveBeenCalledWith(sampleBill);
    expect(warehouseService.recordStockAdjustment).toHaveBeenCalledTimes(2);
    expect(result.billId).toBe('bill-1');
    expect(result.godownMovementsRecorded).toBe(2);
    expect(result.offline).toBe(true);
  });

  it('skips godown movements when no targetWarehouseId is selected', async () => {
    const result = await commitBillToInventoryAndGodown(sampleBill);

    expect(dbModule.saveLocalPurchaseBill).toHaveBeenCalledWith(sampleBill);
    expect(warehouseService.recordStockAdjustment).not.toHaveBeenCalled();
    expect(result.godownMovementsRecorded).toBe(0);
  });
});
