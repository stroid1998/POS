import React, { useState } from 'react';
import { Plus, AlertCircle, Calendar, Truck, AlertTriangle } from 'lucide-react';
import { Product, ProductVariant } from '../../types/database';
import { formatINR, formatQuantityWithUnit } from '../../lib/utils';
import { Badge } from '../ui/Badge';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { useCartStore, determineUnitPrice } from '../../store/useCartStore';
import { VariantSelectModal } from './VariantSelectModal';
import { ImeiPromptModal } from './ImeiPromptModal';
import { useTenant } from '../../context/TenantContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { tenant } = useTenant();
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);
  const pricingTier = useCartStore((state) => state.pricingTier);
  const selectedCustomer = useCartStore((state) => state.selectedCustomer);

  const [isVariantModalOpen, setIsVariantModalOpen] = useState(false);
  const [isImeiModalOpen, setIsImeiModalOpen] = useState(false);

  const cartItem = cartItems.find((i) => i.product.id === product.id);
  const currentInCart = cartItem ? cartItem.quantity : 0;
  
  // Stock status classifications
  const isOutOfStock = product.current_stock <= 0;
  const isLowStock = product.current_stock > 0 && product.current_stock <= (product.min_stock_level || 5);

  const isExpiringSoon = (expiryDateStr: string): boolean => {
    const expiry = new Date(expiryDateStr);
    const now = new Date();
    const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 3600 * 24);
    return diffDays <= 90 && diffDays > 0;
  };

  const handleAdd = () => {
    // If product has matrix variants, prompt for size/color
    if (product.has_variants || product.tracking_type === 'VARIANT_MATRIX') {
      setIsVariantModalOpen(true);
      return;
    }

    // If electronics / IMEI capture is required
    if (
      product.tracking_type === 'SERIAL_IMEI' ||
      tenant.sector === 'electronics' ||
      product.sector_attributes?.imei_required
    ) {
      setIsImeiModalOpen(true);
      return;
    }

    // Standard add
    const res = addItem(product, 1);
    if (res.success !== false) {
      playBeep(1800, 70);
      triggerHaptic(50);
    }
  };

  const handleVariantSelected = (variant: ProductVariant, label: string) => {
    addItem(product, 1, {
      variant_id: variant.id,
      variant_label: label,
      variant_price: variant.retail_price,
    });
  };

  const handleImeiConfirmed = (imei: string) => {
    addItem(product, 1, {
      serial_or_imei: imei,
    });
  };

  const expiring = isExpiringSoon(product.expiry_date);
  const activeRate = determineUnitPrice(
    product,
    1,
    pricingTier,
    undefined,
    selectedCustomer?.credit_markup_percent
  );

  return (
    <>
      {/* ============================================================== */}
      {/* 1. MOBILE VIEW CARD (matching Screen 1 2-column card design)  */}
      {/* ============================================================== */}
      <div
        className={`md:hidden bg-white rounded-3xl p-3 border shadow-sm flex flex-col justify-between select-none relative group transition-all ${
          isOutOfStock
            ? 'border-2 border-rose-500/80 bg-rose-50/20'
            : isLowStock
            ? 'border-2 border-amber-400 bg-amber-50/20'
            : 'border-slate-100/90'
        }`}
      >
        <div>
          {/* Top Pill & Favorite/Info */}
          <div className="flex items-center justify-between gap-1 mb-1.5">
            <span className="text-[9px] font-bold text-[#0e525b] uppercase bg-[#e8f3f4] px-2 py-0.5 rounded-full tracking-wider">
              {product.category}
            </span>
            <div className="flex items-center gap-1">
              {isOutOfStock ? (
                <span className="text-[8px] font-extrabold text-rose-700 bg-rose-100 border border-rose-300 px-1.5 py-0.2 rounded-full">
                  Zero Stock
                </span>
              ) : isLowStock ? (
                <span className="text-[8px] font-extrabold text-amber-800 bg-amber-100 border border-amber-300 px-1.5 py-0.2 rounded-full">
                  Low Stock
                </span>
              ) : null}

              {expiring && (
                <span className="text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1 rounded-sm">
                  FEFO
                </span>
              )}
              {currentInCart > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white font-bold text-[10px] flex items-center justify-center">
                  {currentInCart}
                </span>
              )}
            </div>
          </div>

          {/* Trade Name */}
          <h3 className="font-extrabold text-slate-900 text-xs leading-snug line-clamp-1">
            {product.name}
          </h3>

          {/* Active Technical Salt */}
          <p className="text-[10px] text-slate-500 font-medium line-clamp-2 mt-0.5 leading-tight">
            {product.technical_name || product.brand}
          </p>

          {/* Pack size & dosage badge */}
          <div className="flex items-center gap-1 mt-1.5 flex-wrap">
            <span className="text-[9px] font-mono font-semibold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-md">
              {product.pack_size} {product.unit_measure}
            </span>
            {product.dose && (
              <span className="text-[8px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/60 px-1 py-0.5 rounded-md font-mono truncate max-w-[100px]">
                {product.dose}
              </span>
            )}
          </div>
        </div>

        {/* Bottom Price & Floating Circle '+' Button */}
        <div className="pt-2 mt-2 border-t border-slate-100/80 flex items-center justify-between">
          <div>
            <div className="font-black text-slate-900 font-mono text-sm leading-none">
              {formatINR(activeRate)}
            </div>
            <div
              className={`text-[9px] font-bold mt-0.5 ${
                isOutOfStock ? 'text-rose-600' : isLowStock ? 'text-amber-700' : 'text-slate-400'
              }`}
            >
              Stock: {product.current_stock}
            </div>
          </div>

          {/* Button remains ACTIVE for zero stock (extra physical shop stock) */}
          <button
            type="button"
            onClick={handleAdd}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all active:scale-90 ${
              isOutOfStock
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : isLowStock
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                : 'bg-white border border-slate-200 text-[#0e525b] hover:bg-[#0e525b] hover:text-white shadow-slate-900/5'
            }`}
            title={isOutOfStock ? 'Add unrecorded physical stock' : 'Add to cart'}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. DESKTOP VIEW CARD (Spacious ERP counter card)               */}
      {/* ============================================================== */}
      <div
        className={`hidden md:flex bg-white rounded-2xl p-3.5 flex-col justify-between hover:shadow-md transition-all group select-none ${
          isOutOfStock
            ? 'border-2 border-rose-500 bg-rose-50/10 hover:border-rose-600'
            : isLowStock
            ? 'border-2 border-amber-400 bg-amber-50/10 hover:border-amber-500'
            : 'border border-slate-200 hover:border-emerald-500'
        }`}
      >
        {/* Top Details */}
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-1.5">
            <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-bold uppercase">
              {product.category}
            </Badge>
            <div className="flex items-center gap-1">
              {/* Stock Status Badge */}
              {isOutOfStock ? (
                <span className="bg-rose-100 text-rose-800 border border-rose-300 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md flex items-center gap-1 font-mono">
                  <AlertCircle className="w-2.5 h-2.5 text-rose-600" />
                  <span>0 Stock</span>
                </span>
              ) : isLowStock ? (
                <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md flex items-center gap-1 font-mono">
                  <AlertTriangle className="w-2.5 h-2.5 text-amber-600" />
                  <span>Low ({product.current_stock})</span>
                </span>
              ) : null}

              {product.bulk_price && (
                <span
                  title={`Truckload Bulk Rate: ${formatINR(product.bulk_price)} for ${product.bulk_min_qty}+ units`}
                  className="bg-purple-50 text-purple-700 border border-purple-200 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 font-mono"
                >
                  <Truck className="w-2.5 h-2.5" />
                  <span>Bulk</span>
                </span>
              )}
              {expiring && (
                <Badge variant="warning" className="text-[10px] py-0 px-1.5 gap-1 font-mono">
                  <AlertCircle className="w-3 h-3" />
                  <span>FEFO</span>
                </Badge>
              )}
            </div>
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
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500 font-mono pt-0.5">
            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-semibold">
              {product.pack_size} {product.unit_measure}
            </span>
            {product.hsn_code && (
              <span className="text-slate-400">HSN: {product.hsn_code}</span>
            )}
            <span>Batch: {product.batch_no}</span>
            <span className="flex items-center gap-0.5">
              <Calendar className="w-3 h-3 text-slate-400" />
              Exp: {product.expiry_date}
            </span>
          </div>

          {product.dose && (
            <div className="bg-emerald-50 border border-emerald-200/70 text-emerald-800 text-[10px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1 font-mono">
              <span className="text-emerald-600 font-bold">Dose:</span>
              <span className="font-bold">{product.dose}</span>
            </div>
          )}
        </div>

        {/* Bottom Price & Action */}
        <div className="pt-3 border-t border-slate-100 mt-2 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-black text-slate-900 font-mono text-sm">
                {formatINR(activeRate)}
              </span>
              {pricingTier === 'CREDIT' && (
                <span className="text-[9px] font-bold text-amber-700 font-mono bg-amber-50 px-1 rounded">
                  Khata
                </span>
              )}
            </div>
            <div
              className={`text-[10px] font-bold font-mono ${
                isOutOfStock ? 'text-rose-600' : isLowStock ? 'text-amber-700' : 'text-slate-500'
              }`}
            >
              Stock: {formatQuantityWithUnit(product.current_stock, product.unit_measure)}
            </div>
          </div>

          {/* Add button remains ACTIVE for zero stock */}
          <button
            type="button"
            onClick={handleAdd}
            className={`h-8 px-3 rounded-xl flex items-center gap-1 text-xs font-bold transition-all active:scale-95 ${
              isOutOfStock
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-xs shadow-rose-600/30'
                : isLowStock
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-xs shadow-amber-500/20'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs shadow-emerald-700/20'
            }`}
            title={isOutOfStock ? 'Add unrecorded physical leftover stock' : 'Add to cart'}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {isOutOfStock
                ? currentInCart > 0
                  ? `+Extra (${currentInCart})`
                  : '+Add Extra'
                : currentInCart > 0
                ? `Add (${currentInCart})`
                : 'Add'}
            </span>
          </button>
        </div>
      </div>

      {/* Dynamic Multi-Niche Modals */}
      <VariantSelectModal
        product={product}
        isOpen={isVariantModalOpen}
        onClose={() => setIsVariantModalOpen(false)}
        onSelectVariant={handleVariantSelected}
      />

      <ImeiPromptModal
        product={product}
        isOpen={isImeiModalOpen}
        onClose={() => setIsImeiModalOpen(false)}
        onConfirm={handleImeiConfirmed}
      />
    </>
  );
};
