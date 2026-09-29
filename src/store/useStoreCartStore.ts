import { create } from 'zustand';
import { Product, Order } from '../types/database';

export interface StoreCartItem {
  product: Product;
  quantity: number;
  lineTotal: number;
}

interface StoreCartState {
  items: StoreCartItem[];
  customerName: string;
  customerPhone: string;
  customerVillage: string;
  deliveryNotes: string;
  lastOrder: Order | null;

  // Actions
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  setCustomerName: (name: string) => void;
  setCustomerPhone: (phone: string) => void;
  setCustomerVillage: (village: string) => void;
  setDeliveryNotes: (notes: string) => void;
  setLastOrder: (order: Order | null) => void;

  // Computed
  getSubtotal: () => number;
  getTaxAmount: () => number;
  getNetAmount: () => number;
  getItemCount: () => number;
}

export const useStoreCartStore = create<StoreCartState>((set, get) => ({
  items: [],
  customerName: '',
  customerPhone: '',
  customerVillage: 'Theog',
  deliveryNotes: '',
  lastOrder: null,

  addItem: (product: Product) => {
    set((state) => {
      const existing = state.items.find((i) => i.product.id === product.id);
      if (existing) {
        const newQty = existing.quantity + 1;
        if (newQty > product.current_stock) return state; // stock guard
        return {
          items: state.items.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: newQty, lineTotal: Math.round(product.retail_price * newQty * 100) / 100 }
              : i
          ),
        };
      }
      if (product.current_stock < 1) return state;
      return {
        items: [
          ...state.items,
          {
            product,
            quantity: 1,
            lineTotal: product.retail_price,
          },
        ],
      };
    });
  },

  removeItem: (productId: string) => {
    set((state) => ({
      items: state.items.filter((i) => i.product.id !== productId),
    }));
  },

  updateQuantity: (productId: string, quantity: number) => {
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((i) => i.product.id !== productId) };
      }
      return {
        items: state.items.map((i) => {
          if (i.product.id !== productId) return i;
          const safeQty = Math.min(quantity, i.product.current_stock);
          return {
            ...i,
            quantity: safeQty,
            lineTotal: Math.round(i.product.retail_price * safeQty * 100) / 100,
          };
        }),
      };
    });
  },

  clearCart: () => set({ items: [], customerName: '', customerPhone: '', customerVillage: 'Theog', deliveryNotes: '' }),

  setCustomerName: (customerName) => set({ customerName }),
  setCustomerPhone: (customerPhone) => set({ customerPhone }),
  setCustomerVillage: (customerVillage) => set({ customerVillage }),
  setDeliveryNotes: (deliveryNotes) => set({ deliveryNotes }),
  setLastOrder: (lastOrder) => set({ lastOrder }),

  getSubtotal: () => get().items.reduce((sum, i) => sum + i.lineTotal, 0),

  getTaxAmount: () =>
    get().items.reduce((sum, i) => {
      if (i.product.gst_rate > 0) {
        return sum + (i.lineTotal - i.lineTotal / (1 + i.product.gst_rate / 100));
      }
      return sum;
    }, 0),

  getNetAmount: () => Math.round(get().getSubtotal()),

  getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));
