import { create } from 'zustand';
import { purchasePlanningService, ReorderItem, PurchaseIndent } from '../services/purchasePlanningService';

interface PurchasePlanningState {
  reorderItems: ReorderItem[];
  indents: PurchaseIndent[];
  activeTab: 'suggestions' | 'indents' | 'portal';
  urgencyFilter: 'ALL' | 'CRITICAL' | 'LOW_STOCK';
  searchQuery: string;
  selectedSupplier: string;
  isLoading: boolean;

  // Actions
  setActiveTab: (tab: 'suggestions' | 'indents' | 'portal') => void;
  setUrgencyFilter: (f: 'ALL' | 'CRITICAL' | 'LOW_STOCK') => void;
  setSearchQuery: (q: string) => void;
  setSelectedSupplier: (s: string) => void;

  fetchSuggestions: () => Promise<void>;
  fetchIndents: () => void;
  createIndent: (data: Omit<PurchaseIndent, 'id' | 'indentNo' | 'createdAt'>) => PurchaseIndent;
  updateIndentStatus: (id: string, status: PurchaseIndent['status']) => void;
}

export const usePurchasePlanningStore = create<PurchasePlanningState>((set) => ({
  reorderItems: [],
  indents: [],
  activeTab: 'suggestions',
  urgencyFilter: 'ALL',
  searchQuery: '',
  selectedSupplier: 'ALL',
  isLoading: false,

  setActiveTab: (activeTab) => set({ activeTab }),
  setUrgencyFilter: (urgencyFilter) => set({ urgencyFilter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedSupplier: (selectedSupplier) => set({ selectedSupplier }),

  fetchSuggestions: async () => {
    set({ isLoading: true });
    try {
      const list = await purchasePlanningService.getReorderSuggestions();
      set({ reorderItems: list, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchIndents: () => {
    const list = purchasePlanningService.getPurchaseIndents();
    set({ indents: list });
  },

  createIndent: (data) => {
    const created = purchasePlanningService.savePurchaseIndent(data);
    set((state) => ({
      indents: [created, ...state.indents],
    }));
    return created;
  },

  updateIndentStatus: (id, status) => {
    purchasePlanningService.updateIndentStatus(id, status);
    set((state) => ({
      indents: state.indents.map((i) => (i.id === id ? { ...i, status } : i)),
    }));
  },
}));
