import React from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Package,
  FlaskConical,
  Droplets,
  Layers,
  FileText,
  ShoppingCart,
  Edit3,
} from 'lucide-react';

import { Product } from '../../types/database';
import { formatINR, formatQuantityWithUnit } from '../../lib/utils';
import { useCartStore } from '../../store/useCartStore';
import { useAuth } from '../../context/AuthContext';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart?: (product: Product) => void;
  onEdit?: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
  onEdit,
}) => {
  const { role } = useAuth();
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);

  if (!isOpen || !product) return null;

  const currentInCart = cartItems.find((i) => i.product.id === product.id)?.quantity || 0;
  const isOutOfStock = product.current_stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      addItem(product, 1);
    }
    playBeep(1800, 70);
    triggerHaptic(50);
  };

  const isExpiringSoon = (expiryDateStr: string): boolean => {
    const expiry = new Date(expiryDateStr);
    const now = new Date();
    const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 3600 * 24);
    return diffDays <= 90 && diffDays > 0;
  };

  const expiring = isExpiringSoon(product.expiry_date);

  // Fallback description based on category and technical composition
  const resolvedDescription =
    product.description ||
    `High-grade agricultural ${product.category.toLowerCase()} formulated for Himachal apple orchards and temperate fruit crops. Recommended for seasonal orchard protection and balanced nutrient spray programs.`;

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-start justify-between bg-gradient-to-r from-slate-50 to-teal-50/40">
          <div className="flex items-start gap-3 min-w-0 pr-2">
            <div className="w-10 h-10 rounded-2xl bg-[#0e525b] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
              <Package className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#e8f3f4] text-[#0e525b]">
                  {product.category}
                </span>
                <span className="text-[10px] font-semibold text-slate-500 font-mono">
                  Brand: {product.brand}
                </span>
                {expiring && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200">
                    Expiring Soon
                  </span>
                )}
              </div>
              <h3 className="font-extrabold text-base text-slate-900 mt-1 leading-snug">
                {product.name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
          {/* 1. Technical / Chemical Composition */}
          <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/80 space-y-1">
            <div className="flex items-center gap-1.5 text-[#0e525b] font-bold text-xs">
              <FlaskConical className="w-4 h-4 text-[#0e525b]" />
              <span>Technical / Chemical Name</span>
            </div>
            <p className="text-slate-900 font-bold text-sm leading-relaxed">
              {product.technical_name || 'Standard Agricultural Formulation'}
            </p>
          </div>

          {/* 2. Recommended Dosage */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-xs">
                <Droplets className="w-4 h-4 text-emerald-700" />
                <span>Recommended Spray Dose</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-800 font-semibold bg-emerald-100/80 px-2 py-0.5 rounded-full">
                Per 200L Drum / Orchard Tank
              </span>
            </div>
            <p className="text-emerald-950 font-black font-mono text-base pt-0.5">
              {product.dose || 'As per package / label recommendation'}
            </p>
            <p className="text-[11px] text-emerald-800">
              Apply uniformly using power/foot sprayer during recommended phenological stage.
            </p>
          </div>

          {/* 3. Description & Usage Notes */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center gap-1.5 text-slate-700 font-bold text-xs">
              <FileText className="w-4 h-4 text-slate-500" />
              <span>Product Description & Agronomic Details</span>
            </div>
            <p className="text-slate-700 text-xs leading-relaxed">
              {resolvedDescription}
            </p>
          </div>

          {/* 4. Specifications Grid (Batch, Expiry, Pack size, HSN) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-0.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Pack Size
              </span>
              <span className="font-extrabold text-slate-900 text-xs font-mono">
                {product.pack_size} {product.unit_measure}
              </span>
            </div>

            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-0.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Batch No
              </span>
              <span className="font-extrabold text-slate-900 text-xs font-mono">
                {product.batch_no || 'N/A'}
              </span>
            </div>

            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-0.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Expiry Date
              </span>
              <span className={`font-extrabold text-xs font-mono ${expiring ? 'text-amber-700' : 'text-slate-900'}`}>
                {product.expiry_date}
              </span>
            </div>

            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-0.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                GST / HSN
              </span>
              <span className="font-extrabold text-slate-900 text-xs font-mono">
                {product.gst_rate}% • {product.hsn_code || '3808'}
              </span>
            </div>
          </div>

          {/* 5. Inventory & Stock Status */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-slate-500" />
              <div>
                <p className="font-bold text-slate-800 text-xs">Current Stock in Shop</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  Min Stock Alert: {product.min_stock_level || 5} {product.unit_measure}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-black text-sm font-mono text-slate-900">
                {formatQuantityWithUnit(product.current_stock, product.unit_measure)}
              </p>
              {product.current_stock < 30 && product.current_stock > 0 && (
                <span className="text-[10px] text-amber-700 font-bold">Low Stock Warning</span>
              )}
              {isOutOfStock && (
                <span className="text-[10px] text-rose-600 font-bold">Out of Stock</span>
              )}
            </div>
          </div>

          {/* 6. Pricing Tiers */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Pricing Tiers
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2.5 rounded-xl bg-teal-50/50 border border-teal-200/80 text-center">
                <span className="text-[10px] text-teal-800 font-bold block">Retail (Cash)</span>
                <span className="font-black font-mono text-xs sm:text-sm text-slate-900">
                  {formatINR(product.retail_price)}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-50/50 border border-amber-200/80 text-center">
                <span className="text-[10px] text-amber-800 font-bold block">Khata (Credit)</span>
                <span className="font-black font-mono text-xs sm:text-sm text-slate-900">
                  {formatINR(product.credit_price || product.retail_price * 1.15)}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-blue-50/50 border border-blue-200/80 text-center">
                <span className="text-[10px] text-blue-800 font-bold block">Bulk (Wholesale)</span>
                <span className="font-black font-mono text-xs sm:text-sm text-slate-900">
                  {product.bulk_price ? formatINR(product.bulk_price) : 'N/A'}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-center">
                <span className="text-[10px] text-slate-600 font-bold block">Floor (MSP)</span>
                <span className="font-black font-mono text-xs sm:text-sm text-slate-700">
                  {formatINR(product.min_selling_price || product.retail_price * 0.9)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
          <div className="text-xs">
            <span className="text-slate-400 block text-[10px]">Counter Price:</span>
            <span className="font-black font-mono text-base text-[#0e525b]">
              {formatINR(product.retail_price)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onEdit && (role === 'owner' || role === 'manager') && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(product);
                }}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
                title="Edit Product Details & Prices"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                <span>Edit</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 transition-colors"
            >
              Close
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className="px-5 py-2.5 rounded-xl bg-[#0e525b] hover:bg-[#093c43] disabled:opacity-40 text-white font-extrabold shadow-md shadow-[#0e525b]/20 flex items-center gap-2 active:scale-95 transition-all"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{currentInCart > 0 ? `Add More (${currentInCart} in Cart)` : 'Add to Bill'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
