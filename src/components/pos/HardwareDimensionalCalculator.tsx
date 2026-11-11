import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

export const HardwareDimensionalCalculator: React.FC = () => {
  const [calcType, setCalcType] = useState<'tiles' | 'pipes' | 'paint'>('tiles');
  const [lengthFt, setLengthFt] = useState<number>(10);
  const [widthFt, setWidthFt] = useState<number>(12);

  const totalSqFt = Math.round(lengthFt * widthFt);

  // Estimations
  const estimatedBoxes = Math.ceil(totalSqFt / 16); // Assuming 16 sq ft per box
  const estimatedPaintLiters = (totalSqFt / 100).toFixed(1); // 100 sq ft per liter (2 coats)

  return (
    <div className="bg-amber-950/40 border border-amber-800/60 rounded-2xl p-3 space-y-2.5 shadow-sm text-amber-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-600/30 text-amber-300 flex items-center justify-center border border-amber-500/40">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-black text-amber-200">Contractor Dimensional & Area Estimator</span>
            <span className="text-[10px] text-amber-400/80 block font-mono">
              Auto-calculates required tiles, paint liters & pipes from room dimensions
            </span>
          </div>
        </div>

        <div className="flex bg-slate-900 rounded-xl p-0.5 border border-amber-700/50 text-[10px] font-bold">
          {(['tiles', 'paint', 'pipes'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setCalcType(type)}
              className={`px-2 py-0.5 rounded-lg capitalize transition-all cursor-pointer ${
                calcType === type
                  ? 'bg-amber-600 text-white font-bold'
                  : 'text-amber-300 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center bg-slate-950/70 p-2.5 rounded-xl border border-amber-900/40">
        <div>
          <label className="text-[10px] text-slate-400 block font-bold">Length (Feet)</label>
          <input
            type="number"
            min={1}
            value={lengthFt}
            onChange={(e) => setLengthFt(Number(e.target.value) || 0)}
            className="w-full bg-slate-900 border border-amber-800/60 rounded-lg px-2 py-1 text-xs text-white font-mono mt-0.5"
          />
        </div>

        <div>
          <label className="text-[10px] text-slate-400 block font-bold">Width (Feet)</label>
          <input
            type="number"
            min={1}
            value={widthFt}
            onChange={(e) => setWidthFt(Number(e.target.value) || 0)}
            className="w-full bg-slate-900 border border-amber-800/60 rounded-lg px-2 py-1 text-xs text-white font-mono mt-0.5"
          />
        </div>

        <div className="text-center sm:text-left">
          <span className="text-[10px] text-slate-400 block font-bold">Total Area</span>
          <span className="text-sm font-black text-amber-300 font-mono mt-0.5 block">
            {totalSqFt} <span className="text-xs font-normal text-slate-400">Sq Ft</span>
          </span>
        </div>

        <div className="bg-amber-500/15 border border-amber-500/30 p-2 rounded-xl text-center">
          <span className="text-[9px] uppercase tracking-wider text-amber-300 font-bold block">
            {calcType === 'tiles' ? 'Tiles Required' : calcType === 'paint' ? 'Paint Needed' : 'Running Ft'}
          </span>
          <span className="text-xs font-black text-white font-mono">
            {calcType === 'tiles'
              ? `~${estimatedBoxes} Boxes`
              : calcType === 'paint'
              ? `~${estimatedPaintLiters} Liters`
              : `${lengthFt + widthFt} Ft (R/M)`}
          </span>
        </div>
      </div>
    </div>
  );
};
