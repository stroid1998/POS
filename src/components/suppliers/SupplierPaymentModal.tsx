import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Building2,
  AlertTriangle,
  Send,
} from 'lucide-react';
import { Supplier } from '../../types/database';
import { db } from '../../lib/db';
import { formatINR } from '../../lib/utils';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface SupplierPaymentModalProps {
  supplier: Supplier | null;
  allSuppliers: Supplier[];
  isOpen: boolean;
  onClose: () => void;
  onPaymentRecorded: (supplier: Supplier, amount: number) => void;
}

type PaymentMode = 'BANK_TRANSFER' | 'UPI' | 'CHEQUE' | 'CASH';

export const SupplierPaymentModal: React.FC<SupplierPaymentModalProps> = ({
  supplier,
  allSuppliers,
  isOpen,
  onClose,
  onPaymentRecorded,
}) => {
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('BANK_TRANSFER');
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [paymentDate, setPaymentDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (supplier) {
      setSelectedSupplierId(supplier.id);
      setAmount(supplier.current_balance > 0 ? supplier.current_balance.toString() : '');
    } else if (allSuppliers.length > 0) {
      setSelectedSupplierId(allSuppliers[0].id);
      setAmount(
        allSuppliers[0].current_balance > 0 ? allSuppliers[0].current_balance.toString() : ''
      );
    }
    setPaymentMode('BANK_TRANSFER');
    setReferenceNo('');
    setNotes('');
    setErrorMsg(null);
  }, [supplier, allSuppliers, isOpen]);

  if (!isOpen) return null;

  const currentSelectedSupplier =
    allSuppliers.find((s) => s.id === selectedSupplierId) || supplier;

  const handleSupplierChange = (suppId: string) => {
    setSelectedSupplierId(suppId);
    const found = allSuppliers.find((s) => s.id === suppId);
    if (found && found.current_balance > 0) {
      setAmount(found.current_balance.toString());
    } else {
      setAmount('');
    }
  };

  const setQuickAmount = (val: number) => {
    setAmount(val.toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!currentSelectedSupplier) {
      setErrorMsg('Please select a distributor.');
      return;
    }

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      setErrorMsg('Please enter a valid payment amount greater than zero.');
      return;
    }

    setIsSaving(true);
    try {
      const newBalance = Math.max(0, currentSelectedSupplier.current_balance - numAmount);
      const updatedSupplier: Supplier = {
        ...currentSelectedSupplier,
        current_balance: newBalance,
      };

      // Persist updated supplier balance to Dexie
      await db.suppliers.put(updatedSupplier);

      // Record transaction payload in sync_queue for immutable ledger history
      const now = new Date().toISOString();
      const payTxId = 'supp-pay-' + Date.now();
      await db.sync_queue.add({
        client_order_id: payTxId,
        endpoint: 'supplier_payment',
        payload: {
          supplier_id: currentSelectedSupplier.id,
          supplier_name: currentSelectedSupplier.name,
          amount: numAmount,
          payment_mode: paymentMode,
          reference_no: referenceNo,
          payment_date: paymentDate,
          notes: notes || 'Settlement to distributor',
          created_at: now,
        },
        status: 'pending',
        retry_count: 0,
        created_at: now,
      });

      playBeep(2200, 150);
      triggerHaptic(60);

      onPaymentRecorded(updatedSupplier, numAmount);
      onClose();
    } catch (err: any) {
      console.error('Failed to record supplier payment:', err);
      setErrorMsg(err.message || 'Error updating distributor balance.');
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-rose-50 via-amber-50/40 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                Record Payment-Out to Distributor
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Settle wholesale payables for Bayer, Syngenta, Dhanuka & C&F Depots
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">{errorMsg}</span>
            </div>
          )}

          {/* 1. Supplier Selector */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Select Agrochemical Distributor *
            </label>
            <select
              value={selectedSupplierId}
              onChange={(e) => handleSupplierChange(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-rose-600 focus:bg-white"
            >
              {allSuppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Owed: {formatINR(s.current_balance)})
                </option>
              ))}
            </select>
          </div>

          {/* Current Outstanding Box */}
          {currentSelectedSupplier && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                  Current Payables Balance
                </span>
                <span className="text-lg font-black font-mono text-amber-900">
                  {formatINR(currentSelectedSupplier.current_balance)}
                </span>
              </div>
              <div className="text-right text-[11px] text-amber-800">
                <span className="font-semibold block">{currentSelectedSupplier.contact_person || 'Depot'}</span>
                <span className="font-mono text-amber-700">{currentSelectedSupplier.phone}</span>
              </div>
            </div>
          )}

          {/* 2. Amount Input & Quick Chips */}
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-800">
              Payment Amount (₹) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-base">₹</span>
              <input
                type="number"
                step="any"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl font-mono font-black text-base text-slate-900 focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-100"
              />
            </div>

            {/* Quick Chips */}
            {currentSelectedSupplier && currentSelectedSupplier.current_balance > 0 && (
              <div className="flex items-center gap-1.5 pt-1 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setQuickAmount(currentSelectedSupplier.current_balance)}
                  className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold rounded-lg text-[10px] transition-colors whitespace-nowrap"
                >
                  Full ({formatINR(currentSelectedSupplier.current_balance)})
                </button>
                {currentSelectedSupplier.current_balance > 50000 && (
                  <button
                    type="button"
                    onClick={() => setQuickAmount(50000)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px] transition-colors whitespace-nowrap"
                  >
                    ₹50,000
                  </button>
                )}
                {currentSelectedSupplier.current_balance > 25000 && (
                  <button
                    type="button"
                    onClick={() => setQuickAmount(25000)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px] transition-colors whitespace-nowrap"
                  >
                    ₹25,000
                  </button>
                )}
                {currentSelectedSupplier.current_balance > 10000 && (
                  <button
                    type="button"
                    onClick={() => setQuickAmount(10000)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px] transition-colors whitespace-nowrap"
                  >
                    ₹10,000
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 3. Payment Mode & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Payment Channel *
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-rose-600"
              >
                <option value="BANK_TRANSFER">Bank Transfer (NEFT/RTGS)</option>
                <option value="UPI">UPI / QR Code</option>
                <option value="CHEQUE">Cheque</option>
                <option value="CASH">Cash</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Settlement Date *
              </label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-rose-600"
              />
            </div>
          </div>

          {/* 4. Reference & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                UTR / Cheque / Ref Number
              </label>
              <input
                type="text"
                placeholder="e.g. UTR-9812401 or CHQ-0021"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-rose-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Narration / Bill Reference
              </label>
              <input
                type="text"
                placeholder="e.g. Cleared Bayer Season bill #89"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-rose-600"
              />
            </div>
          </div>

          {/* Net balance preview after payment */}
          {currentSelectedSupplier && parseFloat(amount) > 0 && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
              <span className="text-slate-600 font-medium">Balance Remaining After Payment:</span>
              <span className="font-mono font-black text-slate-900">
                {formatINR(Math.max(0, currentSelectedSupplier.current_balance - (parseFloat(amount) || 0)))}
              </span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center gap-2 shadow-md shadow-rose-700/20 active:scale-95 transition-all disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSaving ? 'Processing...' : 'Record Payment Out'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
