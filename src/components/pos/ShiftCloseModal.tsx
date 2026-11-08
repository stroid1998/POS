import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTenant } from '../../context/TenantContext';
import { formatINR, formatISTDate } from '../../lib/utils';
import {
  X,
  DollarSign,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Share2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface ShiftCloseModalProps {
  isOpen: boolean;
  onClose: () => void;
  expectedSystemCash?: number;
  expectedUpiTotal?: number;
  expectedKhataTotal?: number;
  totalOrdersCount?: number;
}

export const ShiftCloseModal: React.FC<ShiftCloseModalProps> = ({
  isOpen,
  onClose,
  expectedSystemCash = 14250,
  expectedUpiTotal = 8600,
  expectedKhataTotal = 12400,
  totalOrdersCount = 28,
}) => {
  const { profile } = useAuth();
  const { tenant } = useTenant();

  // Cash Denominations
  const [denominations, setDenominations] = useState<{ [denom: number]: number }>({
    500: 0,
    200: 0,
    100: 0,
    50: 0,
    20: 0,
    10: 0,
  });

  const [notes, setNotes] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  // Calculate physical cash counted
  const countedCash = Object.entries(denominations).reduce(
    (sum, [denom, count]) => sum + Number(denom) * (Number(count) || 0),
    0
  );

  const variance = countedCash - expectedSystemCash;
  const isMatch = Math.abs(variance) === 0;

  const handleDenomChange = (denom: number, val: string) => {
    const num = Math.max(0, parseInt(val, 10) || 0);
    setDenominations((prev) => ({ ...prev, [denom]: num }));
  };

  const handlePrintZReport = () => {
    window.print();
  };

  const handleSendWhatsAppSummary = () => {
    const ownerPhone = tenant.store_settings.phone || '918219740484';
    let text = `📊 *DAY-END SHIFT CLOSING (Z-REPORT)*\n`;
    text += `*Store:* ${tenant.business_name}\n`;
    text += `*Cashier:* ${profile?.full_name || 'Staff'}\n`;
    text += `*Date:* ${formatISTDate(new Date())}\n`;
    text += `───────────────────\n`;
    text += `*Total Bills Minted:* ${totalOrdersCount}\n`;
    text += `*Expected System Cash:* ${formatINR(expectedSystemCash)}\n`;
    text += `*Physical Counted Cash:* ${formatINR(countedCash)}\n`;
    text += `*Cash Variance:* ${variance >= 0 ? '+' : ''}${formatINR(variance)} ${isMatch ? '✅ MATCH' : '⚠️ MISMATCH'}\n`;
    text += `*UPI Total:* ${formatINR(expectedUpiTotal)}\n`;
    text += `*Khata Credit Total:* ${formatINR(expectedKhataTotal)}\n`;
    if (notes) {
      text += `*Shift Notes:* ${notes}\n`;
    }
    text += `───────────────────\n`;
    text += `Verified via DukaanHQ POS`;

    window.open(`https://wa.me/${ownerPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">Cash Drawer & Shift Close</h3>
              <p className="text-[11px] text-slate-400">
                End-of-day register tally & Z-Report reconciliation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">System Cash</span>
              <span className="text-sm font-black text-slate-900 mt-0.5 block">{formatINR(expectedSystemCash)}</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Digital UPI</span>
              <span className="text-sm font-black text-slate-900 mt-0.5 block">{formatINR(expectedUpiTotal)}</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Khata Credit</span>
              <span className="text-sm font-black text-slate-900 mt-0.5 block">{formatINR(expectedKhataTotal)}</span>
            </div>
          </div>

          {/* Denominations Counter */}
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-3">
            <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>Physical Cash Denomination Count</span>
            </h4>

            <div className="grid grid-cols-2 gap-2.5">
              {[500, 200, 100, 50, 20, 10].map((denom) => (
                <div key={denom} className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200">
                  <span className="w-12 font-mono font-bold text-slate-700 text-xs">₹{denom} ×</span>
                  <Input
                    type="number"
                    min="0"
                    value={denominations[denom] || ''}
                    placeholder="0"
                    onChange={(e) => handleDenomChange(denom, e.target.value)}
                    className="h-8 text-xs font-mono font-bold text-right"
                  />
                  <span className="w-16 font-mono font-semibold text-slate-500 text-[11px] text-right">
                    = ₹{(denom * (denominations[denom] || 0)).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Variance Box */}
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between transition-colors ${
              isMatch
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : variance < 0
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider block">Physical Count vs. System</span>
              <span className="text-base font-black">Counted: {formatINR(countedCash)}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider block">Cash Variance</span>
              <span className="text-base font-black flex items-center gap-1 justify-end">
                {isMatch ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                )}
                <span>{variance >= 0 ? '+' : ''}{formatINR(variance)}</span>
              </span>
            </div>
          </div>

          {/* Shift Notes */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600">Shift Handover Notes (Optional)</label>
            <Input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. ₹500 kept in drawer as tomorrow's petty change..."
              className="text-xs"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrintZReport}
            className="text-xs font-bold gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Z-Report</span>
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSendWhatsAppSummary}
              className="text-xs font-bold gap-1.5 border-emerald-500/40 text-emerald-800 hover:bg-emerald-50"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>WhatsApp Summary</span>
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                setIsSubmitted(true);
                setTimeout(() => {
                  onClose();
                }, 800);
              }}
              className="bg-slate-900 text-white text-xs font-bold"
            >
              {isSubmitted ? 'Shift Closed!' : 'Close & Lock Shift'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
