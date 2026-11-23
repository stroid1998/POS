import { create } from 'zustand';
import { Product, Customer, UnitMeasure } from '../types/database';
import { calculateLineItemPaise, calculateInvoiceTotalsPaise } from '../lib/financialMath';

export type PricingTier = 'CASH' | 'CREDIT';

export interface CartItem {
  product: Product;
  variant_id?: string | null;
  variant_label?: string | null;
  serial_or_imei?: string | null;
  quantity: number;
  unit_price: number;
  selected_unit: UnitMeasure;
  tax_rate: number;
  total_amount: number;
  tax_amount: number;
  is_custom_price?: boolean;
}

export interface HeldCart {
  id: string;
  items: CartItem[];
  selectedCustomer: Customer | null;
  pricingTier: PricingTier;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  heldAt: string;
  totalAmount: number;
  note?: string;
}

export interface CartState {
  items: CartItem[];
  selectedCustomer: Customer | null;
  pricingTier: PricingTier;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  additionalCharges: number;
  additionalChargesLabel: string;
  isRoundOff: boolean;
  errorMessage: string | null;
  heldCarts: HeldCart[];

  // Actions
  addItem: (
    product: Product,
    quantity?: number,
    options?: {
      variant_id?: string | null;
      variant_label?: string | null;
      variant_price?: number | null;
      serial_or_imei?: string | null;
    }
  ) => { success: boolean; message?: string };
  updateQuantity: (productId: string, quantity: number) => { success: boolean; message?: string };
  removeItem: (productId: string) => void;
  setSelectedCustomer: (customer: Customer | null) => void;
  setPricingTier: (tier: PricingTier) => void;
  setItemCustomPrice: (productId: string, customPrice: number) => void;
  resetItemPrice: (productId: string) => void;
  setDiscount: (type: 'percentage' | 'flat', value: number) => void;
  setAdditionalCharges: (amount: number, label?: string) => void;
  toggleRoundOff: () => void;
  clearCart: () => void;
  clearError: () => void;
  parkCurrentCart: (note?: string) => { success: boolean; message: string; heldCartId?: string };
  recallHeldCart: (id: string) => { success: boolean; message: string };
  removeHeldCart: (id: string) => void;

  // Getters
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTaxAmount: () => number;
  getUnroundedTotal: () => number;
  getRoundOffAmount: () => number;
  getNetAmount: () => number;
  getItemCount: () => number;
}

export function determineUnitPrice(
  product: Product,
  quantity: number,
  tier: PricingTier,
  customPrice?: number,
  creditMarkupPercent?: number
): number {
  if (customPrice !== undefined) {
    return customPrice;
  }
  // Credit (Khata Udhar) tier check takes precedence when sale is on credit
  if (tier === 'CREDIT') {
    const markup = creditMarkupPercent !== undefined && !isNaN(creditMarkupPercent) ? creditMarkupPercent : 15;
    return product.credit_price ?? Math.round(product.retail_price * (1 + markup / 100));
  }
  // Bulk truckload tier check applies for cash/upfront purchases
  if (product.bulk_price && product.bulk_min_qty && quantity >= product.bulk_min_qty) {
    return product.bulk_price;
  }
  // Standard Cash/UPI rate
  return product.retail_price;
}

function calculateItemAmounts(unitPrice: number, quantity: number, gstRate: number) {
  // Use Banker's Rounding via financialMath
  const calc = calculateLineItemPaise(unitPrice, quantity, gstRate);
  return {
    tax_amount: calc.taxRupees,
    total_amount: calc.totalRupees,
  };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  selectedCustomer: null,
  pricingTier: 'CASH',
  discountType: 'flat',
  discountValue: 0,
  additionalCharges: 0,
  additionalChargesLabel: 'Delivery / Freight',
  isRoundOff: true,
  errorMessage: null,
  heldCarts: [],

  addItem: (
    product: Product,
    quantityToAdd: number = 1,
    options?: {
      variant_id?: string | null;
      variant_label?: string | null;
      variant_price?: number | null;
      serial_or_imei?: string | null;
    }
  ) => {
    const state = get();
    const variantId = options?.variant_id || null;
    const serialOrImei = options?.serial_or_imei || null;

    // Match existing item by product ID and variant ID
    const existingIndex = state.items.findIndex(
      (item) => item.product.id === product.id && (item.variant_id || null) === variantId && (item.serial_or_imei || null) === serialOrImei
    );
    const currentQtyInCart = existingIndex >= 0 ? state.items[existingIndex].quantity : 0;
    const newTotalQty = currentQtyInCart + quantityToAdd;

    if (existingIndex >= 0 && !serialOrImei) {
      const updatedItems = [...state.items];
      const existing = updatedItems[existingIndex];
      const effectiveUnitPrice = existing.is_custom_price
        ? existing.unit_price
        : options?.variant_price ||
          determineUnitPrice(
            existing.product,
            newTotalQty,
            state.pricingTier,
            undefined,
            state.selectedCustomer?.credit_markup_percent
          );

      const { tax_amount, total_amount } = calculateItemAmounts(
        effectiveUnitPrice,
        newTotalQty,
        existing.tax_rate
      );
      updatedItems[existingIndex] = {
        ...existing,
        unit_price: effectiveUnitPrice,
        quantity: newTotalQty,
        tax_amount,
        total_amount,
      };
      set({ items: updatedItems, errorMessage: null });
    } else {
      const effectiveUnitPrice =
        options?.variant_price ||
        determineUnitPrice(
          product,
          quantityToAdd,
          state.pricingTier,
          undefined,
          state.selectedCustomer?.credit_markup_percent
        );
      const { tax_amount, total_amount } = calculateItemAmounts(
        effectiveUnitPrice,
        quantityToAdd,
        product.gst_rate
      );
      const newItem: CartItem = {
        product,
        variant_id: variantId,
        variant_label: options?.variant_label || null,
        serial_or_imei: serialOrImei,
        quantity: quantityToAdd,
        unit_price: effectiveUnitPrice,
        selected_unit: product.unit_measure,
        tax_rate: product.gst_rate,
        tax_amount,
        total_amount,
        is_custom_price: Boolean(options?.variant_price),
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
        const effectiveUnitPrice = i.is_custom_price
          ? i.unit_price
          : determineUnitPrice(
              i.product,
              quantity,
              state.pricingTier,
              undefined,
              state.selectedCustomer?.credit_markup_percent
            );
        const { tax_amount, total_amount } = calculateItemAmounts(
          effectiveUnitPrice,
          quantity,
          i.tax_rate
        );
        return {
          ...i,
          unit_price: effectiveUnitPrice,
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
    // When a customer is selected, default to CREDIT tier
    // When removed, revert to CASH tier
    const newTier: PricingTier = customer ? 'CREDIT' : 'CASH';
    const state = get();

    // Re-price items that haven't been manually overridden
    const updatedItems = state.items.map((item) => {
      if (item.is_custom_price) return item;
      const unit_price = determineUnitPrice(
        item.product,
        item.quantity,
        newTier,
        undefined,
        customer?.credit_markup_percent
      );
      const { tax_amount, total_amount } = calculateItemAmounts(
        unit_price,
        item.quantity,
        item.tax_rate
      );
      return {
        ...item,
        unit_price,
        tax_amount,
        total_amount,
      };
    });

    set({
      selectedCustomer: customer,
      pricingTier: newTier,
      items: updatedItems,
    });
  },

  setPricingTier: (tier: PricingTier) => {
    const state = get();
    const updatedItems = state.items.map((item) => {
      if (item.is_custom_price) return item;
      const unit_price = determineUnitPrice(
        item.product,
        item.quantity,
        tier,
        undefined,
        state.selectedCustomer?.credit_markup_percent
      );
      const { tax_amount, total_amount } = calculateItemAmounts(
        unit_price,
        item.quantity,
        item.tax_rate
      );
      return {
        ...item,
        unit_price,
        tax_amount,
        total_amount,
      };
    });

    set({
      pricingTier: tier,
      items: updatedItems,
    });
  },

  setItemCustomPrice: (productId: string, customPrice: number) => {
    const state = get();
    const updatedItems = state.items.map((item) => {
      if (item.product.id === productId) {
        const { tax_amount, total_amount } = calculateItemAmounts(
          customPrice,
          item.quantity,
          item.tax_rate
        );
        return {
          ...item,
          unit_price: customPrice,
          is_custom_price: true,
          tax_amount,
          total_amount,
        };
      }
      return item;
    });

    set({ items: updatedItems });
  },

  resetItemPrice: (productId: string) => {
    const state = get();
    const updatedItems = state.items.map((item) => {
      if (item.product.id === productId) {
        const standardPrice = determineUnitPrice(
          item.product,
          item.quantity,
          state.pricingTier,
          undefined,
          state.selectedCustomer?.credit_markup_percent
        );
        const { tax_amount, total_amount } = calculateItemAmounts(
          standardPrice,
          item.quantity,
          item.tax_rate
        );
        return {
          ...item,
          unit_price: standardPrice,
          is_custom_price: false,
          tax_amount,
          total_amount,
        };
      }
      return item;
    });

    set({ items: updatedItems });
  },

  setDiscount: (type: 'percentage' | 'flat', value: number) => {
    const cleanValue = Math.max(0, isNaN(value) ? 0 : value);
    set({ discountType: type, discountValue: cleanValue });
  },

  setAdditionalCharges: (amount: number, label?: string) => {
    const cleanAmount = Math.max(0, isNaN(amount) ? 0 : amount);
    set({
      additionalCharges: cleanAmount,
      additionalChargesLabel: label || 'Delivery / Freight',
    });
  },

  toggleRoundOff: () => {
    set((state) => ({ isRoundOff: !state.isRoundOff }));
  },

  clearCart: () => {
    set({
      items: [],
      selectedCustomer: null,
      pricingTier: 'CASH',
      discountType: 'flat',
      discountValue: 0,
      additionalCharges: 0,
      additionalChargesLabel: 'Delivery / Freight',
      isRoundOff: true,
      errorMessage: null,
    });
  },

  clearError: () => set({ errorMessage: null }),

  parkCurrentCart: (note?: string) => {
    const state = get();
    if (state.items.length === 0) {
      return { success: false, message: 'Cart is empty. Nothing to park/hold.' };
    }

    const heldId = 'HELD-' + Date.now().toString().slice(-6);
    const newHeldCart: HeldCart = {
      id: heldId,
      items: [...state.items],
      selectedCustomer: state.selectedCustomer,
      pricingTier: state.pricingTier,
      discountType: state.discountType,
      discountValue: state.discountValue,
      heldAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      totalAmount: state.getNetAmount(),
      note: note || (state.selectedCustomer ? `${state.selectedCustomer.name}'s Cart` : `Walk-in (${state.items.length} items)`),
    };

    set({
      heldCarts: [newHeldCart, ...state.heldCarts],
      items: [],
      selectedCustomer: null,
      pricingTier: 'CASH',
      discountType: 'flat',
      discountValue: 0,
      additionalCharges: 0,
      additionalChargesLabel: 'Delivery / Freight',
      isRoundOff: true,
      errorMessage: null,
    });

    return {
      success: true,
      message: `Cart parked as #${heldId}. Ready for next customer!`,
      heldCartId: heldId,
    };
  },

  recallHeldCart: (id: string) => {
    const state = get();
    const target = state.heldCarts.find((c) => c.id === id);
    if (!target) {
      return { success: false, message: 'Held cart not found.' };
    }

    set({
      items: target.items,
      selectedCustomer: target.selectedCustomer,
      pricingTier: target.pricingTier,
      discountType: target.discountType,
      discountValue: target.discountValue,
      heldCarts: state.heldCarts.filter((c) => c.id !== id),
    });

    return { success: true, message: `Restored cart #${id} with ${target.items.length} items.` };
  },

  removeHeldCart: (id: string) => {
    set((state) => ({
      heldCarts: state.heldCarts.filter((c) => c.id !== id),
    }));
  },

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
    // Back-calculated internal GST component from inclusive rates
    return items.reduce((sum, item) => sum + (item.tax_amount || 0), 0);
  },

  getUnroundedTotal: () => {
    const subtotal = get().getSubtotal();
    const discount = get().getDiscountAmount();
    const additional = get().additionalCharges || 0;
    // Subtotal is already tax-inclusive; do NOT add tax on top!
    return Math.max(0, subtotal - discount + additional);
  },

  getRoundOffAmount: () => {
    const { items, discountValue, discountType, additionalCharges, isRoundOff } = get();
    if (!isRoundOff) return 0;
    const subtotal = get().getSubtotal();
    const discount = discountType === 'percentage' ? (subtotal * Math.min(100, discountValue)) / 100 : Math.min(subtotal, discountValue);
    const lineItemData = items.map((i) => {
      const calc = calculateLineItemPaise(i.unit_price, i.quantity, i.tax_rate);
      return { totalPaise: calc.totalPaise, taxPaise: calc.taxPaise };
    });
    const totals = calculateInvoiceTotalsPaise(lineItemData, discount, additionalCharges, true);
    return totals.roundOffPaise / 100;
  },

  getNetAmount: () => {
    const { items, discountValue, discountType, additionalCharges, isRoundOff } = get();
    const subtotal = get().getSubtotal();
    const discount = discountType === 'percentage' ? (subtotal * Math.min(100, discountValue)) / 100 : Math.min(subtotal, discountValue);
    const lineItemData = items.map((i) => {
      const calc = calculateLineItemPaise(i.unit_price, i.quantity, i.tax_rate);
      return { totalPaise: calc.totalPaise, taxPaise: calc.taxPaise };
    });
    const totals = calculateInvoiceTotalsPaise(lineItemData, discount, additionalCharges, isRoundOff);
    return totals.netAmountPaise / 100;
  },

  getItemCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
