import React, { useState, useEffect } from 'react';
import {
  X,
  RotateCcw,
  Search,
  Package,
  Plus,
  Trash2,
  CheckCircle2,
  Banknote,
  QrCode,
  BookOpen,
  Printer,
} from 'lucide-react';
import { searchLocalProducts, searchLocalCustomers, recordItemReturn } from '../../lib/db';
import { Product, Customer, PaymentMode } from '../../types/database';
import { formatINR } from '../../lib/utils';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface ReturnLineItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
}

interface InPosReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReturnCompleted?: () => void;
}

export const InPosReturnModal: React.FC<InPosReturnModalProps> = ({
  isOpen,
  onClose,
  onReturnCompleted,
}) => {
  const [returnItems, setReturnItems] = useState<ReturnLineItem[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [productResults, setProductResults] = useState<Product[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerResults, setCustomerResults] = useState<Customer[]>([]);
  const [showCustomerPicker, setShowCustomerPicker] = useState(false);
  const [refundMode, setRefundMode] = useState<PaymentMode>('CASH');
  const [reason, setReason] = useState('Unopened / excess packs returned by farmer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && productSearch.trim()) {
      searchLocalProducts(productSearch).then(setProductResults);
    } else {
      setProductResults([]);
    }
  }, [productSearch, isOpen]);

  useEffect(() => {
    if (showCustomerPicker) {
      searchLocalCustomers(customerSearch).then(setCustomerResults);
    }
  }, [customerSearch, showCustomerPicker]);

  if (!isOpen) return null;

  const handleAddProduct = (prod: Product) => {
    const existing = returnItems.find((it) => it.product.id === prod.id);
    if (existing) {
      setReturnItems((prev) =>
        prev.map((it) =>
          it.product.id === prod.id
            ? { ...it, quantity: it.quantity + 1, totalAmount: (it.quantity + 1) * it.unitPrice }
            : it
        )
      );
    } else {
      setReturnItems((prev) => [
        ...prev,
        {
          product: prod,
          quantity: 1,
          unitPrice: prod.retail_price,
          totalAmount: prod.retail_price,
        },
      ]);
    }
    setProductSearch('');
    setProductResults([]);
  };

  const handleUpdateQty = (prodId: string, qty: number) => {
    if (qty <= 0) {
      setReturnItems((prev) => prev.filter((it) => it.product.id !== prodId));
    } else {
      setReturnItems((prev) =>
        prev.map((it) =>
          it.product.id === prodId
            ? { ...it, quantity: qty, totalAmount: qty * it.unitPrice }
            : it
        )
      );
    }
  };

  const handleUpdatePrice = (prodId: string, price: number) => {
    setReturnItems((prev) =>
      prev.map((it) =>
        it.product.id === prodId
          ? { ...it, unitPrice: price, totalAmount: it.quantity * price }
          : it
      )
    );
  };

  const handleRemove = (prodId: string) => {
    setReturnItems((prev) => prev.filter((it) => it.product.id !== prodId));
  };

  const totalRefundAmount = returnItems.reduce((sum, it) => sum + it.totalAmount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (returnItems.length === 0) return;
    if (refundMode === 'KHATA' && !selectedCustomer) {
      alert('Please select a customer to adjust Khata balance');
      return;
    }

    setIsSubmitting(true);
    try {
      const itemsPayload = returnItems.map((it) => ({
        product_id: it.product.id,
        product_name: it.product.name,
        batch_no: it.product.batch_no,
        quantity: it.quantity,
        unit_price: it.unitPrice,
        total_amount: it.totalAmount,
      }));

      const res = await recordItemReturn(
        itemsPayload,
        refundMode,
        selectedCustomer?.id || null,
        reason
      );

      playBeep(1800, 200);
      triggerHaptic(80);
      setSuccessId(res.returnOrderId);
      if (onReturnCompleted) onReturnCompleted();
    } catch (err) {
      console.error('Failed to process return:', err);
      alert('Error processing item return');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setReturnItems([]);
    setSelectedCustomer(null);
    setSuccessId(null);
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-amber-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">Sale Return & Restock</h3>
              <p className="text-[11px] text-amber-800">Return items, issue refund & restore stock</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success View */}
        {successId ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-base">Return Processed Successfully</h4>
              <p className="text-xs text-slate-500 mt-1">
                Refunding <strong className="text-amber-700 font-mono text-sm">{formatINR(totalRefundAmount)}</strong> via{' '}
                <strong>{refundMode}</strong>
              </p>
              <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                ✓ Product stock restored into inventory
                {refundMode === 'KHATA' && ' • Khata balance reduced'}
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md shadow-amber-700/20 active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Credit Note Slip</span>
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  New Return
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2 rounded-xl bg-[#0e525b] hover:bg-[#093c43] text-white font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs overflow-y-auto">
            {/* Search Product to Return */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Add Items to Return
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Type product name, brand or barcode to return..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {productResults.length > 0 && (
                <div className="max-h-36 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white shadow-md">
                  {productResults.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handleAddProduct(p)}
                      className="p-2.5 hover:bg-amber-50/70 cursor-pointer flex items-center justify-between transition-colors"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{p.name}</p>
                        <p className="text-[10px] text-slate-500">
                          {p.category} • Batch: {p.batch_no} • Stock: {p.current_stock}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-emerald-700">{formatINR(p.retail_price)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Return Items List */}
            <div className="space-y-2">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Returned Products ({returnItems.length})
              </label>
              {returnItems.length === 0 ? (
                <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center text-slate-400">
                  <Package className="w-8 h-8 mx-auto mb-1 text-slate-300" />
                  <p className="text-[11px]">No items added for return yet</p>
                </div>
              ) : (
                <div className="space-y-2 divide-y divide-slate-100">
                  {returnItems.map((it) => (
                    <div key={it.product.id} className="pt-2 flex items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 truncate">{it.product.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">Batch: {it.product.batch_no}</p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={it.quantity}
                            onChange={(e) => handleUpdateQty(it.product.id, parseFloat(e.target.value) || 0)}
                            className="w-12 text-center text-xs font-mono font-bold bg-transparent"
                          />
                        </div>
                        <span className="text-[10px] text-slate-400">@ ₹</span>
                        <input
                          type="number"
                          value={it.unitPrice}
                          onChange={(e) => handleUpdatePrice(it.product.id, parseFloat(e.target.value) || 0)}
                          className="w-16 px-1.5 py-1 text-xs font-mono font-bold border border-slate-200 rounded-lg text-right"
                        />
                        <span className="w-16 text-right font-bold font-mono text-amber-700">
                          {formatINR(it.totalAmount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemove(it.product.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Customer Link (Required for Khata, Optional for Cash) */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Customer (Optional for Cash/UPI, Required for Khata)
              </label>
              {selectedCustomer ? (
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900">{selectedCustomer.name}</span>
                    <span className="text-slate-500 text-[11px]"> ({selectedCustomer.village})</span>
                    <p className="text-[10px] text-amber-700 font-mono">
                      Khata: {formatINR(selectedCustomer.current_balance)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="text-xs text-rose-600 font-bold"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCustomerPicker(true)}
                  className="w-full py-2 px-3 rounded-xl border border-dashed border-slate-300 text-slate-600 hover:border-amber-500 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Select Customer</span>
                </button>
              )}
            </div>

            {/* Refund Mode */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Refund Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRefundMode('CASH')}
                  className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 border transition-all ${
                    refundMode === 'CASH'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>Cash Refund</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRefundMode('UPI')}
                  className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 border transition-all ${
                    refundMode === 'UPI'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>UPI Refund</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRefundMode('KHATA')}
                  className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 border transition-all ${
                    refundMode === 'KHATA'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Adjust Khata</span>
                </button>
              </div>
            </div>

            {/* Reason */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Reason for Return
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="Unopened / excess packs returned by farmer">Unopened / excess packs returned by farmer</option>
                <option value="Incorrect pesticide selected / exchanged">Incorrect pesticide selected / exchanged</option>
                <option value="Damaged / leaking seal">Damaged / leaking seal</option>
                <option value="Other return">Other return</option>
              </select>
            </div>

            {/* Total Refund Banner */}
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between font-bold">
              <span className="text-amber-900">Total Refund:</span>
              <span className="text-base text-amber-800 font-mono font-black">{formatINR(totalRefundAmount)}</span>
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || returnItems.length === 0}
                className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold shadow-md shadow-amber-600/20 flex items-center justify-center gap-1.5 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{isSubmitting ? 'Processing...' : 'Confirm Return & Restock'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Customer picker popup */}
        {showCustomerPicker && (
          <div className="fixed inset-0 z-70 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-sm">Select Customer</h4>
                <button onClick={() => setShowCustomerPicker(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                placeholder="Search..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-xs"
              />
              <div className="max-h-48 overflow-y-auto divide-y">
                {customerResults.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedCustomer(c);
                      setShowCustomerPicker(false);
                    }}
                    className="p-2 hover:bg-amber-50 cursor-pointer flex justify-between text-xs"
                  >
                    <span>{c.name} ({c.village})</span>
                    <span className="font-mono text-amber-700">{formatINR(c.current_balance)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
