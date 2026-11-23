import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  MapPin,
  ArrowRight,
  RefreshCw,
  Droplets,
  Search,
  Filter,
  Layers,
  Info,
  ChevronRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FS25ConsoleView } from '../components/calendar/FS25ConsoleView';
import { WeatherThreatBanner } from '../components/calendar/WeatherThreatBanner';
import { InterventionModal } from '../components/calendar/InterventionModal';
import {
  AGRO_CLIMATIC_ZONES,
  MASTER_CROPS,
  MOCK_WEATHER_RIBBON,
} from '../data/cropCalendarData';
import {
  AgroClimaticZoneId,
  CropCategory,
  WeatherDayForecast,
  MasterCrop,
  PhenologicalStageTemplate,
} from '../types/cropCalendar';
import { weatherService } from '../services/weatherService';

export const CropCalendarPage: React.FC = () => {
  const navigate = useNavigate();

  // Top Tab Switcher: CALENDAR (12-Month Gantt & Mandi Prices) vs SPRAY_SCHEDULE (Crop Spray Protocols & Doses)
  const [activeTab, setActiveTab] = useState<'CALENDAR' | 'SPRAY_SCHEDULE'>('CALENDAR');

  // Selected Regional Zone
  const [activeZoneId, setActiveZoneId] = useState<AgroClimaticZoneId>('WESTERN_HIMALAYAN_TEMPERATE');

  // Category filter
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CropCategory>('ALL');

  // Live Weather State
  const [weatherForecast, setWeatherForecast] = useState<WeatherDayForecast[]>(MOCK_WEATHER_RIBBON);
  const [isWeatherLoading, setIsWeatherLoading] = useState<boolean>(false);

  // Spray Schedule specific state
  const [spraySearchQuery, setSpraySearchQuery] = useState('');
  const [selectedCropId, setSelectedCropId] = useState<string>('crop-apple');
  const [activeStageDetail, setActiveStageDetail] = useState<{
    stage: PhenologicalStageTemplate;
    crop: MasterCrop;
  } | null>(null);

  const currentZone =
    AGRO_CLIMATIC_ZONES.find((z) => z.id === activeZoneId) || AGRO_CLIMATIC_ZONES[0];

  const zoneCoords = weatherService.getCoordinates(activeZoneId);

  // Load live weather when zone changes
  useEffect(() => {
    let isMounted = true;
    setIsWeatherLoading(true);

    weatherService
      .fetch7DayForecast(activeZoneId)
      .then((data) => {
        if (isMounted) {
          setWeatherForecast(data);
        }
      })
      .catch((err) => {
        console.warn('Weather fetch error:', err);
      })
      .finally(() => {
        if (isMounted) {
          setIsWeatherLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeZoneId]);

  const zoneCrops = useMemo(() => {
    return MASTER_CROPS.filter(
      (c) =>
        (c.stagesByZone[activeZoneId] || []).length > 0 ||
        (c.plantingMonthsByZone[activeZoneId] || []).length > 0
    );
  }, [activeZoneId]);

  // Filter crops for Spray Schedule tab
  const filteredSprayCrops = useMemo(() => {
    return MASTER_CROPS.filter((crop) => {
      const matchesZone = crop.applicableZones.includes(activeZoneId);
      const matchesCategory = selectedCategory === 'ALL' || crop.category === selectedCategory;
      const matchesSearch =
        crop.commonName.toLowerCase().includes(spraySearchQuery.toLowerCase()) ||
        (crop.hindiName && crop.hindiName.toLowerCase().includes(spraySearchQuery.toLowerCase())) ||
        crop.botanicalName.toLowerCase().includes(spraySearchQuery.toLowerCase());
      return matchesZone && matchesCategory && matchesSearch;
    });
  }, [activeZoneId, selectedCategory, spraySearchQuery]);

  // Selected crop for spray schedule view
  const selectedSprayCrop = useMemo(() => {
    return (
      filteredSprayCrops.find((c) => c.id === selectedCropId) ||
      filteredSprayCrops[0] ||
      MASTER_CROPS[0]
    );
  }, [filteredSprayCrops, selectedCropId]);

  const selectedCropStages = useMemo(() => {
    if (!selectedSprayCrop) return [];
    return selectedSprayCrop.stagesByZone[activeZoneId] || [];
  }, [selectedSprayCrop, activeZoneId]);

  const totalSprayRecipes = useMemo(() => {
    return selectedCropStages.reduce(
      (acc, stg) => acc + (stg.recommendedSpraysOrNutrients?.length || 0),
      0
    );
  }, [selectedCropStages]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-900">
      {/* 1. Unified Agronomy Header */}
      <div className="rounded-3xl p-5 sm:p-6 border border-slate-200/90 bg-white shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border bg-emerald-100 text-emerald-800 border-emerald-200 font-mono">
                AGRONOMY INTELLIGENCE HUB
              </span>
              <span className="text-xs font-mono text-slate-500">
                UHF Nauni &amp; FS25 Agricultural Precision Engine
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-2xs shrink-0">
                {activeTab === 'CALENDAR' ? (
                  <CalendarIcon className="w-6 h-6 stroke-[2]" />
                ) : (
                  <Droplets className="w-6 h-6 stroke-[2]" />
                )}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                  {activeTab === 'CALENDAR'
                    ? 'Crop Calendar & Market Price Matrix'
                    : 'Crop Spray Schedules & Agronomic Protocols'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  {activeTab === 'CALENDAR'
                    ? '12-Month Sowing & Harvest matrix calibrated to regional agro-climatic realities and mandi benchmark prices.'
                    : 'Stage-wise chemical salts, tank-mix ratios per 200L drum, Pre-Harvest Intervals (PHI), and disease control.'}
                </p>
              </div>
            </div>
          </div>

          {/* Regional Zone Switcher */}
          <div className="flex items-center gap-2.5 p-2 rounded-2xl border border-slate-200 bg-slate-50 shrink-0">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-xs font-bold text-slate-600">Region:</span>
            <select
              value={activeZoneId}
              onChange={(e) => setActiveZoneId(e.target.value as AgroClimaticZoneId)}
              className="border border-slate-300 bg-white text-slate-900 text-xs font-bold rounded-xl px-2.5 py-1.5 shadow-2xs focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
            >
              {AGRO_CLIMATIC_ZONES.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 2. Main Tab Segmented Controller */}
        <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/80 w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('CALENDAR')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'CALENDAR'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarIcon className="w-4 h-4 text-emerald-600" />
            <span>12-Month Crop Matrix &amp; Mandi Prices</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('SPRAY_SCHEDULE')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'SPRAY_SCHEDULE'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Droplets className="w-4 h-4 text-teal-600" />
            <span>Stage-wise Spray Schedules &amp; Dosages</span>
          </button>
        </div>
      </div>

      {/* 3. Metric Indicator Cards (Dynamic per tab) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Active Regional Crops
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{zoneCrops.length}</span>
            <span className="text-xs font-medium text-emerald-700">Configured</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {activeTab === 'CALENDAR' ? 'Sowing & Harvest Blocks' : 'Selected Crop Stages'}
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {activeTab === 'CALENDAR'
                ? zoneCrops.reduce(
                    (acc, c) =>
                      acc +
                      (c.plantingMonthsByZone[activeZoneId] || []).length +
                      (c.harvestMonthsByZone[activeZoneId] || []).length,
                    0
                  )
                : selectedCropStages.length}
            </span>
            <span className="text-xs font-medium text-blue-600">
              {activeTab === 'CALENDAR' ? 'Active Blocks' : 'Target Windows'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {activeTab === 'CALENDAR' ? 'Spray Window Today' : 'Chemical Rx Formulations'}
            </span>
            {isWeatherLoading && <RefreshCw className="w-3 h-3 text-slate-400 animate-spin" />}
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            {activeTab === 'CALENDAR' ? (
              <>
                <span
                  className={`text-2xl font-black ${
                    weatherForecast[0]?.sprayCondition === 'OPTIMAL'
                      ? 'text-emerald-700'
                      : weatherForecast[0]?.sprayCondition === 'MARGINAL'
                      ? 'text-amber-600'
                      : 'text-rose-600'
                  }`}
                >
                  {weatherForecast[0]?.sprayCondition || 'OPTIMAL'}
                </span>
                <span className="text-xs font-medium text-slate-500">Weather Ready</span>
              </>
            ) : (
              <>
                <span className="text-2xl font-black text-teal-800">{totalSprayRecipes}</span>
                <span className="text-xs font-medium text-slate-500">Salts Defined</span>
              </>
            )}
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Fast POS Terminal
          </span>
          <button
            type="button"
            onClick={() => navigate('/pos')}
            className="mt-1 flex items-center justify-between text-xs font-bold transition-colors text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            <span>Open Cashier Counter</span>
            <ArrowRight className="w-4 h-4 text-emerald-600" />
          </button>
        </div>
      </div>

      {/* 4. Tab 1: FS25 12-Month Sowing / Harvest Matrix */}
      {activeTab === 'CALENDAR' && (
        <FS25ConsoleView
          crops={MASTER_CROPS}
          activeZoneId={activeZoneId}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      )}

      {/* 5. Tab 2: Detailed Stage-wise Spray Schedule & Dosages */}
      {activeTab === 'SPRAY_SCHEDULE' && (
        <div className="space-y-6">
          {/* Crop Selector Ribbon */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-teal-700" />
                <h3 className="text-sm font-extrabold text-slate-900">Choose Crop For Spray Plan</h3>
                <span className="text-xs text-slate-400 font-mono">
                  ({filteredSprayCrops.length} crops found)
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {(['ALL', 'FRUIT', 'VEGETABLE', 'HERB_SPICE', 'PLANTATION'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#0e525b] text-white shadow-2xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      {cat === 'ALL' ? 'All' : cat}
                    </button>
                  )
                )}

                <div className="relative ml-auto sm:ml-2">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search crop..."
                    value={spraySearchQuery}
                    onChange={(e) => setSpraySearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-teal-500 outline-none w-36 sm:w-44"
                  />
                </div>
              </div>
            </div>

            {/* Crops Button Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {filteredSprayCrops.map((crop) => {
                const isSelected = selectedSprayCrop?.id === crop.id;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => setSelectedCropId(crop.id)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50/70 shadow-xs ring-2 ring-teal-500/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 bg-white'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{crop.icon || '🌱'}</span>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-black truncate ${
                          isSelected ? 'text-teal-950' : 'text-slate-800'
                        }`}
                      >
                        {crop.commonName}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {crop.hindiName?.split(' ')[0] || crop.category}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detailed Crop Spray Plan Cards */}
          {selectedSprayCrop && (
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-6">
              {/* Profile Bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3.5">
                  <span className="text-4xl p-2 rounded-2xl bg-slate-50 border border-slate-200 shrink-0">
                    {selectedSprayCrop.icon || '🌱'}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-black text-slate-900">
                        {selectedSprayCrop.commonName}
                      </h2>
                      {selectedSprayCrop.hindiName && (
                        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {selectedSprayCrop.hindiName}
                        </span>
                      )}
                      <span className="text-xs font-mono italic text-slate-400">
                        ({selectedSprayCrop.botanicalName})
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-1 flex-wrap">
                      <span>
                        <strong>Optimal Elevation:</strong> {selectedSprayCrop.optimalElevation}
                      </span>
                      <span>•</span>
                      <span>
                        <strong>Temperature:</strong> {selectedSprayCrop.temperatureRange}
                      </span>
                      <span>•</span>
                      <span>
                        <strong>Varieties:</strong> {selectedSprayCrop.varieties.slice(0, 3).join(', ')}...
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="px-3.5 py-2 rounded-xl bg-teal-50 border border-teal-200 text-center">
                    <span className="text-[10px] uppercase font-bold text-teal-800 tracking-wider">
                      Stages
                    </span>
                    <p className="text-base font-black text-teal-950">{selectedCropStages.length}</p>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                      Formulations
                    </span>
                    <p className="text-base font-black text-emerald-950">{totalSprayRecipes}</p>
                  </div>
                </div>
              </div>

              {/* Stage by stage cards */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-teal-700" />
                    Stage-by-Stage Spray Protocols &amp; Interventions
                  </h3>
                  <span className="text-xs text-slate-400">
                    Click any card for full tank-mix instruction or WhatsApp advisory
                  </span>
                </div>

                {selectedCropStages.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-700">
                      No specific stages defined for {selectedSprayCrop.commonName} in {currentZone.name}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedCropStages.map((stage, idx) => {
                      const sprays = stage.recommendedSpraysOrNutrients || [];
                      return (
                        <div
                          key={stage.stageKey + idx}
                          onClick={() =>
                            setActiveStageDetail({ stage, crop: selectedSprayCrop })
                          }
                          className="rounded-2xl border border-slate-200/90 bg-white hover:border-teal-400 hover:shadow-md transition-all p-4.5 cursor-pointer flex flex-col justify-between group"
                        >
                          <div className="space-y-3">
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
                                title={`Stage indicator: ${stage.name}`}
                              />
                            </div>

                            {/* Operations */}
                            {stage.keyActivities && stage.keyActivities.length > 0 && (
                              <div className="bg-slate-50/80 rounded-xl p-2.5 text-xs text-slate-600 space-y-1">
                                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                  Target Orchard Operations:
                                </span>
                                <ul className="list-disc list-inside text-[11px] space-y-0.5 text-slate-700">
                                  {stage.keyActivities.slice(0, 2).map((act, i) => (
                                    <li key={i} className="truncate">
                                      {act}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Sprays */}
                            <div className="space-y-2">
                              <span className="text-[10px] font-black uppercase text-teal-800 tracking-wider flex items-center gap-1">
                                <Droplets className="w-3 h-3 text-teal-600" />
                                Prescribed Spray Formulations ({sprays.length}):
                              </span>

                              {sprays.length === 0 ? (
                                <p className="text-xs italic text-slate-400">
                                  Cultural &amp; mechanical management only. No chemical spray required.
                                </p>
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

                          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-teal-800">
                            <span className="text-[11px] text-slate-400 group-hover:text-teal-700 transition-colors">
                              Inspect Protocol &amp; Send WhatsApp Rx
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
        </div>
      )}

      {/* 6. Live 7-Day Agronomic Weather Ribbon */}
      <WeatherThreatBanner
        forecast={weatherForecast}
        locationLabel={zoneCoords.label}
        elevation={currentZone.elevationRange}
        isDarkTheme={false}
      />

      {/* 7. Modal for detail and WhatsApp sharing */}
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
