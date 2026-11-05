import React, { useState } from 'react';
import { MasterCrop, PhenologicalStageTemplate, CropCategory, AgroClimaticZoneId } from '../../types/cropCalendar';
import { InterventionModal } from './InterventionModal';

interface CropGanttMatrixProps {
  crops: MasterCrop[];
  activeZoneId: AgroClimaticZoneId;
  selectedCategory: 'ALL' | CropCategory;
  onSelectCategory: (cat: 'ALL' | CropCategory) => void;
}

const MONTHS = [
  { name: 'Jan', index: 1 },
  { name: 'Feb', index: 2 },
  { name: 'Mar', index: 3 },
  { name: 'Apr', index: 4 },
  { name: 'May', index: 5 },
  { name: 'Jun', index: 6 },
  { name: 'Jul', index: 7 },
  { name: 'Aug', index: 8 },
  { name: 'Sep', index: 9 },
  { name: 'Oct', index: 10 },
  { name: 'Nov', index: 11 },
  { name: 'Dec', index: 12 },
];

export const CropGanttMatrix: React.FC<CropGanttMatrixProps> = ({
  crops,
  activeZoneId,
  selectedCategory,
  onSelectCategory,
}) => {
  const [selectedCrop, setSelectedCrop] = useState<MasterCrop | null>(null);
  const [selectedStage, setSelectedStage] = useState<PhenologicalStageTemplate | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  // Filter crops
  const filteredCrops = crops.filter((crop) => {
    const matchesCategory = selectedCategory === 'ALL' || crop.category === selectedCategory;
    const hasStagesInZone = (crop.stagesByZone[activeZoneId] || []).length > 0;
    return matchesCategory && hasStagesInZone;
  });

  // Calculate position percentage for a month & day on the 365-day horizontal axis
  const getPositionPercent = (month: number, day: number) => {
    // Approx day of year (0 to 365)
    const monthOffsets = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    const dayOfYear = (monthOffsets[month - 1] || 0) + day;
    return (dayOfYear / 365) * 100;
  };

  // Current day percentage (e.g. November 5th ~ day 309 of year)
  const today = new Date();
  const currentMonth = today.getMonth() + 1; // 11 for Nov
  const currentDay = today.getDate();       // 5
  const currentDayPercent = getPositionPercent(currentMonth, currentDay);

  const handleStageClick = (crop: MasterCrop, stage: PhenologicalStageTemplate) => {
    setSelectedCrop(crop);
    setSelectedStage(stage);
    setIsInspectorOpen(true);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden space-y-4">
      {/* Top Filter & Legend Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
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

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-purple-500"></span>
            <span>Propagation</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span>
            <span>Establishment</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-500"></span>
            <span>Vegetative</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500"></span>
            <span>Bloom & Set</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-orange-600"></span>
            <span>Harvest</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-500"></span>
            <span>Dormancy</span>
          </div>
        </div>
      </div>

      {/* Gantt Timeline Container */}
      <div className="overflow-x-auto p-4 sm:p-6 min-w-full">
        <div className="min-w-[850px] relative space-y-4">
          {/* Timeline Months Header */}
          <div className="grid grid-cols-12 gap-0 border-b border-slate-200 pb-2 text-center text-xs font-mono font-bold text-slate-500">
            {MONTHS.map((m) => (
              <div key={m.index} className="relative py-1 border-r border-slate-100 last:border-none">
                <span className={m.index === currentMonth ? 'text-emerald-700 font-black' : ''}>
                  {m.name}
                </span>
                {m.index === currentMonth && (
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                )}
              </div>
            ))}
          </div>

          {/* Current Day Vertical Line */}
          <div
            className="absolute top-8 bottom-0 w-0.5 bg-emerald-500 z-20 pointer-events-none transition-all flex flex-col items-center"
            style={{ left: `${currentDayPercent}%` }}
          >
            <div className="bg-emerald-600 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full shadow-xs -mt-2">
              Today
            </div>
          </div>

          {/* Crop Tracks */}
          <div className="space-y-4 pt-1">
            {filteredCrops.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No crops configured for this category in the selected agro-climatic zone.
              </div>
            ) : (
              filteredCrops.map((crop) => {
                const stages = crop.stagesByZone[activeZoneId] || [];
                return (
                  <div
                    key={crop.id}
                    className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-slate-300 transition-all space-y-2"
                  >
                    {/* Crop Label & Varieties */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{crop.icon}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-slate-900 tracking-tight">
                              {crop.commonName}
                            </span>
                            {crop.isPerennial ? (
                              <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                                Perennial Canopy
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                Seasonal Cycle
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {crop.varieties.slice(0, 3).join(', ')} • Optimal: {crop.optimalElevation}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs text-slate-400 font-mono">
                        {stages.length} Phenological Stages
                      </span>
                    </div>

                    {/* Timeline Stage Bars Track */}
                    <div className="relative h-11 bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden flex items-center">
                      {/* Quarter guidelines */}
                      <div className="absolute inset-0 grid grid-cols-12 pointer-events-none">
                        {Array.from({ length: 12 }).map((_, i) => (
                          <div key={i} className="border-r border-slate-100/80 last:border-none h-full"></div>
                        ))}
                      </div>

                      {/* Render Stages */}
                      {stages.map((stg, sIdx) => {
                        const leftPct = getPositionPercent(stg.startMonth, stg.startDay);
                        const widthPct = Math.max((stg.durationDays / 365) * 100, 4);

                        const isHarvestWithLockout =
                          stg.stageKey === 'HARVEST_WINDOW' &&
                          stages.some((s) =>
                            s.recommendedSpraysOrNutrients?.some((chem) => (chem.phiDays || 0) > 0)
                          );

                        return (
                          <div
                            key={sIdx}
                            onClick={() => handleStageClick(crop, stg)}
                            style={{
                              left: `${leftPct}%`,
                              width: `${widthPct}%`,
                              backgroundColor: stg.colorHex,
                            }}
                            className={`absolute h-8 rounded-lg top-1.5 flex items-center justify-between px-2 cursor-pointer shadow-xs hover:brightness-110 active:scale-98 transition-all overflow-hidden text-white ${
                              isHarvestWithLockout ? 'ring-2 ring-amber-400/80' : ''
                            }`}
                            title={`${stg.name} (Click to inspect operations & spray recipes)`}
                          >
                            <span className="text-[10px] font-bold truncate drop-shadow-xs">
                              {stg.name}
                            </span>

                            {isHarvestWithLockout && (
                              <span
                                className="shrink-0 ml-1 text-amber-200"
                                title="Active Chemical Pre-Harvest Interval (PHI) restriction applied"
                              >
                                ▨
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Inspector Modal */}
      <InterventionModal
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        crop={selectedCrop}
        stage={selectedStage}
      />
    </div>
  );
};
