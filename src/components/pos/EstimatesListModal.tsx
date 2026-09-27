import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  X,
  Printer,
  ArrowRight,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { Estimate } from '../../types/database';
import { getLocalEstimates, updateEstimateStatus, db } from '../../lib/db';
import { formatINR } from '../../lib/utils';
import { useCartStore } from '../../store/useCartStore';
import { EstimateModal } from './EstimateModal';

interface EstimatesListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConvertedToCart?: () => void;
}

export const EstimatesListModal: React.FC<EstimatesListModalProps> = ({
  isOpen,
  onClose,
  onConvertedToCart,
}) => {
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedEstimateForPrint, setSelectedEstimateForPrint] = useState<Estimate | null>(null);

  const addItem = useCartStore((state) => state.addItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const setSelectedCustomer = useCartStore((state) => state.setSelectedCustomer);

  const loadEstimates = async () => {
    setLoading(true);
    try {
      const data = await getLocalEstimates();
      setEstimates(data);
    } catch (err) {
      console.error('Failed to load estimates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadEstimates();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredEstimates = estimates.filter((e) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      e.estimate_no.toLowerCase().includes(q) ||
      (e.customer_name && e.customer_name.toLowerCase().includes(q)) ||
      (e.customer_phone && e.customer_phone.includes(q)) ||
      (e.customer_village && e.customer_village.toLowerCase().includes(q))
    );
  });

  const handleConvertToBill = async (estimate: Estimate) => {
    if (confirm(`Convert Estimate #${estimate.estimate_no} into active cart sale?`)) {
      clearCart();

      // Set customer if exists
      if (estimate.customer_id) {
        const cust = await db.customers.get(estimate.customer_id);
        if (cust) {
          setSelectedCustomer(cust);
        }
      }

      // Add each item from estimate to cart
      for (const item of estimate.items) {
        const product = await db.products.get(item.product_id);
        if (product) {
          addItem(product, item.quantity);
        }
      }

      // Mark estimate as CONVERTED
      await updateEstimateStatus(estimate.id, 'CONVERTED');
      await loadEstimates();

      if (onConvertedToCart) {
        onConvertedToCart();
      }
      onClose();
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
        <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-amber-50 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  Quotations & Estimates (Kaccha Bills)
                </h3>
                <p className="text-xs text-amber-900 font-medium">
                  Non-tax price quotes • 1-Click convert to official GST Invoice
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

          {/* Search bar */}
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2 shrink-0">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Estimate No, Farmer Name, Phone, or Village..."
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <button
              type="button"
              onClick={loadEstimates}
              className="p-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-600"
              title="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* List Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {loading ? (
              <div className="text-center py-12 text-slate-400 text-xs">Loading estimates...</div>
            ) : filteredEstimates.length === 0 ? (
              <div className="text-center py-12 text-slate-400 space-y-1">
                <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="font-bold text-xs text-slate-600">No Estimates Found</p>
                <p className="text-[11px] text-slate-400">
                  Save active cart items as an Estimate to create quotes for farmers.
                </p>
              </div>
            ) : (
              filteredEstimates.map((est) => {
                const dateStr = new Date(est.created_at).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  timeZone: 'Asia/Kolkata',
                });

                return (
                  <div
                    key={est.id}
                    className="p-3 bg-white rounded-xl border border-slate-200 hover:border-amber-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-sm text-slate-900">
                          {est.estimate_no}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            est.status === 'CONVERTED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {est.status === 'CONVERTED' ? '✓ Billed' : 'Pending Quote'}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{dateStr}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-600">
                        <span className="font-bold text-slate-800">
                          {est.customer_name || 'Walk-in Farmer'}
                        </span>
                        {est.customer_village && (
                          <span className="text-slate-400">Village: {est.customer_village}</span>
                        )}
                        {est.customer_phone && (
                          <span className="font-mono text-slate-400">{est.customer_phone}</span>
                        )}
                      </div>

                      <div className="text-[11px] text-slate-500">
                        {est.items.length} items: {est.items.map((i) => i.product_name).join(', ')}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                      <span className="font-mono font-black text-base text-slate-900">
                        {formatINR(est.net_amount)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedEstimateForPrint(est)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1 transition-colors"
                          title="Print Estimate Slip"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Slip</span>
                        </button>

                        {est.status !== 'CONVERTED' && (
                          <button
                            type="button"
                            onClick={() => handleConvertToBill(est)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all shadow-xs"
                          >
                            <span>Convert to Bill</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Print Slip Modal */}
      {selectedEstimateForPrint && (
        <EstimateModal
          estimate={selectedEstimateForPrint}
          isOpen={!!selectedEstimateForPrint}
          onClose={() => setSelectedEstimateForPrint(null)}
        />
      )}
    </>
  );
};
