import { db } from '../lib/db';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Product, Customer } from '../types/database';
import { generateBlindTokens } from '../lib/dexieCrypto';

export interface SyncStatus {
  isSyncing: boolean;
  pendingCount: number;
  lastSyncedAt: string | null;
  lastError: string | null;
}

type SyncListener = (status: SyncStatus) => void;

class SyncEngine {
  private isSyncing: boolean = false;
  private listeners: Set<SyncListener> = new Set();
  private lastSyncedAt: string | null = null;
  private lastError: string | null = null;

  constructor() {
    // Replay pending sync queue whenever browser regains internet connectivity
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('[SyncEngine] Network reconnected. Triggering sync replay...');
        this.syncAll();
      });

      // Periodic check every 60 seconds if online
      setInterval(() => {
        if (navigator.onLine && !this.isSyncing) {
          this.replayQueue();
        }
      }, 60000);
    }
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    this.notify();
    return () => this.listeners.delete(listener);
  }

  private async notify() {
    const pendingCount = await this.getPendingCount();
    const status: SyncStatus = {
      isSyncing: this.isSyncing,
      pendingCount,
      lastSyncedAt: this.lastSyncedAt,
      lastError: this.lastError,
    };
    this.listeners.forEach((listener) => listener(status));
  }

  public async getPendingCount(): Promise<number> {
    try {
      return await db.sync_queue
        .where('status')
        .equals('pending')
        .or('status')
        .equals('failed')
        .count();
    } catch {
      return 0;
    }
  }

  /**
   * Safe incremental catalog hydration from Supabase
   */
  public async hydrateCatalog(_force?: boolean): Promise<void> {
    if (!navigator.onLine || !isSupabaseConfigured) return;

    try {
      console.log('[SyncEngine] Fetching fresh catalog from Supabase...');
      
      // Pull Products
      const { data: remoteProducts, error: prodErr } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .limit(1000);

      if (!prodErr && remoteProducts && remoteProducts.length > 0) {
        // Collect unsynced local product modifications to prevent clobbering
        const pendingQueue = await db.sync_queue.toArray();
        const pendingProductIds = new Set<string>();
        for (const item of pendingQueue) {
          if (item.endpoint === 'sync_ingest_order' || item.endpoint === 'process_offline_order') {
            const items = item.payload?.items || [];
            for (const it of items) {
              if (it.product_id) pendingProductIds.add(it.product_id);
            }
          }
        }

        // Only overwrite products that do NOT have pending offline stock mutations
        const safeProductsToUpdate: Product[] = [];
        for (const p of remoteProducts) {
          if (!pendingProductIds.has(p.id)) {
            safeProductsToUpdate.push(p as Product);
          }
        }

        if (safeProductsToUpdate.length > 0) {
          await db.products.bulkPut(safeProductsToUpdate);
          console.log(`[SyncEngine] Mirrored ${safeProductsToUpdate.length} products to Dexie (${pendingProductIds.size} protected with pending offline mutations).`);
        }
      }

      // Pull Customers
      const { data: remoteCustomers, error: custErr } = await supabase
        .from('customers')
        .select('*')
        .eq('is_active', true)
        .limit(1000);

      if (!custErr && remoteCustomers && remoteCustomers.length > 0) {
        // Collect pending customer IDs with unsynced orders or settlements
        const pendingQueue = await db.sync_queue.toArray();
        const pendingCustomerIds = new Set<string>();
        for (const item of pendingQueue) {
          if (item.endpoint === 'khata_settlement' && item.payload?.customer_id) {
            pendingCustomerIds.add(item.payload.customer_id);
          } else if (item.payload?.order?.customer_id) {
            pendingCustomerIds.add(item.payload.order.customer_id);
          } else if (item.endpoint === 'upsert_customer' && item.payload?.id) {
            pendingCustomerIds.add(item.payload.id);
          }
        }

        const safeCustomers = (remoteCustomers as Customer[]).filter(c => !pendingCustomerIds.has(c.id));
        const customersWithTokens = await Promise.all(
          safeCustomers.map(async (c) => ({
            ...c,
            blind_tokens: await generateBlindTokens({ name: c.name, phone: c.phone, village: c.village }),
          }))
        );
        if (customersWithTokens.length > 0) {
          await db.customers.bulkPut(customersWithTokens);
          console.log(`[SyncEngine] Mirrored ${customersWithTokens.length} customers to Dexie (${pendingCustomerIds.size} protected with pending offline debt changes).`);
        }
      }

      this.lastSyncedAt = new Date().toISOString();
      await db.sync_meta.put({
        key: 'catalog_last_synced',
        last_synced_at: this.lastSyncedAt,
      });
    } catch (err: any) {
      console.warn('[SyncEngine] Catalog pull warning (using local cache):', err.message);
    }
  }

  /**
   * Replays pending & failed offline queue items to Supabase
   * Supporting all 8 queue payload types with exponential backoff & stale lock recovery
   */
  public async replayQueue(): Promise<void> {
    if (!navigator.onLine || !isSupabaseConfigured) {
      return;
    }

    // Auto-heal items stuck in 'syncing' for > 5 minutes based on lock acquisition time
    const fiveMinutesAgoMs = Date.now() - 5 * 60 * 1000;
    try {
      const stuckItems = await db.sync_queue
        .where('status')
        .equals('syncing')
        .toArray();

      for (const stuck of stuckItems) {
        const lockTime = (stuck as any).locked_at ? new Date((stuck as any).locked_at).getTime() : new Date(stuck.created_at).getTime();
        if (stuck.id && lockTime < fiveMinutesAgoMs) {
          await db.sync_queue.update(stuck.id, { status: 'pending' });
        }
      }
    } catch {
      // non-fatal cleanup
    }

    // Query pending items and failed items that have backed off sufficiently
    const nowMs = Date.now();
    const queueItems = await db.sync_queue
      .filter((item) => {
        if (item.status === 'pending') return true;
        if (item.status === 'failed' && item.retry_count < 8) {
          // Exponential backoff: base 2s * 2^retry_count with random jitter
          const backoffDelayMs = Math.min(300000, Math.pow(2, item.retry_count) * 2000 + Math.random() * 1000);
          const lastAttempt = (item as any).last_attempt_at ? new Date((item as any).last_attempt_at).getTime() : 0;
          return nowMs - lastAttempt >= backoffDelayMs;
        }
        return false;
      })
      .toArray();

    if (queueItems.length === 0) return;

    this.isSyncing = true;
    this.notify();

    console.log(`[SyncEngine] Replaying ${queueItems.length} queued offline actions...`);

    for (const item of queueItems) {
      try {
        if (!item.id) continue;

        await db.sync_queue.update(item.id, { 
          status: 'syncing',
          locked_at: new Date().toISOString(),
          last_attempt_at: new Date().toISOString(),
        } as any);

        // 1. Core Order Ingestion (sync_ingest_order & legacy process_offline_order queue items)
        if (item.endpoint === 'sync_ingest_order' || item.endpoint === 'process_offline_order') {
          let payload = item.payload;

          // Convert legacy return_order shape from older queued items
          if (payload?.return_order && !payload?.order) {
            const retOrder = payload.return_order;
            const retItems = retOrder.items || [];
            payload = {
              order: {
                ...retOrder,
                invoice_no:
                  retOrder.invoice_no ||
                  payload.credit_note?.credit_note_no ||
                  retOrder.client_order_id,
                action: payload.action || 'SALES_RETURN',
                credit_note: payload.credit_note,
              },
              items: retItems,
              stock_movements: retItems.map((it: any) => ({
                product_id: it.product_id,
                batch_no: it.batch_no || null,
                qty_change: Math.abs(Number(it.quantity) || 0),
                movement_type: 'SALES_RETURN',
                notes: retOrder.notes || 'Sales Return',
              })),
              ledger_entry:
                (retOrder.payment_mode === 'KHATA' || retOrder.payment_mode === 'KHATA_CREDIT') &&
                retOrder.customer_id &&
                Math.abs(retOrder.net_amount || 0) > 0
                  ? {
                      customer_id: retOrder.customer_id,
                      amount: Math.abs(retOrder.net_amount),
                      entry_type: 'CREDIT_PAYMENT',
                      notes: retOrder.notes || 'Sales Return Credit Note',
                    }
                  : null,
            };
          }

          const { data, error } = await supabase.rpc('sync_ingest_order', {
            p_order: payload.order || payload,
            p_items: payload.items || [],
            p_stock_movements: payload.stock_movements || [],
            p_ledger_entry: payload.ledger_entry || null,
          });

          if (error) throw error;

          // If original order hasn't arrived on server yet, do NOT delete void from queue.
          // Keep it in pending status so it retries on subsequent sync runs when the origin order lands.
          if (data && (data as any).status === 'VOID_PENDING_ORIGIN') {
            console.warn('[SyncEngine] Origin order not yet ingested on server. Retaining void in queue.');
            await db.sync_queue.update(item.id, { status: 'pending' });
            continue;
          }

          console.log('[SyncEngine] Order / Void / Return synced successfully:', data);
        }

        // 2. Khata Settlement Sync (idempotent RPC)
        else if (item.endpoint === 'khata_settlement') {
          const settlementId = item.payload?.settlement_id;
          if (!settlementId) {
            throw new Error('khata_settlement payload is missing settlement_id');
          }
          const amountPaise = Math.round(Number(item.payload.amount) * 100);
          const { error } = await supabase.rpc('record_khata_settlement', {
            p_customer_id: item.payload.customer_id,
            p_amount_paise: amountPaise,
            p_idempotency_key: settlementId,
            p_notes: item.payload.notes || 'Counter Settlement',
          });
          if (error) throw error;
        }

        // 3. Customer Upsert Sync
        else if (item.endpoint === 'upsert_customer') {
          const { error } = await supabase.from('customers').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // 4. Custom Spray Bundle Sync
        else if (item.endpoint === 'save_bundle') {
          const { error } = await supabase.from('spray_bundles').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // 5. Supplier Payment Sync
        else if (item.endpoint === 'supplier_payment') {
          const { error } = await supabase.from('purchase_bills').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // 6. Inward Purchase Bill Sync
        else if (item.endpoint === 'save_purchase_bill') {
          const { error } = await supabase.from('purchase_bills').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // 7. CRM Lead Sync
        else if (item.endpoint === 'save_lead') {
          const { error } = await supabase.from('leads').upsert(item.payload, {
            onConflict: 'id',
          });
          if (error) throw error;
        }

        // Never delete unrecognised queue items
        else {
          throw new Error(`Unrecognized sync_queue endpoint: ${item.endpoint}`);
        }

        // Successful ingestion -> Clean item from Dexie sync_queue
        await db.sync_queue.delete(item.id);
      } catch (err: any) {
        console.error('[SyncEngine] Queue replay failed for item', item.client_order_id, err);
        if (item.id) {
          await db.sync_queue.update(item.id, {
            status: 'failed',
            retry_count: (item.retry_count || 0) + 1,
            error: err.message || 'Sync error',
          });
        }
        this.lastError = err.message;
      }
    }

    this.isSyncing = false;
    this.lastSyncedAt = new Date().toISOString();
    this.notify();
  }

  /**
   * Full Sync: Replay Queue first, then safely pull remote catalog updates
   */
  public async syncAll(): Promise<void> {
    if (this.isSyncing) return;

    this.isSyncing = true;
    this.lastError = null;
    this.notify();

    try {
      // Replay outgoing local mutations FIRST before hydrating remote catalog
      await this.replayQueue();
      await this.hydrateCatalog();
    } catch (err: any) {
      this.lastError = err.message;
    } finally {
      this.isSyncing = false;
      this.notify();
    }
  }
}

export const syncEngine = new SyncEngine();
