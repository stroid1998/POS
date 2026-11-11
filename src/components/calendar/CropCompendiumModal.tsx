import React, { useState } from 'react';
import {
  X,
  Search,
  BookOpen,
  Leaf,
  ShieldAlert,
  Sparkles,
  Droplets,
  Thermometer,
  Mountain,
  ChevronRight,
  FlaskConical,
  Clock,
  Layers,
} from 'lucide-react';
import {
  BOTANICAL_CROPS_DATABASE,
  DetailedCropProfile,
} from '../../data/botanicalCropsData';
import { Badge } from '../ui/Badge';

interface CropCompendiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCropId?: string;
}

export const CropCompendiumModal: React.FC<CropCompendiumModalProps> = ({
  isOpen,
  onClose,
  initialCropId,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'FRUIT' | 'VEGETABLE' | 'HERB_SPICE'>('ALL');
  const [selectedCrop, setSelectedCrop] = useState<DetailedCropProfile>(() => {
    if (initialCropId) {
      const found = BOTANICAL_CROPS_DATABASE.find((c) => c.id === initialCropId);
      if (found) return found;
    }
    return BOTANICAL_CROPS_DATABASE[0];
  });
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'DISEASES' | 'CONDITIONS'>('OVERVIEW');

  if (!isOpen) return null;

  const filteredCrops = BOTANICAL_CROPS_DATABASE.filter((c) => {
    const matchesCategory = selectedCategory === 'ALL' || c.category === selectedCategory;
    const matchesSearch =
      c.commonName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.hindiName.includes(searchQuery) ||
      c.botanicalName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-6xl h-[92vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header Bar */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-900/30">
              <Leaf className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black tracking-tight text-white uppercase">
                  Botanical Crop &amp; Horticultural Compendium
                </h2>
                <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  OFFLINE BOTANICAL REPOSITORY
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Growing parameters, elevation tolerances, and doctor-prescribed chemical cures for regional hill crops
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Master Body Grid: Sidebar Crop List + Detail Dossier */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Left Column: Crop Explorer */}
          <div className="w-full md:w-80 lg:w-96 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-950/40 flex flex-col shrink-0">
            {/* Search & Category Tabs */}
            <div className="p-3 space-y-2 border-b border-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search crop, botanical name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-bold">
                {(['ALL', 'FRUIT', 'VEGETABLE', 'HERB_SPICE'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat === 'ALL'
                      ? 'All'
                      : cat === 'FRUIT'
                      ? 'Fruits'
                      : cat === 'VEGETABLE'
                      ? 'Vegetables'
                      : 'Herbs & Spices'}
                  </button>
                ))}
              </div>
            </div>

            {/* Crop List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 p-2 space-y-1">
              {filteredCrops.map((crop) => {
                const isSelected = selectedCrop.id === crop.id;
                return (
                  <div
                    key={crop.id}
                    onClick={() => {
                      setSelectedCrop(crop);
                      setActiveTab('OVERVIEW');
                    }}
                    className={`p-3 rounded-2xl cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-gradient-to-r from-emerald-600/20 to-teal-600/10 border border-emerald-500/40 text-white'
                        : 'hover:bg-slate-800/50 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl shrink-0 border border-slate-700/80">
                        {crop.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-extrabold text-sm text-white truncate">{crop.commonName}</p>
                          <span className="text-[10px] text-slate-400 font-hindi shrink-0">({crop.hindiName})</span>
                        </div>
                        <p className="text-[11px] text-slate-400 italic truncate font-serif">
                          {crop.botanicalName}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isSelected ? 'text-emerald-400 translate-x-0.5' : 'text-slate-600'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Botanical Dossier */}
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-slate-900/60">
            {/* Dossier Hero Banner */}
            <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-3xl shadow-inner">
                  {selectedCrop.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      {selectedCrop.commonName}
                    </h1>
                    <span className="text-sm font-semibold text-emerald-400 font-hindi">
                      ({selectedCrop.hindiName})
                    </span>
                    <Badge variant={selectedCrop.category === 'FRUIT' ? 'success' : 'warning'}>
                      {selectedCrop.category}
                    </Badge>
                    {selectedCrop.isPerennial && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 font-bold">
                        PERENNIAL ORCHARD
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 italic font-serif mt-0.5">
                    Botanical Family &amp; Binomial: <strong className="text-slate-200">{selectedCrop.botanicalName}</strong>
                  </p>
                </div>
              </div>

              {/* Sub-Navigation Tabs */}
              <div className="flex items-center gap-2 bg-slate-800/80 p-1 rounded-xl border border-slate-700 self-start sm:self-center">
                {(['OVERVIEW', 'DISEASES', 'CONDITIONS'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === tab
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab === 'OVERVIEW'
                      ? 'Overview & About'
                      : tab === 'DISEASES'
                      ? `Diseases & Cures (${selectedCrop.diseases.length})`
                      : 'Soil & Elevation'}
                  </button>
                ))}
              </div>
            </div>

            {/* Dossier Content Body */}
            <div className="p-6 space-y-6 flex-1">
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'OVERVIEW' && (
                <div className="space-y-6 animate-in fade-in">
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-emerald-400" />
                      Horticultural Profile &amp; Economic Significance
                    </h3>
                    <p className="text-sm text-slate-200 leading-relaxed bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
                      {selectedCrop.about}
                    </p>
                  </div>

                  {/* Commercial Varieties */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Popular Himachal Commercial Cultivars &amp; Strains
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedCrop.varieties.map((v) => (
                        <span
                          key={v}
                          className="px-3 py-1 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700/80 font-mono"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Seasonal Window Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400">Growing Season</span>
                      <p className="text-xs font-bold text-emerald-400 font-mono">{selectedCrop.growingSeason}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400">Peak Mandi Harvest</span>
                      <p className="text-xs font-bold text-amber-400 font-mono">{selectedCrop.harvestWindow}</p>
                    </div>
                  </div>

                  {/* Nutritional & Fertigation Advisory */}
                  <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-800/40 space-y-1.5">
                    <h4 className="text-xs font-bold text-emerald-300 uppercase flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4 text-emerald-400" />
                      Fertigation &amp; Micronutrient Prescription
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedCrop.nutritionalAdvisory}
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 2: DISEASES & CHEMICAL CURES */}
              {activeTab === 'DISEASES' && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-400" />
                      Pathogen Diagnostics &amp; Standardized Nauni Chemical Prescriptions
                    </h3>
                    <span className="text-[11px] text-slate-500 font-mono">Per 200 Litre Apple Spray Drum</span>
                  </div>

                  <div className="space-y-4">
                    {selectedCrop.diseases.map((dis, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-800/60 rounded-2xl p-5 border border-slate-700/80 space-y-3 shadow-sm hover:border-slate-600 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-700/60 pb-2.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-sm text-white">{dis.name}</h4>
                              {dis.scientificName && (
                                <span className="text-[11px] text-slate-400 italic font-serif">
                                  ({dis.scientificName})
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-300 mt-1">{dis.symptoms}</p>
                          </div>
                          <span className="self-start sm:self-center text-[10px] font-bold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full shrink-0">
                            Critical Pathogen
                          </span>
                        </div>

                        {/* Prescribed Remedy Card */}
                        <div className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-700/60 space-y-2 text-xs">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                              <FlaskConical className="w-3.5 h-3.5" />
                              <span>Active Formulation: {dis.recommendedCure.chemicalSalt}</span>
                            </span>
                            <span className="font-mono text-[11px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded">
                              Dosage: {dis.recommendedCure.dosagePer200L}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap pt-1">
                            <span className="text-[11px] text-slate-400">Available Brands:</span>
                            {dis.recommendedCure.popularBrands.map((b) => (
                              <span key={b} className="px-2 py-0.5 rounded bg-slate-800 text-white font-bold text-[10px] border border-slate-700">
                                {b}
                              </span>
                            ))}
                            <span className="ml-auto text-[11px] font-mono text-slate-400">
                              PHI: <strong>{dis.recommendedCure.phiDays} days</strong>
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                            <strong className="text-slate-300">Preventive Timing:</strong> {dis.preventiveTiming}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: SOIL, ELEVATION & CLIMATIC CONDITIONS */}
              {activeTab === 'CONDITIONS' && (
                <div className="space-y-4 animate-in fade-in">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <Mountain className="w-4 h-4 text-sky-400" />
                    Agro-Climatic Parameters &amp; Terrain Requirements
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1.5">
                      <div className="flex items-center gap-2 text-sky-400 font-bold">
                        <Mountain className="w-4 h-4" />
                        <span>Optimal Elevation Range</span>
                      </div>
                      <p className="text-white font-mono font-semibold">{selectedCrop.optimalElevation}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1.5">
                      <div className="flex items-center gap-2 text-rose-400 font-bold">
                        <Thermometer className="w-4 h-4" />
                        <span>Temperature Tolerance</span>
                      </div>
                      <p className="text-white font-mono font-semibold">{selectedCrop.temperatureRange}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1.5">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold">
                        <Layers className="w-4 h-4" />
                        <span>Soil Texture &amp; pH</span>
                      </div>
                      <p className="text-white font-semibold">{selectedCrop.soilRequirements}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1.5">
                      <div className="flex items-center gap-2 text-blue-400 font-bold">
                        <Droplets className="w-4 h-4" />
                        <span>Water &amp; Irrigation Demands</span>
                      </div>
                      <p className="text-white font-semibold">{selectedCrop.waterRequirement}</p>
                    </div>

                    {selectedCrop.chillingHours && (
                      <div className="sm:col-span-2 p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1.5">
                        <div className="flex items-center gap-2 text-indigo-400 font-bold">
                          <Clock className="w-4 h-4" />
                          <span>Winter Chilling Hours Requirement (&lt; 7°C)</span>
                        </div>
                        <p className="text-white font-mono font-semibold">{selectedCrop.chillingHours}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
