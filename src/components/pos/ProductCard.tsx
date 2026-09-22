import React from 'react';
import { Plus, AlertCircle, Calendar } from 'lucide-react';
import { Product } from '../../types/database';
import { formatINR, formatQuantityWithUnit } from '../../lib/utils';
import { Badge } from '../ui/Badge';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { useCartStore } from '../../store/useCartStore';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);

  const cartItem = cartItems.find((i) => i.product.id === product.id);
  const currentInCart = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = product.current_stock <= 0;
  const isMaxInCart = currentInCart >= product.current_stock;

  const isExpiringSoon = (expiryDateStr: string): boolean => {
    const expiry = new Date(expiryDateStr);
    const now = new Date();
    const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 3600 * 24);
    return diffDays <= 90 && diffDays > 0;
  };

  const handleAdd = () => {
    if (isOutOfStock || isMaxInCart) return;
    const res = addItem(product, 1);
    if (res.success) {
      playBeep(1800, 70);
      triggerHaptic(50);
    }
  };

  const expiring = isExpiringSoon(product.expiry_date);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between hover:border-emerald-500 hover:shadow-md transition-all group select-none">
      {/* Top Details */}
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-1.5">
          <Badge variant="outline" className="text-[10px] py-0 px-1.5">
            {product.category}
          </Badge>
          {expiring && (
            <Badge variant="warning" className="text-[10px] py-0 px-1.5 gap-1 font-mono">
              <AlertCircle className="w-3 h-3" />
              <span>FEFO</span>
            </Badge>
          )}
        </div>

        <div>
          <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors line-clamp-1">
            {product.name}
          </h3>
          <p className="text-emerald-700 text-[11px] font-medium line-clamp-1">
            {product.technical_name || product.brand}
          </p>
        </div>

        {/* Agricultural Batch & Package Info */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500 font-mono pt-1">
          <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-semibold">
            {product.pack_size} {product.unit_measure}
          </span>
          <span>Batch: {product.batch_no}</span>
          <span className="flex items-center gap-0.5">
            <Calendar className="w-3 h-3 text-slate-400" />
            Exp: {product.expiry_date}
          </span>
        </div>
      </div>

      {/* Bottom Price & Action */}
      <div className="pt-3 border-t border-slate-100 mt-2 flex items-center justify-between">
        <div>
          <div className="font-black text-slate-900 font-mono text-sm">
            {formatINR(product.retail_price)}
          </div>
          <div className="text-[10px] font-semibold text-slate-500">
            Stock: {formatQuantityWithUnit(product.current_stock, product.unit_measure)}
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={isOutOfStock || isMaxInCart}
          className={`h-8 px-3 rounded-lg flex items-center gap-1 text-xs font-bold transition-all active:scale-95 ${
            isOutOfStock
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : isMaxInCart
              ? 'bg-amber-100 text-amber-800 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-700/20'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{currentInCart > 0 ? `Add (${currentInCart})` : 'Add'}</span>
        </button>
      </div>
    </div>
  );
};
