import React, { useState } from 'react';
import { Account, AccountType } from '../../types/database';
import { X, BookOpen, Check, AlertCircle } from 'lucide-react';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Account, 'id' | 'created_at'>) => Promise<void>;
}

const ACCOUNT_TYPES: Array<{ type: AccountType; label: string; desc: string }> = [
  { type: 'ASSET', label: 'Asset (1000s)', desc: 'Cash, bank, customer receivables, inventory' },
  { type: 'LIABILITY', label: 'Liability (2000s)', desc: 'Supplier payables, GST tax liability, loans' },
  { type: 'EQUITY', label: 'Equity (3000s)', desc: 'Owner capital, retained earnings' },
  { type: 'REVENUE', label: 'Revenue (4000s)', desc: 'Pesticide sales, spray services, fertilizer revenue' },
  { type: 'EXPENSE', label: 'Expense (5000s)', desc: 'Freight, store rent, wages, electricity, tea' },
];

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose, onSave }) => {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('EXPENSE');
  const [balance, setBalance] = useState<number | ''>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      setError('Please provide both account code and account name.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onSave({
        code: code.trim(),
        name: name.trim(),
        type,
        balance: balance ? Number(balance) : 0,
        is_active: true,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create ledger account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-600/30 text-emerald-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Add Ledger Account</h3>
              <p className="text-xs text-slate-400">Define Chart of Accounts entry</p>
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
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Account Code & Name */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Account Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 5060"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 text-sm font-bold rounded-lg border border-slate-200 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Account Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Orchard Cold Storage Charges"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Account Type */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Account Classification</label>
            <div className="space-y-1.5">
              {ACCOUNT_TYPES.map((t) => (
                <button
                  type="button"
                  key={t.type}
                  onClick={() => setType(t.type)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors flex items-center justify-between ${
                    type === t.type
                      ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="font-bold">{t.label}</p>
                    <p className="text-[11px] text-slate-400 font-normal">{t.desc}</p>
                  </div>
                  {type === t.type && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Opening Balance */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Opening Balance (₹)</label>
            <input
              type="number"
              value={balance}
              onChange={(e) => setBalance(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-black rounded-lg border border-slate-200 focus:border-emerald-500"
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
              className="w-full sm:w-auto px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
