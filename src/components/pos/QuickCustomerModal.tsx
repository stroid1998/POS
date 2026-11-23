import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, UserPlus, Check } from 'lucide-react';
import { createLocalCustomer } from '../../lib/db';
import { Customer } from '../../types/database';
import { useCartStore } from '../../store/useCartStore';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { customerSchema } from '../../lib/validationSchemas';

interface QuickCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCustomerCreated?: (customer: Customer) => void;
}

export const QuickCustomerModal: React.FC<QuickCustomerModalProps> = ({
  isOpen,
  onClose,
  onCustomerCreated,
}) => {
  const setSelectedCustomer = useCartStore((state) => state.setSelectedCustomer);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [orchardName, setOrchardName] = useState('');
  const [creditLimit, setCreditLimit] = useState('50000');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanPhone = phone.trim().replace(/\D/g, '');
    const cleanVillage = village.trim();
    const parsedLimit = parseFloat(creditLimit) || 50000;

    const validation = customerSchema.safeParse({
      name: cleanName,
      phone: cleanPhone,
      village: cleanVillage,
      credit_limit: parsedLimit,
    });

    if (!validation.success) {
      setError(validation.error.issues[0]?.message || 'Invalid customer information');
      return;
    }

    setIsSubmitting(true);
    try {
      const newCustomer = await createLocalCustomer({
        name: cleanName,
        phone: cleanPhone,
        village: cleanVillage,
        orchard_name: orchardName.trim() || null,
        credit_limit: parsedLimit,
        current_balance: 0,
        credit_markup_percent: 15,
      });

      playBeep(2000, 150);
      triggerHaptic(50);

      // Auto-select for active bill
      setSelectedCustomer(newCustomer);
      if (onCustomerCreated) {
        onCustomerCreated(newCustomer);
      }

      onClose();
    } catch (err: any) {
      console.error('Error creating customer:', err);
      setError(err?.message || 'Failed to create customer');
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-[#f0f5f7]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0e525b] text-white flex items-center justify-center shadow-xs">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">Add New Customer</h3>
              <p className="text-[11px] text-slate-500">Quick customer registration for billing & khata</p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {error && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-semibold text-[11px]">
              {error}
            </div>
          )}

          {/* Full Name */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
              Customer Name *
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g. Ramesh Kanwar"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#0e525b] focus:bg-white"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
              10-Digit Mobile Number *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400 font-mono font-bold">+91</span>
              <input
                type="tel"
                required
                maxLength={10}
                placeholder="98160 XXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-12 pr-3 py-2.5 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#0e525b] focus:bg-white"
              />
            </div>
          </div>

          {/* Village & Orchard Name */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Village / Area *
              </label>
              {/* Quick-tap regional cluster chips */}
              <div className="flex gap-1 flex-wrap pb-0.5">
                {['Theog', 'Shali Bazar', 'Sandhu', 'Narkanda'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVillage(v)}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded border transition-colors cursor-pointer ${
                      village === v
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                placeholder="e.g. Theog / Premnagar"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:ring-1 focus:ring-[#0e525b] focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                Orchard Name (Optional)
              </label>
              <div className="h-[18px]" /> {/* Spacer to align with village chips */}
              <input
                type="text"
                placeholder="e.g. Apple Orchard"
                value={orchardName}
                onChange={(e) => setOrchardName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:ring-1 focus:ring-[#0e525b] focus:bg-white"
              />
            </div>
          </div>

          {/* Khata Sanction Limit */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
              Default Credit (Khata) Limit (₹)
            </label>
            <input
              type="number"
              step="5000"
              placeholder="50000"
              value={creditLimit}
              onChange={(e) => setCreditLimit(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#0e525b] focus:bg-white"
            />
          </div>

          {/* Footer buttons */}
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
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl bg-[#0e525b] hover:bg-[#093c43] disabled:opacity-50 text-white font-bold shadow-md shadow-[#0e525b]/20 flex items-center justify-center gap-1.5 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving...' : 'Save & Select'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
