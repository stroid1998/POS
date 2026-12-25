import { ShoppingCart, Plus, Minus, Package, AlertTriangle } from 'lucide-react';
import type { Product } from '../../types/database';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  cartQuantity: number;
  onUpdateQuantity: (productId: string, qty: number) => void;
  onSelect?: (product: Product) => void;
}

const categoryColors: Record<string, string> = {
  Fertilizer: 'bg-emerald-100 text-emerald-700',
  Pesticide: 'bg-red-100 text-red-700',
  Herbicide: 'bg-amber-100 text-amber-700',
  Fungicide: 'bg-violet-100 text-violet-700',
  Insecticide: 'bg-orange-100 text-orange-700',
  Seeds: 'bg-lime-100 text-lime-700',
  Equipment: 'bg-sky-100 text-sky-700',
  Growth_Regulator: 'bg-teal-100 text-teal-700',
};

function getCategoryStyle(category: string): string {
  return categoryColors[category] ?? 'bg-slate-100 text-slate-600';
}

export function ProductCard({
  product,
  onAddToCart,
  cartQuantity,
  onUpdateQuantity,
  onSelect,
}: ProductCardProps) {
  const isLowStock = (product.current_stock ?? 0) < 10;
  const inStock = (product.current_stock ?? 0) > 0;

  const formattedPrice = (product.retail_price ?? 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
      {/* Top section */}
      <div className="p-3 pb-0 flex items-center justify-between gap-2">
        {product.category && (
          <span
            className={`inline-block text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${getCategoryStyle(product.category)}`}
          >
            {product.category.replace(/_/g, ' ')}
          </span>
        )}
        {product.brand && (
          <span className="text-[11px] text-slate-400 font-medium truncate">
            {product.brand}
          </span>
        )}
      </div>

      {/* Product info (tap to view details) */}
      <div
        onClick={() => onSelect?.(product)}
        className="flex-1 px-3 pt-2 pb-1 flex flex-col gap-1 cursor-pointer"
      >
        <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2">
          {product.name}
        </h3>

        {product.technical_name && (
          <p className="text-[11px] text-slate-500 italic truncate">
            {product.technical_name}
          </p>
        )}
      </div>

      {/* Price + meta */}
      <div className="px-3 py-2 flex flex-col gap-1.5">
        <p className="font-black text-lg text-slate-900 tracking-tight">
          ₹{formattedPrice}
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          {product.gst_rate != null && (
            <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
              {product.gst_rate}% GST Incl.
            </span>
          )}
          {(product.unit_measure || product.pack_size) && (
            <span className="text-[10px] font-medium bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded flex items-center gap-0.5">
              <Package className="w-3 h-3" />
              {[product.pack_size, product.unit_measure]
                .filter(Boolean)
                .join(' ')}
            </span>
          )}
        </div>

        {/* Stock indicator */}
        <div className="flex items-center gap-1">
          {inStock ? (
            isLowStock ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
                <AlertTriangle className="w-3 h-3" />
                Low Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                <Package className="w-3 h-3" />
                In Stock
              </span>
            )
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">
              <AlertTriangle className="w-3 h-3" />
              Out of Stock
            </span>
          )}
        </div>
      </div>

      {/* Cart action */}
      <div className="px-3 pb-3 mt-auto">
        {!inStock ? (
          <button
            disabled
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-100 text-slate-400 text-sm font-semibold py-2.5 cursor-not-allowed"
          >
            <ShoppingCart className="w-4 h-4" />
            Unavailable
          </button>
        ) : cartQuantity === 0 ? (
          <button
            onClick={() => onAddToCart(product)}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-semibold py-2.5 transition-colors duration-150"
          >
            <ShoppingCart className="w-4 h-4" />
            Add to Cart
          </button>
        ) : (
          <div className="flex items-center justify-between bg-emerald-50 rounded-xl border border-emerald-200">
            <button
              onClick={() =>
                onUpdateQuantity(product.id, cartQuantity - 1)
              }
              className="flex items-center justify-center w-10 h-10 rounded-l-xl text-emerald-700 hover:bg-emerald-100 active:bg-emerald-200 transition-colors duration-150"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>

            <span className="text-sm font-bold text-emerald-800 min-w-[2rem] text-center select-none">
              {cartQuantity}
            </span>

            <button
              onClick={() =>
                onUpdateQuantity(product.id, cartQuantity + 1)
              }
              disabled={cartQuantity >= (product.current_stock ?? 0)}
              className="flex items-center justify-center w-10 h-10 rounded-r-xl text-emerald-700 hover:bg-emerald-100 active:bg-emerald-200 transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
