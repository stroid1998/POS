import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Shirt, Check, Layers, AlertCircle } from 'lucide-react';
import { Product, ProductVariant } from '../../types/database';
import { variantService } from '../../services/variantService';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface VariantSelectModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onSelectVariant: (variant: ProductVariant, label: string) => void;
}

export const VariantSelectModal: React.FC<VariantSelectModalProps> = ({
  product,
  isOpen,
  onClose,
  onSelectVariant,
}) => {
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    variantService.getVariantsByParent(product.id).then((list) => {
      setVariants(list);
      if (list.length > 0) {
        setSelectedVariant(list[0]);
      }
      setIsLoading(false);
    });
  }, [product.id, isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!selectedVariant) return;
    const attrSummary = Object.entries(selectedVariant.attributes || {})
      .map(([k, v]) => `${k.toUpperCase()}: ${v}`)
      .join(', ');
    const label = `${product.name} (${attrSummary || selectedVariant.sku})`;
    playBeep(1800, 80);
    triggerHaptic(40);
    onSelectVariant(selectedVariant, label);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-indigo-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
              <Shirt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                Select Variant: {product.name}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Choose size, color & style matrix for the active sale
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {isLoading ? (
            <div className="py-8 text-center text-slate-400 font-medium text-xs">
              Loading variant matrix...
            </div>
          ) : variants.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="font-bold text-slate-700 text-sm">No Active Variants Configured</p>
              <p className="text-xs text-slate-400">
                You can add standard item or configure variants in the product editor.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {variants.map((v) => {
                const isSelected = selectedVariant?.id === v.id;
                const attrs = v.attributes || {};
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-purple-600 bg-purple-50/60 shadow-xs ring-2 ring-purple-500/20'
                        : 'border-slate-200 hover:border-purple-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-sm">
                          {attrs.size ? `Size: ${attrs.size}` : v.sku}
                        </span>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </div>
                      {attrs.color && (
                        <div className="text-xs text-purple-700 font-semibold mt-0.5">
                          Color: {attrs.color}
                        </div>
                      )}
                      {attrs.material && (
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {attrs.material}
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-mono font-black text-slate-800 text-sm">
                        ₹{(v.retail_price || product.retail_price).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        Stock: {v.current_stock}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-end gap-2.5 bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedVariant}
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-purple-600/20 disabled:opacity-50 transition-all"
          >
            <Layers className="w-4 h-4" />
            <span>Add Variant to Cart</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
