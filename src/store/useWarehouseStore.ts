import { create } from 'zustand';
import { Warehouse, StockMovement, Product, StockMovementStatus } from '../types/database';
import { warehouseService } from '../services/warehouseService';
import { db } from '../lib/db';

interface WarehouseState {
  warehouses: Warehouse[];
  movements: StockMovement[];
  products: Product[];
  activeTab: 'overview' | 'transfers' | 'adjustments';
  selectedWarehouse: Warehouse | null;
  searchQuery: string;
  isLoading: boolean;

  // Actions
  setActiveTab: (tab: 'overview' | 'transfers' | 'adjustments') => void;
  setSelectedWarehouse: (wh: Warehouse | null) => void;
  setSearchQuery: (q: string) => void;

  fetchWarehouses: () => Promise<void>;
  createWarehouse: (data: Omit<Warehouse, 'id' | 'created_at'>) => Promise<Warehouse>;
  fetchMovements: () => Promise<void>;
  createStockTransfer: (data: {
    sourceWarehouseId: string;
    destWarehouseId: string;
    productId: string;
    batchNo: string;
    quantity: number;
    unitMeasure: string;
    notes?: string;
  }) => Promise<StockMovement>;
  updateMovementStatus: (
    movementId: string,
    status: StockMovementStatus,
    productId?: string,
    quantity?: number
  ) => Promise<void>;
  recordStockAdjustment: (data: {
    warehouseId: string;
    productId: string;
    batchNo: string;
    quantity: number;
    unitMeasure: string;
    notes: string;
  }) => Promise<StockMovement>;
  fetchProducts: () => Promise<void>;
}

export const useWarehouseStore = create<WarehouseState>((set, get) => ({
  warehouses: [],
  movements: [],
  products: [],
  activeTab: 'overview',
  selectedWarehouse: null,
  searchQuery: '',
  isLoading: false,

  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedWarehouse: (selectedWarehouse) => set({ selectedWarehouse }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  fetchWarehouses: async () => {
    set({ isLoading: true });
    try {
      const list = await warehouseService.getWarehouses();
      set({ warehouses: list, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createWarehouse: async (data) => {
    const created = await warehouseService.createWarehouse(data);
    set((state) => ({
      warehouses: [...state.warehouses, created],
    }));
    return created;
  },

  fetchMovements: async () => {
    set({ isLoading: true });
    try {
      const list = await warehouseService.getStockMovements();
      set({ movements: list, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createStockTransfer: async (data) => {
    const movement = await warehouseService.createStockTransfer(data);
    set((state) => ({
      movements: [movement, ...state.movements],
    }));
    return movement;
  },

  updateMovementStatus: async (movementId, status, productId, quantity) => {
    await warehouseService.updateMovementStatus(movementId, status, productId, quantity);
    set((state) => ({
      movements: state.movements.map((m) => (m.id === movementId ? { ...m, status } : m)),
    }));
  },

  recordStockAdjustment: async (data) => {
    const movement = await warehouseService.recordStockAdjustment(data);
    set((state) => ({
      movements: [movement, ...state.movements],
    }));
    await get().fetchProducts();
    return movement;
  },

  fetchProducts: async () => {
    try {
      const prods = await db.products.toArray();
      set({ products: prods });
    } catch {
      set({ products: [] });
    }
  },
}));
