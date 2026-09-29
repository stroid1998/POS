import React, { useState } from 'react';
import { Warehouse, Product } from '../../types/database';
import { X, Truck, ArrowRight, AlertCircle, Check } from 'lucide-react';

interface StockTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  warehouses: Warehouse[];
  products: Product[];
  onSave: (data: {
    sourceWarehouseId: string;
    destWarehouseId: string;
    productId: string;
    batchNo: string;
    quantity: number;
    unitMeasure: string;
    notes?: string;
  }) => Promise<void>;
}

export const StockTransferModal: React.FC<StockTransferModalProps> = ({
  isOpen,
  onClose,
  warehouses,
  products,
  onSave,
}) => {
  const [sourceWarehouseId, setSourceWarehouseId] = useState(warehouses[0]?.id || '');
  const [destWarehouseId, setDestWarehouseId] = useState(warehouses[1]?.id || '');
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [batchNo, setBatchNo] = useState(products[0]?.batch_no || 'BATCH-2026');
  const [quantity, setQuantity] = useState<number | ''>(50);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleProductChange = (id: string) => {
    setProductId(id);
    const p = products.find((prod) => prod.id === id);
    if (p) {
      setBatchNo(p.batch_no || 'BATCH-2026');
    }
  };

  const selectedProd = products.find((p) => p.id === productId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceWarehouseId || !destWarehouseId) {
      setError('Please select both source and destination depots.');
      return;
    }
    if (sourceWarehouseId === destWarehouseId) {
      setError('Source and Destination cannot be the same warehouse.');
      return;
    }
    if (!productId) {
      setError('Please select a product to transfer.');
      return;
    }
    if (!quantity || Number(quantity) <= 0) {
      setError('Transfer quantity must be greater than zero.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onSave({
        sourceWarehouseId,
        destWarehouseId,
        productId,
        batchNo: batchNo.trim() || 'BATCH-DEFAULT',
        quantity: Number(quantity),
        unitMeasure: selectedProd?.unit_measure || 'UNIT',
        notes: notes.trim() || undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to dispatch stock transfer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-600/30 text-emerald-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Inter-Depot Stock Transfer</h3>
              <p className="text-xs text-slate-400">Dispatch stock between Theog shop and outer godowns</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Depots Flow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <label className="block text-[11px] font-bold text-slate-600 uppercase">
                Source Depot (From)
              </label>
              <select
                value={sourceWarehouseId}
                onChange={(e) => setSourceWarehouseId(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs sm:text-sm font-bold text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-emerald-500"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-1">
              <label className="block text-[11px] font-bold text-emerald-800 uppercase flex items-center gap-1">
                <span>Destination (To)</span>
                <ArrowRight className="w-3 h-3 text-emerald-600" />
              </label>
              <select
                value={destWarehouseId}
                onChange={(e) => setDestWarehouseId(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs sm:text-sm font-bold text-slate-900 bg-white border border-emerald-300 rounded-lg focus:border-emerald-500"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Product <span className="text-rose-500">*</span>
            </label>
            <select
              value={productId}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 bg-white border border-slate-200 rounded-lg focus:border-emerald-500"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.brand}) — Stock: {p.current_stock} {p.unit_measure}
                </option>
              ))}
            </select>
            {selectedProd && (
              <p className="text-[11px] text-slate-500 mt-1">
                Available at source: <span className="font-bold text-slate-900">{selectedProd.current_stock}</span>{' '}
                {selectedProd.unit_measure}
              </p>
            )}
          </div>

          {/* Batch & Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Batch Number</label>
              <input
                type="text"
                value={batchNo}
                onChange={(e) => setBatchNo(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono font-bold rounded-lg border border-slate-200 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Transfer Quantity <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-black text-slate-900 rounded-lg border border-slate-200 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Vehicle / Transit Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Vehicle / Driver / Dispatch Notes
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Dispatched via Pickup HP-09-5432 (Driver Suresh)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 text-xs sm:text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? 'Dispatching...' : 'Dispatch Transfer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
