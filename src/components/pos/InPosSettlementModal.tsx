import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowDownLeft,
  Search,
  CheckCircle2,
  Printer,
  Share2,
  Banknote,
  QrCode,
} from 'lucide-react';
import { searchLocalCustomers, recordKhataSettlement } from '../../lib/db';
import { Customer, PaymentMode } from '../../types/database';
import { formatINR, formatISTDate } from '../../lib/utils';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { useAuth } from '../../context/AuthContext';

interface InPosSettlementModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCustomer?: Customer | null;
}

export const InPosSettlementModal: React.FC<InPosSettlementModalProps> = ({
  isOpen,
  onClose,
  initialCustomer,
}) => {
  const { user, profile } = useAuth();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(initialCustomer || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('CASH');
  const [notes, setNotes] = useState('Khata payment received at counter');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Success receipt state
  const [settledData, setSettledData] = useState<{
    customer: Customer;
    amount: number;
    mode: PaymentMode;
    newBalance: number;
    prevBalance: number;
    date: string;
  } | null>(null);

  useEffect(() => {
    if (initialCustomer) {
      setSelectedCustomer(initialCustomer);
    }
  }, [initialCustomer, isOpen]);

  useEffect(() => {
    if (isOpen && !selectedCustomer) {
      searchLocalCustomers(searchQuery).then(setSearchResults);
    }
  }, [isOpen, searchQuery, selectedCustomer]);

  if (!isOpen) return null;

  const handleSelectCustomer = (cust: Customer) => {
    setSelectedCustomer(cust);
    setSearchQuery('');
  };

  const handleReset = () => {
    setSelectedCustomer(null);
    setAmount('');
    setSettledData(null);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedCustomer) {
      setError('Please select an orchardist account');
      return;
    }

    const payAmount = parseFloat(amount);
    if (isNaN(payAmount) || payAmount <= 0) {
      setError('Please enter a valid payment amount (greater than ₹0)');
      return;
    }

    setIsSubmitting(true);
    try {
      const prevBal = selectedCustomer.current_balance || 0;
      const res = await recordKhataSettlement(
        selectedCustomer.id,
        payAmount,
        paymentMode,
        notes,
        user?.id || profile?.id || null
      );

      playBeep(2200, 200);
      triggerHaptic(80);

      setSettledData({
        customer: res.customer,
        amount: payAmount,
        mode: paymentMode,
        newBalance: res.newBalance,
        prevBalance: prevBal,
        date: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error('Error settling Khata payment:', err);
      setError(err?.message || 'Failed to process payment settlement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppReceipt = () => {
    if (!settledData) return;
    const { customer, amount, mode, newBalance, prevBalance, date } = settledData;
    const phone = customer.phone ? customer.phone.replace(/\D/g, '') : '';
    const cleanPhone = phone.length === 10 ? `91${phone}` : phone;

    let text = `*KANWAR ENTERPRISES - Theog*\n`;
    text += `*KHATA PAYMENT RECEIPT*\n`;
    text += `Date: ${formatISTDate(date)}\n`;
    text += `-------------------------------------------\n`;
    text += `Customer: *${customer.name}* (${customer.village})\n`;
    text += `Amount Received: *${formatINR(amount)}*\n`;
    text += `Payment Mode: *${mode}*\n`;
    text += `Previous Balance: ${formatINR(prevBalance)}\n`;
    text += `*Remaining Balance: ${formatINR(newBalance)}*\n`;
    text += `-------------------------------------------\n`;
    text += `_Thank you for your prompt payment!_ 🍏\n`;

    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-emerald-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">Receive Khata Payment</h3>
              <p className="text-[11px] text-emerald-800">Orchardist credit ledger settlement</p>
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
        {settledData ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h4 className="font-extrabold text-slate-900 text-base">Payment Recorded Successfully</h4>
              <p className="text-xs text-slate-500 mt-1">
                Received <strong className="text-emerald-700 font-mono text-sm">{formatINR(settledData.amount)}</strong> from{' '}
                <strong>{settledData.customer.name}</strong>
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Previous Udhar Balance:</span>
                <span className="font-mono">{formatINR(settledData.prevBalance)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Payment Received ({settledData.mode}):</span>
                <span className="font-mono">-{formatINR(settledData.amount)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-slate-900 text-sm">
                <span>New Outstanding Balance:</span>
                <span className="font-mono text-amber-700">{formatINR(settledData.newBalance)}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handleWhatsAppReceipt}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>WhatsApp Receipt</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              Collect Another Payment
            </button>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs overflow-y-auto">
            {error && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-semibold text-[11px]">
                {error}
              </div>
            )}

            {/* Customer Selector / Selected Banner */}
            {selectedCustomer ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-emerald-200 text-emerald-900 font-black text-sm flex items-center justify-center">
                    {selectedCustomer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{selectedCustomer.name}</h4>
                    <p className="text-[11px] text-slate-500">
                      {selectedCustomer.village} • {selectedCustomer.phone}
                    </p>
                    <p className="text-[11px] text-amber-800 font-bold font-mono mt-0.5">
                      Current Udhar: {formatINR(selectedCustomer.current_balance)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline p-1"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                  Select Customer for Khata Settlement *
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by name, phone or village..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div className="max-h-36 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                  {searchResults.length === 0 ? (
                    <p className="p-3 text-center text-slate-400 text-[11px]">No matching accounts</p>
                  ) : (
                    searchResults.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => handleSelectCustomer(c)}
                        className="p-2.5 hover:bg-emerald-50 cursor-pointer flex items-center justify-between transition-colors"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{c.name}</p>
                          <p className="text-[10px] text-slate-500">{c.village} • {c.phone}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold text-amber-700">{formatINR(c.current_balance)}</p>
                          <p className="text-[9px] text-slate-400">Bal</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Payment Amount */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Payment Amount Received (₹) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-base">₹</span>
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-8 pr-4 py-2.5 text-lg font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                />
              </div>

              {/* Quick settlement buttons */}
              {selectedCustomer && selectedCustomer.current_balance > 0 && (
                <div className="flex gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setAmount(selectedCustomer.current_balance.toString())}
                    className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                  >
                    Full Balance ({formatINR(selectedCustomer.current_balance)})
                  </button>
                  {selectedCustomer.current_balance >= 5000 && (
                    <button
                      type="button"
                      onClick={() => setAmount('5000')}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      ₹5,000
                    </button>
                  )}
                  {selectedCustomer.current_balance >= 10000 && (
                    <button
                      type="button"
                      onClick={() => setAmount('10000')}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      ₹10,000
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Payment Mode */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Payment Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMode('CASH')}
                  className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    paymentMode === 'CASH'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Cash</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('UPI')}
                  className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    paymentMode === 'UPI'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>UPI / Soundbox</span>
                </button>
              </div>
            </div>

            {/* Notes / Reference */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Reference / Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Paid in cash at counter / GPay ref"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
              />
            </div>

            {/* Submit button */}
            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !selectedCustomer || !amount}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold shadow-md shadow-emerald-700/20 flex items-center justify-center gap-1.5 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Recording...' : 'Record Payment'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
