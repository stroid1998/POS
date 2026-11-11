import React, { useState } from 'react';
import { Smartphone, Barcode, AlertCircle } from 'lucide-react';

interface ImeiCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  onConfirm: (imeiOrSerial: string) => void;
}

export const ImeiCaptureModal: React.FC<ImeiCaptureModalProps> = ({
  isOpen,
  onClose,
  productName,
  onConfirm,
}) => {
  const [imei, setImei] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = imei.trim();
    if (!clean) {
      setError('Please scan or enter IMEI / Serial Number');
      return;
    }
    if (clean.length < 8) {
      setError('IMEI / Serial must be at least 8 characters');
      return;
    }

    onConfirm(clean);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in">
      <div className="bg-zinc-900 border border-orange-500/40 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-white">Capture Device IMEI / Serial</h3>
            <p className="text-xs text-zinc-400 truncate max-w-[260px]">{productName}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1">
              Scan Barcode or Type 15-Digit IMEI
            </label>
            <div className="relative">
              <input
                type="text"
                autoFocus
                placeholder="e.g. 864501041234567"
                value={imei}
                onChange={(e) => {
                  setImei(e.target.value.toUpperCase());
                  setError(null);
                }}
                className="w-full bg-zinc-950 border border-zinc-700 focus:border-orange-500 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder:text-zinc-600 focus:outline-hidden"
              />
              <Barcode className="w-5 h-5 text-zinc-500 absolute right-3 top-3" />
            </div>
            {error && (
              <p className="text-xs text-rose-400 flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{error}</span>
              </p>
            )}
          </div>

          <div className="p-2.5 bg-orange-950/30 border border-orange-900/50 rounded-xl text-[11px] text-orange-300 font-mono">
            ℹ️ This IMEI will print on customer invoice & warranty certificate for device guarantee tracking.
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold transition-all cursor-pointer"
            >
              Skip
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-black transition-all cursor-pointer shadow-md shadow-orange-950"
            >
              Confirm IMEI
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
