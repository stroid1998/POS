import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  X,
  Tag,
  ArrowDownLeft,
  RotateCcw,
  ShoppingBag,
  ArrowUpRight,
  FileMinus,
  Wallet,
  ShieldAlert,
} from 'lucide-react';

interface TransactionHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRecentSales?: () => void;
  onOpenShiftClose?: () => void;
  onOpenPaymentIn?: () => void;
  onOpenSaleReturn?: () => void;
  onOpenExpense?: () => void;
  onOpenGstReport?: () => void;
  onOpenExpiryWatch?: () => void;
}

export const TransactionHubModal: React.FC<TransactionHubModalProps> = ({
  isOpen,
  onClose,
  onOpenRecentSales,
  onOpenShiftClose,
  onOpenPaymentIn,
  onOpenSaleReturn,
  onOpenExpense,
  onOpenGstReport,
  onOpenExpiryWatch,
}) => {
  const navigate = useNavigate();
  const { role } = useAuth();

  if (!isOpen) return null;

  const handleAction = (route?: string, customAction?: () => void) => {
    onClose();
    if (customAction) {
      customAction();
    } else if (route) {
      navigate(route);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl z-10 space-y-5 animate-in zoom-in-95 duration-200 border border-slate-100">
        <div className="text-center">
          <h3 className="font-extrabold text-base text-slate-900">Transactions Hub</h3>
          <p className="text-[11px] text-slate-500">Quick transactional hub & entries</p>
        </div>

        {/* Section 1: Sales Transactions */}
        <div className="space-y-2">
          <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Sales Transactions
          </h4>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleAction('/pos')}
              className="p-3 bg-[#f0f5f7] hover:bg-[#e8f3f4] rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors border border-slate-100"
            >
              <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#0e525b]">
                <Tag className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-800">Sale</span>
            </button>

            <button
              type="button"
              onClick={() => handleAction(onOpenPaymentIn ? undefined : '/ledger', onOpenPaymentIn)}
              className="p-3 bg-[#f0f5f7] hover:bg-[#e8f3f4] rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors border border-slate-100"
            >
              <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-emerald-700">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-800">Payment In</span>
            </button>

            <button
              type="button"
              onClick={() => handleAction(undefined, onOpenSaleReturn || onOpenRecentSales)}
              className="p-3 bg-[#f0f5f7] hover:bg-[#e8f3f4] rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors border border-slate-100"
            >
              <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-amber-700">
                <RotateCcw className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-800">Sale Return</span>
            </button>
          </div>
        </div>

        {/* Section 2: Purchase Transactions (Manager & Owner only) */}
        {role !== 'staff' && (
          <div className="space-y-2">
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Purchase Transactions
            </h4>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleAction('/purchases')}
                className="p-3 bg-[#f0f5f7] hover:bg-[#e8f3f4] rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors border border-slate-100"
              >
                <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-blue-700">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-800">Purchase</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('/suppliers')}
                className="p-3 bg-[#f0f5f7] hover:bg-[#e8f3f4] rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors border border-slate-100"
              >
                <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-rose-700">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-800">Payment-Out</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('/purchases')}
                className="p-3 bg-[#f0f5f7] hover:bg-[#e8f3f4] rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors border border-slate-100"
              >
                <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-purple-700">
                  <FileMinus className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-800">Dr. Note</span>
              </button>
            </div>
          </div>
        )}

        {/* Section 3: Petty Cash, Shifts & Compliance */}
        <div className="space-y-2">
          <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Petty Cash, Expiry & Compliance
          </h4>
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleAction(undefined, onOpenExpense)}
              className="p-2.5 bg-[#f0f5f7] hover:bg-[#e8f3f4] rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors border border-slate-100"
            >
              <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center text-amber-600 font-extrabold text-sm">
                ₹
              </div>
              <span className="text-[10px] font-bold text-slate-800">Expense</span>
            </button>

            <button
              type="button"
              onClick={() => handleAction(undefined, onOpenShiftClose)}
              className="p-2.5 bg-[#f0f5f7] hover:bg-[#e8f3f4] rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors border border-slate-100"
            >
              <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center text-slate-700">
                <Wallet className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-800">Shift Close</span>
            </button>

            <button
              type="button"
              onClick={() => handleAction(undefined, onOpenExpiryWatch)}
              className="p-2.5 bg-rose-50 hover:bg-rose-100 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors border border-rose-200"
              title="Inspect expiring pesticide & chemical batches"
            >
              <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center text-rose-600">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-rose-800">Expiry Watch</span>
            </button>

            <button
              type="button"
              onClick={() => handleAction(undefined, onOpenGstReport)}
              className="p-2.5 bg-[#f0f5f7] hover:bg-[#e8f3f4] rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors border border-slate-100"
            >
              <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#0e525b]">
                <FileMinus className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-800">GST Report</span>
            </button>
          </div>
        </div>

        {/* Close Button matching circular X in Screen 5 */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-12 h-12 rounded-full bg-white shadow-md border border-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900 active:scale-95 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
