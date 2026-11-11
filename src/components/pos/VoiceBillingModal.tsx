import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  X,
  CheckCircle2,
  AlertTriangle,
  User,
  BookOpen,
  Banknote,
  QrCode,
  Volume2,
  Plus,
  Minus,
  Check,
  Search,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { parseSpokenOrder, ParsedSpeechOrder, saveLearnedVoiceMapping } from '../../services/speechParser';
import { transcribeAndParseOrderAudio } from '../../services/aiVoiceService';
import { getStoredGeminiKey } from '../../services/purchaseInvoiceParser';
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
  const [checkedItemIds, setCheckedItemIds] = useState<Record<string, boolean>>({});
  const [activeUnmatchedSearch, setActiveUnmatchedSearch] = useState<string | null>(null);
  const [manualSearchQuery, setManualSearchQuery] = useState('');
  const [learnedNotification, setLearnedNotification] = useState<string | null>(null);
  const [useAIEngine, setUseAIEngine] = useState<boolean>(() => Boolean(getStoredGeminiKey()));
  const [isProcessingAI, setIsProcessingAI] = useState<boolean>(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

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
    recognition.maxAlternatives = 3;
    recognition.lang = 'en-IN'; // Inbuilt Indian English, Hinglish & Hindi Acoustic Model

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
      // Auto-check all newly recognized items for immediate cashier review
      const initialChecked: Record<string, boolean> = {};
      parsed.detectedItems.forEach((it) => {
        initialChecked[it.product.id] = true;
      });
      setCheckedItemIds(initialChecked);
    } else {
      setParsedResult(null);
      setCheckedItemIds({});
    }
  }, [transcript, customers, products]);

  if (!isOpen) return null;

  const toggleListening = async () => {
    // If AI Engine is preferred and available, record real audio snippet via MediaRecorder
    if (useAIEngine && navigator.mediaDevices?.getUserMedia) {
      if (isListening) {
        // Stop recording
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
        setIsListening(false);
      } else {
        try {
          setTranscript('');
          setParsedResult(null);
          setCheckedItemIds({});
          audioChunksRef.current = [];

          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mediaRecorder = new MediaRecorder(stream);
          mediaRecorderRef.current = mediaRecorder;

          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              audioChunksRef.current.push(event.data);
            }
          };

          mediaRecorder.onstop = async () => {
            // Stop all audio tracks
            stream.getTracks().forEach((t) => t.stop());
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

            setIsProcessingAI(true);
            try {
              const aiResult = await transcribeAndParseOrderAudio(audioBlob, customers, products);
              setTranscript(aiResult.transcriptText);

              // Map to standard parsed result format for existing UI
              const detectedItems = aiResult.items
                .filter((it) => it.matchedProduct !== null && it.matchedProduct !== undefined)
                .map((it) => ({
                  product: it.matchedProduct!,
                  quantity: it.quantity,
                  matchedPhrase: it.productName,
                }));

              const unmatchedPhrases = aiResult.items
                .filter((it) => !it.matchedProduct)
                .map((it) => it.productName);

              const formatted: ParsedSpeechOrder = {
                rawTranscript: aiResult.transcriptText,
                detectedCustomer: aiResult.matchedCustomer ?? null,
                detectedPaymentMode: aiResult.paymentModeHint ?? null,
                detectedItems,
                unmatchedPhrases,
              };

              setParsedResult(formatted);
              const initialChecked: Record<string, boolean> = {};
              detectedItems.forEach((it) => {
                initialChecked[it.product.id] = true;
              });
              setCheckedItemIds(initialChecked);
              playBeep(2200, 150);
            } catch (err: any) {
              console.warn('AI voice transcription fallback:', err);
              // Fallback to standard parsing if AI transcription fails
              const fallback = parseSpokenOrder(transcript, customers, products);
              setParsedResult(fallback);
            } finally {
              setIsProcessingAI(false);
            }
          };

          mediaRecorder.start();
          setIsListening(true);
          playBeep(1200, 100);
        } catch (err) {
          console.error('Failed to start MediaRecorder:', err);
          setUseAIEngine(false);
        }
      }
      return;
    }

    // Default Web Speech API fallback
    if (!speechSupported) return;

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (_) {}
      setIsListening(false);
    } else {
      setTranscript('');
      setParsedResult(null);
      setCheckedItemIds({});
      setLearnedNotification(null);
      try {
        recognitionRef.current?.start();
        setIsListening(true);
        playBeep(1200, 100);
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  const toggleItemChecked = (productId: string) => {
    setCheckedItemIds((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handleSelectAll = (select: boolean) => {
    if (!parsedResult) return;
    const updated: Record<string, boolean> = {};
    parsedResult.detectedItems.forEach((it) => {
      updated[it.product.id] = select;
    });
    setCheckedItemIds(updated);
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

    // 3. Add only the cashier-verified / ticked items
    let countAdded = 0;
    for (const item of parsedResult.detectedItems) {
      if (checkedItemIds[item.product.id]) {
        addItem(item.product, item.quantity);
        countAdded++;
      }
    }

    if (countAdded > 0) {
      playBeep(2000, 120);
      triggerHaptic(80);
      onClose();
    }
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
                Inbuilt Hindi, Hinglish & English • Fuzzy Sound-Alike Auto-Correction
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Microphone Pulse & Status Area */}
        <div className="p-6 bg-slate-50 border-b border-slate-200 flex flex-col items-center justify-center text-center space-y-4">
          {/* Mode Switcher Toggle Pill */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-200/80 rounded-full text-xs font-semibold">
            <button
              type="button"
              onClick={() => setUseAIEngine(true)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-all ${
                useAIEngine
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gemini AI Multimodal</span>
            </button>
            <button
              type="button"
              onClick={() => setUseAIEngine(false)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-all ${
                !useAIEngine
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Local Offline Engine</span>
            </button>
          </div>

          <div className="relative">
            {isListening && (
              <div className="absolute -inset-3 rounded-full bg-rose-500/20 animate-ping" />
            )}
            <button
              type="button"
              disabled={isProcessingAI}
              onClick={toggleListening}
              className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl ${
                isProcessingAI
                  ? 'bg-amber-500 text-white cursor-wait'
                  : isListening
                  ? 'bg-rose-600 text-white hover:bg-rose-500 scale-105 shadow-rose-600/30'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-700/30'
              }`}
            >
              {isProcessingAI ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : isListening ? (
                <MicOff className="w-8 h-8" />
              ) : (
                <Mic className="w-8 h-8" />
              )}
            </button>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">
              {isProcessingAI
                ? 'Parsing Audio with Gemini 1.5 Flash...'
                : isListening
                ? useAIEngine
                  ? 'Recording voice audio... (click to finish)'
                  : 'Listening (Hindi, Hinglish, English)...'
                : 'Click microphone to speak'}
            </p>
            <p className="text-xs text-slate-500 max-w-sm">
              Speak naturally: "Ramesh Sharma 2 bori Urea aur 1 shishi Score khate me likho"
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

              {/* Extracted Line Items with Verification Checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
                      Step 2: Verification Checklist
                    </span>
                  </div>
                  {parsedResult.detectedItems.length > 0 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectAll(true)}
                        className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline"
                      >
                        Check All
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() => handleSelectAll(false)}
                        className="text-[11px] font-bold text-slate-500 hover:text-slate-700"
                      >
                        Uncheck All
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-slate-500">
                  Verify the AI's recognized items below with tick marks. Uncheck any misheard products before applying.
                </p>

                {learnedNotification && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-medium flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{learnedNotification}</span>
                  </div>
                )}

                {parsedResult.detectedItems.length === 0 ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    <div>
                      <p className="font-bold">No catalog chemicals recognized yet.</p>
                      <p className="text-[11px] text-amber-700 mt-0.5">
                        Speak clearly or tap an unrecognized word below to train the voice model.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {parsedResult.detectedItems.map((item, idx) => {
                      const appliedPrice =
                        parsedResult.detectedPaymentMode === 'KHATA'
                          ? (item.product.credit_price || Math.round(item.product.retail_price * 1.15))
                          : item.product.retail_price;
                      const isChecked = !!checkedItemIds[item.product.id];

                      return (
                        <div
                          key={idx}
                          onClick={() => toggleItemChecked(item.product.id)}
                          className={`p-3 rounded-2xl border transition-all cursor-pointer select-none flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs ${
                            isChecked
                              ? 'bg-emerald-50/50 border-emerald-300 shadow-xs'
                              : 'bg-slate-50/80 border-slate-200 opacity-60'
                          }`}
                        >
                          {/* Checkbox Tickmark & Item Info */}
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div
                              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isChecked
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'border-2 border-slate-300 bg-white'
                              }`}
                            >
                              {isChecked && <Check className="w-4 h-4 stroke-[3]" />}
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`font-extrabold truncate ${isChecked ? 'text-slate-900' : 'text-slate-500 line-through'}`}>
                                  {item.product.name}
                                </span>
                                {item.matchedPhrase && (
                                  <span className="text-[9px] font-mono font-bold bg-white/80 border border-slate-200 text-slate-600 px-1.5 py-0.2 rounded">
                                    heard "{item.matchedPhrase}"
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                                Rate: {formatINR(appliedPrice)} • Batch: {item.product.batch_no}
                              </p>
                            </div>
                          </div>

                          {/* Stepper and Line Total Container */}
                          <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-emerald-100 w-full sm:w-auto">
                            {/* Interactive Quantity Stepper */}
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-0.5 shrink-0 shadow-2xs"
                            >
                              <button
                                type="button"
                                onClick={() => handleUpdateItemQty(item.product.id, -1)}
                                className="w-6 h-6 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-700 active:scale-95 font-bold"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono font-black text-slate-900 text-xs w-6 text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateItemQty(item.product.id, 1)}
                                className="w-6 h-6 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-700 active:scale-95 font-bold"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Line Total */}
                            <div className="font-mono font-black text-slate-900 text-xs shrink-0 text-right min-w-16">
                              {formatINR(appliedPrice * item.quantity)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Unmatched phrases warning with fallback matching and AI memory learning */}
              {parsedResult.unmatchedPhrases.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-amber-900 font-bold">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Unrecognized speech words ({parsedResult.unmatchedPhrases.length}):</span>
                    </span>
                    <span className="text-[10px] text-amber-700 font-normal">
                      Click below to teach the model
                    </span>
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
                        className={`px-3 py-1 rounded-xl text-xs font-mono font-semibold border transition-all shadow-2xs ${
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
                    <div className="p-3 bg-white rounded-2xl border border-amber-300 shadow-sm space-y-2 animate-in fade-in">
                      <div className="flex items-center justify-between text-[11px] text-slate-600 font-bold">
                        <span>Map "{activeUnmatchedSearch}" to product:</span>
                        <span className="text-emerald-700 text-[10px]">Will be remembered for future billing</span>
                      </div>

                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={manualSearchQuery}
                          onChange={(e) => setManualSearchQuery(e.target.value)}
                          placeholder="Search catalog product to assign..."
                          className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-600"
                          autoFocus
                        />
                      </div>

                      <div className="max-h-36 overflow-y-auto divide-y divide-slate-100">
                        {products
                          .filter((p) =>
                            manualSearchQuery
                              ? p.name.toLowerCase().includes(manualSearchQuery.toLowerCase()) ||
                                p.brand.toLowerCase().includes(manualSearchQuery.toLowerCase()) ||
                                (p.technical_name?.toLowerCase().includes(manualSearchQuery.toLowerCase()) ?? false)
                              : true
                          )
                          .slice(0, 5)
                          .map((prod) => (
                            <button
                              key={prod.id}
                              type="button"
                              onClick={() => {
                                // 1. Save learned mapping for future speech recognition
                                saveLearnedVoiceMapping(activeUnmatchedSearch, prod.name);
                                setLearnedNotification(
                                  `Learned: "${activeUnmatchedSearch}" mapped to ${prod.name}. The AI model will recognize this automatically next time!`
                                );

                                // 2. Add product into current parsedResult checklist
                                setParsedResult((prev) => {
                                  if (!prev) return null;
                                  const existingIdx = prev.detectedItems.findIndex((i) => i.product.id === prod.id);
                                  let newItems = [...prev.detectedItems];
                                  if (existingIdx >= 0) {
                                    newItems[existingIdx].quantity += 1;
                                  } else {
                                    newItems.push({
                                      product: prod,
                                      quantity: 1,
                                      matchedPhrase: activeUnmatchedSearch,
                                    });
                                  }
                                  return {
                                    ...prev,
                                    detectedItems: newItems,
                                    unmatchedPhrases: prev.unmatchedPhrases.filter((u) => u !== activeUnmatchedSearch),
                                  };
                                });

                                // Check it
                                setCheckedItemIds((prev) => ({ ...prev, [prod.id]: true }));
                                setActiveUnmatchedSearch(null);
                                playBeep(1800, 60);
                              }}
                              className="w-full text-left py-2 px-2 hover:bg-emerald-50 rounded-lg flex items-center justify-between text-xs transition-colors"
                            >
                              <div>
                                <p className="font-extrabold text-slate-800">{prod.name}</p>
                                <p className="text-[10px] text-slate-500 font-mono">
                                  {prod.brand} • {formatINR(prod.retail_price)}
                                </p>
                              </div>
                              <span className="text-[11px] text-emerald-700 font-extrabold px-2 py-0.5 rounded-md bg-emerald-100">
                                ✓ Map & Check
                              </span>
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

        {/* Footer Actions with Verified Apply Counter */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-200 font-semibold text-xs transition-colors text-center"
          >
            Cancel
          </button>

          {(() => {
            const verifiedCount = parsedResult?.detectedItems.filter((i) => checkedItemIds[i.product.id]).length || 0;
            return (
              <button
                type="button"
                disabled={!parsedResult || verifiedCount === 0}
                onClick={handleApplyToCart}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  Apply Verified Items ({verifiedCount} of {parsedResult?.detectedItems.length || 0})
                </span>
              </button>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
