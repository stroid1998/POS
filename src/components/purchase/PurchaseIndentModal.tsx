import React, { useState } from 'react';
import { ReorderItem, PurchaseIndent } from '../../services/purchasePlanningService';
import { X, FileText, Calendar, Check, AlertCircle } from 'lucide-react';

interface PurchaseIndentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedItems: ReorderItem[];
  supplierName: string;
  onConfirm: (data: Omit<PurchaseIndent, 'id' | 'indentNo' | 'createdAt'>) => void;
}

export const PurchaseIndentModal: React.FC<PurchaseIndentModalProps> = ({
  isOpen,
  onClose,
  selectedItems,
  supplierName,
  onConfirm,
}) => {
  const [deliveryDate, setDeliveryDate] = useState('');
  const [notes, setNotes] = useState('Urgent seasonal restocking for apple spray program. Shali Bazar Godown delivery.');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || selectedItems.length === 0) return null;

  const totalAmount = selectedItems.reduce((sum, item) => sum + item.estimatedCost, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const items = selectedItems.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        brand: item.product.brand,
        batchNo: item.product.batch_no || 'NEW-BATCH',
        quantity: item.suggestedReorderQty,
        unitPrice: Math.round(item.estimatedCost / item.suggestedReorderQty),
        totalAmount: item.estimatedCost,
      }));

      onConfirm({
        supplierName,
        items,
        totalAmount,
        status: 'SENT_TO_SUPPLIER',
        expectedDeliveryDate: deliveryDate || undefined,
        notes: notes.trim() || undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create indent.');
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
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Generate Purchase Indent</h3>
              <p className="text-xs text-slate-400">Issue official stock purchase order to distributor</p>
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

          {/* Supplier Info */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Target Distributor
              </span>
              <p className="font-black text-slate-900 text-sm">{supplierName}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Total Line Items
              </span>
              <p className="font-extrabold text-emerald-700 text-sm">{selectedItems.length} Products</p>
            </div>
          </div>

          {/* Items Summary Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 text-[11px] font-bold text-slate-600 grid grid-cols-12 uppercase">
              <span className="col-span-6">Product</span>
              <span className="col-span-3 text-right">Order Qty</span>
              <span className="col-span-3 text-right">Est. Cost</span>
            </div>
            <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto text-xs">
              {selectedItems.map((item) => (
                <div key={item.product.id} className="px-3 py-2 grid grid-cols-12 items-center">
                  <div className="col-span-6">
                    <p className="font-bold text-slate-900 truncate">{item.product.name}</p>
                    <p className="text-[10px] text-slate-500">{item.product.brand}</p>
                  </div>
                  <div className="col-span-3 text-right font-black text-slate-900">
                    {item.suggestedReorderQty} {item.product.unit_measure}
                  </div>
                  <div className="col-span-3 text-right font-black text-emerald-700">
                    ₹{item.estimatedCost.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-sm font-black text-slate-900">
              <span>Estimated Purchase Value:</span>
              <span className="text-base text-emerald-700">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Expected Delivery Date */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Expected Delivery Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium bg-white"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Dispatch Instructions / Godown Notes
            </label>
            <textarea
              rows={2}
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
              <span>{isSubmitting ? 'Generating...' : 'Issue Purchase Order'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
