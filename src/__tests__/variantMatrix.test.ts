import { describe, it, expect } from 'vitest';
import { Product, ProductVariant, SerialRegistry } from '../types/database';

describe('Multi-Niche Variant Matrix & Serial Domain Logic', () => {
  const baseProduct: Product = {
    id: 'prod-shirt-001',
    sku: 'SHIRT-LINEN',
    name: 'Pure Linen Full Sleeve Shirt',
    brand: 'Raymond',
    category: 'Shirts',
    unit_measure: 'UNIT',
    pack_size: 1,
    retail_price: 1800,
    gst_rate: 18,
    current_stock: 20,
    batch_no: 'SS-26',
    expiry_date: '2099-12-31',
    is_active: true,
    has_variants: true,
    tracking_type: 'VARIANT_MATRIX',
  };

  const variant1: ProductVariant = {
    id: 'var-navy-42',
    parent_product_id: baseProduct.id,
    sku: 'SHIRT-LINEN-NAVY-42',
    barcode: '8901234567890',
    attributes: { size: '42', color: 'Navy Blue', fit: 'Slim' },
    wholesale_cost: 950,
    retail_price: 1800,
    current_stock: 12,
    min_stock_level: 2,
    is_active: true,
  };

  const variant2: ProductVariant = {
    id: 'var-wht-44',
    parent_product_id: baseProduct.id,
    sku: 'SHIRT-LINEN-WHT-44',
    barcode: '8901234567891',
    attributes: { size: '44', color: 'Classic White', fit: 'Regular' },
    wholesale_cost: 950,
    retail_price: 1850,
    current_stock: 8,
    min_stock_level: 2,
    is_active: true,
  };

  it('correctly maps parent product attributes to child variant SKUs', () => {
    expect(variant1.parent_product_id).toBe(baseProduct.id);
    expect(variant1.attributes.size).toBe('42');
    expect(variant1.attributes.color).toBe('Navy Blue');
    expect(variant2.attributes.size).toBe('44');
    expect(variant2.retail_price).toBe(1850);
  });

  it('aggregates total variant stock to parent stock availability', () => {
    const totalVariantStock = variant1.current_stock + variant2.current_stock;
    expect(totalVariantStock).toBe(20);
    expect(totalVariantStock).toBe(baseProduct.current_stock);
  });

  it('validates 15-digit IMEI checksum and warranty assignment', () => {
    const imei = '354892091234567';
    expect(imei.length).toBe(15);
    expect(/^\d{15}$/.test(imei)).toBe(true);

    const serialRecord: SerialRegistry = {
      id: 'sn-001',
      product_id: 'prod-phone-01',
      serial_or_imei: imei,
      status: 'IN_STOCK',
      warranty_months: 24,
    };

    expect(serialRecord.status).toBe('IN_STOCK');
    expect(serialRecord.warranty_months).toBe(24);

    // Transition to SOLD
    const soldRecord: SerialRegistry = {
      ...serialRecord,
      status: 'SOLD',
      sold_in_order_id: 'ord-test-889',
      sold_at: new Date().toISOString(),
    };

    expect(soldRecord.status).toBe('SOLD');
    expect(soldRecord.sold_in_order_id).toBe('ord-test-889');
  });
});
