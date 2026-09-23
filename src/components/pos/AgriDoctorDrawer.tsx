import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  FlaskConical,
  Bug,
  Droplet,
  Plus,
  Check,
  Info,
  Calendar,
  Layers,
  Sparkles,
  Bot,
  Pin,
  ShieldCheck,
} from 'lucide-react';
import {
  searchAgronomyCompendium,
  calculateDrumRequirement,
} from '../../services/agronomyCompendium';
import {
  queryAIMarketIntel,
  AIMarketIntelResult,
  parseAdvisoryBulletin,
} from '../../services/aiAgronomyService';
import { searchLocalProducts, saveLocalAdvisory } from '../../lib/db';
import { Product, UniversityAdvisory } from '../../types/database';
import { useCartStore } from '../../store/useCartStore';
import { formatINR } from '../../lib/utils';
import { Badge } from '../ui/Badge';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface AgriDoctorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAdvisoryPinned?: (advisory: UniversityAdvisory) => void;
}

export const AgriDoctorDrawer: React.FC<AgriDoctorDrawerProps> = ({
  isOpen,
  onClose,
  onAdvisoryPinned,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'DISEASES' | 'SALTS' | 'AI_INTEL'>('DISEASES');
  const [drumMultiplier, setDrumMultiplier] = useState<number>(1);
  const [localCatalog, setLocalCatalog] = useState<Product[]>([]);
  const [addedProductIds, setAddedProductIds] = useState<{ [id: string]: boolean }>({});

  // AI Intel state
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIMarketIntelResult | null>(null);

  // University advisory ingestion state
  const [pastedAdvisoryText, setPastedAdvisoryText] = useState('');
  const [advisoryPinnedSuccess, setAdvisoryPinnedSuccess] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const pricingTier = useCartStore((state) => state.pricingTier);

  useEffect(() => {
    if (isOpen) {
      searchLocalProducts('').then(setLocalCatalog);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const { diseases, salts } = searchAgronomyCompendium(searchQuery);

  const handleAddToCart = (product: Product) => {
    const res = addItem(product, 1);
    if (res.success) {
      setAddedProductIds((prev) => ({ ...prev, [product.id]: true }));
      setTimeout(() => {
        setAddedProductIds((prev) => ({ ...prev, [product.id]: false }));
      }, 1500);
    }
  };

  const handleRunAiIntelQuery = async (queryToRun?: string) => {
    const q = queryToRun || aiQuery;
    if (!q.trim()) return;

    setAiLoading(true);
    try {
      const res = await queryAIMarketIntel(q);
      setAiResult(res);
      playBeep(2000, 80);
      triggerHaptic(50);
    } catch (err) {
      console.error('Error running AI intel query:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handlePinAdvisory = async () => {
    if (!pastedAdvisoryText.trim()) return;

    const parsed = parseAdvisoryBulletin(pastedAdvisoryText);
    const newAdvisory: UniversityAdvisory = {
      id: `adv-${Date.now()}`,
      title: parsed.title,
      source: 'Dr. Y.S. Parmar UHF Nauni',
      severity: parsed.severity,
      alert_text: parsed.alertText,
      recommended_chemicals: parsed.recommendedChemicals,
      is_active: true,
      published_date: new Date().toISOString().split('T')[0],
      created_at: new Date().toISOString(),
    };

    await saveLocalAdvisory(newAdvisory);
    setAdvisoryPinnedSuccess(true);
    playBeep(2200, 100);
    triggerHaptic(60);

    if (onAdvisoryPinned) {
      onAdvisoryPinned(newAdvisory);
    }

    setTimeout(() => {
      setAdvisoryPinnedSuccess(false);
      setPastedAdvisoryText('');
    }, 2000);
  };

  // Helper to find matching local products for a technical salt or brand name
  const findMatchingLocalProducts = (keywords: string[]) => {
    return localCatalog.filter((p) => {
      const pTech = (p.technical_name || '').toLowerCase();
      const pName = p.name.toLowerCase();
      const pBrand = p.brand.toLowerCase();

      return keywords.some((kw) => {
        const cleanKw = kw.toLowerCase().trim();
        const coreTerm = cleanKw.split(' ')[0];
        return (
          pTech.includes(cleanKw) ||
          pName.includes(cleanKw) ||
          pBrand.includes(cleanKw) ||
          (coreTerm.length >= 4 && (pTech.includes(coreTerm) || pName.includes(coreTerm)))
        );
      });
    });
  };

  const sampleAiPrompts = [
    'SDHI fungicides for apple scab',
    'Modern miticides for European red mite',
    'Premature leaf fall modern remedies',
    'Fluopyram vs Difenoconazole',
    'Mancozeb CIBRC regulatory status 2026',
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-emerald-900 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-800/80 border border-emerald-700">
              <FlaskConical className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-base tracking-tight">Agri-Doctor™ Compendium</h2>
                <span className="bg-emerald-700 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">
                  Shimla Orchard Desk
                </span>
              </div>
              <p className="text-xs text-emerald-200">
                Pathology Compendium, 200L Drum Dosages & Live AI Market Intel
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-emerald-300 hover:text-white hover:bg-emerald-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Navigation Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-3">
          {activeTab !== 'AI_INTEL' ? (
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search by Disease, Symptom, Hindi term or Salt (e.g. Scab, Nativo, Difenoconazole, पतझड़)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 shadow-xs"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="relative">
                <Bot className="w-4 h-4 text-purple-600 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Ask AI about new chemicals, SDHI molecules, CIBRC bans, or competitor brands..."
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRunAiIntelQuery()}
                  autoFocus
                  className="w-full bg-white border border-purple-300 rounded-xl pl-9 pr-24 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-purple-600 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => handleRunAiIntelQuery()}
                  disabled={aiLoading || !aiQuery.trim()}
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-3 rounded-lg bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Research</span>
                </button>
              </div>

              {/* Sample Prompts */}
              <div className="flex flex-wrap gap-1 items-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Trending:</span>
                {sampleAiPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setAiQuery(p);
                      handleRunAiIntelQuery(p);
                    }}
                    className="text-[10px] bg-white border border-slate-200 hover:border-purple-400 text-slate-600 hover:text-purple-800 px-2 py-0.5 rounded-md font-mono transition-colors"
                  >
                    "{p}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Controls: Active Tab and 200L Drum Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            {/* Tabs */}
            <div className="flex bg-slate-200/80 p-0.5 rounded-xl font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('DISEASES')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  activeTab === 'DISEASES'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Diseases ({diseases.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('SALTS')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  activeTab === 'SALTS'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Technical Salts ({salts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('AI_INTEL')}
                className={`px-3 py-1 rounded-lg flex items-center gap-1 transition-all ${
                  activeTab === 'AI_INTEL'
                    ? 'bg-purple-700 text-white shadow-xs'
                    : 'text-purple-900 hover:bg-purple-100'
                }`}
              >
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>AI Market Intel</span>
              </button>
            </div>

            {/* Orchard Tank Multiplier */}
            {activeTab !== 'AI_INTEL' && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <Droplet className="w-3.5 h-3.5 text-sky-600" />
                <span>Tank:</span>
                <div className="flex bg-white rounded-lg border border-slate-300 p-0.5">
                  {[1, 2, 4, 5].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setDrumMultiplier(count)}
                      className={`px-2 py-0.5 rounded font-mono font-bold ${
                        drumMultiplier === count
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {count * 200}L ({count}D)
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* TAB 1: DISEASES */}
          {activeTab === 'DISEASES' && (
            diseases.length === 0 ? (
              <div className="py-16 text-center text-slate-400 space-y-2">
                <Bug className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-xs">No apple diseases or pests matching "{searchQuery}"</p>
              </div>
            ) : (
              diseases.map((disease) => (
                <div
                  key={disease.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 space-y-3 hover:border-emerald-300 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm text-slate-900">{disease.name}</h3>
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                          {disease.hindi_name}
                        </span>
                      </div>
                      {disease.scientific_name && (
                        <p className="text-[11px] italic text-slate-500 font-mono">
                          {disease.scientific_name}
                        </p>
                      )}
                    </div>

                    <Badge
                      variant={
                        disease.category === 'FUNGAL'
                          ? 'danger'
                          : disease.category === 'PEST'
                          ? 'warning'
                          : 'info'
                      }
                      className="text-[10px] uppercase font-bold"
                    >
                      {disease.category}
                    </Badge>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-700">
                    <p>
                      <strong className="text-slate-900">Symptoms:</strong> {disease.symptoms}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      <strong>Risk Weather:</strong> {disease.favorable_weather}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600 flex-wrap">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="font-semibold">Vulnerable Stages:</span>
                    {disease.stages.map((stage) => (
                      <span
                        key={stage}
                        className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-medium text-[10px]"
                      >
                        {stage}
                      </span>
                    ))}
                  </div>

                  {/* Recommended Chemicals */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1 text-xs font-bold text-slate-800">
                      <Droplet className="w-3.5 h-3.5 text-sky-600" />
                      <span>Recommended Formulations & Tank Dosage:</span>
                    </div>

                    <div className="space-y-2">
                      {disease.recommended_salts.map((chem, idx) => {
                        const allKeywords = [chem.technical_name, ...chem.primary_brands];
                        const shopMatches = findMatchingLocalProducts(allKeywords);

                        return (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-slate-50/80 border border-slate-200 text-xs space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900 text-xs">
                                {chem.technical_name}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 uppercase">
                                {chem.action_type}
                              </span>
                            </div>

                            <div className="p-2 rounded-lg bg-sky-50/70 border border-sky-200 text-sky-900 font-mono text-[11px] flex items-center justify-between">
                              <span>
                                Dose ({drumMultiplier * 200}L Tank):{' '}
                                <strong>
                                  {calculateDrumRequirement(chem.standard_dosage_per_200l, drumMultiplier)}
                                </strong>
                              </span>
                            </div>

                            <p className="text-[11px] text-slate-600 italic">
                              Note: {chem.notes}
                            </p>

                            {/* In-Stock Shop Matches */}
                            {shopMatches.length > 0 && (
                              <div className="pt-2 border-t border-slate-200 space-y-1.5">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                  Available in Shop Inventory ({shopMatches.length}):
                                </span>
                                <div className="space-y-1">
                                  {shopMatches.map((prod) => (
                                    <div
                                      key={prod.id}
                                      className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200 shadow-xs"
                                    >
                                      <div>
                                        <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                                          <span>{prod.name}</span>
                                          <span className="text-[10px] text-emerald-700 font-normal">
                                            ({prod.brand})
                                          </span>
                                        </div>
                                        <div className="text-[10px] text-slate-500 font-mono">
                                          Stock: <strong className={prod.current_stock > 5 ? 'text-emerald-700' : 'text-amber-700'}>{prod.current_stock}</strong> {prod.unit_measure} • {pricingTier === 'CREDIT' ? 'Khata: ' : 'Cash: '}
                                          <strong className="text-slate-900 font-bold">
                                            {formatINR(pricingTier === 'CREDIT' ? (prod.credit_price || prod.retail_price) : prod.retail_price)}
                                          </strong>
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => handleAddToCart(prod)}
                                        disabled={prod.current_stock <= 0}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                                          addedProductIds[prod.id]
                                            ? 'bg-emerald-600 text-white'
                                            : prod.current_stock <= 0
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                                        }`}
                                      >
                                        {addedProductIds[prod.id] ? (
                                          <>
                                            <Check className="w-3.5 h-3.5" />
                                            <span>Added</span>
                                          </>
                                        ) : (
                                          <>
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Add to Cart</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))
            )
          )}

          {/* TAB 2: TECHNICAL SALTS */}
          {activeTab === 'SALTS' && (
            salts.length === 0 ? (
              <div className="py-16 text-center text-slate-400 space-y-2">
                <FlaskConical className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-xs">No technical salts matching "{searchQuery}"</p>
              </div>
            ) : (
              salts.map((salt) => {
                const shopMatches = findMatchingLocalProducts([salt.name, ...salt.popular_brands]);
                return (
                  <div
                    key={salt.id}
                    className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 space-y-3 hover:border-emerald-300 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900">{salt.name}</h3>
                        <p className="text-xs text-slate-500">{salt.mode_of_action}</p>
                      </div>
                      <Badge variant="info" className="text-[10px] uppercase font-bold">
                        {salt.category}
                      </Badge>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <p>
                        <strong className="text-slate-900">Standard 200L Dose:</strong>{' '}
                        <span className="font-mono text-emerald-800 font-bold">
                          {calculateDrumRequirement(salt.standard_dosage_per_200l, drumMultiplier)}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-600">
                        <strong>Target Pathogens:</strong> {salt.target_issues.join(', ')}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        <strong>Popular Trade Brands:</strong> {salt.popular_brands.join(', ')}
                      </p>
                    </div>

                    <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-start gap-1.5">
                      <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold">Tank Mixing Compatibility:</strong>{' '}
                        {salt.tank_mix_compatibility}
                      </div>
                    </div>

                    {shopMatches.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Ready to Dispense ({shopMatches.length} in inventory):
                        </span>
                        <div className="space-y-1">
                          {shopMatches.map((prod) => (
                            <div
                              key={prod.id}
                              className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200 shadow-xs"
                            >
                              <div>
                                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                                  <span>{prod.name}</span>
                                  <span className="text-[10px] text-emerald-700 font-normal">
                                    ({prod.brand})
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-500 font-mono">
                                  Stock: {prod.current_stock} {prod.unit_measure} • {pricingTier === 'CREDIT' ? 'Khata: ' : 'Cash: '}
                                  <strong className="text-slate-900 font-bold">
                                    {formatINR(pricingTier === 'CREDIT' ? (prod.credit_price || prod.retail_price) : prod.retail_price)}
                                  </strong>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleAddToCart(prod)}
                                disabled={prod.current_stock <= 0}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                                  addedProductIds[prod.id]
                                    ? 'bg-emerald-600 text-white'
                                    : prod.current_stock <= 0
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                                }`}
                              >
                                {addedProductIds[prod.id] ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Added</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add to Cart</span>
                                  </>
                                )}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )
          )}

          {/* TAB 3: LIVE AI MARKET INTEL & ADVISORY INGESTION */}
          {activeTab === 'AI_INTEL' && (
            <div className="space-y-4">
              {aiLoading ? (
                <div className="py-16 text-center space-y-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-3 border-purple-600 border-t-transparent mx-auto" />
                  <p className="text-xs font-bold text-purple-900">
                    Consulting Agrochemical Research & CIBRC Databases...
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Evaluating latest Himachal apple formulations and university trials
                  </p>
                </div>
              ) : aiResult ? (
                <div className="bg-white rounded-2xl border border-purple-200 shadow-sm p-4 space-y-4">
                  {/* Result Header */}
                  <div className="flex items-start justify-between gap-2 border-b border-purple-100 pb-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-purple-600" />
                        <h3 className="font-black text-sm text-slate-900">{aiResult.query}</h3>
                      </div>
                      <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full font-bold">
                        {aiResult.source === 'LIVE_GEMINI_SEARCH'
                          ? 'Live Gemini Web-Grounded Research'
                          : 'Himalayan Agrochemical Knowledge Base'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{aiResult.regulatoryStatus}</span>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-200/80 text-xs text-slate-800 leading-relaxed">
                    <p className="font-semibold text-purple-950">{aiResult.summary}</p>
                  </div>

                  {/* Extracted Molecules */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                      Target Formulations & 200L Drum Doses:
                    </h4>

                    <div className="space-y-2">
                      {aiResult.activeMolecules.map((mol, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between font-bold text-slate-900">
                            <span>{mol.chemicalName}</span>
                            <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                              {mol.actionType}
                            </span>
                          </div>

                          <div className="p-1.5 bg-sky-50 rounded-lg border border-sky-200 text-sky-900 font-mono text-[11px] flex justify-between">
                            <span>Standard 200L Dose:</span>
                            <strong className="text-sky-950">{mol.dosagePer200L}</strong>
                          </div>

                          <div className="text-[11px] text-slate-600">
                            <strong>Trade Brands:</strong> {mol.popularBrands.join(', ')}
                          </div>
                          <div className="text-[11px] text-slate-600">
                            <strong>Effective Against:</strong> {mol.targetPathogens.join(', ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cautions */}
                  {aiResult.cautionNotes && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                      <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold">Agronomic Caution:</strong>{' '}
                        {aiResult.cautionNotes}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-10 text-center space-y-2 text-slate-400">
                  <Bot className="w-10 h-10 mx-auto text-purple-300" />
                  <p className="text-xs font-semibold text-slate-600">
                    Ask any question about new chemicals, SDHI molecules, or university trials
                  </p>
                  <p className="text-[11px]">
                    Click a trending chip above or enter your search to get live advice
                  </p>
                </div>
              )}

              {/* Nauni Advisory Ingestor Section */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 mt-4">
                <div className="flex items-center gap-2">
                  <Pin className="w-4 h-4 text-emerald-700" />
                  <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                    Pin Dr. Y.S. Parmar UHF Nauni Advisory to POS
                  </h4>
                </div>
                <p className="text-[11px] text-slate-600">
                  Received an urgent university weather or disease alert? Paste it below to pin an
                  active advisory banner across all POS terminals.
                </p>

                <textarea
                  rows={3}
                  value={pastedAdvisoryText}
                  onChange={(e) => setPastedAdvisoryText(e.target.value)}
                  placeholder="Paste advisory text e.g. 'Dr. Y.S. Parmar UHF Nauni Advisory: High scab spore discharge alert in Theog belt after rain. Farmers advised to spray Score 25% EC (30ml/200L) or Nativo (80g/200L) within 48 hours.'"
                  className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />

                <button
                  type="button"
                  disabled={!pastedAdvisoryText.trim()}
                  onClick={handlePinAdvisory}
                  className="w-full py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all"
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>
                    {advisoryPinnedSuccess
                      ? 'Advisory Pinned to Counter!'
                      : 'Pin Advisory Banner to POS'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-700" />
            <span>Stationary 200L power spray tank calculations</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close (Esc)
          </button>
        </div>
      </div>
    </div>
  );
};
