import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Smartphone, Barcode, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Product } from '../../types/database';
import { variantService } from '../../services/variantService';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface ImeiPromptModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (imeiOrSerial: string) => void;
}

export const ImeiPromptModal: React.FC<ImeiPromptModalProps> = ({
  product,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [serialInput, setSerialInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSerial = serialInput.trim();
    if (!cleanSerial) {
      setErrorMsg('Please scan or enter a serial / IMEI number.');
      return;
    }

    if (cleanSerial.length < 6) {
      setErrorMsg('IMEI / Serial number is unusually short (min 6 characters).');
      return;
    }

    setIsVerifying(true);
    setErrorMsg(null);

    try {
      // Check if serial exists in registry
      const existing = await variantService.verifySerialAvailable(cleanSerial);
      if (existing === null) {
        // Allow sale with auto-registration if first time seen at POS
        await variantService.registerSerialOrImei(product.id, cleanSerial, undefined, 12);
      }

      playBeep(2400, 100);
      triggerHaptic(50);
      onConfirm(cleanSerial);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification error occurred.');
    } finally {
      setIsVerifying(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-amber-50 to-orange-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-600 text-white flex items-center justify-center shadow-xs">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                Scan Serial / IMEI Number
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                {product.name} • 12-Month Warranty Tracking
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              15-Digit IMEI or Unique Serial Barcode *
            </label>
            <div className="relative">
              <input
                type="text"
                autoFocus
                required
                placeholder="Scan with barcode gun or type IMEI..."
                value={serialInput}
                onChange={(e) => setSerialInput(e.target.value)}
                className="w-full pl-3.5 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm font-bold text-slate-900 focus:outline-none focus:border-orange-500 focus:bg-white transition-all tracking-wider"
              />
              <div className="absolute right-3 top-3 text-slate-400">
                <Barcode className="w-5 h-5" />
              </div>
            </div>
            <p className="text-[10px] text-slate-400">
              This serial number will be printed on the customer's warranty invoice slip.
            </p>
          </div>

          <div className="p-3 bg-orange-50/60 border border-orange-100 rounded-2xl flex items-center gap-2 text-xs text-orange-900">
            <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
            <span>Validates device authenticity & locks warranty period from invoice date</span>
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isVerifying}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-orange-600/20 disabled:opacity-50 transition-all"
            >
              <span>{isVerifying ? 'Verifying...' : 'Attach to Cart'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
