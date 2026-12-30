import { PurchaseBill } from '../types/database';
import { saveLocalPurchaseBill, db } from '../lib/db';
import { supabase } from '../lib/supabase';
import { warehouseService } from './warehouseService';

export interface BillInwardSyncResult {
  billId: string;
  godownMovementsRecorded: number;
  ledgerEntriesWritten: number;
  offline: boolean;
}

/**
 * Commits an extracted/approved purchase bill to:
 * 1. Local Dexie inventory & purchase_bills (via saveLocalPurchaseBill)
 * 2. Target Godown / Warehouse stock (via warehouseService.recordStockAdjustment)
 * 3. Supabase product_batches & append-only stock_ledger (when online)
 */
export async function commitBillToInventoryAndGodown(
  bill: PurchaseBill,
  targetWarehouseId?: string
): Promise<BillInwardSyncResult> {
  // 1. Local Dexie inventory + purchase bill
  await saveLocalPurchaseBill(bill);

  let godownMovementsRecorded = 0;
  let ledgerEntriesWritten = 0;

  // 2. Godown / Warehouse inward stock
  if (targetWarehouseId) {
    for (const item of bill.items) {
      if (!item.product_name?.trim() || item.quantity <= 0) continue;
      try {
        await warehouseService.recordStockAdjustment({
          warehouseId: targetWarehouseId,
          productId: item.product_id || `temp-${item.product_name.toLowerCase().replace(/\s+/g, '-')}`,
          batchNo: item.batch_no || 'DEFAULT',
          quantity: item.quantity,
          unitMeasure: item.unit_measure,
          notes: `Bill Inward: ${bill.invoice_no} (${bill.supplier_name})`,
        });
        godownMovementsRecorded++;
      } catch (err) {
        console.warn('Godown stock update skipped for item:', item.product_name, err);
      }
    }
  }

  // 3. Online Supabase product_batches + append-only stock_ledger
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : false;
  if (isOnline) {
    for (const item of bill.items) {
      if (!item.product_name?.trim() || item.quantity <= 0) continue;
      try {
        // Resolve product_id from local Dexie cache if not already set on item
        let productId = item.product_id;
        if (!productId) {
          const matched = await db.products
            .where('name')
            .equalsIgnoreCase(item.product_name.trim())
            .first();
          productId = matched?.id;
        }
        if (!productId) continue;

        const batchNo = (item.batch_no || 'DEFAULT').trim();
        const expiryDate =
          item.expiry_date ||
          new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

        const { data: existingBatch } = await supabase
          .from('product_batches')
          .select('id, qty_on_hand')
          .eq('product_id', productId)
          .eq('batch_no', batchNo)
          .maybeSingle();

        const newQty = Number(existingBatch?.qty_on_hand ?? 0) + item.quantity;
        let batchId: string | undefined = existingBatch?.id;

        if (existingBatch?.id) {
          await supabase
            .from('product_batches')
            .update({
              qty_on_hand: newQty,
              cost_price: item.purchase_cost,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existingBatch.id);
        } else {
          const { data: insertedBatch } = await supabase
            .from('product_batches')
            .insert({
              product_id: productId,
              batch_no: batchNo,
              expiry_date: expiryDate,
              qty_on_hand: item.quantity,
              cost_price: item.purchase_cost,
              is_active: true,
            })
            .select('id')
            .single();
          batchId = insertedBatch?.id;
        }

        await supabase.from('stock_ledger').insert({
          product_id: productId,
          batch_id: batchId ?? null,
          voucher_type: 'PURCHASE',
          voucher_id: bill.invoice_no,
          qty_delta: item.quantity,
          balance_after: newQty,
          unit_measure: item.unit_measure,
          notes: `Digital Bill Inward from ${bill.supplier_name}`,
        });

        ledgerEntriesWritten++;
      } catch (err) {
        console.warn('Supabase batch/ledger sync skipped for item:', item.product_name, err);
      }
    }
  }

  return {
    billId: bill.id,
    godownMovementsRecorded,
    ledgerEntriesWritten,
    offline: !isOnline,
  };
}
