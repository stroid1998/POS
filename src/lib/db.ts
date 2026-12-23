import Dexie, { Table } from 'dexie';
import type {
  OrchardBlock,
  OrchardExceptionTree,
  SoilTest,
  AdvisoryTicket,
  HarvestPipeline,
} from '../types/advisory';
import { getActiveTenantId } from './tenantStorage';
import {
  encryptCustomerRecord,
  decryptCustomerRecord,
  decryptCustomerRecords,
  isEnvelopeUnlocked,
  hashBlindToken,
  generateBlindTokens,
} from './dexieCrypto';
import { getCurrentFinancialYear } from './settings';
import {
  Product,
  Customer,
  CustomSprayBundle,
  UniversityAdvisory,
  Order,
  Supplier,
  PurchaseBill,
  ShiftReport,
  PaymentMode,
  Expense,
  CreditNote,
  Estimate,
  Lead,
  CrmInteraction,
  ProductVariant,
  SerialRegistry,
  StoreBranch,
  StockTransfer,
} from '../types/database';

export interface SyncQueueItem {
  id?: number;
  client_order_id: string;
  endpoint:
    | 'sync_ingest_order'
    | 'process_offline_order'
    | 'khata_settlement'
    | 'save_bundle'
    | 'supplier_payment'
    | 'save_lead'
    | 'upsert_customer'
    | 'save_purchase_bill';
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
  orders!: Table<Order, string>;
  suppliers!: Table<Supplier, string>;
  purchase_bills!: Table<PurchaseBill, string>;
  shift_reports!: Table<ShiftReport, string>;
  expenses!: Table<Expense, string>;
  credit_notes!: Table<CreditNote, string>;
  estimates!: Table<Estimate, string>;
  leads!: Table<Lead, string>;
  crm_interactions!: Table<CrmInteraction, string>;
  product_variants!: Table<ProductVariant, string>;
  serial_registry!: Table<SerialRegistry, string>;
  store_branches!: Table<StoreBranch, string>;
  orchard_blocks!: Table<OrchardBlock, string>;
  orchard_exception_trees!: Table<OrchardExceptionTree, string>;
  soil_tests!: Table<SoilTest, string>;
  advisory_tickets!: Table<AdvisoryTicket, string>;
  harvest_pipeline!: Table<HarvestPipeline, string>;
  stock_transfers!: Table<StockTransfer, string>;

  constructor(dbName: string = 'KanwarPOSDB') {
    super(dbName);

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

    this.version(3).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
    });

    this.version(4).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
      expenses: 'id, category, created_at',
      credit_notes: 'id, credit_note_no, customer_id, created_at',
    });

    this.version(5).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
      expenses: 'id, category, created_at',
      credit_notes: 'id, credit_note_no, customer_id, created_at',
      estimates: 'id, estimate_no, customer_id, status, created_at',
    });

    this.version(6).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
      expenses: 'id, category, created_at',
      credit_notes: 'id, credit_note_no, customer_id, created_at',
      estimates: 'id, estimate_no, customer_id, status, created_at',
      leads: 'id, phone, name, village, stage, is_active, updated_at',
      crm_interactions: 'id, lead_id, customer_id, interaction_type, created_at',
    });

    // Version 7: Tokenized Blind Indexing for encrypted customer queries without full RAM decrypts
    this.version(7).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, updated_at',
      customers: 'id, phone, name, village, *blind_tokens, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
      expenses: 'id, category, created_at',
      credit_notes: 'id, credit_note_no, customer_id, created_at',
      estimates: 'id, estimate_no, customer_id, status, created_at',
      leads: 'id, phone, name, village, stage, is_active, updated_at',
      crm_interactions: 'id, lead_id, customer_id, interaction_type, created_at',
    });

    // Version 8: Multi-Niche Variant Matrix, Serial/IMEI Registry, Multi-Branch & Transfers
    this.version(8).stores({
      products: 'id, sku, barcode, name, category, brand, technical_name, tracking_type, updated_at',
      customers: 'id, phone, name, village, *blind_tokens, updated_at',
      sync_queue: '++id, client_order_id, status, created_at',
      sync_meta: 'key',
      spray_bundles: 'id, stage, title, is_factory_preset, updated_at',
      advisories: 'id, severity, is_active, created_at',
      orders: 'id, invoice_no, client_order_id, customer_id, payment_mode, status, created_at',
      suppliers: 'id, name, phone, gstin, is_active, updated_at',
      purchase_bills: 'id, invoice_no, supplier_id, invoice_date, created_at',
      shift_reports: 'id, shift_date, cashier_id, closed_at',
      expenses: 'id, category, created_at',
      credit_notes: 'id, credit_note_no, customer_id, created_at',
      estimates: 'id, estimate_no, customer_id, status, created_at',
      leads: 'id, phone, name, village, stage, is_active, updated_at',
      crm_interactions: 'id, lead_id, customer_id, interaction_type, created_at',
      product_variants: 'id, parent_product_id, sku, barcode, is_active, updated_at',
      serial_registry: 'id, product_id, variant_id, serial_or_imei, status, sold_in_order_id',
      store_branches: 'id, code, name, is_main_hub, is_active',
      stock_transfers: 'id, transfer_no, source_branch_id, target_branch_id, status, dispatched_at',
    });

    // Version 9: Farmer Advisory & Orchard Management
    this.version(9).stores({
      orchard_blocks: 'id, tenant_id, customer_id, created_at',
      orchard_exception_trees: 'id, tenant_id, block_id, customer_id, status, updated_at',
      soil_tests: 'id, tenant_id, customer_id, block_id, test_date',
      advisory_tickets: 'id, tenant_id, customer_id, block_id, client_ticket_id, status, updated_at',
      harvest_pipeline: 'id, tenant_id, customer_id, block_id, season_year, procurement_status, updated_at',
    });
  }
}

const tenantDbCache = new Map<string, KanwarPOSDatabase>();

/**
 * Scoped Tenant Database Resolver (Expert Mandate 4)
 * Partitions Dexie IndexedDB instances strictly per tenant UUID:
 * `strata_dexie_tenant_{uuid}`
 * This eliminates cross-tenant data sniffing from shared browser storage.
 */
export function getTenantDb(tenantId?: string): KanwarPOSDatabase {
  const tid = tenantId || getActiveTenantId();
  // Backward compatibility alias for anchor tenant
  const dbName =
    tid === '00000000-0000-0000-0000-000000000001'
      ? 'KanwarPOSDB'
      : `strata_dexie_tenant_${tid}`;

  if (!tenantDbCache.has(dbName)) {
    tenantDbCache.set(dbName, new KanwarPOSDatabase(dbName));
  }
  return tenantDbCache.get(dbName)!;
}

// Proxied database instance dynamically pointing to active tenant database
export const db = new Proxy({} as KanwarPOSDatabase, {
  get(_target, prop) {
    const activeDb = getTenantDb();
    const value = (activeDb as any)[prop];
    if (typeof value === 'function') {
      return value.bind(activeDb);
    }
    return value;
  },
});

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
 * Search customers by phone, name, or village.
 * Uses Tokenized Blind Indexing (*blind_tokens) to prevent full-table heap dumps,
 * and enforces cryptographic terminal lock verification.
 */
export async function searchLocalCustomers(query: string): Promise<Customer[]> {
  // Guard: If terminal is cryptographically locked, refuse decryption
  if (!isEnvelopeUnlocked()) {
    console.warn('[searchLocalCustomers] Blocked: Terminal is cryptographically locked');
    return [];
  }

  const cleanQuery = query.trim().toLowerCase();

  // 1. Fast Path: Empty query loads at most 20 records without table dump
  if (!cleanQuery) {
    const topRaw = await db.customers.limit(20).toArray();
    const decryptedList = await decryptCustomerRecords(topRaw);
    return decryptedList.filter((c) => c.is_active);
  }

  // 2. Tokenized Blind Indexing Path:
  // Query Dexie B-tree index on blind_tokens using the full query token,
  // rather than truncating at 8 chars (which caused 10-digit phone searches to miss).
  let candidates: Customer[] = [];

  if (cleanQuery.length >= 3) {
    const searchTokensToProbe = [cleanQuery];
    // If digits only (phone number), also probe full digits and last 4
    const digitsOnly = cleanQuery.replace(/\D/g, '');
    if (digitsOnly.length >= 4) {
      searchTokensToProbe.push(digitsOnly);
      searchTokensToProbe.push(digitsOnly.slice(-4));
      if (digitsOnly.length > 10) {
        searchTokensToProbe.push(digitsOnly.slice(-10));
      }
    }

    for (const token of searchTokensToProbe) {
      const tokenHash = await hashBlindToken(token);
      if (tokenHash) {
        const indexedMatches = await db.customers
          .where('blind_tokens')
          .equals(tokenHash)
          .limit(25)
          .toArray();

        if (indexedMatches.length > 0) {
          candidates = indexedMatches;
          break;
        }
      }
    }
  }

  // 3. Fallback: If no candidate matched blind index (or query < 3 chars),
  // search indexed fields or unencrypted records, strictly capped to 25 items to prevent heap bloat.
  if (candidates.length === 0) {
    candidates = await db.customers
      .filter((c) => {
        if (!c.is_active) return false;
        if (!c._is_encrypted) {
          return Boolean(
            (c.phone && c.phone.includes(cleanQuery)) ||
            c.name.toLowerCase().includes(cleanQuery) ||
            (c.village && c.village.toLowerCase().includes(cleanQuery))
          );
        }
        return true;
      })
      .limit(25)
      .toArray();
  }

  // 4. Decrypt ONLY candidate records (never more than 25 records in RAM)
  const decryptedCandidates = await decryptCustomerRecords(candidates);

  return decryptedCandidates
    .filter((c) => {
      if (!c.is_active) return false;
      return (
        (c.phone && c.phone.includes(cleanQuery)) ||
        c.name.toLowerCase().includes(cleanQuery) ||
        (c.village && c.village.toLowerCase().includes(cleanQuery)) ||
        (c.orchard_name?.toLowerCase().includes(cleanQuery) ?? false) ||
        (c.mandi_name?.toLowerCase().includes(cleanQuery) ?? false) ||
        (c.arhtiya_name?.toLowerCase().includes(cleanQuery) ?? false)
      );
    })
    .slice(0, 20);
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

/**
 * Order Storage & Audit Reversal
 */
export async function saveLocalOrder(order: Order): Promise<string> {
  await db.orders.put(order);
  return order.id;
}

export async function getTodayOrders(): Promise<Order[]> {
  const todayStr = new Date().toISOString().split('T')[0];
  const all = await db.orders.toArray();
  return all
    .filter((o) => o.created_at && o.created_at.startsWith(todayStr))
    .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
}

export async function voidLocalOrder(
  orderId: string,
  reason: string,
  voidedBy: string
): Promise<{ success: boolean; message: string }> {
  const order = await db.orders.get(orderId);
  if (!order) {
    return { success: false, message: 'Order not found in local database' };
  }
  if (order.status === 'VOIDED') {
    return { success: false, message: 'Order has already been voided' };
  }

  const now = new Date().toISOString();

  // 1. Restock products in Dexie
  if (order.items && order.items.length > 0) {
    for (const item of order.items) {
      const prod = await db.products.get(item.product_id);
      if (prod) {
        await db.products.update(item.product_id, {
          current_stock: prod.current_stock + item.quantity,
          updated_at: now,
        });
      }
    }
  }

  // 2. Reverse Khata debt if customer was billed on credit (preserving encryption if enabled)
  if (order.payment_mode === 'KHATA' && order.customer_id) {
    const rawCust = await db.customers.get(order.customer_id);
    if (rawCust) {
      const cust = await decryptCustomerRecord(rawCust);
      const localKhataReversal =
        order.payment_mode === 'KHATA'
          ? order.net_amount
          : order.payment_mode === 'SPLIT'
            ? order.split_breakdown?.khata || 0
            : 0;
      const newBal = Math.max(0, (cust.current_balance || 0) - localKhataReversal);
      if (rawCust._is_encrypted) {
        const encCust = await encryptCustomerRecord({
          ...cust,
          current_balance: newBal,
          updated_at: now,
        });
        if (rawCust.blind_tokens) encCust.blind_tokens = rawCust.blind_tokens;
        await db.customers.put(encCust);
      } else {
        await db.customers.update(order.customer_id, {
          current_balance: newBal,
          updated_at: now,
        });
      }
    }
  }

  // 3. Mark order as VOIDED in Dexie
  await db.orders.update(orderId, {
    status: 'VOIDED',
    void_reason: reason,
    voided_at: now,
    voided_by: voidedBy,
  });

  // 4. Enqueue void audit payload for Supabase sync
  const khataReversalAmount =
    order.payment_mode === 'KHATA'
      ? order.net_amount
      : order.payment_mode === 'SPLIT'
        ? order.split_breakdown?.khata || 0
        : 0;

  await db.sync_queue.add({
    client_order_id: order.client_order_id,
    endpoint: 'sync_ingest_order',
    payload: {
      action: 'VOID_ORDER',
      client_order_id: order.client_order_id,
      void_reason: reason,
      voided_by: voidedBy,
      voided_at: now,
      ledger_entry:
        khataReversalAmount > 0 && order.customer_id
          ? {
              customer_id: order.customer_id,
              amount: khataReversalAmount,
              entry_type: 'CREDIT_PAYMENT',
              notes: `Void reversal: ${reason}`,
            }
          : null,
    },
    status: 'pending',
    retry_count: 0,
    created_at: now,
  });

  return { success: true, message: 'Order voided and stock restored successfully' };
}

/**
 * Shift Reports
 */
export async function saveShiftReport(report: ShiftReport): Promise<string> {
  await db.shift_reports.put(report);
  return report.id;
}

export async function getRecentShiftReports(limit = 10): Promise<ShiftReport[]> {
  const reports = await db.shift_reports.toArray();
  return reports
    .sort((a, b) => (b.closed_at || '').localeCompare(a.closed_at || ''))
    .slice(0, limit);
}

/**
 * Suppliers CRUD & Local Storage
 */
export async function getAllLocalSuppliers(): Promise<Supplier[]> {
  return await db.suppliers.toArray();
}

export async function saveLocalSupplier(supplier: Supplier): Promise<string> {
  const now = new Date().toISOString();
  const record: Supplier = {
    ...supplier,
    updated_at: now,
    created_at: supplier.created_at || now,
  };
  await db.suppliers.put(record);
  return record.id;
}

export async function deleteLocalSupplier(id: string): Promise<void> {
  await db.suppliers.delete(id);
}

/**
 * Purchase Inward Bills & Automatic Stock Updating
 */
export async function getAllLocalPurchaseBills(): Promise<PurchaseBill[]> {
  const bills = await db.purchase_bills.toArray();
  return bills.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
}

export async function saveLocalPurchaseBill(bill: PurchaseBill): Promise<string> {
  const now = new Date().toISOString();
  const billWithTime: PurchaseBill = {
    ...bill,
    created_at: bill.created_at || now,
  };

  // 1. Save purchase bill
  await db.purchase_bills.put(billWithTime);

  // 2. Increment stock in products table for each line item
  for (const item of bill.items) {
    if (item.product_id) {
      const existing = await db.products.get(item.product_id);
      if (existing) {
        await db.products.update(item.product_id, {
          current_stock: existing.current_stock + item.quantity,
          wholesale_cost: item.purchase_cost || existing.wholesale_cost,
          retail_price: item.retail_price || existing.retail_price,
          batch_no: item.batch_no || existing.batch_no,
          expiry_date: item.expiry_date || existing.expiry_date,
          updated_at: now,
        });
      }
    } else {
      // Check if product exists by name
      const match = await db.products
        .filter((p) => p.name.toLowerCase() === item.product_name.toLowerCase())
        .first();

      if (match) {
        await db.products.update(match.id, {
          current_stock: match.current_stock + item.quantity,
          wholesale_cost: item.purchase_cost || match.wholesale_cost,
          retail_price: item.retail_price || match.retail_price,
          batch_no: item.batch_no || match.batch_no,
          expiry_date: item.expiry_date || match.expiry_date,
          updated_at: now,
        });

        // If item has serials / IMEIs, register them automatically into serial_registry
        if (item.serials_or_imeis && item.serials_or_imeis.length > 0) {
          for (const sn of item.serials_or_imeis) {
            const cleanSn = sn.trim();
            if (cleanSn) {
              const existingSn = await db.serial_registry.where('serial_or_imei').equals(cleanSn).first();
              if (!existingSn) {
                await db.serial_registry.put({
                  id: crypto.randomUUID ? crypto.randomUUID() : 'sn-' + Date.now(),
                  product_id: match.id,
                  serial_or_imei: cleanSn,
                  status: 'IN_STOCK',
                  warranty_months: 12,
                  purchase_date: bill.invoice_date || now,
                  created_at: now,
                  updated_at: now,
                });
              }
            }
          }
        }
      } else {
        // Create new product record
        const newProdId = crypto.randomUUID ? crypto.randomUUID() : 'prod-' + Date.now();
        await db.products.put({
          id: newProdId,
          sku: `SKU-${Date.now().toString().slice(-6)}`,
          barcode: `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
          name: item.product_name,
          category: 'General',
          brand: item.brand || 'General',
          technical_name: item.product_name,
          pack_size: 1,
          unit_measure: item.unit_measure,
          wholesale_cost: item.purchase_cost,
          retail_price: item.retail_price || Math.round(item.purchase_cost * 1.2),
          gst_rate: item.gst_rate || 18,
          current_stock: item.quantity,
          min_stock_level: 5,
          batch_no: item.batch_no || 'BATCH-NEW',
          expiry_date: item.expiry_date || '2026-12-31',
          is_active: true,
          created_at: now,
          updated_at: now,
        });

        // Register serials if present
        if (item.serials_or_imeis && item.serials_or_imeis.length > 0) {
          for (const sn of item.serials_or_imeis) {
            const cleanSn = sn.trim();
            if (cleanSn) {
              await db.serial_registry.put({
                id: crypto.randomUUID ? crypto.randomUUID() : 'sn-' + Date.now(),
                product_id: newProdId,
                serial_or_imei: cleanSn,
                status: 'IN_STOCK',
                warranty_months: 12,
                purchase_date: bill.invoice_date || now,
                created_at: now,
                updated_at: now,
              });
            }
          }
        }
      }
    }
  }

  // 3. Update supplier payable balance if supplier linked
  if (bill.supplier_id) {
    const supp = await db.suppliers.get(bill.supplier_id);
    if (supp) {
      await db.suppliers.update(bill.supplier_id, {
        current_balance: (supp.current_balance || 0) + bill.total_amount,
        updated_at: now,
      });
    }
  }

  return billWithTime.id;
}

/**
 * Fast inline customer creation with local Dexie persistence and sync queue
 */
export async function createLocalCustomer(
  customerData: Omit<Customer, 'id' | 'created_at' | 'updated_at' | 'is_active'>
): Promise<Customer> {
  const now = new Date().toISOString();
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'cust-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  const newCustomer: Customer = {
    id,
    ...customerData,
    is_active: true,
    created_at: now,
    updated_at: now,
  };

  // Generate deterministic blind tokens for B-Tree indexing without plaintext PII
  const blindTokens = await generateBlindTokens({
    name: newCustomer.name,
    phone: newCustomer.phone,
    village: newCustomer.village,
  });

  // Encrypt customer PII & financial fields before writing to local IndexedDB (DPDP Act 2025 compliance)
  const encryptedCustomer = await encryptCustomerRecord(newCustomer);
  encryptedCustomer.blind_tokens = blindTokens;
  await db.customers.put(encryptedCustomer);

  // Enqueue for Supabase sync under dedicated 'upsert_customer' endpoint
  await db.sync_queue.add({
    client_order_id: id,
    endpoint: 'upsert_customer',
    payload: newCustomer,
    status: 'pending',
    retry_count: 0,
    created_at: now,
  });

  return newCustomer;
}

/**
 * Record payment collection against customer's Khata Udhar balance
 */
export async function recordKhataSettlement(
  customerId: string,
  amount: number,
  paymentMode: PaymentMode,
  notes?: string,
  cashierId?: string | null
): Promise<{ success: boolean; newBalance: number; customer: Customer }> {
  const rawCustomer = await db.customers.get(customerId);
  if (!rawCustomer) {
    throw new Error('Customer account not found in local database');
  }
  const customer = await decryptCustomerRecord(rawCustomer);

  const now = new Date().toISOString();
  const newBalance = Math.max(0, (customer.current_balance || 0) - amount);

  // Update customer balance in Dexie (preserving encryption if enabled)
  if (rawCustomer._is_encrypted) {
    const updatedCustomer: Customer = {
      ...customer,
      current_balance: newBalance,
      updated_at: now,
    };
    const encrypted = await encryptCustomerRecord(updatedCustomer);
    if (rawCustomer.blind_tokens) {
      encrypted.blind_tokens = rawCustomer.blind_tokens;
    }
    await db.customers.put(encrypted);
  } else {
    await db.customers.update(customerId, {
      current_balance: newBalance,
      updated_at: now,
    });
  }

  const settlementId = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'settle-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  // Enqueue settlement payload
  await db.sync_queue.add({
    client_order_id: settlementId,
    endpoint: 'khata_settlement',
    payload: {
      settlement_id: settlementId,
      customer_id: customerId,
      amount,
      payment_mode: paymentMode,
      notes: notes || 'Khata Cash/UPI Settlement in POS',
      cashier_id: cashierId || null,
      created_at: now,
    },
    status: 'pending',
    retry_count: 0,
    created_at: now,
  });

  const updatedCustomer = { ...customer, current_balance: newBalance, updated_at: now };
  return { success: true, newBalance, customer: updatedCustomer };
}

/**
 * Process Item Return / Refund with inventory restocking
 */
export async function recordItemReturn(
  items: { product_id: string; product_name: string; batch_no: string; quantity: number; unit_price: number; total_amount: number }[],
  refundMode: PaymentMode,
  customerId?: string | null,
  reason?: string
): Promise<{ success: boolean; returnOrderId: string }> {
  const now = new Date().toISOString();
  const returnOrderId = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'ret-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  let totalRefund = 0;

  // 1. Restock returned items in Dexie
  for (const item of items) {
    totalRefund += item.total_amount;
    const prod = await db.products.get(item.product_id);
    if (prod) {
      await db.products.update(item.product_id, {
        current_stock: prod.current_stock + item.quantity,
        updated_at: now,
      });
    }
  }

  // 2. If Khata refund, deduct from customer outstanding balance (preserving encryption if enabled)
  if (refundMode === 'KHATA' && customerId) {
    const rawCust = await db.customers.get(customerId);
    if (rawCust) {
      const cust = await decryptCustomerRecord(rawCust);
      const updatedBal = Math.max(0, (cust.current_balance || 0) - totalRefund);
      if (rawCust._is_encrypted) {
        const encCust = await encryptCustomerRecord({
          ...cust,
          current_balance: updatedBal,
          updated_at: now,
        });
        if (rawCust.blind_tokens) encCust.blind_tokens = rawCust.blind_tokens;
        await db.customers.put(encCust);
      } else {
        await db.customers.update(customerId, {
          current_balance: updatedBal,
          updated_at: now,
        });
      }
    }
  }

  // 3. Save as return order record
  const returnOrder: Order = {
    id: returnOrderId,
    client_order_id: returnOrderId,
    customer_id: customerId || null,
    subtotal: -totalRefund,
    discount_amount: 0,
    tax_amount: 0,
    net_amount: -totalRefund,
    payment_mode: refundMode,
    status: 'VOIDED',
    notes: `Sales Return: ${reason || 'Customer returned items'}. Restocked to inventory.`,
    items: items.map((it) => ({
      id: 'ret-item-' + Math.random().toString(36).substring(2, 7),
      order_id: returnOrderId,
      product_id: it.product_id,
      product_name: it.product_name,
      batch_no: it.batch_no,
      quantity: it.quantity,
      unit_price: it.unit_price,
      tax_rate: 0,
      total_amount: it.total_amount,
    })),
    created_at: now,
  };

  await db.orders.put(returnOrder);

  // 4. Create and persist formal Credit Note record (GST max 16 chars: e.g. CN2627/AB12-001)
  const yearSuffix = getCurrentFinancialYear();
  const fyCompact = yearSuffix.replace(/-/g, '');
  const countNotes = await db.credit_notes.count();
  const generate4CharTill = () => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '').slice(0, 4).toUpperCase();
    }
    return Math.random().toString(36).substring(2, 6).toUpperCase().padEnd(4, '0');
  };
  let tillCode = generate4CharTill();
  if (typeof localStorage !== 'undefined') {
    const existingTillId = localStorage.getItem('kanwar_till_id');
    if (existingTillId && /^[A-Z0-9]{4}$/.test(existingTillId)) {
      tillCode = existingTillId;
    } else {
      localStorage.setItem('kanwar_till_id', tillCode);
    }
  }
  const creditNoteNo = `CN${fyCompact}/${tillCode}-${String(countNotes + 1).padStart(3, '0')}`;
  returnOrder.invoice_no = creditNoteNo;
  await db.orders.put(returnOrder);
  
  let custName = 'Counter Customer';
  if (customerId) {
    const rawC = await db.customers.get(customerId);
    if (rawC) {
      const c = await decryptCustomerRecord(rawC);
      custName = c.name;
    }
  }

  const creditNoteRecord: CreditNote = {
    id: returnOrderId,
    credit_note_no: creditNoteNo,
    customer_id: customerId || null,
    customer_name: custName,
    refund_mode: refundMode,
    total_amount: totalRefund,
    tax_amount: 0,
    reason: reason || 'Customer returned items',
    items: items.map((it) => ({
      product_id: it.product_id,
      product_name: it.product_name,
      batch_no: it.batch_no,
      quantity: it.quantity,
      unit_price: it.unit_price,
      tax_rate: 0,
      total_amount: it.total_amount,
    })),
    created_at: now,
  };
  await db.credit_notes.put(creditNoteRecord);

  // 5. Enqueue return payload for cloud sync matching sync_ingest_order contract
  const returnStockMovements = items.map((it) => ({
    product_id: it.product_id,
    batch_no: it.batch_no || null,
    qty_change: Math.abs(it.quantity),
    movement_type: 'SALES_RETURN',
    notes: `Sales Return: ${reason || 'Customer returned items'}`,
  }));

  const returnLedgerEntry =
    ((refundMode as string) === 'KHATA_CREDIT' || refundMode === 'KHATA') && customerId && totalRefund > 0
      ? {
          customer_id: customerId,
          amount: totalRefund,
          entry_type: 'CREDIT_PAYMENT',
          notes: `Sales Return Credit Note ${creditNoteNo}`,
        }
      : null;

  await db.sync_queue.add({
    client_order_id: returnOrderId,
    endpoint: 'sync_ingest_order',
    payload: {
      order: {
        ...returnOrder,
        action: 'SALES_RETURN',
        credit_note: creditNoteRecord,
      },
      items: returnOrder.items,
      stock_movements: returnStockMovements,
      ledger_entry: returnLedgerEntry,
    },
    status: 'pending',
    retry_count: 0,
    created_at: now,
  });

  return { success: true, returnOrderId };
}

/**
 * Save out-of-till petty cash expense
 */
export async function saveExpense(
  expenseData: Omit<Expense, 'id' | 'created_at'>
): Promise<Expense> {
  const now = new Date().toISOString();
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'exp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  const newExpense: Expense = {
    id,
    ...expenseData,
    created_at: now,
  };

  await db.expenses.put(newExpense);
  return newExpense;
}

/**
 * Fetch all expenses logged today (Asia/Kolkata date)
 */
export async function getTodayExpenses(): Promise<Expense[]> {
  const all = await db.expenses.toArray();
  const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return all
    .filter((e) => {
      const expDate = new Date(e.created_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      return expDate === todayStr;
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/**
 * Delete / void an expense entry
 */
export async function deleteExpense(id: string): Promise<void> {
  await db.expenses.delete(id);
}

/**
 * Fetch all formal credit notes
 */
export async function getCreditNotes(): Promise<CreditNote[]> {
  const notes = await db.credit_notes.toArray();
  return notes.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/**
 * Save an Estimate / Proforma (Kaccha Bill) - does not affect stock or taxes
 */
export async function saveLocalEstimate(
  estimateData: Omit<Estimate, 'id' | 'created_at' | 'status'>
): Promise<Estimate> {
  const now = new Date().toISOString();
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'est-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  const newEstimate: Estimate = {
    id,
    ...estimateData,
    status: 'PENDING',
    created_at: now,
  };

  await db.estimates.put(newEstimate);
  return newEstimate;
}

/**
 * Fetch all estimates sorted by date descending
 */
export async function getLocalEstimates(): Promise<Estimate[]> {
  const list = await db.estimates.toArray();
  return list.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/**
 * Update estimate status (e.g. CONVERTED to Bill)
 */
export async function updateEstimateStatus(id: string, status: 'PENDING' | 'CONVERTED'): Promise<void> {
  await db.estimates.update(id, { status });
}

