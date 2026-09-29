import React, { useState } from 'react';
import { Customer, LoyaltyPointTransactionType, LoyaltyPoint } from '../../types/database';
import { X, Award, PlusCircle, MinusCircle, RefreshCw, AlertCircle } from 'lucide-react';

interface LoyaltyAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  currentPoints: number;
  onConfirm: (data: Omit<LoyaltyPoint, 'id' | 'created_at'>) => Promise<void>;
}

export const LoyaltyAdjustmentModal: React.FC<LoyaltyAdjustmentModalProps> = ({
  isOpen,
  onClose,
  customer,
  currentPoints,
  onConfirm,
}) => {
  const [transactionType, setTransactionType] = useState<LoyaltyPointTransactionType>('EARNED');
  const [points, setPoints] = useState<number | ''>(100);
  const [reason, setReason] = useState('Parala Mandi fruit settlement bonus');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !customer) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!points || Number(points) <= 0) {
      setError('Points amount must be greater than zero.');
      return;
    }
    if (!reason.trim()) {
      setError('Please provide a reason or voucher note.');
      return;
    }

    if (transactionType === 'REDEEMED' && Number(points) > currentPoints) {
      setError(`Cannot redeem ${points} points. Customer only has ${currentPoints} points available.`);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onConfirm({
        customer_id: customer.id,
        points: Number(points),
        transaction_type: transactionType,
        reason: reason.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to update loyalty balance.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-emerald-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-900 text-emerald-200">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Adjust Grower Loyalty Points</h3>
              <p className="text-xs text-emerald-100">Reward seasonal loyalty or record points redemption</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-900 transition-colors"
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

          {/* Customer Summary */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-0.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm">{customer.name}</span>
              <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                {currentPoints} Pts Available
              </span>
            </div>
            <p className="text-xs text-slate-500">
              📞 +91 {customer.phone} • 📍 {customer.village}
            </p>
          </div>

          {/* Action Choice */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Adjustment Type</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTransactionType('EARNED')}
                className={`py-2 px-1 text-center rounded-lg border text-xs font-bold flex flex-col items-center gap-1 transition-colors ${
                  transactionType === 'EARNED'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <PlusCircle className="w-4 h-4 text-emerald-600" />
                <span>Award Points</span>
              </button>

              <button
                type="button"
                onClick={() => setTransactionType('REDEEMED')}
                className={`py-2 px-1 text-center rounded-lg border text-xs font-bold flex flex-col items-center gap-1 transition-colors ${
                  transactionType === 'REDEEMED'
                    ? 'border-amber-600 bg-amber-50 text-amber-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <MinusCircle className="w-4 h-4 text-amber-600" />
                <span>Redeem Points</span>
              </button>

              <button
                type="button"
                onClick={() => setTransactionType('ADJUSTED')}
                className={`py-2 px-1 text-center rounded-lg border text-xs font-bold flex flex-col items-center gap-1 transition-colors ${
                  transactionType === 'ADJUSTED'
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <RefreshCw className="w-4 h-4 text-blue-600" />
                <span>Manual Fix</span>
              </button>
            </div>
          </div>

          {/* Points Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Points to {transactionType === 'EARNED' ? 'Award' : transactionType === 'REDEEMED' ? 'Redeem' : 'Adjust'}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              required
              value={points}
              onChange={(e) => setPoints(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-black text-slate-900 rounded-lg border border-slate-200 focus:border-emerald-500"
            />
          </div>

          {/* Reason */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Reason / Voucher Reference <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              placeholder="e.g. Cleared harvest khata on time / Redeemed for secateurs pruning shear"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2.5 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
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
              {isSubmitting ? 'Updating...' : 'Confirm Points'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
