import React from 'react';
import { ShoppingBag, X, Plus, Minus, Trash2, ArrowRight, IndianRupee } from 'lucide-react';
import { useStoreCartStore } from '../../store/useStoreCartStore';

interface StoreCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

const formatINR = (amount: number): string =>
  amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const StoreCartDrawer: React.FC<StoreCartDrawerProps> = ({ isOpen, onClose, onCheckout }) => {
  const items = useStoreCartStore((s) => s.items);
  const updateQuantity = useStoreCartStore((s) => s.updateQuantity);
  const removeItem = useStoreCartStore((s) => s.removeItem);
  const getSubtotal = useStoreCartStore((s) => s.getSubtotal);
  const getTaxAmount = useStoreCartStore((s) => s.getTaxAmount);
  const getNetAmount = useStoreCartStore((s) => s.getNetAmount);
  const getItemCount = useStoreCartStore((s) => s.getItemCount);

  const subtotal = getSubtotal();
  const tax = getTaxAmount();
  const total = getNetAmount();
  const itemCount = getItemCount();
  const isEmpty = items.length === 0;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="text-lg font-bold">Your Cart</h2>
            {itemCount > 0 && (
              <span className="bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {itemCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4 p-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 stroke-[1.8]" />
              </div>
              <p className="text-lg font-bold text-slate-800">Your cart is empty</p>
              <p className="text-xs sm:text-sm text-slate-500 text-center max-w-xs">
                Explore apple protection schedules, fungicides, and fertilizers to get started.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <span>Browse Store Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.product.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-3"
              >
                {/* Product info row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{item.product.name}</p>
                    {item.product.brand && (
                      <p className="text-xs text-slate-500">{item.product.brand}</p>
                    )}
                    <p className="text-sm text-slate-600 mt-0.5">
                      ₹{formatINR(item.product.retail_price)}
                      {item.product.unit_measure ? ` / ${item.product.unit_measure}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                    aria-label={`Remove ${item.product.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Quantity stepper + line total */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.current_stock}
                      className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="font-bold text-slate-900">
                    ₹{formatINR(item.lineTotal)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 space-y-3 shrink-0">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>Subtotal</span>
            <span>₹{formatINR(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Incl. GST</span>
            <span>₹{formatINR(tax)}</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <span className="text-lg font-black text-slate-900">Total</span>
            <span className="text-lg font-black text-slate-900 flex items-center gap-1">
              <IndianRupee className="w-4 h-4" />
              {formatINR(total)}
            </span>
          </div>
          <button
            onClick={onCheckout}
            disabled={isEmpty}
            className="w-full mt-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            Proceed to Checkout
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </>
  );
};
