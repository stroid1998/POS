import { describe, it, expect } from 'vitest';
import { allocateBatchesFEFO, convertUomQuantity } from '../lib/erpInventory';
import type { ProductBatch, UomConversion } from '../types/database';

describe('allocateBatchesFEFO', () => {
  const batches: ProductBatch[] = [
    {
      id: 'b-expired',
      product_id: 'p1',
      batch_no: 'EXP-01',
      expiry_date: '2026-01-01',
      qty_on_hand: 10,
      is_active: true,
    },
    {
      id: 'b-later',
      product_id: 'p1',
      batch_no: 'LAT-02',
      expiry_date: '2027-06-01',
      qty_on_hand: 10,
      is_active: true,
    },
    {
      id: 'b-soon',
      product_id: 'p1',
      batch_no: 'SOON-01',
      expiry_date: '2027-02-01',
      qty_on_hand: 4,
      is_active: true,
    },
  ];

  it('skips expired batches and allocates earliest-expiring first (FEFO)', () => {
    const result = allocateBatchesFEFO(batches, 7, '2026-12-25');
    expect(result.shortfall).toBe(0);
    expect(result.allocations).toEqual([
      {
        batch_id: 'b-soon',
        batch_no: 'SOON-01',
        expiry_date: '2027-02-01',
        allocated_qty: 4,
      },
      {
        batch_id: 'b-later',
        batch_no: 'LAT-02',
        expiry_date: '2027-06-01',
        allocated_qty: 3,
      },
    ]);
  });

  it('reports shortfall when total eligible stock is insufficient', () => {
    const result = allocateBatchesFEFO(batches, 20, '2026-12-25');
    expect(result.shortfall).toBe(6);
    expect(result.allocations).toHaveLength(2);
  });
});

describe('convertUomQuantity', () => {
  const conversions: UomConversion[] = [
    {
      id: 'u1',
      product_id: 'p1',
      from_unit: 'BAG',
      to_unit: 'KG',
      conversion_factor: 50,
      is_active: true,
    },
  ];

  it('converts using direct and inverse product-specific rules', () => {
    expect(convertUomQuantity(2, 'BAG', 'KG', conversions)).toBe(100);
    expect(convertUomQuantity(25, 'KG', 'BAG', conversions)).toBe(0.5);
  });

  it('falls back to standard metric conversions', () => {
    expect(convertUomQuantity(1.5, 'KG', 'GM')).toBe(1500);
    expect(convertUomQuantity(500, 'ML', 'LTR')).toBe(0.5);
  });

  it('throws when no conversion path exists', () => {
    expect(() => convertUomQuantity(1, 'PACK', 'LTR', conversions)).toThrow();
  });
});
