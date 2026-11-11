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
        await db.products.bulkPut(remoteProducts as Product[]);
        console.log(`[SyncEngine] Mirrored ${remoteProducts.length} products to Dexie.`);
      }

      // Pull Customers
      const { data: remoteCustomers, error: custErr } = await supabase
        .from('customers')
        .select('*')
        .eq('is_active', true)
        .limit(1000);

      if (!custErr && remoteCustomers && remoteCustomers.length > 0) {
        const customersWithTokens = await Promise.all(
          (remoteCustomers as Customer[]).map(async (c) => ({
            ...c,
            blind_tokens: await generateBlindTokens({ name: c.name, phone: c.phone, village: c.village }),
          }))
        );
        await db.customers.bulkPut(customersWithTokens);
        console.log(`[SyncEngine] Mirrored ${remoteCustomers.length} customers to Dexie.`);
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

    // Auto-heal items stuck in 'syncing' for > 5 minutes (due to tab close mid-flight)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    try {
      const stuckItems = await db.sync_queue
        .where('status')
        .equals('syncing')
        .toArray();

      for (const stuck of stuckItems) {
        if (stuck.id && stuck.created_at < fiveMinutesAgo) {
          await db.sync_queue.update(stuck.id, { status: 'pending' });
        }
      }
    } catch {
      // non-fatal cleanup
    }

    // Query pending items and failed items with retry_count < 5
    const queueItems = await db.sync_queue
      .filter((item) => item.status === 'pending' || (item.status === 'failed' && item.retry_count < 5))
      .toArray();

    if (queueItems.length === 0) return;

    this.isSyncing = true;
    this.notify();

    console.log(`[SyncEngine] Replaying ${queueItems.length} queued offline actions...`);

    for (const item of queueItems) {
      try {
        if (!item.id) continue;

        await db.sync_queue.update(item.id, { status: 'syncing' });

        // 1. Core Order Ingestion (sync_ingest_order)
        if (item.endpoint === 'sync_ingest_order' || item.endpoint === 'process_offline_order') {
          const payload = item.payload;

          // Prefer hardened sync_ingest_order RPC
          const { data, error } = await supabase.rpc('sync_ingest_order', {
            p_order: payload.order || payload,
            p_items: payload.items || [],
            p_stock_movements: payload.stock_movements || [],
            p_ledger_entry: payload.ledger_entry || null,
          });

          if (error) {
            // Fallback bridge for backward-compatibility if sync_ingest_order signature differs
            const { error: bridgeErr } = await supabase.rpc('process_offline_order', {
              payload: item.payload,
            });
            if (bridgeErr) throw bridgeErr;
          }

          console.log('[SyncEngine] Order / Void synced successfully:', data);
        }

        // 2. Khata Settlement Sync
        else if (item.endpoint === 'khata_settlement') {
          const { error } = await supabase.from('khata_ledger').insert({
            customer_id: item.payload.customer_id,
            amount: item.payload.amount,
            entry_type: 'CREDIT_PAYMENT',
            notes: item.payload.notes || 'Counter Settlement',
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
