import React from 'react';
import { Printer, CheckCircle2, X, FileText } from 'lucide-react';
import { Estimate } from '../../types/database';
import { formatINR } from '../../lib/utils';
import { getStoreSettings } from '../../lib/settings';

interface EstimateModalProps {
  estimate: Estimate | null;
  isOpen: boolean;
  onClose: () => void;
  onNewSale?: () => void;
}

export const EstimateModal: React.FC<EstimateModalProps> = ({
  estimate,
  isOpen,
  onClose,
  onNewSale,
}) => {
  const storeSettings = getStoreSettings();

  if (!isOpen || !estimate) return null;

  const handlePrint = () => {
    window.print();
  };

  const d = new Date(estimate.created_at);
  const estimateDate = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(
    2,
    '0'
  )}/${d.getFullYear()}`;
  const estimateTime = d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });

  const totalQty = estimate.items.reduce((sum, item) => sum + (item.quantity || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh]">
        {/* Header (No-print) */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 flex items-center justify-between bg-amber-500/10 no-print">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 leading-tight">
                Estimate / Kaccha Bill Saved
              </h3>
              <p className="text-[11px] text-amber-800 font-medium font-mono">
                No. <strong>{estimate.estimate_no}</strong> • Saved locally (Stock not deducted)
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

        {/* Action Toolbar (No-print) */}
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">
              Non-Tax Estimate
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-[#0e525b] hover:bg-[#093c43] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Slip</span>
            </button>
          </div>
        </div>

        {/* Printable Estimate Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/60 flex justify-center">
          <div
            id="estimate-print-area"
            className="w-full max-w-[80mm] bg-white p-4 shadow-sm border border-slate-200 rounded-xl text-black font-sans text-xs space-y-2 printable-thermal"
          >
            {/* Store Header */}
            <div className="text-center border-b border-dashed border-black pb-2 space-y-0.5">
              <h2 className="font-black text-sm uppercase tracking-tight">
                {storeSettings.store_name || 'KANWAR ENTERPRISES'}
              </h2>
              <p className="text-[10px] text-gray-700">
                {storeSettings.address || 'Shali Bazar, Theog, Shimla (H.P.)'}
              </p>
              <p className="text-[10px] text-gray-700 font-mono">
                {storeSettings.phone ? `Mob: ${storeSettings.phone}` : ''}
              </p>

              {/* Bold Disclaimer Banner */}
              <div className="mt-1.5 py-1 px-1 bg-amber-100 border border-amber-300 rounded font-black text-[10px] text-amber-950 uppercase tracking-wide">
                *** ESTIMATE / KACCHA BILL ***
                <span className="block text-[8px] font-bold text-amber-800">
                  (NOT A TAX INVOICE • NO GST CHARGED)
                </span>
              </div>
            </div>

            {/* Document Meta */}
            <div className="text-[10px] space-y-0.5 py-1 border-b border-dashed border-black">
              <div className="flex justify-between">
                <span className="font-bold">Estimate No:</span>
                <span className="font-mono font-bold">{estimate.estimate_no}</span>
              </div>
              <div className="flex justify-between">
                <span>Date & Time:</span>
                <span className="font-mono">
                  {estimateDate} {estimateTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <span className="font-bold">{estimate.customer_name || 'Walk-in Farmer'}</span>
              </div>
              {estimate.customer_phone && (
                <div className="flex justify-between">
                  <span>Phone:</span>
                  <span className="font-mono">{estimate.customer_phone}</span>
                </div>
              )}
              {estimate.customer_village && (
                <div className="flex justify-between">
                  <span>Village:</span>
                  <span>{estimate.customer_village}</span>
                </div>
              )}
            </div>

            {/* Items Table */}
            <div className="py-1 border-b border-dashed border-black">
              <div className="flex justify-between font-bold text-[10px] border-b border-black pb-1 mb-1">
                <span className="w-1/2">Item Description</span>
                <span className="w-1/4 text-center">Qty</span>
                <span className="w-1/4 text-right">Amount</span>
              </div>

              <div className="space-y-1 text-[10px]">
                {estimate.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-start">
                    <div className="w-1/2 pr-1">
                      <p className="font-bold leading-tight">{item.product_name}</p>
                      <p className="text-[8px] text-gray-600 font-mono">
                        Rate: {formatINR(item.unit_price)}
                      </p>
                    </div>
                    <div className="w-1/4 text-center font-mono font-bold">
                      {item.quantity} {item.unit_measure || ''}
                    </div>
                    <div className="w-1/4 text-right font-mono font-bold">
                      {formatINR(item.total_amount)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="space-y-1 text-[10px] pt-1">
              <div className="flex justify-between text-gray-700">
                <span>Total Items / Qty:</span>
                <span className="font-mono font-bold">
                  {estimate.items.length} items / {totalQty} qty
                </span>
              </div>

              <div className="flex justify-between text-gray-700">
                <span>Subtotal:</span>
                <span className="font-mono font-bold">{formatINR(estimate.subtotal)}</span>
              </div>

              {estimate.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-800 font-bold">
                  <span>Discount Concession:</span>
                  <span className="font-mono">-{formatINR(estimate.discount_amount)}</span>
                </div>
              )}

              <div className="flex justify-between font-black text-xs pt-1 border-t border-black">
                <span>ESTIMATED PAYABLE:</span>
                <span className="font-mono">{formatINR(estimate.net_amount)}</span>
              </div>
            </div>

            {/* Footer Note */}
            <div className="text-center pt-2 text-[8px] text-gray-600 border-t border-dashed border-black space-y-0.5">
              <p className="font-bold text-black uppercase">
                Valid for 7 days from issue date.
              </p>
              <p>Prices subject to market chemical revisions.</p>
              <p className="font-bold text-black pt-1">Bring this slip to convert to official bill.</p>
            </div>
          </div>
        </div>

        {/* Modal Footer (No-print) */}
        <div className="p-3.5 bg-white border-t border-slate-200 flex items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
          >
            Close
          </button>

          {onNewSale && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onNewSale();
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-1.5 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Start New Sale</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
