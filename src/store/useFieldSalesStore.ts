import { create } from 'zustand';
import { Customer, Product, Order } from '../types/database';
import { fieldSalesService, OrchardVisit } from '../services/fieldSalesService';
import { db } from '../lib/db';

interface FieldSalesState {
  customers: Customer[];
  products: Product[];
  visits: OrchardVisit[];
  fieldOrders: Order[];
  activeTab: 'book' | 'visits' | 'history';
  selectedVillage: string;
  searchQuery: string;
  isOnline: boolean;
  isLoading: boolean;

  // Actions
  setActiveTab: (tab: 'book' | 'visits' | 'history') => void;
  setSelectedVillage: (v: string) => void;
  setSearchQuery: (q: string) => void;
  setIsOnline: (online: boolean) => void;

  initData: () => Promise<void>;
  bookFieldOrder: (data: {
    customer: Customer;
    items: Array<{ product: Product; quantity: number }>;
    paymentMode: 'CASH' | 'UPI' | 'KHATA';
    notes?: string;
    agentLocation?: string;
  }) => Promise<Order>;
  logVisit: (visit: Omit<OrchardVisit, 'id' | 'visitedAt' | 'synced'>) => OrchardVisit;
}

export const useFieldSalesStore = create<FieldSalesState>((set, get) => ({
  customers: [],
  products: [],
  visits: [],
  fieldOrders: [],
  activeTab: 'book',
  selectedVillage: 'ALL',
  searchQuery: '',
  isOnline: navigator.onLine,
  isLoading: false,

  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedVillage: (selectedVillage) => set({ selectedVillage }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setIsOnline: (isOnline) => set({ isOnline }),

  initData: async () => {
    set({ isLoading: true });
    try {
      const custs = await db.customers.toArray();
      const prods = await db.products.filter((p) => p.is_active && (p.current_stock || 0) > 0).toArray();
      const visits = fieldSalesService.getOrchardVisits();
      const allOrders = await db.orders.toArray();
      const fieldOnly = allOrders.filter(
        (o) => o.notes && o.notes.includes('Field-Sales Order')
      );

      set({
        customers: custs,
        products: prods,
        visits,
        fieldOrders: fieldOnly,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  bookFieldOrder: async (data) => {
    const order = await fieldSalesService.bookFieldOrder(data);
    set((state) => ({
      fieldOrders: [order, ...state.fieldOrders],
    }));
    await get().initData();
    return order;
  },

  logVisit: (data) => {
    const visit = fieldSalesService.saveOrchardVisit(data);
    set((state) => ({
      visits: [visit, ...state.visits],
    }));
    return visit;
  },
}));
