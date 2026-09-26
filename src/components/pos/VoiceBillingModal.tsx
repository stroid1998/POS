import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  X,
  CheckCircle2,
  AlertTriangle,
  User,
  Package,
  BookOpen,
  Banknote,
  QrCode,
  Volume2,
  Plus,
  Minus,
  Check,
  Search,
} from 'lucide-react';
import { parseSpokenOrder, ParsedSpeechOrder } from '../../services/speechParser';
import { Product, Customer } from '../../types/database';
import { useCartStore } from '../../store/useCartStore';
import { formatINR } from '../../lib/utils';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface VoiceBillingModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  products: Product[];
}

export const VoiceBillingModal: React.FC<VoiceBillingModalProps> = ({
  isOpen,
  onClose,
  customers,
  products,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedResult, setParsedResult] = useState<ParsedSpeechOrder | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [addedItemIds, setAddedItemIds] = useState<Record<string, boolean>>({});
  const [activeUnmatchedSearch, setActiveUnmatchedSearch] = useState<string | null>(null);
  const [manualSearchQuery, setManualSearchQuery] = useState('');

  const recognitionRef = useRef<any>(null);
  const addItem = useCartStore((state) => state.addItem);
  const setSelectedCustomer = useCartStore((state) => state.setSelectedCustomer);
  const setPricingTier = useCartStore((state) => state.setPricingTier);

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-IN'; // Indian English & Hinglish Speech Model

    recognition.onresult = (event: any) => {
      let currentTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript + ' ';
      }
      setTranscript(currentTranscript);
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
    };
  }, []);

  // Live parsing whenever transcript changes
  useEffect(() => {
    if (transcript.trim()) {
      const parsed = parseSpokenOrder(transcript, customers, products);
      setParsedResult(parsed);
    } else {
      setParsedResult(null);
    }
  }, [transcript, customers, products]);

  if (!isOpen) return null;

  const toggleListening = () => {
    if (!speechSupported) return;

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (_) {}
      setIsListening(false);
    } else {
      setTranscript('');
      setParsedResult(null);
      setAddedItemIds({});
      try {
        recognitionRef.current?.start();
        setIsListening(true);
        playBeep(1200, 100);
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  const handleUpdateItemQty = (productId: string, delta: number) => {
    if (!parsedResult) return;
    setParsedResult((prev) => {
      if (!prev) return null;
      const updatedItems = prev.detectedItems.map((it) => {
        if (it.product.id === productId) {
          const newQty = Math.max(1, it.quantity + delta);
          return { ...it, quantity: newQty };
        }
        return it;
      });
      return { ...prev, detectedItems: updatedItems };
    });
  };

  const handleAddSingleItem = (product: Product, quantity: number) => {
    // If customer detected and not set yet, set them
    if (parsedResult?.detectedCustomer) {
      setSelectedCustomer(parsedResult.detectedCustomer);
    }
    if (parsedResult?.detectedPaymentMode === 'KHATA') {
      setPricingTier('CREDIT');
    } else if (parsedResult?.detectedPaymentMode === 'CASH') {
      setPricingTier('CASH');
    }

    addItem(product, quantity);
    playBeep(2000, 80);
    triggerHaptic(50);
    setAddedItemIds((prev) => ({ ...prev, [product.id]: true }));
  };

  const handleApplyToCart = () => {
    if (!parsedResult) return;

    // 1. Set Customer if detected
    if (parsedResult.detectedCustomer) {
      setSelectedCustomer(parsedResult.detectedCustomer);
    }

    // 2. Set Pricing Tier
    if (parsedResult.detectedPaymentMode === 'KHATA') {
      setPricingTier('CREDIT');
    } else if (parsedResult.detectedPaymentMode === 'CASH') {
      setPricingTier('CASH');
    }

    // 3. Add all un-added items
    for (const item of parsedResult.detectedItems) {
      if (!addedItemIds[item.product.id]) {
        addItem(item.product, item.quantity);
      }
    }

    playBeep(2000, 120);
    triggerHaptic(80);
    onClose();
  };

  const sampleVoicePrompts = [
    'Ramesh Verma 2 bags Bavistin and 1 bottle Score khate me',
    'Suresh Sharma 5 kg urea cash me',
    '2 bottle Nativo and 1 Omite',
    '2 bags M-45 and 1 pack Boron',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-800 border border-slate-700">
              <Mic className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">Speak-to-Bill™ Voice Assistant</h3>
              <p className="text-xs text-slate-400">
                Natural English & Hinglish Counter Speech Recognition
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Microphone Pulse & Status Area */}
        <div className="p-6 bg-slate-50 border-b border-slate-200 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            {isListening && (
              <div className="absolute -inset-3 rounded-full bg-rose-500/20 animate-ping" />
            )}
            <button
              type="button"
              onClick={toggleListening}
              className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl ${
                isListening
                  ? 'bg-rose-600 text-white hover:bg-rose-500 scale-105 shadow-rose-600/30'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-700/30'
              }`}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">
              {isListening ? 'Listening to speech in English / Hinglish...' : 'Click microphone or type phrase'}
            </p>
            <p className="text-xs text-slate-500 max-w-sm">
              Speak naturally e.g. "Ramesh Verma 2 bags Bavistin and 1 bottle Score khate me"
            </p>
          </div>

          {/* Transcript Preview / Editable Input */}
          <div className="w-full">
            <input
              type="text"
              placeholder="Or type spoken phrase in English/Hinglish to test..."
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 font-medium shadow-xs"
            />
          </div>

          {/* Quick Clickable Sample Chips */}
          <div className="flex flex-wrap gap-1.5 justify-center pt-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase self-center mr-1">
              Try:
            </span>
            {sampleVoicePrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setTranscript(prompt)}
                className="text-[10px] bg-white border border-slate-200 hover:border-emerald-500 text-slate-600 hover:text-emerald-800 px-2.5 py-1 rounded-lg transition-colors font-mono"
              >
                "{prompt}"
              </button>
            ))}
          </div>
        </div>

        {/* Parsed Result Breakdown Card */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!parsedResult ? (
            <div className="py-10 text-center text-slate-400 space-y-2">
              <Volume2 className="w-8 h-8 mx-auto text-slate-300 stroke-1" />
              <p className="text-xs">Speak into the microphone or click a sample phrase above</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                  Extracted Bill Parameters
                </h4>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold">
                  {parsedResult.detectedItems.length} Products Detected
                </span>
              </div>

              {/* Customer & Payment Mode Badges */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Customer */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                  <div className="flex items-center gap-1.5 text-slate-500 font-semibold text-[10px] uppercase">
                    <User className="w-3 h-3 text-emerald-600" />
                    <span>Customer</span>
                  </div>
                  {parsedResult.detectedCustomer ? (
                    <div>
                      <p className="font-bold text-slate-900">{parsedResult.detectedCustomer.name}</p>
                      <p className="text-[10px] text-slate-500">
                        {parsedResult.detectedCustomer.village} • Balance:{' '}
                        {formatINR(parsedResult.detectedCustomer.current_balance)}
                      </p>
                    </div>
                  ) : (
                    <p className="text-slate-400 italic text-[11px]">Walk-in / Counter Cash</p>
                  )}
                </div>

                {/* Payment Mode */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                  <div className="flex items-center gap-1.5 text-slate-500 font-semibold text-[10px] uppercase">
                    {parsedResult.detectedPaymentMode === 'KHATA' ? (
                      <BookOpen className="w-3 h-3 text-amber-600" />
                    ) : parsedResult.detectedPaymentMode === 'UPI' ? (
                      <QrCode className="w-3 h-3 text-sky-600" />
                    ) : (
                      <Banknote className="w-3 h-3 text-emerald-600" />
                    )}
                    <span>Payment Mode</span>
                  </div>
                  <p className="font-bold text-slate-900">
                    {parsedResult.detectedPaymentMode === 'KHATA'
                      ? 'Khata (Credit Rate Applied)'
                      : parsedResult.detectedPaymentMode === 'UPI'
                      ? 'UPI QR'
                      : 'Cash'}
                  </p>
                </div>
              </div>

              {/* Extracted Line Items */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Products to Add to Cart:
                </span>

                {parsedResult.detectedItems.length === 0 ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>No specific catalog chemicals recognized in speech phrase.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {parsedResult.detectedItems.map((item, idx) => {
                      const appliedPrice =
                        parsedResult.detectedPaymentMode === 'KHATA'
                          ? (item.product.credit_price || Math.round(item.product.retail_price * 1.15))
                          : item.product.retail_price;
                      const isAdded = !!addedItemIds[item.product.id];

                      return (
                        <div
                          key={idx}
                          className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                              <Package className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-extrabold text-slate-900 truncate">{item.product.name}</p>
                              <p className="text-[11px] text-slate-500 font-mono">
                                Rate: {formatINR(appliedPrice)} • Batch: {item.product.batch_no}
                              </p>
                            </div>
                          </div>

                          {/* Interactive Quantity Stepper */}
                          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl p-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleUpdateItemQty(item.product.id, -1)}
                              className="w-6 h-6 rounded-lg bg-white hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 shadow-2xs font-bold"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono font-black text-slate-900 text-xs w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateItemQty(item.product.id, 1)}
                              className="w-6 h-6 rounded-lg bg-white hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 shadow-2xs font-bold"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Line Total */}
                          <div className="font-mono font-black text-slate-900 text-xs shrink-0 text-right min-w-16">
                            {formatINR(appliedPrice * item.quantity)}
                          </div>

                          {/* Direct + Add Button */}
                          <div className="shrink-0">
                            {isAdded ? (
                              <span className="px-2.5 py-1.5 bg-emerald-100 text-emerald-800 rounded-xl font-bold text-[11px] flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                <span>Added</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleAddSingleItem(item.product, item.quantity)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold text-[11px] flex items-center gap-1 active:scale-95 transition-all shadow-xs"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Add</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Unmatched phrases warning with fallback matching */}
              {parsedResult.unmatchedPhrases.length > 0 && (
                <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-amber-900 font-bold">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Unrecognized speech words:</span>
                    </span>
                    <span className="text-[10px] text-amber-700">Tap below to map to product</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {parsedResult.unmatchedPhrases.map((phrase, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => {
                          setActiveUnmatchedSearch(activeUnmatchedSearch === phrase ? null : phrase);
                          setManualSearchQuery(phrase);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-all ${
                          activeUnmatchedSearch === phrase
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-white text-amber-900 border-amber-300 hover:bg-amber-100'
                        }`}
                      >
                        "{phrase}" ▾
                      </button>
                    ))}
                  </div>

                  {activeUnmatchedSearch && (
                    <div className="p-2.5 bg-white rounded-xl border border-amber-200 space-y-2 animate-in fade-in">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={manualSearchQuery}
                          onChange={(e) => setManualSearchQuery(e.target.value)}
                          placeholder="Search catalog product to assign..."
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-emerald-600"
                          autoFocus
                        />
                      </div>

                      <div className="max-h-32 overflow-y-auto divide-y divide-slate-100">
                        {products
                          .filter((p) =>
                            manualSearchQuery
                              ? p.name.toLowerCase().includes(manualSearchQuery.toLowerCase()) ||
                                p.brand.toLowerCase().includes(manualSearchQuery.toLowerCase())
                              : true
                          )
                          .slice(0, 5)
                          .map((prod) => (
                            <button
                              key={prod.id}
                              type="button"
                              onClick={() => {
                                handleAddSingleItem(prod, 1);
                                setActiveUnmatchedSearch(null);
                              }}
                              className="w-full text-left py-1.5 px-2 hover:bg-slate-50 rounded flex items-center justify-between text-xs"
                            >
                              <span className="font-bold text-slate-800">{prod.name}</span>
                              <span className="text-[10px] text-emerald-700 font-bold">+ Add 1 {prod.unit_measure}</span>
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200 font-semibold text-xs transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!parsedResult || parsedResult.detectedItems.length === 0}
            onClick={handleApplyToCart}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 active:scale-95 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Apply All to Cart & Review ({parsedResult?.detectedItems.length || 0} items)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
