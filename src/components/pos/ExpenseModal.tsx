import React, { useState, useEffect } from 'react';
import {
  X,
  Wallet,
  Coffee,
  Truck,
  Users,
  Package,
  Zap,
  Wrench,
  HelpCircle,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { Expense, ExpenseCategory } from '../../types/database';
import { saveExpense, getTodayExpenses, deleteExpense } from '../../lib/db';
import { formatINR, formatISTDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExpenseLogged?: () => void;
}

const CATEGORIES: { id: ExpenseCategory; label: string; icon: any; color: string }[] = [
  { id: 'TEA_REFRESHMENT', label: 'Tea & Snacks', icon: Coffee, color: 'text-amber-700 bg-amber-50' },
  { id: 'HAMALI_LABOR', label: 'Labor / Hamali', icon: Users, color: 'text-blue-700 bg-blue-50' },
  { id: 'FREIGHT_TRANSPORT', label: 'Transport / Freight', icon: Truck, color: 'text-purple-700 bg-purple-50' },
  { id: 'PACKAGING', label: 'Packaging Bags', icon: Package, color: 'text-emerald-700 bg-emerald-50' },
  { id: 'ELECTRICITY_UTILITY', label: 'Electricity & Bills', icon: Zap, color: 'text-yellow-700 bg-yellow-50' },
  { id: 'REPAIR_MAINTENANCE', label: 'Repairs & Hardware', icon: Wrench, color: 'text-slate-700 bg-slate-100' },
  { id: 'MISC', label: 'Miscellaneous', icon: HelpCircle, color: 'text-rose-700 bg-rose-50' },
];

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  onExpenseLogged,
}) => {
  const { profile } = useAuth();
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('TEA_REFRESHMENT');
  const [paidTo, setPaidTo] = useState('');
  const [notes, setNotes] = useState('');
  const [todayList, setTodayList] = useState<Expense[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadTodayExpenses();
    }
  }, [isOpen]);

  const loadTodayExpenses = async () => {
    try {
      const expenses = await getTodayExpenses();
      setTodayList(expenses);
    } catch (err) {
      console.error('Failed to load expenses:', err);
    }
  };

  if (!isOpen) return null;

  const totalSpentToday = todayList.reduce((sum, item) => sum + item.amount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!num || num <= 0) return;

    setIsSubmitting(true);
    try {
      const catConfig = CATEGORIES.find((c) => c.id === selectedCategory);
      await saveExpense({
        amount: num,
        category: selectedCategory,
        category_label: catConfig?.label || 'General Expense',
        paid_to: paidTo.trim() || null,
        notes: notes.trim() || null,
        recorded_by: profile?.full_name || 'Cashier',
      });

      playBeep(1800, 80);
      triggerHaptic(60);
      setAmount('');
      setPaidTo('');
      setNotes('');
      setSuccessToast(true);
      setTimeout(() => setSuccessToast(false), 2500);

      await loadTodayExpenses();
      if (onExpenseLogged) onExpenseLogged();
    } catch (err) {
      console.error('Error logging expense:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this expense entry from today\'s records?')) {
      await deleteExpense(id);
      await loadTodayExpenses();
      if (onExpenseLogged) onExpenseLogged();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <Wallet className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight">
                Petty Cash & Shop Expenses
              </h3>
              <p className="text-[11px] text-slate-500">Record cash paid out of the counter drawer</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {successToast && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2 text-xs font-bold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Expense logged! Cash drawer calculation has been updated.</span>
            </div>
          )}

          {/* New Expense Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">
                1. Select Expense Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`p-2.5 rounded-2xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0e525b] bg-[#e8f3f4] text-[#0e525b] font-bold shadow-xs'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${cat.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs truncate">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amount & Paid To Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  2. Cash Amount (₹) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-sm">
                    ₹
                  </span>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    placeholder="e.g. 150"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-bold text-base focus:outline-none focus:ring-2 focus:ring-[#0e525b]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Paid To / Recipient
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tea stall, Ramu Hamal"
                  value={paidTo}
                  onChange={(e) => setPaidTo(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-[#0e525b]"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Notes / Purpose (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 10 cups tea for orchard growers + biscuits"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-[#0e525b]"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !amount}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-md shadow-amber-600/20 active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Record Out-of-Drawer Expense</span>
            </button>
          </form>

          {/* Today's Expense Log & Drawer Total */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Today's Logged Expenses</span>
              <span className="text-xs font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                Total: {formatINR(totalSpentToday)}
              </span>
            </div>

            {todayList.length === 0 ? (
              <div className="text-center py-5 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs">
                No petty expenses recorded yet today.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto rounded-2xl border border-slate-100 bg-slate-50/50">
                {todayList.map((item) => (
                  <div key={item.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-slate-100/50 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{item.category_label || item.category}</span>
                        {item.paid_to && (
                          <span className="text-[10px] text-slate-500 font-medium">({item.paid_to})</span>
                        )}
                      </div>
                      {item.notes && <p className="text-[10px] text-slate-500 italic mt-0.5">{item.notes}</p>}
                      <p className="text-[9px] text-slate-400">
                        {formatISTDate(new Date(item.created_at), { hour: '2-digit', minute: '2-digit', hour12: true })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-rose-700">- {formatINR(item.amount)}</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                        title="Delete expense"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>Recorded by: <strong className="text-slate-700">{profile?.full_name || 'Cashier'}</strong></span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-100 transition-all text-xs"
          >
            Done / Close
          </button>
        </div>
      </div>
    </div>
  );
};
