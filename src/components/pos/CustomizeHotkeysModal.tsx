import React, { useState, useEffect } from 'react';
import {
  Keyboard,
  Sliders,
  X,
  RotateCcw,
  Check,
  AlertTriangle,
  Search,
  Banknote,
  QrCode,
  BookOpen,
  PauseCircle,
  PlayCircle,
  UserCheck,
  HelpCircle,
  Mic,
  Stethoscope,
  Barcode,
} from 'lucide-react';
import { Button } from '../ui/Button';
import {
  PosHotkeyMapping,
  PosButtonVisibility,
  getPosCustomSettings,
  savePosCustomSettings,
  resetPosCustomSettings,
  formatKeyboardEventToString,
  DEFAULT_POS_HOTKEYS,
  DEFAULT_POS_BUTTONS,
} from '../../lib/posHotkeys';

interface CustomizeHotkeysModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

interface ActionDefinition {
  id: keyof PosHotkeyMapping;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  defaultKey: string;
}

const ACTIONS: ActionDefinition[] = [
  {
    id: 'search',
    name: 'Search Catalog',
    description: 'Instant focus on search palette (name, barcode, active ingredient)',
    icon: Search,
    color: 'text-amber-400 bg-amber-500/20 border-amber-500/30',
    defaultKey: DEFAULT_POS_HOTKEYS.search,
  },
  {
    id: 'tenderCash',
    name: 'Instant Cash Tender',
    description: 'One-click checkout with 100% Cash pre-tendered',
    icon: Banknote,
    color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30',
    defaultKey: DEFAULT_POS_HOTKEYS.tenderCash,
  },
  {
    id: 'tenderUpi',
    name: 'Instant UPI / QR Tender',
    description: 'One-click checkout with dynamic Bharat UPI QR ready for scanning',
    icon: QrCode,
    color: 'text-sky-400 bg-sky-500/20 border-sky-500/30',
    defaultKey: DEFAULT_POS_HOTKEYS.tenderUpi,
  },
  {
    id: 'tenderKhata',
    name: 'Instant Khata (Credit) Tender',
    description: 'Tenders bill directly to the active farmer credit ledger',
    icon: BookOpen,
    color: 'text-amber-400 bg-amber-500/20 border-amber-500/30',
    defaultKey: DEFAULT_POS_HOTKEYS.tenderKhata,
  },
  {
    id: 'parkCart',
    name: 'Hold / Park Active Cart',
    description: 'Parks customer cart safely so you can bill the next in line',
    icon: PauseCircle,
    color: 'text-purple-400 bg-purple-500/20 border-purple-500/30',
    defaultKey: DEFAULT_POS_HOTKEYS.parkCart,
  },
  {
    id: 'recallCart',
    name: 'Recall Parked Cart',
    description: 'Restores the parked customer cart with all items & quantities',
    icon: PlayCircle,
    color: 'text-amber-400 bg-amber-500/20 border-amber-500/30',
    defaultKey: DEFAULT_POS_HOTKEYS.recallCart,
  },
  {
    id: 'customerSelect',
    name: 'Select Customer / Grower',
    description: 'Fast phone number or name lookup for Udhar Khata billing',
    icon: UserCheck,
    color: 'text-teal-400 bg-teal-500/20 border-teal-500/30',
    defaultKey: DEFAULT_POS_HOTKEYS.customerSelect,
  },
  {
    id: 'helpSheet',
    name: 'Help Cheat Sheet',
    description: 'Shows on-screen keyboard shortcut guide',
    icon: HelpCircle,
    color: 'text-slate-400 bg-slate-500/20 border-slate-500/30',
    defaultKey: DEFAULT_POS_HOTKEYS.helpSheet,
  },
];

const COMMON_KEYS = [
  'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
  'Alt+S', 'Alt+C', 'Alt+U', 'Alt+K', 'Alt+H', 'Alt+R', 'Alt+P', 'Alt+B',
];

export const CustomizeHotkeysModal: React.FC<CustomizeHotkeysModalProps> = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const [activeTab, setActiveTab] = useState<'hotkeys' | 'buttons'>('hotkeys');
  const [hotkeys, setHotkeys] = useState<PosHotkeyMapping>(DEFAULT_POS_HOTKEYS);
  const [buttons, setButtons] = useState<PosButtonVisibility>(DEFAULT_POS_BUTTONS);
  const [recordingAction, setRecordingAction] = useState<keyof PosHotkeyMapping | null>(null);
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);

  // Load saved settings when modal opens
  useEffect(() => {
    if (isOpen) {
      const saved = getPosCustomSettings();
      setHotkeys(saved.hotkeys);
      setButtons(saved.buttons);
      setRecordingAction(null);
      setConflictWarning(null);
    }
  }, [isOpen]);

  // Global key listener when recording a keypress
  useEffect(() => {
    if (!recordingAction) return;

    const handleKeyRecord = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      // Escape cancels recording
      if (e.key === 'Escape') {
        setRecordingAction(null);
        setConflictWarning(null);
        return;
      }

      // Ignore pure modifier presses
      if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) {
        return;
      }

      const keyCombo = formatKeyboardEventToString(e);

      // Check conflict
      const conflictingAction = ACTIONS.find(
        (a) => a.id !== recordingAction && hotkeys[a.id].toLowerCase() === keyCombo.toLowerCase()
      );

      if (conflictingAction) {
        setConflictWarning(`"${keyCombo}" is already mapped to "${conflictingAction.name}". Swap keys?`);
      } else {
        setConflictWarning(null);
      }

      setHotkeys((prev) => ({
        ...prev,
        [recordingAction]: keyCombo,
      }));
      setRecordingAction(null);
    };

    window.addEventListener('keydown', handleKeyRecord, true);
    return () => window.removeEventListener('keydown', handleKeyRecord, true);
  }, [recordingAction, hotkeys]);

  if (!isOpen) return null;

  const handleSave = () => {
    savePosCustomSettings({ hotkeys, buttons });
    if (onSaved) onSaved();
    onClose();
  };

  const handleReset = () => {
    const defaults = resetPosCustomSettings();
    setHotkeys(defaults.hotkeys);
    setButtons(defaults.buttons);
    setConflictWarning(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl text-slate-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shadow-xs">
              <Sliders className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                Customize POS Buttons & Hotkeys
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono font-bold px-2 py-0.5 rounded-full">
                  PERSONAL WORKFLOW
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Tailor counter shortcuts and button layout to your personal keyboard & billing preferences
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

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 px-5 pt-3 gap-4 bg-slate-900/60">
          <button
            type="button"
            onClick={() => setActiveTab('hotkeys')}
            className={`pb-2.5 text-xs font-bold transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'hotkeys'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Keyboard className="w-4 h-4" />
            <span>Keyboard Shortcuts (F-Keys)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('buttons')}
            className={`pb-2.5 text-xs font-bold transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'buttons'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Action Buttons Ribbon</span>
          </button>
        </div>

        {/* Tab 1: Keyboard Shortcuts Mapping */}
        {activeTab === 'hotkeys' && (
          <div className="p-5 flex-1 overflow-y-auto space-y-4">
            {recordingAction && (
              <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 flex items-center justify-between text-xs animate-pulse">
                <span className="flex items-center gap-2 font-bold">
                  <Keyboard className="w-4 h-4 text-amber-400" />
                  Recording key for "{ACTIONS.find((a) => a.id === recordingAction)?.name}". Press any key on your keyboard...
                </span>
                <button
                  type="button"
                  onClick={() => setRecordingAction(null)}
                  className="px-2 py-1 rounded bg-amber-500/30 hover:bg-amber-500/40 text-white font-mono text-[10px] uppercase font-bold"
                >
                  Cancel (Esc)
                </button>
              </div>
            )}

            {conflictWarning && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{conflictWarning}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACTIONS.map((action) => {
                const Icon = action.icon;
                const currentKey = hotkeys[action.id];
                const isRecording = recordingAction === action.id;

                return (
                  <div
                    key={action.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      isRecording
                        ? 'bg-amber-500/10 border-amber-400 ring-2 ring-amber-400/30'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${action.color}`}>
                        <Icon className="w-4 h-4 stroke-[2.5]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{action.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{action.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setRecordingAction(action.id)}
                        className={`px-3 py-1.5 rounded-xl font-mono text-xs font-extrabold shadow-xs transition-all cursor-pointer ${
                          isRecording
                            ? 'bg-amber-400 text-slate-950 animate-bounce'
                            : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700'
                        }`}
                        title="Click to press a new key"
                      >
                        {isRecording ? 'PRESS KEY' : currentKey}
                      </button>

                      {/* Dropdown for quick selection on mobile/tablets */}
                      <select
                        value={currentKey}
                        onChange={(e) => {
                          setHotkeys((prev) => ({ ...prev, [action.id]: e.target.value }));
                        }}
                        className="bg-slate-800 border border-slate-700 text-slate-300 rounded-lg text-[10px] py-1 px-1.5 outline-hidden cursor-pointer"
                        title="Or choose from list"
                      >
                        {COMMON_KEYS.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Action Buttons Ribbon Visibility */}
        {activeTab === 'buttons' && (
          <div className="p-5 flex-1 overflow-y-auto space-y-4">
            <p className="text-xs text-slate-400">
              Choose which quick-action buttons appear on the fast counter ribbon at the bottom of your POS screen:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'showSearch', label: 'Catalog Search Button', icon: Search, desc: 'F1 fast product search palette' },
                { key: 'showCash', label: 'Cash Tender Button', icon: Banknote, desc: 'F2 one-key cash checkout' },
                { key: 'showUpi', label: 'UPI / QR Tender Button', icon: QrCode, desc: 'F3 dynamic UPI payment QR' },
                { key: 'showKhata', label: 'Khata (Udhar) Button', icon: BookOpen, desc: 'F4 farmer credit ledger billing' },
                { key: 'showHoldCart', label: 'Hold / Park Cart Button', icon: PauseCircle, desc: 'F6 queue cart for later' },
                { key: 'showRecallCart', label: 'Recall Parked Cart Button', icon: PlayCircle, desc: 'F7 restore held bill' },
                { key: 'showCustomer', label: 'Customer Selector Button', icon: UserCheck, desc: 'F8 farmer profile & balance' },
                { key: 'showVoiceBill', label: 'Voice AI Billing Button', icon: Mic, desc: 'Himachali Hindi voice item input' },
                { key: 'showAgriDoctor', label: 'Apple Doctor Advisory', icon: Stethoscope, desc: 'Instant chemical tank mixing advisory' },
                { key: 'showBarcodeModal', label: 'Barcode Scanner Modal', icon: Barcode, desc: 'Camera barcode scanner trigger' },
              ].map((btn) => {
                const Icon = btn.icon;
                const isEnabled = buttons[btn.key as keyof PosButtonVisibility];

                return (
                  <label
                    key={btn.key}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                      isEnabled
                        ? 'bg-slate-950/80 border-slate-700/80'
                        : 'bg-slate-950/30 border-slate-800/40 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{btn.label}</p>
                        <p className="text-[10px] text-slate-400">{btn.desc}</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={(e) => {
                        setButtons((prev) => ({
                          ...prev,
                          [btn.key]: e.target.checked,
                        }));
                      }}
                      className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400 bg-slate-800 border-slate-700 cursor-pointer"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="text-xs border-slate-700 text-slate-400 hover:text-white flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Standard Defaults</span>
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs border-slate-700 text-slate-400"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSave}
              className="text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5 shadow-md"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Save & Apply Settings</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
