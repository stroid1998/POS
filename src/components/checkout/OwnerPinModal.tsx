import React, { useState } from 'react';
import { ShieldAlert, KeyRound, X, CheckCircle2 } from 'lucide-react';
import { Customer } from '../../types/database';
import { formatINR } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { verifyOwnerMasterPin } from '../../services/ownerPinService';

interface OwnerPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthorized: () => void;
  title?: string;
  description?: string;
  customer?: Customer;
  billAmount?: number;
  productName?: string;
  intendedPrice?: number;
  minPrice?: number;
}

export const OwnerPinModal: React.FC<OwnerPinModalProps> = ({
  isOpen,
  onClose,
  onAuthorized,
  title = 'Authorization Required',
  description,
  customer,
  billAmount,
  productName,
  intendedPrice,
  minPrice,
}) => {
  const { role } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  if (!isOpen) return null;

  const isRateLimited = lockedUntil !== null && Date.now() < lockedUntil;

  const handleClose = () => {
    setPin('');
    setError(null);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isRateLimited) {
      const waitSec = Math.ceil((lockedUntil! - Date.now()) / 1000);
      setError(`Too many failed attempts. Locked for ${waitSec}s.`);
      return;
    }

    if (verifyOwnerMasterPin(pin)) {
      setFailedAttempts(0);
      setPin('');
      onAuthorized();
      handleClose();
    } else {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      setPin('');

      if (nextAttempts >= 5) {
        const lockoutTime = Date.now() + 60 * 1000; // 60s lockout after 5 fails
        setLockedUntil(lockoutTime);
        setError('5 incorrect attempts. Terminal locked for 60 seconds.');
      } else {
        setError(`Incorrect Owner PIN (${5 - nextAttempts} attempts remaining).`);
      }
    }
  };

  const isCreditLimitExceeded = Boolean(customer && billAmount !== undefined);
  const isPriceFloorBreached = Boolean(productName && intendedPrice !== undefined);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-amber-50 border-b border-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 text-amber-600" />
            <span>{title}</span>
          </div>
          <button onClick={handleClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Details */}
        <div className="p-5 space-y-4">
          {/* Case 1: Credit Limit Override */}
          {isCreditLimitExceeded && customer && billAmount !== undefined && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
              <div className="flex justify-between font-bold text-slate-800">
                <span>Customer:</span>
                <span>{customer.name} ({customer.village})</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Current Udhar:</span>
                <span className="font-mono">{formatINR(customer.current_balance)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Credit Limit:</span>
                <span className="font-mono">{formatINR(customer.credit_limit)}</span>
              </div>
              <div className="flex justify-between font-bold text-rose-600 pt-1 border-t border-slate-200">
                <span>Excess Requested:</span>
                <span className="font-mono">
                  {formatINR(customer.current_balance + billAmount - customer.credit_limit)}
                </span>
              </div>
            </div>
          )}

          {/* Case 2: Price Floor (MSP) Breached */}
          {isPriceFloorBreached && productName && intendedPrice !== undefined && (
            <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl space-y-1.5 text-xs">
              <div className="flex justify-between font-bold text-slate-900">
                <span>Item:</span>
                <span>{productName}</span>
              </div>
              {minPrice !== undefined && (
                <div className="flex justify-between text-slate-600">
                  <span>Minimum Floor (MSP):</span>
                  <span className="font-mono font-bold text-slate-800">{formatINR(minPrice)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-rose-700 pt-1 border-t border-rose-200">
                <span>Attempted Sale Rate:</span>
                <span className="font-mono text-sm font-black">{formatINR(intendedPrice)}</span>
              </div>
            </div>
          )}

          <p className="text-xs text-slate-600">
            {description ||
              (isPriceFloorBreached
                ? 'Selling below Minimum Floor Price requires Owner PIN authorization to prevent loss of margin.'
                : "This bill exceeds the customer's sanctioned seasonal limit. Enter Owner PIN to authorize.")}
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                maxLength={6}
                autoFocus
                placeholder="Enter Owner PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-sm font-mono tracking-widest text-center font-bold focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            {error && <p className="text-xs text-rose-600 font-semibold text-center">{error}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-700/20 flex items-center justify-center gap-1.5 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Authorize Override</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
