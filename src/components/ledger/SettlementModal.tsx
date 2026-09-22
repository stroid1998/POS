import React, { useState } from 'react';
import { CheckCircle2, X, Wallet, Building, Store } from 'lucide-react';
import { Customer } from '../../types/database';
import { db } from '../../lib/db';
import { formatINR } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

interface SettlementModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
  onSettlementLogged: () => void;
}

export const SettlementModal: React.FC<SettlementModalProps> = ({
  customer,
  isOpen,
  onClose,
  onSettlementLogged,
}) => {
  const { profile } = useAuth();
  const [amount, setAmount] = useState<string>('');
  const [method, setMethod] = useState<'CASH' | 'BANK_TRANSFER' | 'ARHTIYA'>('CASH');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen || !customer) return null;

  const currentBalance = customer.current_balance;
  const settlementNum = parseFloat(amount) || 0;
  const balanceAfter = Math.max(0, currentBalance - settlementNum);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (settlementNum <= 0) return;

    setIsSubmitting(true);
    try {
      // 1. Update customer's current_balance in local Dexie
      await db.customers.update(customer.id, {
        current_balance: balanceAfter,
        updated_at: new Date().toISOString(),
      });

      // 2. Insert into local sync queue or Supabase khata_ledger
      if (isSupabaseConfigured && navigator.onLine) {
        await supabase.from('khata_ledger').insert([
          {
            customer_id: customer.id,
            entry_type: 'CREDIT_PAYMENT',
            amount: settlementNum,
            balance_after: balanceAfter,
            notes: `Settlement via ${method}: ${notes || 'Payment Received'}`,
            recorded_by: profile?.id || null,
          },
        ]);
      }

      playBeep(2000, 100);
      triggerHaptic(60);
      onSettlementLogged();
      onClose();
    } catch (err) {
      console.error('Failed to log settlement:', err);
      alert('Error updating customer balance');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Log Khata Debt Settlement</h3>
            <p className="text-xs text-slate-500">
              {customer.name} ({customer.village})
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Balance Preview Card */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
            <div className="flex justify-between text-slate-600">
              <span>Current Outstanding Udhar:</span>
              <span className="font-mono font-bold text-slate-900">{formatINR(currentBalance)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>Settlement Reduction:</span>
              <span className="font-mono">- {formatINR(settlementNum)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
              <span>Remaining Balance:</span>
              <span className="font-mono text-amber-700">{formatINR(balanceAfter)}</span>
            </div>
          </div>

          {/* Settlement Amount */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Settlement Amount (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2 text-slate-400 font-bold text-base">₹</span>
              <input
                type="number"
                min="1"
                step="any"
                max={currentBalance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
                placeholder="Enter amount paid..."
                required
                className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-2 text-base font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Quick Pay Full Balance */}
          {currentBalance > 0 && (
            <button
              type="button"
              onClick={() => setAmount(currentBalance.toString())}
              className="text-[11px] font-bold text-emerald-700 hover:underline"
            >
              Pay Full Outstanding Balance ({formatINR(currentBalance)})
            </button>
          )}

          {/* Settlement Method Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Settlement Source
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setMethod('CASH')}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 font-semibold transition-colors ${
                  method === 'CASH'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Wallet className="w-4 h-4" />
                <span>Cash</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod('BANK_TRANSFER')}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 font-semibold transition-colors ${
                  method === 'BANK_TRANSFER'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>Bank / UPI</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod('ARHTIYA')}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 font-semibold transition-colors ${
                  method === 'ARHTIYA'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Arhtiya Fruit Agent</span>
              </button>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Notes / Reference (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Parala Mandi Apple lot settlement..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || settlementNum <= 0}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Record Settlement & Reduce Udhar</span>
          </button>
        </form>
      </div>
    </div>
  );
};
