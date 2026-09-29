import React, { useState } from 'react';
import { X, CheckCircle2, User, IndianRupee, FileText, MapPin, Check } from 'lucide-react';
import { useDeliveryStore } from '../../store/useDeliveryStore';
import { formatINR } from '../../lib/utils';

export const ProofOfDeliveryModal: React.FC = () => {
  const { activeStopForPOD, closePODModal, recordProofOfDelivery } = useDeliveryStore();

  const [recipientName, setRecipientName] = useState<string>('');
  const [cashCollected, setCashCollected] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [signatureVerified, setSignatureVerified] = useState<boolean>(true);

  if (!activeStopForPOD) return null;

  const { runId, stop } = activeStopForPOD;

  // Initialize defaults on open if blank
  if (!recipientName && stop.customerName) {
    setRecipientName(`${stop.customerName} (Self)`);
    if (stop.paymentMode === 'CASH') {
      setCashCollected(stop.totalAmount);
    }
  }

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim()) {
      alert('Please enter recipient name.');
      return;
    }

    recordProofOfDelivery(
      runId,
      stop.id,
      recipientName.trim(),
      notes.trim() || undefined,
      stop.paymentMode === 'CASH' ? cashCollected : undefined
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-emerald-700 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">Record Proof of Delivery (POD)</h2>
              <p className="text-xs text-emerald-100">Stop #{stop.sequence} • {stop.village}</p>
            </div>
          </div>
          <button
            onClick={closePODModal}
            className="text-emerald-200 hover:text-white p-2 rounded-xl hover:bg-emerald-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleConfirm} className="p-6 space-y-4">
          {/* Order Details Summary Card */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">{stop.customerName}</span>
              <span className="text-[11px] font-mono text-slate-500">{stop.customerPhone}</span>
            </div>
            <div className="flex items-center text-xs text-slate-600 gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{stop.deliveryAddress || stop.village}</span>
            </div>
            <div className="text-xs text-slate-500 font-medium pt-1 border-t border-slate-200/80">
              <span className="font-bold text-slate-700">Cargo:</span> {stop.itemsSummary || 'Agri inputs & sprays'}
            </div>
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="font-bold text-slate-600">Total Value:</span>
              <span className="font-black text-slate-900 font-mono">{formatINR(stop.totalAmount)}</span>
            </div>
          </div>

          {/* Recipient Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Received By (Name / Relation) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g. Rajinder Singha (Self) or Orchard Manager"
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                required
              />
            </div>
          </div>

          {/* COD Cash Collection (if Cash Mode) */}
          {stop.paymentMode === 'CASH' && (
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-2">
              <label className="block text-xs font-bold text-amber-900">
                Cash on Delivery (COD) Collected
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 absolute left-3 top-2.5 text-amber-600" />
                <input
                  type="number"
                  min="0"
                  value={cashCollected}
                  onChange={(e) => setCashCollected(parseFloat(e.target.value) || 0)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-amber-300 rounded-lg text-xs font-mono font-bold text-amber-950 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>
              <p className="text-[11px] text-amber-700">
                Amount to be remitted to cashier upon return to Theog headquarter.
              </p>
            </div>
          )}

          {/* Digital Signature Confirmation Checkbox */}
          <div className="flex items-center space-x-2.5 pt-1">
            <button
              type="button"
              onClick={() => setSignatureVerified(!signatureVerified)}
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                signatureVerified
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-slate-300'
              }`}
            >
              {signatureVerified && <Check className="w-3.5 h-3.5" />}
            </button>
            <label
              onClick={() => setSignatureVerified(!signatureVerified)}
              className="text-xs font-medium text-slate-700 cursor-pointer select-none"
            >
              Handset digital signature / physical gate receipt confirmed
            </label>
          </div>

          {/* Delivery Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Notes / Remarks</label>
            <div className="relative">
              <FileText className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Left at cold storage gate, bags in good condition"
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={closePODModal}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition active:scale-98 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Confirm Delivery
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
