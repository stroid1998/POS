import React, { useState, useEffect } from 'react';
import {
  Barcode,
  Printer,
  X,
  Search,
  Tag,
  Plus,
  Minus,
} from 'lucide-react';
import { Product } from '../../types/database';
import { searchLocalProducts } from '../../lib/db';
import { formatINR } from '../../lib/utils';
import { getStoreSettings } from '../../lib/settings';

interface BarcodeStickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProduct?: Product | null;
}

export type StickerFormat = '50x25mm' | '38x25mm' | 'A4_Sheet';

export const BarcodeStickerModal: React.FC<BarcodeStickerModalProps> = ({
  isOpen,
  onClose,
  initialProduct,
}) => {
  const storeSettings = getStoreSettings();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(initialProduct || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [stickerFormat, setStickerFormat] = useState<StickerFormat>('50x25mm');
  const [copies, setCopies] = useState<number>(5);

  // Sticker custom fields
  const [showStoreName, setShowStoreName] = useState(true);
  const [showBatchExp, setShowBatchExp] = useState(true);
  const [customPrice, setCustomPrice] = useState<string>('');

  useEffect(() => {
    if (initialProduct) {
      setSelectedProduct(initialProduct);
      setCustomPrice(initialProduct.retail_price.toString());
    }
  }, [initialProduct]);

  useEffect(() => {
    if (searchQuery.trim().length >= 1) {
      searchLocalProducts(searchQuery).then(setSearchResults);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  if (!isOpen) return null;

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCustomPrice(product.retail_price.toString());
    setSearchQuery('');
    setSearchResults([]);
  };

  const handlePrint = () => {
    window.print();
  };

  const priceToPrint = parseFloat(customPrice) || selectedProduct?.retail_price || 0;
  const barcodeValue = selectedProduct?.barcode || selectedProduct?.sku || '00000000';

  // Helper to generate visual barcode bars (SVG Code 128 pseudo-pattern for crisp printing)
  const renderBarcodeBars = (code: string) => {
    // Generate clean visual pattern based on hash of string
    const bars: boolean[] = [];
    // Start code
    bars.push(true, false, true, true, false, false);
    for (let i = 0; i < code.length; i++) {
      const charCode = code.charCodeAt(i);
      for (let b = 0; b < 6; b++) {
        bars.push(((charCode >> b) & 1) === 1);
      }
      bars.push(false);
    }
    // Stop code
    bars.push(true, true, false, false, true, false, true);

    return (
      <svg
        className="w-full h-8 sm:h-9"
        viewBox={`0 0 ${bars.length * 2} 40`}
        preserveAspectRatio="none"
      >
        {bars.map((isBar, idx) =>
          isBar ? (
            <rect key={idx} x={idx * 2} y={0} width={2} height={40} fill="black" />
          ) : null
        )}
      </svg>
    );
  };

  const labelsArray = Array.from({ length: Math.max(1, copies) });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh]">
        {/* Header (No-print) */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-teal-50 shrink-0 no-print">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0e525b] text-white flex items-center justify-center shadow-xs">
              <Barcode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Barcode Price Sticker Generator
              </h3>
              <p className="text-xs text-teal-800 font-medium">
                Print labels for unbranded items, seedling trays & loose farm stock
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Configuration Controls (No-print) */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3 shrink-0 no-print">
          {/* 1. Product Search / Select */}
          <div className="space-y-1 relative">
            <label className="text-[11px] font-bold text-slate-700 block">
              1. Select Product
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={selectedProduct ? selectedProduct.name : 'Search catalog...'}
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto z-30 divide-y divide-slate-100">
                {searchResults.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelectProduct(p)}
                    className="p-2 hover:bg-teal-50 cursor-pointer text-xs"
                  >
                    <p className="font-bold text-slate-900">{p.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {p.brand} • MRP: {formatINR(p.retail_price)} • SKU: {p.sku}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {selectedProduct && (
              <p className="text-[10px] text-emerald-800 font-bold truncate">
                Selected: {selectedProduct.name} ({selectedProduct.brand})
              </p>
            )}
          </div>

          {/* 2. Format & Copies Stepper */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 block">
              2. Label Format & Print Quantity
            </label>
            <div className="flex flex-col gap-2">
              <select
                value={stickerFormat}
                onChange={(e) => setStickerFormat(e.target.value as StickerFormat)}
                className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs font-bold focus:outline-none"
              >
                <option value="50x25mm">50mm × 25mm (Standard Thermal Roll)</option>
                <option value="38x25mm">38mm × 25mm (Mini Thermal Roll)</option>
                <option value="A4_Sheet">A4 Sheet (24 Stickers / Page)</option>
              </select>

              {/* Robust, Touch-friendly Stepper Control */}
              <div className="flex items-center justify-between gap-2 bg-white border border-slate-300 rounded-xl p-1 shadow-2xs">
                <span className="text-[11px] font-bold text-slate-500 pl-2">Stickers:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCopies((prev) => Math.max(1, prev - 1))}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 font-bold transition-colors cursor-pointer"
                    title="Decrease stickers"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={copies}
                    onChange={(e) => setCopies(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-14 text-center font-mono font-black text-slate-900 text-sm bg-transparent border-none focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setCopies((prev) => Math.min(500, prev + 1))}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 font-bold transition-colors cursor-pointer"
                    title="Increase stickers"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-1 pt-0.5 flex-wrap">
                <span className="text-[10px] text-slate-400 font-medium">Quick:</span>
                {[5, 10, 24, 50, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCopies(preset)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all ${
                      copies === preset
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Price & Toggles */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700 block">
              3. Selling Price & Meta
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-2.5 top-1.5 text-xs text-slate-400 font-bold">₹</span>
                <input
                  type="number"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder="Price"
                  className="w-full pl-6 pr-2 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold font-mono"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showStoreName}
                    onChange={(e) => setShowStoreName(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-teal-600"
                  />
                  <span>Store</span>
                </label>

                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showBatchExp}
                    onChange={(e) => setShowBatchExp(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-teal-600"
                  />
                  <span>Batch/Exp</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Sticker Print Preview Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100 flex flex-col items-center">
          <p className="text-xs text-slate-500 font-medium mb-3 no-print">
            Live Sticker Preview ({copies} {copies === 1 ? 'sticker' : 'stickers'} to print):
          </p>

          {!selectedProduct ? (
            <div className="text-center py-16 text-slate-400 space-y-2">
              <Tag className="w-10 h-10 mx-auto text-slate-300" />
              <p className="font-bold text-xs text-slate-600">No Product Selected</p>
              <p className="text-[11px]">Select a product above to preview barcode price stickers.</p>
            </div>
          ) : (
            <div
              id="barcode-print-container"
              className={`w-full max-w-2xl ${
                stickerFormat === 'A4_Sheet'
                  ? 'grid grid-cols-3 gap-3 p-4 bg-white border border-slate-300 rounded-xl shadow-sm'
                  : 'flex flex-wrap gap-3 justify-center'
              }`}
            >
              {labelsArray.map((_, index) => (
                <div
                  key={index}
                  style={{
                    width: stickerFormat === '38x25mm' ? '38mm' : '50mm',
                    minHeight: '25mm',
                  }}
                  className="bg-white border border-dashed border-slate-400 p-1.5 rounded flex flex-col justify-between text-black font-sans leading-none printable-barcode-sticker shadow-2xs"
                >
                  {/* Shop Name */}
                  {showStoreName && (
                    <div className="text-[8px] font-black uppercase text-center tracking-tight truncate border-b border-black pb-0.5 mb-0.5">
                      {storeSettings.store_name || 'KANWAR ENTERPRISES'}
                    </div>
                  )}

                  {/* Product Title */}
                  <div className="text-[9px] font-extrabold truncate leading-tight text-center">
                    {selectedProduct.name}
                  </div>

                  {/* Barcode graphic */}
                  <div className="py-0.5 flex flex-col items-center">
                    {renderBarcodeBars(barcodeValue)}
                    <span className="text-[8px] font-mono font-bold tracking-widest mt-0.5">
                      {barcodeValue}
                    </span>
                  </div>

                  {/* Price & Batch */}
                  <div className="pt-0.5 border-t border-black flex items-center justify-between text-[8px]">
                    <span className="font-mono font-black text-[10px]">
                      {formatINR(priceToPrint)}
                    </span>

                    {showBatchExp && (
                      <span className="font-mono text-[7px] text-gray-700">
                        B:{selectedProduct.batch_no || 'NA'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer (No-print) */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0 no-print">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors text-center"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!selectedProduct}
            onClick={handlePrint}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0e525b] hover:bg-[#093c43] disabled:opacity-50 text-white font-extrabold text-xs shadow-md shadow-teal-950/20 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print {copies} {copies === 1 ? 'Sticker' : 'Stickers'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
