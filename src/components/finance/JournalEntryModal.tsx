import React, { useState } from 'react';
import { Account } from '../../types/database';
import { X, FileText, IndianRupee, Calendar, Check, AlertCircle } from 'lucide-react';

interface JournalEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: Account[];
  onSave: (data: {
    date: string;
    debitAccountId: string;
    creditAccountId: string;
    amount: number;
    description: string;
    referenceType?: string;
    referenceId?: string;
  }) => Promise<void>;
}

export const JournalEntryModal: React.FC<JournalEntryModalProps> = ({
  isOpen,
  onClose,
  accounts,
  onSave,
}) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [debitAccountId, setDebitAccountId] = useState(accounts[0]?.id || '');
  const [creditAccountId, setCreditAccountId] = useState(accounts[1]?.id || '');
  const [amount, setAmount] = useState<number | ''>(5000);
  const [description, setDescription] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setError('Voucher amount must be greater than zero.');
      return;
    }
    if (!debitAccountId || !creditAccountId) {
      setError('Please select both debit and credit accounts.');
      return;
    }
    if (debitAccountId === creditAccountId) {
      setError('Debit and Credit cannot be posted to the same account.');
      return;
    }
    if (!description.trim()) {
      setError('Please provide a narration/description for this voucher.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onSave({
        date,
        debitAccountId,
        creditAccountId,
        amount: Number(amount),
        description: description.trim(),
        referenceType: 'MANUAL_JOURNAL_VOUCHER',
        referenceId: referenceId.trim() || undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to post journal entry.');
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
              <h3 className="font-bold text-base sm:text-lg">Record Journal Voucher</h3>
              <p className="text-xs text-slate-400">Post balanced double-entry accounting transactions</p>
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

          {/* Date & Ref */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Voucher Date</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reference / Cheque No.</label>
              <input
                type="text"
                placeholder="e.g. CHQ-9812 / UPI-4912"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
              />
            </div>
          </div>

          {/* Debit Account */}
          <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/70 space-y-1">
            <label className="block text-xs font-bold text-emerald-900">
              Debit Account (Dr.) <span className="text-rose-500">*</span>
            </label>
            <select
              value={debitAccountId}
              onChange={(e) => setDebitAccountId(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-emerald-300 bg-white font-bold text-slate-900 focus:border-emerald-500"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  [{a.code}] {a.name} ({a.type})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-emerald-700">Assets/Expenses increase, Liabilities decrease.</p>
          </div>

          {/* Credit Account */}
          <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200/70 space-y-1">
            <label className="block text-xs font-bold text-amber-900">
              Credit Account (Cr.) <span className="text-rose-500">*</span>
            </label>
            <select
              value={creditAccountId}
              onChange={(e) => setCreditAccountId(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-amber-300 bg-white font-bold text-slate-900 focus:border-emerald-500"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  [{a.code}] {a.name} ({a.type})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-amber-700">Liabilities/Revenue increase, Assets decrease.</p>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Transaction Amount (₹) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="number"
                min="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2 text-base font-black text-slate-900 rounded-lg border border-slate-200 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Narration */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Narration / Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              placeholder="e.g. Paid cash from drawer for apple crate freight charges"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              <span>{isSubmitting ? 'Posting...' : 'Post Voucher'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
