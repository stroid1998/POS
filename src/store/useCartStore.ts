import { create } from 'zustand';
import { Product, Customer, UnitMeasure } from '../types/database';

export interface CartItem {
  product: Product;
  quantity: number;
  unit_price: number;
  selected_unit: UnitMeasure;
  tax_rate: number;
  total_amount: number;
  tax_amount: number;
}

export interface CartState {
  items: CartItem[];
  selectedCustomer: Customer | null;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  errorMessage: string | null;

  // Actions
  addItem: (product: Product, quantity?: number) => { success: boolean; message?: string };
  updateQuantity: (productId: string, quantity: number) => { success: boolean; message?: string };
  removeItem: (productId: string) => void;
  setSelectedCustomer: (customer: Customer | null) => void;
  setDiscount: (type: 'percentage' | 'flat', value: number) => void;
  clearCart: () => void;
  clearError: () => void;

  // Getters
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTaxAmount: () => number;
  getNetAmount: () => number;
  getItemCount: () => number;
}

function calculateItemAmounts(unitPrice: number, quantity: number, gstRate: number) {
  const lineSubtotal = unitPrice * quantity;
  const lineTax = (lineSubtotal * (gstRate || 0)) / 100;
  const lineTotal = lineSubtotal + lineTax;
  return {
    tax_amount: lineTax,
    total_amount: lineTotal,
  };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  selectedCustomer: null,
  discountType: 'flat',
  discountValue: 0,
  errorMessage: null,

  addItem: (product: Product, quantityToAdd: number = 1) => {
    const state = get();
    const existingIndex = state.items.findIndex((item) => item.product.id === product.id);
    const currentQtyInCart = existingIndex >= 0 ? state.items[existingIndex].quantity : 0;
    const newTotalQty = currentQtyInCart + quantityToAdd;

    // Out-of-stock validation against Dexie local stock
    if (newTotalQty > product.current_stock) {
      const msg = `Cannot add ${quantityToAdd} ${product.unit_measure}. Only ${product.current_stock} available in stock (Batch: ${product.batch_no}).`;
      set({ errorMessage: msg });
      return { success: false, message: msg };
    }

    if (existingIndex >= 0) {
      const updatedItems = [...state.items];
      const existing = updatedItems[existingIndex];
      const { tax_amount, total_amount } = calculateItemAmounts(
        existing.unit_price,
        newTotalQty,
        existing.tax_rate
      );
      updatedItems[existingIndex] = {
        ...existing,
        quantity: newTotalQty,
        tax_amount,
        total_amount,
      };
      set({ items: updatedItems, errorMessage: null });
    } else {
      const { tax_amount, total_amount } = calculateItemAmounts(
        product.retail_price,
        quantityToAdd,
        product.gst_rate
      );
      const newItem: CartItem = {
        product,
        quantity: quantityToAdd,
        unit_price: product.retail_price,
        selected_unit: product.unit_measure,
        tax_rate: product.gst_rate,
        tax_amount,
        total_amount,
      };
      set({ items: [...state.items, newItem], errorMessage: null });
    }

    return { success: true };
  },

  updateQuantity: (productId: string, quantity: number) => {
    const state = get();
    if (quantity <= 0) {
      get().removeItem(productId);
      return { success: true };
    }

    const item = state.items.find((i) => i.product.id === productId);
    if (!item) return { success: false, message: 'Item not in cart' };

    // Stock check
    if (quantity > item.product.current_stock) {
      const msg = `Quantity exceeds available stock of ${item.product.current_stock} ${item.product.unit_measure}`;
      set({ errorMessage: msg });
      return { success: false, message: msg };
    }

    const updatedItems = state.items.map((i) => {
      if (i.product.id === productId) {
        const { tax_amount, total_amount } = calculateItemAmounts(i.unit_price, quantity, i.tax_rate);
        return {
          ...i,
          quantity,
          tax_amount,
          total_amount,
        };
      }
      return i;
    });

    set({ items: updatedItems, errorMessage: null });
    return { success: true };
  },

  removeItem: (productId: string) => {
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
      errorMessage: null,
    }));
  },

  setSelectedCustomer: (customer: Customer | null) => {
    set({ selectedCustomer: customer });
  },

  setDiscount: (type: 'percentage' | 'flat', value: number) => {
    const cleanValue = Math.max(0, isNaN(value) ? 0 : value);
    set({ discountType: type, discountValue: cleanValue });
  },

  clearCart: () => {
    set({
      items: [],
      selectedCustomer: null,
      discountType: 'flat',
      discountValue: 0,
      errorMessage: null,
    });
  },

  clearError: () => set({ errorMessage: null }),

  getSubtotal: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  },

  getDiscountAmount: () => {
    const { discountType, discountValue } = get();
    const subtotal = get().getSubtotal();
    if (discountType === 'percentage') {
      return (subtotal * Math.min(100, discountValue)) / 100;
    }
    return Math.min(subtotal, discountValue);
  },

  getTaxAmount: () => {
    const { items } = get();
    const subtotal = get().getSubtotal();
    const discount = get().getDiscountAmount();
    const discountRatio = subtotal > 0 ? (subtotal - discount) / subtotal : 1;

    // Distribute discount proportionally across tax categories
    return items.reduce((sum, item) => {
      const lineTax = (item.unit_price * item.quantity * (item.tax_rate / 100)) * discountRatio;
      return sum + lineTax;
    }, 0);
  },

  getNetAmount: () => {
    const subtotal = get().getSubtotal();
    const discount = get().getDiscountAmount();
    const tax = get().getTaxAmount();
    return Math.max(0, subtotal - discount + tax);
  },

  getItemCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
