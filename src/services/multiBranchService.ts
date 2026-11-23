import { db } from '../lib/db';
import { StoreBranch, StockTransfer } from '../types/database';

export class MultiBranchService {
  /**
   * Get all active store branches / godowns
   */
  public async getBranches(): Promise<StoreBranch[]> {
    return await db.store_branches.filter((b) => b.is_active).toArray();
  }

  /**
   * Initialize default main hub branch if empty
   */
  public async ensureMainHub(storeName: string): Promise<StoreBranch> {
    const existing = await db.store_branches.toArray();
    if (existing.length > 0) {
      return existing[0];
    }

    const defaultHub: StoreBranch = {
      id: '00000000-0000-0000-0000-000000000001',
      code: 'MAIN-01',
      name: `${storeName} (Main Store)`,
      address: 'Central Retail Counter & Warehouse',
      is_main_hub: true,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await db.store_branches.put(defaultHub);
    return defaultHub;
  }

  /**
   * Create or update a store branch
   */
  public async saveBranch(branch: Partial<StoreBranch>): Promise<StoreBranch> {
    const nowIso = new Date().toISOString();
    const id = branch.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `br-${Date.now()}`);

    const record: StoreBranch = {
      id,
      code: branch.code?.trim() || `BR-${Date.now().toString().slice(-4)}`,
      name: branch.name?.trim() || 'New Branch',
      address: branch.address?.trim() || '',
      phone: branch.phone?.trim() || '',
      gstin: branch.gstin?.trim() || '',
      is_main_hub: Boolean(branch.is_main_hub),
      is_active: true,
      created_at: branch.created_at || nowIso,
      updated_at: nowIso,
    };

    await db.store_branches.put(record);
    return record;
  }

  /**
   * Create an inter-branch stock transfer (STN)
   */
  public async createTransfer(input: {
    source_branch_id: string;
    target_branch_id: string;
    dispatched_by: string;
    items: StockTransfer['items'];
    notes?: string;
  }): Promise<StockTransfer> {
    const nowIso = new Date().toISOString();
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `stn-${Date.now()}`;
    const transferNo = `STN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const transfer: StockTransfer = {
      id,
      transfer_no: transferNo,
      source_branch_id: input.source_branch_id,
      target_branch_id: input.target_branch_id,
      status: 'IN_TRANSIT',
      dispatched_by: input.dispatched_by,
      items: input.items,
      notes: input.notes || null,
      dispatched_at: nowIso,
      created_at: nowIso,
    };

    // Deduct stock from local inventory if source is local
    for (const item of input.items) {
      const prod = await db.products.get(item.product_id);
      if (prod) {
        const newStock = Math.max(0, (prod.current_stock || 0) - item.quantity);
        await db.products.update(item.product_id, { current_stock: newStock });
      }
    }

    await db.stock_transfers.put(transfer);
    return transfer;
  }

  /**
   * Mark transfer as received at destination branch
   */
  public async receiveTransfer(transferId: string, receivedBy: string): Promise<StockTransfer | null> {
    const transfer = await db.stock_transfers.get(transferId);
    if (!transfer || transfer.status !== 'IN_TRANSIT') return null;

    const nowIso = new Date().toISOString();

    // Replenish stock at destination
    for (const item of transfer.items) {
      const prod = await db.products.get(item.product_id);
      if (prod) {
        const newStock = (prod.current_stock || 0) + item.quantity;
        await db.products.update(item.product_id, { current_stock: newStock });
      }
    }

    await db.stock_transfers.update(transferId, {
      status: 'RECEIVED',
      received_by: receivedBy,
      received_at: nowIso,
    });

    return { ...transfer, status: 'RECEIVED', received_by: receivedBy, received_at: nowIso };
  }
}

export const multiBranchService = new MultiBranchService();
