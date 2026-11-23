import { db } from '../lib/db';
import { ProductVariant, SerialRegistry } from '../types/database';

export interface CreateVariantInput {
  parent_product_id: string;
  sku: string;
  barcode?: string | null;
  attributes: Record<string, string>;
  wholesale_cost?: number;
  retail_price: number;
  current_stock: number;
  min_stock_level?: number;
}

export class VariantService {
  /**
   * Get all active variants for a parent product
   */
  public async getVariantsByParent(productId: string): Promise<ProductVariant[]> {
    return await db.product_variants
      .where('parent_product_id')
      .equals(productId)
      .filter((v) => v.is_active)
      .toArray();
  }

  /**
   * Lookup variant by exact barcode
   */
  public async getVariantByBarcode(barcode: string): Promise<ProductVariant | undefined> {
    return await db.product_variants.where('barcode').equals(barcode).first();
  }

  /**
   * Save or update product variant
   */
  public async upsertVariant(input: CreateVariantInput, variantId?: string): Promise<ProductVariant> {
    const nowIso = new Date().toISOString();
    const id = variantId || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `var-${Date.now()}`);

    const record: ProductVariant = {
      id,
      parent_product_id: input.parent_product_id,
      sku: input.sku.trim(),
      barcode: input.barcode?.trim() || null,
      attributes: input.attributes,
      wholesale_cost: input.wholesale_cost || 0,
      retail_price: input.retail_price,
      current_stock: input.current_stock,
      min_stock_level: input.min_stock_level || 2,
      is_active: true,
      created_at: nowIso,
      updated_at: nowIso,
    };

    await db.product_variants.put(record);

    // Update parent product flag
    const parent = await db.products.get(input.parent_product_id);
    if (parent && !parent.has_variants) {
      await db.products.update(input.parent_product_id, {
        has_variants: true,
        tracking_type: 'VARIANT_MATRIX',
      });
    }

    return record;
  }

  /**
   * Log serial / IMEI entry
   */
  public async registerSerialOrImei(
    productId: string,
    serialOrImei: string,
    variantId?: string,
    warrantyMonths: number = 12
  ): Promise<SerialRegistry> {
    const nowIso = new Date().toISOString();
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `sn-${Date.now()}`;

    const record: SerialRegistry = {
      id,
      product_id: productId,
      variant_id: variantId || null,
      serial_or_imei: serialOrImei.trim(),
      status: 'IN_STOCK',
      warranty_months: warrantyMonths,
      created_at: nowIso,
      updated_at: nowIso,
    };

    await db.serial_registry.put(record);
    return record;
  }

  /**
   * Check if a serial / IMEI is available for sale
   */
  public async verifySerialAvailable(serialOrImei: string): Promise<SerialRegistry | null> {
    const match = await db.serial_registry
      .where('serial_or_imei')
      .equals(serialOrImei.trim())
      .first();

    if (!match || match.status !== 'IN_STOCK') {
      return null;
    }
    return match;
  }

  /**
   * Mark serial number as sold during order checkout
   */
  public async markSerialSold(
    serialOrImei: string,
    orderId: string,
    customerId?: string
  ): Promise<boolean> {
    const match = await db.serial_registry
      .where('serial_or_imei')
      .equals(serialOrImei.trim())
      .first();

    if (!match) return false;

    await db.serial_registry.update(match.id, {
      status: 'SOLD',
      sold_in_order_id: orderId,
      customer_id: customerId || null,
      sold_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    return true;
  }
}

export const variantService = new VariantService();
