import React, { useState } from 'react';
import { Share2, Copy, Check, X, ShieldAlert, Sparkles, MessageSquare } from 'lucide-react';
import { Customer } from '../../types/database';
import { generateWhatsAppKhataReminderUrl, ReminderTone } from '../../lib/receipt';
import { formatINR } from '../../lib/utils';
import { Button } from '../ui/Button';

interface SendReminderModalProps {
  customer: Customer | null;
  storeSettings?: any;
  isOpen: boolean;
  onClose: () => void;
}

export const SendReminderModal: React.FC<SendReminderModalProps> = ({
  customer,
  storeSettings,
  isOpen,
  onClose,
}) => {
  const [tone, setTone] = useState<ReminderTone>('STANDARD');
  const [copied, setCopied] = useState(false);

  if (!isOpen || !customer) return null;

  const reminderUrl = generateWhatsAppKhataReminderUrl(customer, storeSettings, tone);
  const isOverLimit = customer.current_balance > (customer.credit_limit || 50000);

  const handleLaunchWhatsApp = () => {
    window.open(reminderUrl, '_blank');
    onClose();
  };

  const handleCopy = () => {
    // Extract raw text from URL
    try {
      const urlObj = new URL(reminderUrl);
      const text = urlObj.searchParams.get('text') || '';
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      navigator.clipboard.writeText(reminderUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-100 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#25D366]/20 text-[#25D366] flex items-center justify-center shadow-xs">
              <MessageSquare className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                Send Khata UPI Reminder
                {isOverLimit && (
                  <span className="text-[10px] bg-rose-500/20 text-rose-300 font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    OVER LIMIT
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                To: <strong className="text-white">{customer.name}</strong> ({customer.phone || 'No phone'}) • Due: <strong className="text-amber-400">{formatINR(customer.current_balance)}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tone Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Select Message Tone & Urgency
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setTone('GENTLE')}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                tone === 'GENTLE'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              🌿 Polite Harvest
            </button>
            <button
              type="button"
              onClick={() => setTone('STANDARD')}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                tone === 'STANDARD'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              📋 Standard Bill
            </button>
            <button
              type="button"
              onClick={() => setTone('URGENT')}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                tone === 'URGENT'
                  ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              🚨 Overdue Alert
            </button>
          </div>
        </div>

        {/* Live Message Preview Box */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">WhatsApp Message Preview:</span>
            <span className="text-[10px] text-emerald-400 font-mono font-bold">Includes 1-Click UPI Pay Link</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner">
            {decodeURIComponent(reminderUrl.split('text=')[1] || '')}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Text'}</span>
          </Button>

          <Button
            size="sm"
            onClick={handleLaunchWhatsApp}
            className="bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-black flex items-center gap-1.5 shadow-md border-transparent cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 fill-current" />
            <span>Open WhatsApp Now</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
