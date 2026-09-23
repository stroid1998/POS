import Dexie, { Table } from 'dexie';
import { Product, Customer, CustomSprayBundle, UniversityAdvisory } from '../types/database';

export interface SyncQueueItem {
  id?: number;
  client_order_id: string;
  endpoint: 'process_offline_order' | 'khata_settlement' | 'save_bundle';
  payload: any;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retry_count: number;
  error?: string | null;
  created_at: string;
}

export interface SyncMeta {
  key: string;
  last_synced_at: string;
}

export class KanwarPOSDatabase extends Dexie {
  products!: Table<Product, string>;
  customers!: Table<Customer, string>;
  sync_queue!: Table<SyncQueueItem, number>;
  sync_meta!: Table<SyncMeta, string>;
  spray_bundles!: Table<CustomSprayBundle, string>;
  advisories!: Table<UniversityAdvisory, string>;

  constructor() {
    super('KanwarPOSDB');

    this.version(1).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
    });

    this.version(2).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
    });
  }
}

export const db = new KanwarPOSDatabase();

/**
 * Rapid client-side product search across Brand, Trade Name, and Technical Composition
 */
export async function searchLocalProducts(query: string): Promise<Product[]> {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) {
    return await db.products.filter((p) => p.is_active).limit(50).toArray();
  }

  // Barcode exact match fast path
  const barcodeMatch = await db.products.where('barcode').equals(cleanQuery).first();
  if (barcodeMatch) return [barcodeMatch];

  // SKU exact match fast path
  const skuMatch = await db.products.where('sku').equalsIgnoreCase(cleanQuery).first();
  if (skuMatch) return [skuMatch];

  // Multi-attribute search
  return await db.products
    .filter((p) => {
      if (!p.is_active) return false;
      const nameMatch = p.name.toLowerCase().includes(cleanQuery);
      const brandMatch = p.brand.toLowerCase().includes(cleanQuery);
      const techMatch = p.technical_name?.toLowerCase().includes(cleanQuery);
      const catMatch = p.category.toLowerCase().includes(cleanQuery);
      return Boolean(nameMatch || brandMatch || techMatch || catMatch);
    })
    .limit(30)
    .toArray();
}

/**
 * Instant Barcode Resolution for USB scanners and Camera feeds
 */
export async function findProductByBarcode(barcode: string): Promise<Product | undefined> {
  const clean = barcode.trim();
  if (!clean) return undefined;
  return await db.products.where('barcode').equals(clean).first();
}

/**
 * Search customers by phone or village
 */
export async function searchLocalCustomers(query: string): Promise<Customer[]> {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) {
    return await db.customers.filter((c) => c.is_active).limit(20).toArray();
  }

  return await db.customers
    .filter((c) => {
      if (!c.is_active) return false;
      return (
        c.phone.includes(cleanQuery) ||
        c.name.toLowerCase().includes(cleanQuery) ||
        c.village.toLowerCase().includes(cleanQuery) ||
        (c.orchard_name?.toLowerCase().includes(cleanQuery) ?? false) ||
        (c.mandi_name?.toLowerCase().includes(cleanQuery) ?? false) ||
        (c.arhtiya_name?.toLowerCase().includes(cleanQuery) ?? false)
      );
    })
    .limit(20)
    .toArray();
}

/**
 * Enqueue an order into Dexie sync_queue for background replay
 */
export async function enqueueOfflineOrder(clientOrderId: string, payload: any): Promise<number> {
  return await db.sync_queue.add({
    client_order_id: clientOrderId,
    endpoint: 'process_offline_order',
    payload,
    status: 'pending',
    retry_count: 0,
    created_at: new Date().toISOString(),
  });
}

/**
 * Spray Bundles Local CRUD
 */
export async function getAllLocalBundles(): Promise<CustomSprayBundle[]> {
  return await db.spray_bundles.toArray();
}

export async function saveLocalBundle(bundle: CustomSprayBundle): Promise<string> {
  const now = new Date().toISOString();
  const bundleWithTimestamps: CustomSprayBundle = {
    ...bundle,
    updated_at: now,
    created_at: bundle.created_at || now,
  };
  await db.spray_bundles.put(bundleWithTimestamps);
  return bundle.id;
}

export async function deleteLocalBundle(id: string): Promise<void> {
  await db.spray_bundles.delete(id);
}

/**
 * University Advisories Local Storage
 */
export async function getActiveAdvisories(): Promise<UniversityAdvisory[]> {
  return await db.advisories.filter((a) => a.is_active).toArray();
}

export async function saveLocalAdvisory(advisory: UniversityAdvisory): Promise<string> {
  await db.advisories.put(advisory);
  return advisory.id;
}

export async function dismissLocalAdvisory(id: string): Promise<void> {
  await db.advisories.update(id, { is_active: false });
}
