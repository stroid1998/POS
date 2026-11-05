import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  TrendingUp,
  ChevronRight,
  Store,
  Building2,
  Layers,
} from 'lucide-react';
import {
  MasterCrop,
  AgroClimaticZoneId,
  CropCategory,
  PhenologicalStageTemplate,
} from '../../types/cropCalendar';
import { InterventionModal } from './InterventionModal';

interface FS25ConsoleViewProps {
  crops: MasterCrop[];
  activeZoneId: AgroClimaticZoneId;
  selectedCategory: 'ALL' | CropCategory;
  onSelectCategory: (cat: 'ALL' | CropCategory) => void;
}

const MONTHS_HEADER = [
  { name: 'MAR', label: 'EARLY SPRING' },
  { name: 'APR', label: 'MID SPRING' },
  { name: 'MAY', label: 'LATE SPRING' },
  { name: 'JUN', label: 'EARLY SUMMER' },
  { name: 'JUL', label: 'MID SUMMER' },
  { name: 'AUG', label: 'LATE SUMMER' },
  { name: 'SEP', label: 'EARLY FALL' },
  { name: 'OCT', label: 'MID FALL' },
  { name: 'NOV', label: 'LATE FALL' },
  { name: 'DEC', label: 'EARLY WINTER' },
  { name: 'JAN', label: 'MID WINTER' },
  { name: 'FEB', label: 'LATE WINTER' },
];

const MONTH_INDEX_MAP: Record<string, number> = {
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
  JAN: 1,
  FEB: 2,
};

export const FS25ConsoleView: React.FC<FS25ConsoleViewProps> = ({
  crops,
  activeZoneId,
  selectedCategory,
  onSelectCategory,
}) => {
  const [activeMenuTab, setActiveMenuTab] = useState<'CALENDAR' | 'PRICES'>('CALENDAR');

  // Phenology detail sub-toggle: 'STANDARD_FS25' vs 'DEEP_PHENOLOGY'
  const [phenologyMode, setPhenologyMode] = useState<'STANDARD_FS25' | 'DEEP_PHENOLOGY'>('DEEP_PHENOLOGY');

  // Focused crop in the Prices screen
  const [focusedCropId, setFocusedCropId] = useState<string>(crops[0]?.id || 'crop-apple');

  // Modal inspection
  const [selectedCropForModal, setSelectedCropForModal] = useState<MasterCrop | null>(null);
  const [selectedStageForModal, setSelectedStageForModal] = useState<PhenologicalStageTemplate | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filter crops
  const filteredCrops = crops.filter((c) => {
    const matchesCategory = selectedCategory === 'ALL' || c.category === selectedCategory;
    const hasData =
      (c.stagesByZone[activeZoneId] || []).length > 0 ||
      (c.plantingMonthsByZone[activeZoneId] || []).length > 0;
    return matchesCategory && hasData;
  });

  const focusedCrop =
    filteredCrops.find((c) => c.id === focusedCropId) || filteredCrops[0] || crops[0];

  const currentCalendarMonth = new Date().getMonth() + 1; // 1-12

  // Helper to determine which phenological stage is active in a given month
  const getStageForMonth = (crop: MasterCrop, monthNum: number): PhenologicalStageTemplate | undefined => {
    const stages = crop.stagesByZone[activeZoneId] || [];
    return stages.find((stg) => {
      const startM = stg.startMonth;
      const endM = (startM + Math.floor(stg.durationDays / 30)) % 12 || 12;
      if (startM <= endM) {
        return monthNum >= startM && monthNum <= endM;
      } else {
        return monthNum >= startM || monthNum <= endM;
      }
    });
  };

  // Mandi Sell Points for the Prices screen
  const MANDI_SELL_POINTS = [
    { name: 'Theog APMC Sub-Yard (Shali Bazar)', distance: '0.4 km', rateMultiplier: 1.0 },
    { name: 'Bhattakuffar Fruit Mandi (Shimla)', distance: '28 km', rateMultiplier: 1.06 },
    { name: 'Dhalli Apple Terminal Market', distance: '26 km', rateMultiplier: 1.04 },
    { name: 'Parwanoo Terminal Agro-Hub', distance: '110 km', rateMultiplier: 1.12 },
    { name: 'Azadpur National Mandi (Delhi)', distance: '360 km', rateMultiplier: 1.22 },
  ];

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white shadow-xs overflow-hidden font-sans">
      {/* 1. FS25 Top Header Bar (Native System Theme) */}
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-4">
        {/* Navigation Tabs (Crop Calendar vs Prices) */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl border border-slate-200 bg-slate-200/60">
          <button
            type="button"
            onClick={() => setActiveMenuTab('CALENDAR')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeMenuTab === 'CALENDAR'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Crop Calendar</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMenuTab('PRICES')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeMenuTab === 'PRICES'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Prices & Market Trends</span>
          </button>
        </div>

        {/* Right Controls: Phenological Sub-toggle + Category Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {activeMenuTab === 'CALENDAR' && (
            <div className="flex items-center p-1 rounded-xl border border-slate-200 bg-slate-100 mr-2">
              <button
                type="button"
                onClick={() => setPhenologyMode('DEEP_PHENOLOGY')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  phenologyMode === 'DEEP_PHENOLOGY'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="View full 6-stage biological phenology blocks inside the FS25 console"
              >
                <Layers className="w-3 h-3 text-emerald-100" />
                <span>Deep Phenology</span>
              </button>
              <button
                type="button"
                onClick={() => setPhenologyMode('STANDARD_FS25')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  phenologyMode === 'STANDARD_FS25'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Standard FS25 binary SOW & HARVEST blocks"
              >
                <span>Classic SOW / HARVEST</span>
              </button>
            </div>
          )}

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['ALL', 'FRUIT', 'VEGETABLE', 'PLANTATION', 'HERB_SPICE'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat === 'ALL'
                  ? 'All Crops'
                  : cat === 'FRUIT'
                  ? '🍎 Fruits'
                  : cat === 'VEGETABLE'
                  ? '🫑 Vegetables'
                  : cat === 'PLANTATION'
                  ? '🍵 Plantation'
                  : '🫚 Herbs & Spices'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. MODE A: FS25 CROP CALENDAR MATRIX (WITH INTEGRATED PHENOLOGY) */}
      {activeMenuTab === 'CALENDAR' && (
        <div className="p-6 space-y-4">
          {/* Sub-Legend Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-slate-600 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200">
            {phenologyMode === 'DEEP_PHENOLOGY' ? (
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                  Phenological Bands:
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-purple-500"></span>
                  <span className="text-[11px] font-bold text-slate-700">Propagation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-[#22c55e]"></span>
                  <span className="text-[11px] font-bold text-slate-700">Establishment / SOW</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-blue-500"></span>
                  <span className="text-[11px] font-bold text-slate-700">Vegetative Canopy</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-amber-500"></span>
                  <span className="text-[11px] font-bold text-slate-700">Bloom & Fruit Set</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-[#d97706]"></span>
                  <span className="text-[11px] font-bold text-slate-700">Harvest Window</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-slate-500"></span>
                  <span className="text-[11px] text-slate-600">Dormancy</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-md bg-[#22c55e] shadow-xs"></span>
                  <span className="font-bold tracking-wide text-slate-800">
                    PLANTING / SOWING WINDOW
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-md bg-[#d97706] shadow-xs"></span>
                  <span className="font-bold tracking-wide text-slate-800">
                    HARVESTING WINDOW
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-md bg-slate-200 border border-slate-300"></span>
                  <span className="text-slate-500">VEGETATIVE / REST</span>
                </div>
              </div>
            )}

            <div className="text-[11px] font-mono text-slate-500">
              * Click any cell to inspect university spray schedule & chemical dosages
            </div>
          </div>

          {/* High-Density Matrix Grid */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <div className="min-w-[1020px]">
              {/* Table Column Headers */}
              <div className="grid grid-cols-[240px_repeat(12,1fr)] font-mono text-xs font-black divide-x divide-slate-200 border-b border-slate-200 bg-slate-100 text-slate-800">
                <div className="p-3.5 text-left uppercase tracking-widest text-[11px] text-slate-500">
                  CROP & BOTANICAL
                </div>

                {MONTHS_HEADER.map((m) => {
                  const mIndex = MONTH_INDEX_MAP[m.name];
                  const isCurrent = mIndex === currentCalendarMonth;
                  return (
                    <div
                      key={m.name}
                      className={`p-2.5 text-center flex flex-col items-center justify-center transition-all ${
                        isCurrent ? 'bg-emerald-50 ring-2 ring-emerald-500 z-10' : ''
                      }`}
                    >
                      <span className={`text-xs font-black ${isCurrent ? 'text-emerald-700' : 'text-slate-700'}`}>
                        {m.name}
                      </span>
                      {isCurrent && (
                        <span className="text-[8px] font-bold px-1 py-0.5 rounded mt-0.5 uppercase tracking-wider text-emerald-800 bg-emerald-200/80">
                          NOW
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Rows: One per Crop */}
              <div className="divide-y divide-slate-200">
                {filteredCrops.length === 0 ? (
                  <div className="p-12 text-center text-xs font-mono text-slate-400">
                    No crops configured for this category in the active agro-climatic zone.
                  </div>
                ) : (
                  filteredCrops.map((crop) => {
                    const plantingMonths = crop.plantingMonthsByZone[activeZoneId] || [];
                    const harvestMonths = crop.harvestMonthsByZone[activeZoneId] || [];

                    return (
                      <div
                        key={crop.id}
                        className="grid grid-cols-[240px_repeat(12,1fr)] divide-x divide-slate-100 hover:bg-slate-50 transition-colors group"
                      >
                        {/* Crop Left Info */}
                        <div
                          onClick={() => {
                            setSelectedCropForModal(crop);
                            setSelectedStageForModal((crop.stagesByZone[activeZoneId] || [])[0] || null);
                            setIsModalOpen(true);
                          }}
                          className="p-3 flex items-center justify-between gap-3 bg-slate-50/50 group-hover:bg-slate-100/70 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-2xl p-1 rounded-xl border border-slate-200 bg-white shadow-2xs">
                              {crop.icon}
                            </span>
                            <div className="min-w-0">
                              <h4 className="text-xs font-black truncate text-slate-900 group-hover:text-emerald-700 transition-colors">
                                {crop.commonName}
                              </h4>
                              <p className="text-[10px] truncate font-mono text-slate-500">
                                {crop.botanicalName}
                              </p>
                            </div>
                          </div>

                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-mono uppercase shrink-0">
                            {crop.isPerennial ? 'Perennial' : 'Seasonal'}
                          </span>
                        </div>

                        {/* 12 Months Cells */}
                        {MONTHS_HEADER.map((m) => {
                          const mIndex = MONTH_INDEX_MAP[m.name];
                          const isCurrent = mIndex === currentCalendarMonth;
                          const stage = getStageForMonth(crop, mIndex);

                          const isPlanting = plantingMonths.includes(mIndex);
                          const isHarvest = harvestMonths.includes(mIndex);

                          return (
                            <div
                              key={m.name}
                              onClick={() => {
                                setSelectedCropForModal(crop);
                                setSelectedStageForModal(stage || (crop.stagesByZone[activeZoneId] || [])[0] || null);
                                setIsModalOpen(true);
                              }}
                              className={`p-1.5 flex items-center justify-center transition-all cursor-pointer ${
                                isCurrent ? 'bg-emerald-50/50' : ''
                              }`}
                            >
                              {phenologyMode === 'DEEP_PHENOLOGY' && stage ? (
                                <div
                                  style={{ backgroundColor: stage.colorHex }}
                                  className="w-full h-9 rounded-lg text-white font-black text-[9px] flex flex-col items-center justify-center shadow-xs transition-transform hover:scale-105 px-1 text-center font-mono leading-tight hover:brightness-110"
                                  title={`${crop.commonName} in ${m.name}: ${stage.name} (${stage.stageKey}) - Click to inspect spray recipes`}
                                >
                                  <span className="truncate w-full font-black uppercase drop-shadow-2xs">
                                    {stage.stageKey === 'ESTABLISHMENT'
                                      ? 'PLANT'
                                      : stage.stageKey === 'HARVEST_WINDOW'
                                      ? 'HARVEST'
                                      : stage.stageKey === 'FLOWERING_FRUIT_SET'
                                      ? 'BLOOM'
                                      : stage.stageKey === 'VEGETATIVE'
                                      ? 'CANOPY'
                                      : stage.stageKey === 'PROPAGATION'
                                      ? 'NURSERY'
                                      : 'DORMANT'}
                                  </span>
                                  <span className="text-[8px] font-medium opacity-90 truncate w-full hidden sm:block drop-shadow-2xs">
                                    {stage.name.split(' ')[0]}
                                  </span>
                                </div>
                              ) : isPlanting ? (
                                <div
                                  className="w-full h-9 rounded-lg bg-[#22c55e] hover:bg-[#16a34a] text-white font-black text-[10px] flex items-center justify-center shadow-xs transition-transform hover:scale-105 uppercase font-mono tracking-tight"
                                  title={`${crop.commonName} - Planting / Sowing in ${m.name}`}
                                >
                                  PLANT
                                </div>
                              ) : isHarvest ? (
                                <div
                                  className="w-full h-9 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white font-black text-[10px] flex items-center justify-center shadow-xs transition-transform hover:scale-105 uppercase font-mono tracking-tight"
                                  title={`${crop.commonName} - Harvest in ${m.name}`}
                                >
                                  HARVEST
                                </div>
                              ) : (
                                <div className="w-full h-7 rounded-sm border bg-slate-100/60 border-slate-200/50"></div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MODE B: FS25 CROP PRICE FLUCTUATION CHART (SPLIT SCREEN) */}
      {activeMenuTab === 'PRICES' && (
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Crop Commodities List */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col h-[560px] shadow-xs">
            <div className="p-3.5 border-b border-slate-200 bg-slate-100 flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                Commodities & Crops
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                {filteredCrops.length} Registered
              </span>
            </div>

            <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
              {filteredCrops.map((crop) => {
                const isSelected = crop.id === focusedCrop.id;
                const peakMonth = crop.priceTrends.reduce((prev, curr) =>
                  curr.estimatedPricePerUnit > prev.estimatedPricePerUnit ? curr : prev
                );

                return (
                  <div
                    key={crop.id}
                    onClick={() => setFocusedCropId(crop.id)}
                    className={`p-3 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-50 border-l-4 border-l-emerald-600 text-emerald-950 font-bold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl p-1 rounded-lg border border-slate-200 bg-slate-50">
                        {crop.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-black truncate">{crop.commonName}</div>
                        <div className="text-[10px] font-mono truncate text-slate-500">
                          Peak: <strong className="text-emerald-700">{peakMonth.monthName}</strong> (₹{peakMonth.estimatedPricePerUnit}/{peakMonth.unitLabel})
                        </div>
                      </div>
                    </div>

                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isSelected ? 'text-emerald-600 translate-x-1' : 'text-slate-400'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Annual Price Fluctuation Graph */}
          <div className="lg:col-span-8 space-y-5">
            {/* Upper Card: Annual Fluctuation Graph */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl p-1.5 rounded-xl border border-slate-200 bg-slate-50">
                    {focusedCrop.icon}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black tracking-tight text-slate-900">
                        {focusedCrop.commonName}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border bg-emerald-100 text-emerald-800 border-emerald-200">
                        ANNUAL PRICE TRAJECTORY
                      </span>
                    </div>
                    <p className="text-xs font-mono text-slate-500">
                      Benchmark: {focusedCrop.priceTrends[0]?.unitLabel} • Regional High Altitude Index
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-emerald-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]"></span>
                    <span>Peak Sell Window</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-rose-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                    <span>Harvest Glut</span>
                  </div>
                </div>
              </div>

              {/* The 12-Month FS25 Style Fluctuation Bar Graph */}
              <div className="pt-2">
                <div className="h-44 flex items-end justify-between gap-2 border-b border-slate-200 pb-2 px-2 relative">
                  {/* Baseline indicator line */}
                  <div className="absolute left-0 right-0 top-1/2 border-b border-dashed border-slate-300 pointer-events-none">
                    <span className="text-[9px] font-mono px-1 text-slate-400 bg-white">
                      Annual Average Benchmark Baseline
                    </span>
                  </div>

                  {MONTHS_HEADER.map((m) => {
                    const mIndex = MONTH_INDEX_MAP[m.name];
                    const pt =
                      focusedCrop.priceTrends.find((p) => p.monthIndex === mIndex) ||
                      focusedCrop.priceTrends[0];
                    const isCurrent = mIndex === currentCalendarMonth;

                    const heightPercent = Math.min(
                      Math.max(45 + pt.percentageVsBase * 0.9, 15),
                      95
                    );

                    return (
                      <div
                        key={m.name}
                        className="flex-1 flex flex-col items-center justify-end h-full group"
                      >
                        {/* Percentage Pill */}
                        <span
                          className={`text-[9px] font-mono font-bold mb-1 transition-opacity ${
                            pt.percentageVsBase >= 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {pt.percentageVsBase >= 0
                            ? `+${pt.percentageVsBase}%`
                            : `${pt.percentageVsBase}%`}
                        </span>

                        {/* Visual Bar */}
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full max-w-[28px] rounded-t-lg transition-all shadow-xs group-hover:brightness-110 ${
                            pt.trend === 'PEAK'
                              ? 'bg-[#22c55e]'
                              : pt.trend === 'ABOVE_AVG'
                              ? 'bg-amber-400'
                              : pt.trend === 'AVERAGE'
                              ? 'bg-slate-300'
                              : 'bg-rose-500'
                          } ${isCurrent ? 'ring-2 ring-slate-900' : ''}`}
                        ></div>

                        {/* Month Label */}
                        <span
                          className={`text-[10px] font-mono font-bold mt-2 ${
                            isCurrent ? 'text-emerald-700 font-black' : 'text-slate-500'
                          }`}
                        >
                          {m.name}
                        </span>

                        {/* Price Tag */}
                        <span className="text-[9px] font-mono font-medium text-slate-700">
                          ₹{pt.estimatedPricePerUnit}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Lower Card: Sell Points */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-emerald-600" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                    Selling Stations & Regional Mandi Comparison
                  </h4>
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  Current Season Arbitrage
                </span>
              </div>

              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                {MANDI_SELL_POINTS.map((sp, idx) => {
                  const baseRate = focusedCrop.priceTrends.find(
                    (p) => p.monthIndex === currentCalendarMonth
                  )?.estimatedPricePerUnit || 2000;
                  const mandiRate = Math.round(baseRate * sp.rateMultiplier);

                  return (
                    <div
                      key={idx}
                      className="p-3 flex items-center justify-between gap-4 text-xs font-mono transition-colors hover:bg-slate-100/70"
                    >
                      <div className="flex items-center gap-2.5">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        <div>
                          <span className="font-bold text-slate-800">{sp.name}</span>
                          <span className="ml-2 text-[10px] text-slate-400">({sp.distance})</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-sm font-black text-emerald-700">
                          ₹{mandiRate}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                          {sp.rateMultiplier > 1.0 ? `+${Math.round((sp.rateMultiplier - 1) * 100)}% Premium` : 'Local Yard'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Inspector */}
      {selectedCropForModal && (
        <InterventionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          crop={selectedCropForModal}
          stage={selectedStageForModal || (selectedCropForModal.stagesByZone[activeZoneId] || [])[0] || null}
        />
      )}
    </div>
  );
};
