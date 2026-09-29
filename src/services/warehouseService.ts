import { supabase } from '../lib/supabase';
import { Warehouse, StockMovement, StockMovementStatus } from '../types/database';

export const DEFAULT_WAREHOUSES: Array<Omit<Warehouse, 'id' | 'created_at'>> = [
  {
    name: 'Main Theog Shop Counter',
    code: 'WH-THEOG-MAIN',
    location: 'Shali Bazar, Near Bus Stand, Theog, HP 171201',
    is_active: true,
  },
  {
    name: 'Shali Bazar Central Godown',
    code: 'WH-SHALI-GODOWN',
    location: 'Lower Shali Bazar (Heavy Fertilizer & Crate Storage), Theog',
    is_active: true,
  },
  {
    name: 'Sandhu Sub-Depot & Collection Center',
    code: 'WH-SANDHU',
    location: 'Sandhu Chowk, NH-05, Distt. Shimla',
    is_active: true,
  },
  {
    name: 'Matiana Cold Depot & Spray Hub',
    code: 'WH-MATIANA',
    location: 'Matiana Market, Tehsil Theog',
    is_active: true,
  },
];

export const warehouseService = {
  // ============================================================================
  // WAREHOUSES
  // ============================================================================
  async getWarehouses(): Promise<Warehouse[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('warehouses')
          .select('*')
          .order('name', { ascending: true });

        if (!error && data && data.length > 0) {
          return data as Warehouse[];
        }

        // Auto-seed default warehouses if empty
        if (!error && data && data.length === 0) {
          const seeded = DEFAULT_WAREHOUSES.map((w) => ({
            ...w,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
          }));
          await supabase.from('warehouses').insert(seeded);
          return seeded as Warehouse[];
        }
      }

      return DEFAULT_WAREHOUSES.map((w) => ({
        ...w,
        id: `local-${w.code}`,
        created_at: new Date().toISOString(),
      }));
    } catch {
      return DEFAULT_WAREHOUSES.map((w) => ({
        ...w,
        id: `local-${w.code}`,
        created_at: new Date().toISOString(),
      }));
    }
  },

  async createWarehouse(data: Omit<Warehouse, 'id' | 'created_at'>): Promise<Warehouse> {
    const newWh: Warehouse = {
      ...data,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };

    if (navigator.onLine) {
      const { data: inserted, error } = await supabase
        .from('warehouses')
        .insert([newWh])
        .select()
        .single();

      if (!error && inserted) return inserted as Warehouse;
    }

    return newWh;
  },

  // ============================================================================
  // STOCK MOVEMENTS & INTER-DEPOT TRANSFERS
  // ============================================================================
  async getStockMovements(): Promise<StockMovement[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('stock_movements')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);

        if (!error && data) return data as StockMovement[];
      }
      return [];
    } catch {
      return [];
    }
  },

  async createStockTransfer(transferData: {
    sourceWarehouseId: string;
    destWarehouseId: string;
    productId: string;
    batchNo: string;
    quantity: number;
    unitMeasure: string;
    notes?: string;
  }): Promise<StockMovement> {
    const movementNo = `TRF-${Date.now().toString().slice(-6)}`;
    const newMovement: StockMovement = {
      id: crypto.randomUUID(),
      movement_no: movementNo,
      source_warehouse_id: transferData.sourceWarehouseId,
      dest_warehouse_id: transferData.destWarehouseId,
      product_id: transferData.productId,
      batch_no: transferData.batchNo,
      quantity: transferData.quantity,
      unit_measure: transferData.unitMeasure || 'UNIT',
      status: 'IN_TRANSIT',
      notes: transferData.notes || null,
      created_at: new Date().toISOString(),
    };

    if (navigator.onLine) {
      await supabase.from('stock_movements').insert([newMovement]);
    }

    return newMovement;
  },

  async updateMovementStatus(
    movementId: string,
    status: StockMovementStatus,
    _productId?: string,
    _quantity?: number
  ): Promise<void> {
    if (navigator.onLine) {
      await supabase
        .from('stock_movements')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', movementId);
    }
  },

  async recordStockAdjustment(data: {
    warehouseId: string;
    productId: string;
    batchNo: string;
    quantity: number;
    unitMeasure: string;
    notes: string;
  }): Promise<StockMovement> {
    const movementNo = `ADJ-${Date.now().toString().slice(-6)}`;
    const newMovement: StockMovement = {
      id: crypto.randomUUID(),
      movement_no: movementNo,
      source_warehouse_id: data.warehouseId,
      dest_warehouse_id: null,
      product_id: data.productId,
      batch_no: data.batchNo,
      quantity: data.quantity,
      unit_measure: data.unitMeasure || 'UNIT',
      status: 'RECEIVED',
      notes: data.notes,
      created_at: new Date().toISOString(),
    };

    if (navigator.onLine) {
      await supabase.from('stock_movements').insert([newMovement]);

      // Deduct stock from products table if damaged
      const { data: prod } = await supabase
        .from('products')
        .select('current_stock')
        .eq('id', data.productId)
        .single();

      if (prod) {
        const updatedStock = Math.max(0, (prod.current_stock || 0) - data.quantity);
        await supabase
          .from('products')
          .update({ current_stock: updatedStock })
          .eq('id', data.productId);
      }
    }

    return newMovement;
  },
};
