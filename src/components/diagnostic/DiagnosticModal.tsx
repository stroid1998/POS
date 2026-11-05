import React, { useState, useEffect, useRef } from 'react';
import { useTenant } from '../../context/TenantContext';
import { useCartStore } from '../../store/useCartStore';
import { db } from '../../lib/db';
import { Product } from '../../types/database';
import {
  DiagnosticSearchResult,
  DiagnosticRemedy,
} from '../../types/diagnostic';
import {
  MASTER_DIAGNOSTIC_ENTITIES,
  MASTER_DIAGNOSTIC_PROBLEMS,
  MASTER_DIAGNOSTIC_REMEDIES,
} from '../../config/masterDiagnostics';
import {
  Search,
  Sparkles,
  Check,
  AlertTriangle,
  ShoppingCart,
  Plus,
  BookOpen,
  X,
  Stethoscope,
  Award,
} from 'lucide-react';
import { Button } from '../ui/Button';

interface DiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DiagnosticModal: React.FC<DiagnosticModalProps> = ({ isOpen, onClose }) => {
  const { tenant } = useTenant();
  const { addItem } = useCartStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DiagnosticSearchResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<DiagnosticSearchResult | null>(null);
  const [isAddingNewRemedy, setIsAddingNewRemedy] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);

  // New Remedy Form State
  const [newRemedyTitle, setNewRemedyTitle] = useState('');
  const [newRemedyDesc, setNewRemedyDesc] = useState('');
  const [newRemedyDosage, setNewRemedyDosage] = useState('');
  const [newRemedyAttribution, setNewRemedyAttribution] = useState('');

  const workerRef = useRef<Worker | null>(null);

  // Initialize WebWorker
  useEffect(() => {
    if (typeof Worker !== 'undefined') {
      try {
        const worker = new Worker(
          new URL('../../workers/diagnosticSearchWorker.ts', import.meta.url),
          { type: 'module' }
        );

        worker.onmessage = (e) => {
          const { type, results: searchResults } = e.data;
          if (type === 'SEARCH_RESULTS') {
            setResults(searchResults || []);
            if (searchResults && searchResults.length > 0 && !selectedResult) {
              setSelectedResult(searchResults[0]);
            }
          }
        };

        // Initialize worker with diagnostic database
        worker.postMessage({
          type: 'INIT',
          tenantId: tenant.id,
          entities: MASTER_DIAGNOSTIC_ENTITIES,
          problems: MASTER_DIAGNOSTIC_PROBLEMS,
          remedies: MASTER_DIAGNOSTIC_REMEDIES,
        });

        workerRef.current = worker;
      } catch (err) {
        console.warn('WebWorker fallback to main thread:', err);
      }
    }

    return () => {
      workerRef.current?.terminate();
    };
  }, [tenant.id]);

  // Trigger search on query change
  useEffect(() => {
    if (workerRef.current) {
      workerRef.current.postMessage({
        type: 'SEARCH',
        query,
        tenantId: tenant.id,
      });
    }
  }, [query, tenant.id]);

  if (!isOpen) return null;

  // 1-Click "Problem-to-Cart" Checkout
  const handleLoadRemedyToCart = async (remedy: DiagnosticRemedy) => {
    let addedCount = 0;

    // 1. Try to add via linked inventory UUIDs
    for (const prodId of remedy.recommended_product_ids) {
      const liveProduct = await db.products.get(prodId);
      if (liveProduct) {
        addItem(liveProduct, 1);
        addedCount++;
      }
    }

    // 2. If no products in DB yet, create demo placeholder products
    if (addedCount === 0 && remedy.recommended_products_payload) {
      for (const p of remedy.recommended_products_payload) {
        const demoProduct: Product = {
          id: `diag-prod-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          tenant_id: tenant.id,
          sku: `RX-${p.brand.toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`,
          name: p.name,
          brand: p.brand,
          category: 'Crop Remedy',
          unit_measure: 'PACK',
          pack_size: 1,
          retail_price: p.estimated_price,
          gst_rate: 18,
          current_stock: 50,
          batch_no: 'EXP-CURATIVE',
          expiry_date: '2027-12-31',
          is_active: true,
        };
        addItem(demoProduct, 1);
        addedCount++;
      }
    }

    setAddedFeedback(`Loaded ${addedCount} items for "${remedy.title}" to active cart!`);
    setTimeout(() => setAddedFeedback(null), 3500);
  };

  const handleSaveStoreHack = () => {
    if (!newRemedyTitle.trim() || !selectedResult) return;

    const newRemedy: DiagnosticRemedy = {
      id: `store-hack-${Date.now()}`,
      problem_id: selectedResult.problem.id,
      entity_id: selectedResult.entity.id,
      tenant_id: tenant.id,
      remedy_type: 'field_tested_hack',
      title: newRemedyTitle.trim(),
      description: newRemedyDesc.trim() || 'Store proprietary field discovery.',
      dosage_instructions: newRemedyDosage.trim() || 'Custom store recommended dosage.',
      farmer_attribution: newRemedyAttribution.trim() || `Verified by ${tenant.business_name}`,
      recommended_product_ids: [],
      verified_by_operator: true,
      efficacy_rating: 5,
    };

    // Update in worker
    if (workerRef.current) {
      workerRef.current.postMessage({
        type: 'APPEND_REMEDY',
        newRemedy,
      });
      // Re-trigger search
      workerRef.current.postMessage({
        type: 'SEARCH',
        query,
        tenantId: tenant.id,
      });
    }

    setSelectedResult((prev) =>
      prev ? { ...prev, remedies: [newRemedy, ...prev.remedies] } : null
    );

    setIsAddingNewRemedy(false);
    setNewRemedyTitle('');
    setNewRemedyDesc('');
    setNewRemedyDosage('');
    setNewRemedyAttribution('');
    setAddedFeedback('New proprietary store discovery saved!');
    setTimeout(() => setAddedFeedback(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-5xl h-[88vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold flex items-center gap-2">
                Strata Diagnostic Wiki & Remedy Engine
                <span className="text-[10px] bg-amber-500/15 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-mono">
                  Offline WebWorker
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Instant crop disease diagnosis, local farmer field-hacks & 1-tap cart prescription
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar Barcode-Friendly Input */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-800/80">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search symptom, crop, or vernacular name (e.g. 'Capsicum leaf curl', 'Scab', 'Kukda', 'Anthracnose')..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30 transition-all font-medium"
              autoFocus
            />
          </div>
        </div>

        {/* Feedback Alert Toast */}
        {addedFeedback && (
          <div className="bg-emerald-500 text-slate-950 font-bold px-4 py-2 text-xs flex items-center justify-center gap-2 animate-in slide-in-from-top-2">
            <Check className="w-4 h-4" /> {addedFeedback}
          </div>
        )}

        {/* Main 2-Column Split Pane */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Column: Problem List */}
          <div className="w-2/5 border-r border-slate-800 overflow-y-auto p-3 space-y-2.5 bg-slate-950/30">
            <div className="flex items-center justify-between px-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <span>Matching Diagnoses ({results.length})</span>
              <span className="text-[10px] text-slate-500">Click to inspect</span>
            </div>

            {results.map((res) => {
              const isSelected = selectedResult?.problem.id === res.problem.id;
              return (
                <div
                  key={res.problem.id}
                  onClick={() => {
                    setSelectedResult(res);
                    setIsAddingNewRemedy(false);
                  }}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800/90 border-amber-400/80 shadow-md ring-1 ring-amber-400/30'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-white line-clamp-1">
                      {res.problem.problem_name}
                    </span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0 ${
                        res.problem.severity === 'critical'
                          ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {res.problem.severity.toUpperCase()}
                    </span>
                  </div>

                  {res.problem.vernacular_name && (
                    <p className="text-[11px] text-amber-400/90 font-medium mb-1">
                      Local: {res.problem.vernacular_name}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-2">
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                      {res.entity?.name}
                    </span>
                    <span>•</span>
                    <span>{res.remedies.length} remedies</span>
                  </div>
                </div>
              );
            })}

            {results.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs">
                No matching disease or crop found for "{query}".
              </div>
            )}
          </div>

          {/* Right Column: In-Depth Diagnostic Dossier & Remedies */}
          <div className="w-3/5 overflow-y-auto p-5 space-y-5 bg-slate-900/40">
            {selectedResult ? (
              <>
                {/* Crop & Problem Header */}
                <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">
                        {selectedResult.entity?.category} • {selectedResult.entity?.name}
                      </span>
                      <h3 className="text-base font-extrabold text-white mt-0.5">
                        {selectedResult.problem.problem_name}
                      </h3>
                    </div>
                    {selectedResult.entity?.variety_or_model && (
                      <span className="text-[10px] px-2 py-1 rounded-lg bg-slate-800 text-slate-300 font-mono text-right">
                        {selectedResult.entity.variety_or_model}
                      </span>
                    )}
                  </div>

                  {/* Symptoms Bullet Matrix */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Recognized Field Symptoms:
                    </span>
                    <ul className="grid grid-cols-1 gap-1">
                      {selectedResult.problem.symptoms.map((s, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Remedies Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      Verified Curative Prescriptions ({selectedResult.remedies.length})
                    </h4>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsAddingNewRemedy(!isAddingNewRemedy)}
                      className="text-xs text-amber-400 border-amber-400/40 hover:bg-amber-400/10 cursor-pointer h-7"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      {isAddingNewRemedy ? 'Cancel' : 'Record Local Field Discovery'}
                    </Button>
                  </div>

                  {/* Add New Discovery Form */}
                  {isAddingNewRemedy && (
                    <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-3 animate-in fade-in">
                      <h5 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-400" />
                        Record Store Discovery / Field-Tested Hack
                      </h5>
                      <input
                        type="text"
                        value={newRemedyTitle}
                        onChange={(e) => setNewRemedyTitle(e.target.value)}
                        placeholder="Remedy Title (e.g. Evening Spray Cocktail + Adjuvant)"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                      />
                      <textarea
                        value={newRemedyDesc}
                        onChange={(e) => setNewRemedyDesc(e.target.value)}
                        placeholder="What happened? Why did standard advice fail and what worked in the field?"
                        rows={2}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white resize-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={newRemedyDosage}
                          onChange={(e) => setNewRemedyDosage(e.target.value)}
                          placeholder="Dosage (e.g. 1.5g/L water)"
                          className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                        />
                        <input
                          type="text"
                          value={newRemedyAttribution}
                          onChange={(e) => setNewRemedyAttribution(e.target.value)}
                          placeholder="Farmer / Staff Name"
                          className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                        />
                      </div>
                      <Button
                        size="sm"
                        onClick={handleSaveStoreHack}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                      >
                        Save to Store Knowledge Base
                      </Button>
                    </div>
                  )}

                  {/* Remedy Cards */}
                  {selectedResult.remedies.map((rem) => {
                    const isHack = rem.remedy_type === 'field_tested_hack';
                    return (
                      <div
                        key={rem.id}
                        className={`p-4 rounded-2xl border space-y-3 transition-all ${
                          isHack
                            ? 'bg-amber-950/20 border-amber-500/40 shadow-lg'
                            : 'bg-slate-950/60 border-slate-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                                  isHack
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                    : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                                }`}
                              >
                                {isHack ? '★ Local Store Discovery' : 'Standard University Protocol'}
                              </span>
                              {rem.farmer_attribution && (
                                <span className="text-[10px] text-slate-400 font-medium">
                                  {rem.farmer_attribution}
                                </span>
                              )}
                            </div>
                            <h5 className="text-sm font-bold text-white mt-1.5">{rem.title}</h5>
                          </div>

                          <Button
                            size="sm"
                            onClick={() => handleLoadRemedyToCart(rem)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3 py-1.5 h-8 flex items-center gap-1.5 shadow-md cursor-pointer shrink-0"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            Load to POS Cart
                          </Button>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">{rem.description}</p>

                        <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80 text-xs flex items-center justify-between">
                          <span className="text-slate-400 font-medium">Prescribed Dosage:</span>
                          <span className="text-amber-400 font-mono font-bold">
                            {rem.dosage_instructions}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2">
                <BookOpen className="w-8 h-8 text-slate-600" />
                <p className="text-xs">Select a disease diagnosis on the left to review verified remedies.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
