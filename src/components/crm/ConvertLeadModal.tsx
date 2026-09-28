import React, { useState } from 'react';
import { Lead } from '../../types/database';
import { X, UserCheck, IndianRupee, ShieldCheck, Store, MapPin } from 'lucide-react';

interface ConvertLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  onConfirm: (
    lead: Lead,
    overrides: { credit_limit: number; credit_markup_percent: number; mandi_name: string }
  ) => Promise<void>;
}

const MANDIS = [
  'Bhattakuffar (Dhali) Mandi, Shimla',
  'Parala Mandi, Theog',
  'Solan Mandi',
  'Rohru Mandi',
  'Azadpur Mandi, Delhi',
  'Direct Orchard Sale',
];

export const ConvertLeadModal: React.FC<ConvertLeadModalProps> = ({
  isOpen,
  onClose,
  lead,
  onConfirm,
}) => {
  const [creditLimit, setCreditLimit] = useState<number>(50000);
  const [creditMarkupPercent, setCreditMarkupPercent] = useState<number>(15);
  const [mandiName, setMandiName] = useState<string>('Parala Mandi, Theog');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !lead) return null;

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await onConfirm(lead, {
        credit_limit: Number(creditLimit) || 0,
        credit_markup_percent: Number(creditMarkupPercent) || 0,
        mandi_name: mandiName,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to convert lead to Khata customer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-4 bg-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-800 text-emerald-200">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Convert Lead to Khata Customer</h3>
              <p className="text-xs text-emerald-100">Activate retail khata, credit terms, and POS access</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleConvert} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Lead Summary Info */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Grower Profile</span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                Verified Phone
              </span>
            </div>
            <p className="font-bold text-slate-900 text-base">{lead.name}</p>
            <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1 pt-1">
              <span>📞 +91 {lead.phone}</span>
              <span>📍 {lead.village || 'Theog'}</span>
              {lead.orchard_name && <span>🏡 {lead.orchard_name}</span>}
              {lead.land_size_acres ? <span>🌱 {lead.land_size_acres} Acres</span> : null}
            </div>
          </div>

          {/* Credit Limit Setting */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Initial Khata Credit Limit (₹) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="number"
                step="5000"
                min="0"
                required
                value={creditLimit}
                onChange={(e) => setCreditLimit(Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-bold text-slate-900"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Maximum credit allowed for pesticide/fertilizer purchases.</p>
          </div>

          {/* Tier / Credit Markup % */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Grower Credit Tier Markup (%) <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[10, 15, 20, 22].map((tier) => (
                <button
                  type="button"
                  key={tier}
                  onClick={() => setCreditMarkupPercent(tier)}
                  className={`py-2 px-1 text-center rounded-lg border text-xs font-bold transition-all ${
                    creditMarkupPercent === tier
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  +{tier}%
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Markup applied to credit sales settled post-apple harvest.</p>
          </div>

          {/* Primary Mandi Association */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Primary Harvest Settlement Mandi
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <select
                value={mandiName}
                onChange={(e) => setMandiName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium bg-white"
              >
                {MANDIS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Guarantee notice */}
          <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200 text-amber-900 text-xs">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Converting will mark this lead as <strong>WON</strong> and immediately create a customer entry in your
              master database and offline POS cache.
            </span>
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
              className="w-full sm:w-auto px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Store className="w-4 h-4" />
              <span>{isSubmitting ? 'Converting...' : 'Confirm & Activate Khata'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
