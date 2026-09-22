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
} from 'lucide-react';
import {
  searchAgronomyCompendium,
  calculateDrumRequirement,
} from '../../services/agronomyCompendium';
import { searchLocalProducts } from '../../lib/db';
import { Product } from '../../types/database';
import { useCartStore } from '../../store/useCartStore';
import { formatINR } from '../../lib/utils';
import { Badge } from '../ui/Badge';

interface AgriDoctorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AgriDoctorDrawer: React.FC<AgriDoctorDrawerProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'DISEASES' | 'SALTS'>('DISEASES');
  const [drumMultiplier, setDrumMultiplier] = useState<number>(1);
  const [localCatalog, setLocalCatalog] = useState<Product[]>([]);
  const [addedProductIds, setAddedProductIds] = useState<{ [id: string]: boolean }>({});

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

  // Helper to find matching local products for a technical salt or brand name
  const findMatchingLocalProducts = (keywords: string[]) => {
    return localCatalog.filter((p) => {
      const pTech = (p.technical_name || '').toLowerCase();
      const pName = p.name.toLowerCase();
      const pBrand = p.brand.toLowerCase();

      return keywords.some((kw) => {
        const cleanKw = kw.toLowerCase().trim();
        // Match core term if length > 3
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
                Himachal Horticulture Technical Salts, 200L Drum Dosages & Substitutes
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

        {/* Search & Drum Size Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-3">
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
                Diseases & Pests ({diseases.length})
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
            </div>

            {/* Orchard Tank Multiplier */}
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
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'DISEASES' ? (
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
                  {/* Title & Category */}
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

                  {/* Symptoms & Weather */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-700">
                    <p>
                      <strong className="text-slate-900">Symptoms:</strong> {disease.symptoms}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      <strong>Risk Weather:</strong> {disease.favorable_weather}
                    </p>
                  </div>

                  {/* Spray Stages */}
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

                  {/* Recommended Chemicals & 200L Drum Doses */}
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
                                          Stock: <strong className={prod.current_stock > 5 ? 'text-emerald-700' : 'text-amber-700'}>{prod.current_stock}</strong> {prod.unit_measure} • Batch: {prod.batch_no} • {pricingTier === 'CREDIT' ? 'Khata: ' : 'Cash: '}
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
          ) : (
            /* TECHNICAL SALTS TAB */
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

                    {/* Tank Mix Warnings */}
                    <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-start gap-1.5">
                      <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold">Tank Mixing Compatibility:</strong>{' '}
                        {salt.tank_mix_compatibility}
                      </div>
                    </div>

                    {/* Inventory Matches */}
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
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-700" />
            <span>Dosages standard for 200-Litre stationary power spray pumps</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close Research (Esc)
          </button>
        </div>
      </div>
    </div>
  );
};
