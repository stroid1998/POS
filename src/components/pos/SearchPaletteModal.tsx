import React, { useEffect, useState, useRef } from 'react';
import { Search, X, Package, Calendar, AlertCircle, CornerDownLeft, Zap } from 'lucide-react';
import { searchLocalProducts } from '../../lib/db';
import { useCartStore, determineUnitPrice } from '../../store/useCartStore';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { Product } from '../../types/database';
import { formatINR, formatQuantityWithUnit } from '../../lib/utils';
import { Badge } from '../ui/Badge';

interface SearchPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchPaletteModal: React.FC<SearchPaletteModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const addItem = useCartStore((state) => state.addItem);
  const pricingTier = useCartStore((state) => state.pricingTier);
  const selectedCustomer = useCartStore((state) => state.selectedCustomer);

  const [isListening, setIsListening] = useState(false);

  // Load products matching query
  useEffect(() => {
    if (!isOpen) return;

    let isCurrent = true;
    const fetchMatches = async () => {
      const prods = await searchLocalProducts(query);
      if (isCurrent) {
        setResults(prods);
        setSelectedIndex(0);
      }
    };

    fetchMatches();
    return () => {
      isCurrent = false;
    };
  }, [query, isOpen]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults([]);
      setIsListening(false);
    }
  }, [isOpen]);

  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice search is not supported in this browser.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      inputRef.current?.focus();
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    
    recognition.start();
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1 < results.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelectProduct(results[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const handleSelectProduct = (product: Product) => {
    const res = addItem(product);
    if (res.success) {
      playBeep(1800, 80);
      triggerHaptic(50);
      onClose();
    }
  };

  const isExpiringSoon = (expiryDateStr: string): boolean => {
    const expiry = new Date(expiryDateStr);
    const now = new Date();
    const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 3600 * 24);
    return diffDays <= 90 && diffDays > 0;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-200 flex items-center gap-3 bg-slate-50/60">
          <Search className="w-5 h-5 text-emerald-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? "Listening..." : "Type or speak Brand, Trade Name, Salt..."}
            className="w-full bg-transparent border-none text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm font-medium"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={handleVoiceSearch}
              className={`p-2 rounded-full transition-colors ${
                isListening ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
              }`}
              title="Voice Search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
            </button>
            <span className="hidden sm:inline-block text-[11px] font-mono text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
              ESC
            </span>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
          {results.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Package className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 font-medium">No agricultural products found</p>
              <p className="text-[11px] text-slate-400">
                Try searching by technical active ingredient or brand name
              </p>
            </div>
          ) : (
            results.map((product, idx) => {
              const isSelected = idx === selectedIndex;
              const expiring = isExpiringSoon(product.expiry_date);
              const activeRate = determineUnitPrice(product, 1, pricingTier, undefined, selectedCustomer?.credit_markup_percent);

              return (
                <div
                  key={product.id}
                  onClick={() => handleSelectProduct(product)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${
                    isSelected ? 'bg-emerald-50 border border-emerald-200' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{product.name}</span>
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                        {product.category}
                      </Badge>
                      {expiring && (
                        <Badge variant="warning" className="text-[10px] py-0 px-1.5 gap-1 font-mono">
                          <AlertCircle className="w-3 h-3" />
                          <span>FEFO</span>
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <span className="text-emerald-700 font-semibold">
                        {product.technical_name || product.brand}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-500 font-mono text-[11px]">
                        Batch: {product.batch_no}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-500 font-mono text-[11px] flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        Exp: {product.expiry_date}
                      </span>
                    </div>

                    {/* Salt Alternate Finder Trigger */}
                    {product.technical_name && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuery(product.technical_name || '');
                        }}
                        className="text-[10px] text-emerald-800 hover:text-emerald-950 bg-emerald-100 hover:bg-emerald-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1 font-semibold transition-colors cursor-pointer mt-0.5"
                        title="Click to find all store brands containing this exact active ingredient"
                      >
                        <Zap className="w-2.5 h-2.5 fill-current text-emerald-600" />
                        <span>Filter Salt Alternates ({product.technical_name})</span>
                      </button>
                    )}
                  </div>

                  <div className="text-right space-y-1">
                    <div className="flex items-baseline justify-end gap-1">
                      <span className="font-mono font-black text-slate-900 text-sm">
                        {formatINR(activeRate)}
                      </span>
                      {pricingTier === 'CREDIT' && (
                        <span className="text-[9px] font-bold text-amber-700 font-mono bg-amber-50 px-1 rounded">
                          Khata
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600">
                      Stock: {formatQuantityWithUnit(product.current_stock, product.unit_measure)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Navigation Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="font-mono bg-white border border-slate-200 px-1 rounded text-[10px]">↑</span>
              <span className="font-mono bg-white border border-slate-200 px-1 rounded text-[10px]">↓</span>
              <span>Navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3 text-emerald-600" />
              <span>Select & Add to Cart</span>
            </span>
          </div>
          <span className="font-medium text-emerald-800">
            {results.length} active orchard inputs
          </span>
        </div>
      </div>
    </div>
  );
};
