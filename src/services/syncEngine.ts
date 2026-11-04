import { db } from '../lib/db';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { INITIAL_PRODUCTS, INITIAL_CUSTOMERS, INITIAL_SUPPLIERS } from '../data/seedData';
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
    window.addEventListener('online', () => {
      console.log('[SyncEngine] Network reconnected. Triggering sync...');
      this.syncAll();
    });

    // Periodic check every 2 minutes if online
    setInterval(() => {
      if (navigator.onLine) {
        this.replayQueue();
      }
    }, 120000);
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
      return await db.sync_queue.where('status').equals('pending').count();
    } catch {
      return 0;
    }
  }

  /**
   * Hydrates local IndexedDB catalog with products, suppliers, and customer records.
   * If offline or tables don't exist yet on remote, safely fallbacks to bundled seed catalog.
   */
  public async hydrateCatalog(force: boolean = false): Promise<void> {
    const productCount = await db.products.count();
    const supplierCount = await db.suppliers.count();

    // 1. Initial Local Seed Hydration if local Dexie is fresh or contains legacy placeholder catalog (<400 items)
    if (productCount < 400 || force) {
      console.log('[SyncEngine] Seeding comprehensive real catalog (473 products) into Dexie...');
      await db.products.bulkPut(INITIAL_PRODUCTS);
      const customersWithTokens = await Promise.all(
        INITIAL_CUSTOMERS.map(async (c) => ({
          ...c,
          blind_tokens: await generateBlindTokens({ name: c.name, phone: c.phone, village: c.village }),
        }))
      );
      await db.customers.bulkPut(customersWithTokens);
    }

    if (supplierCount === 0 || force) {
      console.log('[SyncEngine] Seeding 18 real distributors into Dexie...');
      await db.suppliers.bulkPut(INITIAL_SUPPLIERS);
    }

    // 2. Remote Pull from Supabase if online and configured
    if (navigator.onLine && isSupabaseConfigured) {
      try {
        console.log('[SyncEngine] Fetching fresh catalog from Supabase...');
        
        // Pull Products
        const { data: remoteProducts, error: prodErr } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true);

        if (!prodErr && remoteProducts && remoteProducts.length > 0) {
          await db.products.bulkPut(remoteProducts as Product[]);
          console.log(`[SyncEngine] Mirrored ${remoteProducts.length} products to Dexie.`);
        }

        // Pull Customers
        const { data: remoteCustomers, error: custErr } = await supabase
          .from('customers')
          .select('*')
          .eq('is_active', true);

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
  }

  /**
   * Replays pending offline transactions from Dexie to Supabase
   */
  public async replayQueue(): Promise<void> {
    if (!navigator.onLine || !isSupabaseConfigured || this.isSyncing) {
      return;
    }

    const pendingItems = await db.sync_queue
      .where('status')
      .equals('pending')
      .toArray();

    if (pendingItems.length === 0) return;

    this.isSyncing = true;
    this.notify();

    console.log(`[SyncEngine] Replaying ${pendingItems.length} queued offline transactions...`);

    for (const item of pendingItems) {
      try {
        if (!item.id) continue;

        await db.sync_queue.update(item.id, { status: 'syncing' });

        if (item.endpoint === 'process_offline_order') {
          // Call atomic stored procedure on Supabase with idempotency
          const { data, error } = await supabase.rpc('process_offline_order', {
            payload: item.payload,
          });

          if (error) throw error;
          console.log('[SyncEngine] Order synced successfully:', data);
        }

        // Mark as synced and delete from active queue
        await db.sync_queue.update(item.id, {
          status: 'synced',
          error: null,
        });
        await db.sync_queue.delete(item.id);
      } catch (err: any) {
        console.error('[SyncEngine] Queue replay failed for item', item.client_order_id, err);
        if (item.id) {
          await db.sync_queue.update(item.id, {
            status: 'failed',
            retry_count: item.retry_count + 1,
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
   * Full Sync: Catalog Hydration + Queue Replay
   */
  public async syncAll(): Promise<void> {
    this.isSyncing = true;
    this.lastError = null;
    this.notify();

    try {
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
