import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem, useCartStore } from '../../store/useCartStore';
import { formatINR, formatQuantityWithUnit } from '../../lib/utils';
import { PriceNegotiatorPill } from './PriceNegotiatorPill';

interface CartItemRowProps {
  item: CartItem;
  onRequestOwnerPin: (item: CartItem, intendedPrice: number) => void;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({ item, onRequestOwnerPin }) => {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const handleIncrement = () => {
    updateQuantity(item.product.id, item.quantity + 1);
  };

  const handleDecrement = () => {
    if (item.quantity > 1) {
      updateQuantity(item.product.id, item.quantity - 1);
    } else {
      removeItem(item.product.id);
    }
  };

  const handleManualQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val) && val >= 0) {
      updateQuantity(item.product.id, val);
    }
  };

  const isAtMaxStock = item.quantity >= item.product.current_stock;

  return (
    <div className="py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 transition-all">
      {/* Top row: Title and Delete */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-slate-900 text-xs truncate">
            {item.variant_label || item.product.name}
          </h4>
          <p className="text-[10px] text-emerald-700 font-medium truncate">
            {item.product.technical_name || item.product.brand}
          </p>
          <div className="text-[10px] text-slate-400 font-mono">
            Batch: {item.product.batch_no} • {formatQuantityWithUnit(item.product.pack_size, item.selected_unit || item.product.unit_measure)}
          </div>
          {item.serial_or_imei && (
            <div className="mt-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 font-mono text-[9px] font-bold">
              <span>IMEI: {item.serial_or_imei}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => removeItem(item.product.id)}
          className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors"
          title="Remove item"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Middle row: Price Negotiator Pill with Margin Traffic Light */}
      <div className="flex items-center justify-between py-1 px-1.5 rounded-lg bg-white border border-slate-200/60 text-[11px]">
        <span className="text-slate-500 font-medium">Rate:</span>
        <PriceNegotiatorPill item={item} onRequestOwnerPin={onRequestOwnerPin} />
      </div>

      {/* Bottom row: Stepper and Line Price */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-200/50">
        {/* Quantity Stepper with fractional support */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 shadow-xs">
          <button
            type="button"
            onClick={handleDecrement}
            className="w-6 h-6 rounded flex items-center justify-center text-slate-600 hover:bg-slate-100 active:scale-95 transition-all"
            title="Decrease quantity"
          >
            <Minus className="w-3 h-3" />
          </button>

          <input
            type="number"
            step="any"
            min="0.1"
            max={item.product.current_stock}
            value={item.quantity}
            onChange={handleManualQuantityChange}
            className="w-12 text-center text-xs font-mono font-bold text-slate-900 focus:outline-none bg-transparent"
          />

          <button
            type="button"
            onClick={handleIncrement}
            disabled={isAtMaxStock}
            className={`w-6 h-6 rounded flex items-center justify-center transition-all ${
              isAtMaxStock
                ? 'text-slate-300 cursor-not-allowed'
                : 'text-slate-600 hover:bg-slate-100 active:scale-95'
            }`}
            title="Increase quantity"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        {/* Unit & Line Total */}
        <div className="text-right">
          <div className="text-xs font-mono font-black text-slate-900">
            {formatINR(item.total_amount)}
          </div>
          <div className="text-[10px] text-slate-400 font-mono">
            {item.product.gst_rate}% GST included
          </div>
        </div>
      </div>
    </div>
  );
};
