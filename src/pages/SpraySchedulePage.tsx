import React, { useState, useMemo } from 'react';
import {
  Search,
  Droplets,
  ChevronRight,
  Filter,
  Layers,
  Info,
} from 'lucide-react';
import { MASTER_CROPS, AGRO_CLIMATIC_ZONES } from '../data/cropCalendarData';
import { MasterCrop, AgroClimaticZoneId, CropCategory, PhenologicalStageTemplate } from '../types/cropCalendar';
import { InterventionModal } from '../components/calendar/InterventionModal';

export const SpraySchedulePage: React.FC = () => {
  const [activeZoneId, setActiveZoneId] = useState<AgroClimaticZoneId>('WESTERN_HIMALAYAN_TEMPERATE');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CropCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCropId, setSelectedCropId] = useState<string>('crop-apple');
  
  // Modal for individual stage spray detail & WhatsApp broadcast
  const [activeStageDetail, setActiveStageDetail] = useState<{
    stage: PhenologicalStageTemplate;
    crop: MasterCrop;
  } | null>(null);

  // Filter crops by zone, category and search query
  const filteredCrops = useMemo(() => {
    return MASTER_CROPS.filter((crop) => {
      const matchesZone = crop.applicableZones.includes(activeZoneId);
      const matchesCategory = selectedCategory === 'ALL' || crop.category === selectedCategory;
      const matchesSearch =
        crop.commonName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (crop.hindiName && crop.hindiName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        crop.botanicalName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesZone && matchesCategory && matchesSearch;
    });
  }, [activeZoneId, selectedCategory, searchQuery]);

  // Selected crop for the main schedule view
  const selectedCrop = useMemo(() => {
    return filteredCrops.find((c) => c.id === selectedCropId) || filteredCrops[0] || MASTER_CROPS[0];
  }, [filteredCrops, selectedCropId]);

  // Stages for the selected crop in the active zone
  const cropStages = useMemo(() => {
    if (!selectedCrop) return [];
    return selectedCrop.stagesByZone[activeZoneId] || [];
  }, [selectedCrop, activeZoneId]);

  // Count total spray recipes across all stages
  const totalSprayRecipes = useMemo(() => {
    return cropStages.reduce((acc, stg) => acc + (stg.recommendedSpraysOrNutrients?.length || 0), 0);
  }, [cropStages]);

  const activeZone = AGRO_CLIMATIC_ZONES.find((z) => z.id === activeZoneId);

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* 1. Header & Zone Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 text-[#0e525b] flex items-center justify-center shrink-0 shadow-2xs">
              <Droplets className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full font-mono">
                  Agronomy Master Engine
                </span>
                <span className="text-[11px] text-slate-500">UHF Nauni &amp; CIBRC Verified</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                Crop Spray Schedules &amp; Agronomic Protocols
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Stage-wise chemical salts, tank-mix ratios per 200L drum, Pre-Harvest Intervals (PHI), and disease control for each crop.
              </p>
            </div>
          </div>

          {/* Zone Selector */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/90 rounded-2xl p-2 shrink-0">
            <span className="text-xs font-bold text-slate-600 pl-1">Zone:</span>
            <select
              value={activeZoneId}
              onChange={(e) => setActiveZoneId(e.target.value as AgroClimaticZoneId)}
              className="text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
            >
              {AGRO_CLIMATIC_ZONES.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Crop Selector Ribbon & Category Filter */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-teal-700" />
            <h3 className="text-sm font-extrabold text-slate-900">Select Crop</h3>
            <span className="text-xs text-slate-400 font-mono">({filteredCrops.length} available)</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Category tabs */}
            {(['ALL', 'FRUIT', 'VEGETABLE', 'HERB_SPICE', 'PLANTATION'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#0e525b] text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {cat === 'ALL' ? 'All Crops' : cat}
              </button>
            ))}

            {/* Quick Search */}
            <div className="relative ml-auto sm:ml-2">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search crop..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-teal-500 outline-none w-36 sm:w-44"
              />
            </div>
          </div>
        </div>

        {/* Crops Horizontal / Grid Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {filteredCrops.map((crop) => {
            const isSelected = selectedCrop?.id === crop.id;
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => setSelectedCropId(crop.id)}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/60 shadow-xs ring-2 ring-teal-500/20'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 bg-white'
                }`}
              >
                <span className="text-2xl shrink-0">{crop.icon || '🌱'}</span>
                <div className="min-w-0">
                  <p className={`text-xs font-extrabold truncate ${isSelected ? 'text-teal-950' : 'text-slate-800'}`}>
                    {crop.commonName}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">{crop.hindiName?.split(' ')[0] || crop.category}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Selected Crop Detail Card & Spray Overview */}
      {selectedCrop && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-6">
          {/* Crop Profile Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3.5">
              <span className="text-4xl p-2 rounded-2xl bg-slate-50 border border-slate-200 shrink-0">
                {selectedCrop.icon || '🌱'}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-slate-900">{selectedCrop.commonName}</h2>
                  {selectedCrop.hindiName && (
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      {selectedCrop.hindiName}
                    </span>
                  )}
                  <span className="text-xs font-mono italic text-slate-400">({selectedCrop.botanicalName})</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 mt-1 flex-wrap">
                  <span><strong>Optimal Elevation:</strong> {selectedCrop.optimalElevation}</span>
                  <span>•</span>
                  <span><strong>Temperature:</strong> {selectedCrop.temperatureRange}</span>
                  <span>•</span>
                  <span><strong>Cultivars / Varieties:</strong> {selectedCrop.varieties.slice(0, 3).join(', ')}...</span>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-2 rounded-xl bg-teal-50 border border-teal-200 text-center">
                <span className="text-[10px] uppercase font-bold text-teal-800 tracking-wider">Stages</span>
                <p className="text-base font-black text-teal-950">{cropStages.length}</p>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">Rx Formulations</span>
                <p className="text-base font-black text-emerald-950">{totalSprayRecipes}</p>
              </div>
            </div>
          </div>

          {/* Stage by Stage Spray Schedule Timeline */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-teal-700" />
                  Stage-wise Spray Schedules &amp; Interventions
                </h3>
                <p className="text-xs text-slate-500">
                  Click any stage card to view full tank-mix instructions or generate formatted WhatsApp advisory.
                </p>
              </div>
            </div>

            {cropStages.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No specific stages defined for {selectedCrop.commonName} in {activeZone?.name}</p>
                <p className="text-xs text-slate-400 mt-1">Select another agro-climatic zone or inspect general crop compendium.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cropStages.map((stage, idx) => {
                  const sprays = stage.recommendedSpraysOrNutrients || [];
                  return (
                    <div
                      key={stage.stageKey + idx}
                      onClick={() => setActiveStageDetail({ stage, crop: selectedCrop })}
                      className="rounded-2xl border border-slate-200/90 bg-white hover:border-teal-400/80 hover:shadow-md transition-all p-4.5 cursor-pointer flex flex-col justify-between group"
                    >
                      <div className="space-y-3">
                        {/* Stage Banner */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase">
                                Stage {idx + 1}
                              </span>
                              <span className="text-[11px] font-bold text-slate-400">
                                Month {stage.startMonth} • {stage.durationDays} Days Duration
                              </span>
                            </div>
                            <h4 className="text-sm sm:text-base font-black text-slate-900 mt-1 group-hover:text-teal-800 transition-colors">
                              {stage.name}
                            </h4>
                          </div>

                          <div
                            className="w-3.5 h-3.5 rounded-full shrink-0 mt-1"
                            style={{ backgroundColor: stage.colorHex }}
                            title={`Stage color indicator: ${stage.name}`}
                          />
                        </div>

                        {/* Key Operations */}
                        {stage.keyActivities && stage.keyActivities.length > 0 && (
                          <div className="bg-slate-50/80 rounded-xl p-2.5 text-xs text-slate-600 space-y-1">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                              Target Orchard Operations:
                            </span>
                            <ul className="list-disc list-inside text-[11px] space-y-0.5 text-slate-700">
                              {stage.keyActivities.slice(0, 2).map((act, i) => (
                                <li key={i} className="truncate">{act}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Recommended Sprays List */}
                        <div className="space-y-2">
                          <span className="text-[10px] font-black uppercase text-teal-800 tracking-wider flex items-center gap-1">
                            <Droplets className="w-3 h-3 text-teal-600" />
                            Prescribed Spray Formulations ({sprays.length}):
                          </span>

                          {sprays.length === 0 ? (
                            <p className="text-xs italic text-slate-400">Cultural &amp; mechanical management only. No chemical spray required.</p>
                          ) : (
                            <div className="space-y-1.5">
                              {sprays.map((spray, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="p-2 rounded-xl border border-teal-100 bg-teal-50/40 flex items-center justify-between text-xs gap-2"
                                >
                                  <div className="min-w-0">
                                    <p className="font-extrabold text-slate-900 text-xs truncate">
                                      {spray.productName}
                                    </p>
                                    <p className="text-[10px] text-teal-800 font-mono truncate">
                                      {spray.saltName}
                                    </p>
                                  </div>

                                  <div className="text-right shrink-0">
                                    <span className="inline-block px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-white text-emerald-800 border border-emerald-200">
                                      {spray.dosagePer200L}
                                    </span>
                                    {spray.phiDays !== undefined && spray.phiDays > 0 && (
                                      <p className="text-[9px] text-rose-600 font-bold mt-0.5">
                                        PHI: {spray.phiDays}d
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Footer action */}
                      <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-teal-800">
                        <span className="text-[11px] text-slate-400 group-hover:text-teal-700 transition-colors">
                          Inspect Complete Protocol &amp; WhatsApp Rx
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-teal-700 transition-all" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detail / WhatsApp Broadcast Modal */}
      {activeStageDetail && (
        <InterventionModal
          isOpen={Boolean(activeStageDetail)}
          onClose={() => setActiveStageDetail(null)}
          stage={activeStageDetail.stage}
          crop={activeStageDetail.crop}
        />
      )}
    </div>
  );
};
