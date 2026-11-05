import React, { useState } from 'react';
import {
  TrendingUp,
  Calendar,
} from 'lucide-react';
import { MasterCrop, AgroClimaticZoneId, CropCategory } from '../../types/cropCalendar';
import { InterventionModal } from './InterventionModal';

interface CropMatrixGridProps {
  crops: MasterCrop[];
  activeZoneId: AgroClimaticZoneId;
  selectedCategory: 'ALL' | CropCategory;
  onSelectCategory: (cat: 'ALL' | CropCategory) => void;
}

const MONTH_COLS = [
  { name: 'JAN', index: 1, season: 'WINTER', seasonColor: 'text-sky-600 bg-sky-50' },
  { name: 'FEB', index: 2, season: 'WINTER', seasonColor: 'text-sky-600 bg-sky-50' },
  { name: 'MAR', index: 3, season: 'SPRING', seasonColor: 'text-emerald-600 bg-emerald-50' },
  { name: 'APR', index: 4, season: 'SPRING', seasonColor: 'text-emerald-600 bg-emerald-50' },
  { name: 'MAY', index: 5, season: 'SUMMER', seasonColor: 'text-amber-600 bg-amber-50' },
  { name: 'JUN', index: 6, season: 'SUMMER', seasonColor: 'text-amber-600 bg-amber-50' },
  { name: 'JUL', index: 7, season: 'MONSOON', seasonColor: 'text-blue-600 bg-blue-50' },
  { name: 'AUG', index: 8, season: 'MONSOON', seasonColor: 'text-blue-600 bg-blue-50' },
  { name: 'SEP', index: 9, season: 'AUTUMN', seasonColor: 'text-orange-600 bg-orange-50' },
  { name: 'OCT', index: 10, season: 'AUTUMN', seasonColor: 'text-orange-600 bg-orange-50' },
  { name: 'NOV', index: 11, season: 'POST-MONSOON', seasonColor: 'text-indigo-600 bg-indigo-50' },
  { name: 'DEC', index: 12, season: 'WINTER', seasonColor: 'text-sky-600 bg-sky-50' },
];

export const CropMatrixGrid: React.FC<CropMatrixGridProps> = ({
  crops,
  activeZoneId,
  selectedCategory,
  onSelectCategory,
}) => {
  const [activeTab, setActiveTab] = useState<'CALENDAR' | 'PRICE_TRENDS'>('CALENDAR');
  const [selectedCropForDetail, setSelectedCropForDetail] = useState<MasterCrop | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  // Filter crops
  const filteredCrops = crops.filter((crop) => {
    const matchesCategory = selectedCategory === 'ALL' || crop.category === selectedCategory;
    const hasDataInZone =
      (crop.plantingMonthsByZone[activeZoneId] || []).length > 0 ||
      (crop.harvestMonthsByZone[activeZoneId] || []).length > 0 ||
      (crop.stagesByZone[activeZoneId] || []).length > 0;
    return matchesCategory && hasDataInZone;
  });

  const currentMonthIndex = new Date().getMonth() + 1; // 1 to 12

  const handleRowClick = (crop: MasterCrop) => {
    const stages = crop.stagesByZone[activeZoneId] || [];
    if (stages.length > 0) {
      setSelectedCropForDetail(crop);
      setIsInspectorOpen(true);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden space-y-4">
      {/* Top Bar: View Mode Switcher + Category Filters */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Toggle Mode: FS25 Crop Calendar vs FS25 Price Fluctuation Chart */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('CALENDAR')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'CALENDAR'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>Crop Calendar Matrix</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('PRICE_TRENDS')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'PRICE_TRENDS'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-amber-600" />
            <span>Mandi Price Trends Chart</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => onSelectCategory('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            All Crops ({crops.length})
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('FRUIT')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedCategory === 'FRUIT'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70 border border-emerald-200/60'
            }`}
          >
            <span>🍎</span> Fruits
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('VEGETABLE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedCategory === 'VEGETABLE'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-blue-50 text-blue-800 hover:bg-blue-100/70 border border-blue-200/60'
            }`}
          >
            <span>🫑</span> Vegetables
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('PLANTATION')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedCategory === 'PLANTATION'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100/70 border border-amber-200/60'
            }`}
          >
            <span>🍵</span> Plantation
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('HERB_SPICE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedCategory === 'HERB_SPICE'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-purple-50 text-purple-800 hover:bg-purple-100/70 border border-purple-200/60'
            }`}
          >
            <span>🫚</span> Herbs & Spices
          </button>
        </div>
      </div>

      {/* Legend Indicator */}
      <div className="px-5 py-2.5 bg-slate-50 border-y border-slate-100 flex flex-wrap items-center justify-between text-xs font-semibold text-slate-600 gap-3">
        {activeTab === 'CALENDAR' ? (
          <>
            <div className="flex items-center gap-4">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                Calendar Matrix Legend:
              </span>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-md bg-emerald-500 shadow-xs"></span>
                <span>Planting / Sowing Window</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-md bg-sky-200 border border-sky-400/60"></span>
                <span>Growing & Vegetative</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-md bg-orange-600 shadow-xs"></span>
                <span>Harvest Window</span>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 italic">
              * Click any crop row to inspect university spray schedule & dosages
            </span>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                Price Chart Legend:
              </span>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                <span>Peak Price (Best Month to Sell)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                <span>Above Average Rate</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                <span>Harvest Glut / Depressed Rate</span>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              Benchmark Source: APMC Shimla, Theog, Parwanoo & Guwahati Mandis
            </span>
          </>
        )}
      </div>

      {/* Main Grid View */}
      <div className="overflow-x-auto p-4 sm:p-5">
        <div className="min-w-[900px] border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
          {/* Header Row: Months (1 to 12) */}
          <div className="grid grid-cols-[220px_repeat(12,1fr)] bg-slate-900 text-white font-mono text-xs font-bold divide-x divide-slate-800">
            <div className="p-3 text-left font-black tracking-wider text-slate-300 uppercase">
              Crops & Varieties
            </div>
            {MONTH_COLS.map((col) => {
              const isCurrent = col.index === currentMonthIndex;
              return (
                <div
                  key={col.index}
                  className={`p-2.5 text-center flex flex-col items-center justify-center transition-all ${
                    isCurrent ? 'bg-emerald-700/60 ring-1 ring-emerald-400' : ''
                  }`}
                >
                  <span className={`text-xs font-black ${isCurrent ? 'text-emerald-300' : 'text-white'}`}>
                    {col.name}
                  </span>
                  {isCurrent && (
                    <span className="text-[9px] uppercase tracking-wider text-emerald-300 bg-emerald-950/80 px-1 py-0.2 rounded mt-0.5">
                      Now
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Matrix Rows: One per Crop */}
          <div className="divide-y divide-slate-200 bg-white">
            {filteredCrops.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs">
                No crops available for the selected category in this region.
              </div>
            ) : (
              filteredCrops.map((crop) => {
                const plantingMonths = crop.plantingMonthsByZone[activeZoneId] || [];
                const growingMonths = crop.growingMonthsByZone[activeZoneId] || [];
                const harvestMonths = crop.harvestMonthsByZone[activeZoneId] || [];

                return (
                  <div
                    key={crop.id}
                    onClick={() => handleRowClick(crop)}
                    className="grid grid-cols-[220px_repeat(12,1fr)] divide-x divide-slate-100 hover:bg-slate-50/80 cursor-pointer transition-colors group"
                  >
                    {/* Left Sticky Column: Crop Icon, Name, Category */}
                    <div className="p-3 flex items-center justify-between gap-2.5 bg-slate-50/50 group-hover:bg-slate-100/60 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl p-1 bg-white rounded-xl shadow-2xs border border-slate-200/60 shrink-0">
                          {crop.icon}
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-xs font-black text-slate-900 truncate tracking-tight">
                            {crop.commonName}
                          </h4>
                          <p className="text-[10px] text-slate-500 truncate font-medium">
                            {crop.botanicalName}
                          </p>
                        </div>
                      </div>

                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 uppercase shrink-0 font-mono">
                        {crop.isPerennial ? 'Perennial' : 'Annual'}
                      </span>
                    </div>

                    {/* 12 Month Cells */}
                    {activeTab === 'CALENDAR' ? (
                      /* Mode A: Farming Simulator 25 Calendar Matrix */
                      MONTH_COLS.map((m) => {
                        const isPlanting = plantingMonths.includes(m.index);
                        const isHarvest = harvestMonths.includes(m.index);
                        const isGrowing = growingMonths.includes(m.index);
                        const isCurrent = m.index === currentMonthIndex;

                        return (
                          <div
                            key={m.index}
                            className={`p-1.5 flex items-center justify-center transition-all ${
                              isCurrent ? 'bg-emerald-50/40' : ''
                            }`}
                          >
                            {isPlanting ? (
                              <div
                                className="w-full h-8 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center shadow-xs transition-transform hover:scale-102 uppercase"
                                title={`${crop.commonName} - Planting/Sowing in ${m.name}`}
                              >
                                SOW
                              </div>
                            ) : isHarvest ? (
                              <div
                                className="w-full h-8 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] flex items-center justify-center shadow-xs transition-transform hover:scale-102 uppercase"
                                title={`${crop.commonName} - Harvest in ${m.name}`}
                              >
                                HARVEST
                              </div>
                            ) : isGrowing ? (
                              <div
                                className="w-full h-6 rounded-md bg-sky-100 border border-sky-300/70 text-sky-800 font-bold text-[9px] flex items-center justify-center"
                                title={`${crop.commonName} - Growing/Canopy in ${m.name}`}
                              >
                                GROW
                              </div>
                            ) : (
                              <div className="w-full h-4 rounded-sm bg-slate-100/50"></div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      /* Mode B: Farming Simulator 25 Price Fluctuation Trend */
                      MONTH_COLS.map((m) => {
                        const priceInfo =
                          crop.priceTrends.find((pt) => pt.monthIndex === m.index) ||
                          crop.priceTrends[0];
                        const isCurrent = m.index === currentMonthIndex;

                        return (
                          <div
                            key={m.index}
                            className={`p-1 flex flex-col items-center justify-center transition-all ${
                              isCurrent ? 'bg-amber-50/50' : ''
                            }`}
                            title={`${crop.commonName} in ${m.name}: ₹${priceInfo.estimatedPricePerUnit} / ${priceInfo.unitLabel} (${priceInfo.mandiBenchmark})`}
                          >
                            {/* Fluctuation Bar Height & Color */}
                            <div className="w-full h-12 flex flex-col justify-end items-center px-1">
                              <div
                                style={{
                                  height: `${Math.min(
                                    Math.max(30 + priceInfo.percentageVsBase * 0.8, 15),
                                    100
                                  )}%`,
                                }}
                                className={`w-full rounded-md transition-all flex items-center justify-center text-[9px] font-mono font-black ${
                                  priceInfo.trend === 'PEAK'
                                    ? 'bg-emerald-500 text-white shadow-xs'
                                    : priceInfo.trend === 'ABOVE_AVG'
                                    ? 'bg-amber-400 text-slate-900'
                                    : priceInfo.trend === 'AVERAGE'
                                    ? 'bg-slate-300 text-slate-800'
                                    : 'bg-rose-400 text-white'
                                }`}
                              >
                                {priceInfo.percentageVsBase > 0
                                  ? `+${priceInfo.percentageVsBase}%`
                                  : `${priceInfo.percentageVsBase}%`}
                              </div>
                            </div>
                            <span className="text-[10px] font-mono font-bold text-slate-800 mt-1">
                              ₹{priceInfo.estimatedPricePerUnit}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedCropForDetail && (
        <InterventionModal
          isOpen={isInspectorOpen}
          onClose={() => setIsInspectorOpen(false)}
          crop={selectedCropForDetail}
          stage={(selectedCropForDetail.stagesByZone[activeZoneId] || [])[0] || null}
        />
      )}
    </div>
  );
};
