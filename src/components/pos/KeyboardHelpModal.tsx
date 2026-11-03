import React, { useEffect, useState } from 'react';
import { Keyboard, X, Sparkles, Sliders } from 'lucide-react';
import { Button } from '../ui/Button';
import { getPosCustomSettings, PosHotkeyMapping } from '../../lib/posHotkeys';

interface KeyboardHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCustomize?: () => void;
}

export const KeyboardHelpModal: React.FC<KeyboardHelpModalProps> = ({
  isOpen,
  onClose,
  onOpenCustomize,
}) => {
  const [hotkeys, setHotkeys] = useState<PosHotkeyMapping>(() => getPosCustomSettings().hotkeys);

  useEffect(() => {
    if (isOpen) {
      setHotkeys(getPosCustomSettings().hotkeys);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const shortcuts = [
    { key: hotkeys.search, label: 'Search Catalog', desc: 'Instantly focuses the product search bar (brand / technical name / barcode)' },
    { key: hotkeys.tenderCash, label: 'Tender Cash', desc: 'Opens checkout modal immediately with 100% Cash pre-selected' },
    { key: hotkeys.tenderUpi, label: 'Tender UPI / QR', desc: 'Opens checkout with dynamic UPI QR code ready for customer phone scan' },
    { key: hotkeys.tenderKhata, label: 'Tender Khata', desc: 'Opens credit ledger checkout for the active customer' },
    { key: hotkeys.parkCart, label: 'Park / Hold Cart', desc: 'Saves current cart to hold queue so you can bill the next customer' },
    { key: hotkeys.recallCart, label: 'Recall Held Cart', desc: 'Restores the previously parked cart with all items & customer info' },
    { key: hotkeys.customerSelect, label: 'Customer Lookup', desc: 'Opens fast grower/customer search by phone number or name' },
    { key: 'Enter', label: 'Complete & Print', desc: 'Submits bill and triggers instant silent thermal print' },
    { key: 'Esc', label: 'Close / Cancel', desc: 'Dismisses any open modal or deselects active focus' },
    { key: hotkeys.helpSheet, label: 'Open This Sheet', desc: 'Shows this instant retail keyboard shortcut cheat sheet' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-100 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shadow-xs">
              <Keyboard className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                Fast-Finger POS Shortcuts
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono font-bold px-2 py-0.5 rounded-full">
                  CUSTOMIZABLE
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Speed up billing during peak rush hours using your personal keyboard shortcuts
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

        {/* Shortcuts Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[55vh] overflow-y-auto pr-1">
          {shortcuts.map((sc) => (
            <div
              key={sc.key + sc.label}
              className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex items-start gap-3 hover:border-slate-700 transition-colors"
            >
              <kbd className="px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono font-bold text-xs shrink-0 shadow-xs">
                {sc.key}
              </kbd>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white leading-tight">{sc.label}</p>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{sc.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer with Customize Action */}
        <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 text-slate-400">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            Want to change these keys or hide buttons?
          </span>
          <div className="flex items-center gap-2">
            {onOpenCustomize && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  onClose();
                  onOpenCustomize();
                }}
                className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-xs font-bold flex items-center gap-1.5"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Customize Shortcuts</span>
              </Button>
            )}
            <Button
              size="sm"
              onClick={onClose}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
            >
              Got it (Esc)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
