import React, { useState } from 'react';
import { Check, RefreshCw, Lock } from 'lucide-react';
import { CartItem, useCartStore } from '../../store/useCartStore';
import { formatINR } from '../../lib/utils';

interface PriceNegotiatorPillProps {
  item: CartItem;
  onRequestOwnerPin: (item: CartItem, intendedPrice: number) => void;
}

export const PriceNegotiatorPill: React.FC<PriceNegotiatorPillProps> = ({
  item,
  onRequestOwnerPin,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputPrice, setInputPrice] = useState(item.unit_price.toString());
  const setItemCustomPrice = useCartStore((state) => state.setItemCustomPrice);
  const resetItemPrice = useCartStore((state) => state.resetItemPrice);

  const msp = item.product.min_selling_price || item.product.retail_price * 0.9;
  const listPrice = item.product.retail_price;
  const currentPrice = item.unit_price;

  // Margin status traffic light
  let trafficLight: 'green' | 'yellow' | 'red' = 'green';
  if (currentPrice < msp) {
    trafficLight = 'red';
  } else if (currentPrice < listPrice) {
    trafficLight = 'yellow';
  }

  const handleCommitPrice = () => {
    const val = parseFloat(inputPrice);
    if (isNaN(val) || val <= 0) {
      setInputPrice(item.unit_price.toString());
      setIsEditing(false);
      return;
    }

    if (val < msp) {
      // Below Floor Price (MSP) -> Requires Owner Authorization PIN
      setIsEditing(false);
      onRequestOwnerPin(item, val);
      return;
    }

    // Acceptable negotiation margin
    setItemCustomPrice(item.product.id, val);
    setIsEditing(false);
  };

  return (
    <div className="flex items-center gap-1.5 text-xs">
      {isEditing ? (
        <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg p-0.5 shadow-xs">
          <span className="text-slate-400 font-bold text-[11px] pl-1">₹</span>
          <input
            type="number"
            value={inputPrice}
            onChange={(e) => setInputPrice(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCommitPrice();
              if (e.key === 'Escape') {
                setInputPrice(item.unit_price.toString());
                setIsEditing(false);
              }
            }}
            autoFocus
            className="w-16 text-xs font-mono font-bold text-slate-900 focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={handleCommitPrice}
            className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-500"
            title="Apply Price"
          >
            <Check className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setInputPrice(item.unit_price.toString());
              setIsEditing(true);
            }}
            title={`Click to negotiate price. MSP Floor: ${formatINR(msp)}, List: ${formatINR(listPrice)}`}
            className={`px-2 py-0.5 rounded-md font-mono font-bold text-xs flex items-center gap-1 transition-all border ${
              trafficLight === 'green'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                : trafficLight === 'yellow'
                ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                : 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
            }`}
          >
            {/* Traffic Light Dot */}
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                trafficLight === 'green'
                  ? 'bg-emerald-500'
                  : trafficLight === 'yellow'
                  ? 'bg-amber-500'
                  : 'bg-rose-500 animate-pulse'
              }`}
            />
            <span>{formatINR(currentPrice, false)}</span>

            {trafficLight === 'red' && <Lock className="w-3 h-3 text-rose-600" />}
          </button>

          {item.is_custom_price && (
            <button
              type="button"
              onClick={() => resetItemPrice(item.product.id)}
              className="p-0.5 text-slate-400 hover:text-slate-700"
              title="Reset to default rate"
            >
              <RefreshCw className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      )}

      {/* Staff Margin Guidance Hint */}
      <span
        className="text-[9px] text-slate-500 font-mono hidden sm:inline-block"
        title={`Counter Floor (MSP): ${formatINR(msp)}`}
      >
        (Floor: {formatINR(msp, false)})
      </span>
    </div>
  );
};
