import React, { useState, useEffect } from 'react';
import {
  X,
  Package,
  ShieldAlert,
  TrendingDown,
} from 'lucide-react';
import { db } from '../../lib/db';
import {
  batchExpiryService,
  BatchExpiryAlert,
} from '../../services/batchExpiryService';
import { formatINR } from '../../lib/utils';
import { useCartStore } from '../../store/useCartStore';

interface BatchExpiryWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BatchExpiryWarningModal: React.FC<BatchExpiryWarningModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [alerts, setAlerts] = useState<BatchExpiryAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    if (isOpen) {
      loadExpiringBatches();
    }
  }, [isOpen]);

  const loadExpiringBatches = async () => {
    setLoading(true);
    try {
      const allProducts = await db.products.toArray();
      const expiring = batchExpiryService.findExpiringProducts(allProducts, 90);
      setAlerts(expiring);
    } catch (e) {
      console.error('Failed to load batch alerts:', e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const expiredCount = alerts.filter((a) => a.status === 'EXPIRED').length;
  const criticalCount = alerts.filter((a) => a.status === 'CRITICAL').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-amber-600 via-rose-600 to-rose-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white backdrop-blur-xs">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight">Batch Expiry &amp; Chemical Safety Watch</h3>
                <span className="text-[10px] font-mono bg-white/20 text-white px-2 py-0.5 rounded-full font-bold">
                  Marg ERP Standard
                </span>
              </div>
              <p className="text-xs text-rose-100">
                Pesticide, fungicide &amp; fertilizer batches requiring clearance or quarantine
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Badges */}
        <div className="px-5 py-3 bg-rose-50 border-b border-rose-100 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold font-mono">
              {expiredCount} EXPIRED
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold font-mono">
              {criticalCount} Critical (&lt; 30 Days)
            </span>
          </div>
          <span className="text-slate-500 text-[11px]">
            Scan horizon: 90 days active shelf-life
          </span>
        </div>

        {/* Content list */}
        <div className="p-5 overflow-y-auto space-y-3">
          {loading ? (
            <p className="text-xs text-slate-400 py-10 text-center">Scanning warehouse inventory...</p>
          ) : alerts.length === 0 ? (
            <div className="py-12 text-center text-slate-500 space-y-2">
              <Package className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="font-bold text-sm text-slate-800">Warehouse Chemical Batches 100% Healthy</p>
              <p className="text-xs text-slate-400">No active stock within 90 days of expiration.</p>
            </div>
          ) : (
            alerts.map((item) => {
              const isExpired = item.status === 'EXPIRED';
              const isCritical = item.status === 'CRITICAL';

              return (
                <div
                  key={item.product.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isExpired
                      ? 'bg-rose-50/70 border-rose-200'
                      : isCritical
                      ? 'bg-amber-50/80 border-amber-200'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs text-slate-900">{item.product.name}</span>
                      <span
                        className={`font-mono text-[10px] px-2 py-0.5 rounded-md font-bold uppercase ${
                          isExpired
                            ? 'bg-rose-600 text-white'
                            : isCritical
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 font-mono">
                      <span>Batch: <strong className="text-slate-800">{item.product.batch_no || 'NA'}</strong></span>
                      <span>•</span>
                      <span>Exp: <strong className="text-rose-700">{item.product.expiry_date}</strong></span>
                      <span>•</span>
                      <span>Stock: <strong className="text-slate-800">{item.product.current_stock} {item.product.unit_measure}</strong></span>
                      <span>•</span>
                      <span>Price: <strong className="text-emerald-700">{formatINR(item.product.retail_price)}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isExpired ? (
                      <span className="text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-1 rounded-lg">
                        Do Not Dispense
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          addItem(item.product);
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                        title="Add to current bill to clear aging inventory"
                      >
                        <TrendingDown className="w-3.5 h-3.5" />
                        <span>Add &amp; Clear</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0 text-xs">
          <p className="text-slate-500 text-[11px]">
            Tip: Rotate older stock to counter shelves (FIFO: First-In-First-Out)
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
          >
            Close Watch
          </button>
        </div>
      </div>
    </div>
  );
};
