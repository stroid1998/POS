import React from 'react';
import { PauseCircle, PlayCircle, Trash2, X, Clock, ShoppingCart } from 'lucide-react';
import { useCartStore, HeldCart } from '../../store/useCartStore';
import { formatINR } from '../../lib/utils';
import { Button } from '../ui/Button';

interface HeldCartsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCartRecalled?: () => void;
}

export const HeldCartsModal: React.FC<HeldCartsModalProps> = ({
  isOpen,
  onClose,
  onCartRecalled,
}) => {
  const heldCarts = useCartStore((state) => state.heldCarts);
  const recallHeldCart = useCartStore((state) => state.recallHeldCart);
  const removeHeldCart = useCartStore((state) => state.removeHeldCart);

  if (!isOpen) return null;

  const handleRecall = (id: string) => {
    recallHeldCart(id);
    if (onCartRecalled) onCartRecalled();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-100 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <PauseCircle className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                Parked / Held Customer Carts
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono font-bold px-2 py-0.5 rounded-full">
                  {heldCarts.length} WAITING
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Recall a customer's basket when they return to the counter
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List of Held Carts */}
        {heldCarts.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <ShoppingCart className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-bold text-slate-300">No parked carts right now</p>
            <p className="text-xs text-slate-500">
              Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 font-mono text-[10px]">F6</kbd> at the counter anytime to park a cart and serve the next person.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {heldCarts.map((cart: HeldCart) => (
              <div
                key={cart.id}
                className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between gap-3 hover:border-slate-700 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-amber-400">#{cart.id}</span>
                    <span className="text-xs font-bold text-white truncate">{cart.note}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {cart.heldAt}
                    </span>
                    <span>•</span>
                    <span>{cart.items.length} items</span>
                    <span>•</span>
                    <span className="font-bold text-emerald-400">{formatINR(cart.totalAmount)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    size="sm"
                    onClick={() => handleRecall(cart.id)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>Resume (F7)</span>
                  </Button>
                  <button
                    type="button"
                    onClick={() => removeHeldCart(cart.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                    title="Discard held cart"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <Button variant="secondary" size="sm" onClick={onClose} className="text-xs">
            Close (Esc)
          </Button>
        </div>
      </div>
    </div>
  );
};
