import React from 'react';
import {
  ChevronDown,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Package,
} from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { formatINR } from '../../lib/utils';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface MobileCartSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: () => void;
}

export const MobileCartSheet: React.FC<MobileCartSheetProps> = ({
  isOpen,
  onClose,
  onProceedToCheckout,
}) => {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const getNetAmount = useCartStore((state) => state.getNetAmount);
  const getItemCount = useCartStore((state) => state.getItemCount);

  if (!isOpen) return null;

  const itemCount = getItemCount();
  const netAmount = getNetAmount();

  const handleClearAll = () => {
    if (confirm('Clear all items from active cart?')) {
      clearCart();
      playBeep(1200, 100);
      onClose();
    }
  };

  const handleProceed = () => {
    onClose();
    onProceedToCheckout();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Sheet Content matching Screen 2 */}
      <div className="relative w-full bg-white rounded-t-3xl shadow-2xl p-5 z-10 max-h-[85vh] flex flex-col justify-between animate-in slide-in-from-bottom duration-300 border-t border-slate-100">
        {/* Drag handle */}
        <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto -mt-2 mb-3" />

        {/* Top Header: Items Count & Clear Items */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 text-slate-900 font-extrabold text-sm"
          >
            <ChevronDown className="w-4 h-4 text-slate-500" />
            <span>{itemCount} Items in Cart</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 active:scale-95 transition-all"
          >
            Clear Items
          </button>
        </div>

        {/* Scrollable Item Rows */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 my-2 pr-1 space-y-2">
          {items.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-xs">Your cart is currently empty</p>
            </div>
          ) : (
            items.map((cartItem) => {
              const { product, quantity, unit_price } = cartItem;
              const lineTotal = unit_price * quantity;

              return (
                <div
                  key={product.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  {/* Left: Thumbnail & Name */}
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-2xl bg-[#f0f5f7] border border-slate-200/80 flex items-center justify-center font-bold text-xs text-[#0e525b] shrink-0">
                      {product.category.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-xs text-slate-900 truncate">
                        {product.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {product.pack_size} {product.unit_measure} × {formatINR(unit_price)}
                      </p>
                    </div>
                  </div>

                  {/* Right: Quantity Stepper & Line Total */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center bg-[#f0f5f7] rounded-xl border border-slate-200 px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (quantity > 1) {
                            updateQuantity(product.id, quantity - 1);
                            triggerHaptic(30);
                          } else {
                            removeItem(product.id);
                          }
                        }}
                        className="w-6 h-6 rounded-lg bg-white shadow-xs flex items-center justify-center text-slate-700 active:scale-90"
                      >
                        <Minus className="w-3 h-3" />
                      </button>

                      <span className="w-7 text-center font-black font-mono text-xs text-slate-800">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          if (quantity < product.current_stock) {
                            updateQuantity(product.id, quantity + 1);
                            triggerHaptic(30);
                          }
                        }}
                        disabled={quantity >= product.current_stock}
                        className="w-6 h-6 rounded-lg bg-white shadow-xs flex items-center justify-center text-slate-700 disabled:opacity-40 active:scale-90"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="w-16 text-right font-black font-mono text-xs text-slate-900">
                      {formatINR(lineTotal)}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Subtotal & Action Button */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Subtotal:</span>
            <span className="font-black text-slate-900 font-mono text-base">
              {formatINR(netAmount)}
            </span>
          </div>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={handleProceed}
            className="w-full py-3.5 rounded-2xl bg-[#0e525b] hover:bg-[#093c43] disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-xs shadow-lg shadow-[#0e525b]/20 flex items-center justify-center gap-2 active:scale-98 transition-all"
          >
            <span>Continue to Payment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
