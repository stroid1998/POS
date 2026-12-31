import React, { useEffect, useState } from 'react';
import {
  Download,
  BarChart3,
  MapPin,
  RefreshCw,
  PieChart,
} from 'lucide-react';
import { useBiStore } from '../store/useBiStore';
import { formatINR, cn } from '../lib/utils';

const CATEGORY_COLORS = ['#10b981', '#06b6d4', '#f59e0b', '#8b5cf6', '#ec4899', '#3b82f6'];

// Category SVG Donut Chart
const BiCategoryDonutChart: React.FC<{
  categories: { category: string; revenue: number; grossMarginPercent: number }[];
  totalTurnover: number;
}> = ({ categories, totalTurnover }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (totalTurnover === 0) return null;

  const size = 180;
  const thickness = 22;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let accumulatedLength = 0;
  const activeCat = hoveredIdx !== null ? categories[hoveredIdx] : null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={thickness}
          />
          {categories.map((cat, i) => {
            const sliceLength = (cat.revenue / totalTurnover) * circumference;
            const strokeDasharray = `${sliceLength} ${circumference - sliceLength}`;
            const strokeDashoffset = -accumulatedLength;
            accumulatedLength += sliceLength;
            const color = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
            const isHovered = hoveredIdx === i;

            return (
              <circle
                key={cat.category}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth={isHovered ? thickness + 4 : thickness}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="butt"
                className="transition-all duration-200 cursor-pointer"
                style={{
                  filter: isHovered ? `drop-shadow(0 0 6px ${color})` : 'none',
                  opacity: hoveredIdx !== null && !isHovered ? 0.45 : 1,
                }}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
          {activeCat ? (
            <div className="animate-in fade-in zoom-in-95 duration-150">
              <span className="text-[10px] font-bold uppercase tracking-wider block text-slate-500 truncate max-w-[100px]">
                {activeCat.category}
              </span>
              <span className="text-base font-black font-mono text-slate-900 block leading-tight">
                {formatINR(activeCat.revenue)}
              </span>
              <span className="text-[10px] font-bold font-mono text-emerald-600">
                {Math.round((activeCat.revenue / totalTurnover) * 100)}% Share
              </span>
            </div>
          ) : (
            <div>
              <span className="text-base font-black font-mono text-slate-900 block leading-tight">
                {formatINR(totalTurnover)}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mt-0.5">
                Total Volume
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-2 gap-2 w-full">
        {categories.map((cat, i) => {
          const pct = Math.round((cat.revenue / totalTurnover) * 100);
          const color = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
          const isHovered = hoveredIdx === i;

          return (
            <div
              key={cat.category}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={cn(
                'p-2 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer',
                isHovered
                  ? 'border-purple-500 bg-purple-50 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              )}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-xs font-semibold text-slate-800 truncate">{cat.category}</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-500 ml-1">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Phenological Stage Bar Graph
const BiStageBarGraph: React.FC<{
  stages: { stage: string; label: string; months: string; revenue: number; marginPercent: number }[];
}> = ({ stages }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxRevenue = Math.max(...stages.map((s) => s.revenue), 1000);
  const chartHeight = 120;
  const chartWidth = 500;
  const spacing = (chartWidth - 50) / stages.length;
  const barWidth = 32;

  return (
    <div className="space-y-2 pt-2">
      <svg viewBox={`0 0 ${chartWidth} 175`} className="w-full h-40 select-none overflow-visible">
        <defs>
          <linearGradient id="stageBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#6b21a8" />
          </linearGradient>
          <linearGradient id="stageBarHover" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {[0.33, 0.66, 1].map((ratio) => {
          const y = 140 - ratio * chartHeight;
          return (
            <line
              key={ratio}
              x1="30"
              y1={y}
              x2={chartWidth - 10}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
          );
        })}

        {/* Stage Bars */}
        {stages.map((st, i) => {
          const h = (st.revenue / maxRevenue) * chartHeight;
          const x = 40 + i * spacing;
          const y = 140 - h;
          const isHovered = hoveredIdx === i;

          return (
            <g
              key={st.stage}
              className="cursor-pointer transition-all duration-200"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {isHovered && (
                <rect
                  x={x - 4}
                  y={10}
                  width={barWidth + 8}
                  height={135}
                  rx="6"
                  fill="rgba(147, 51, 234, 0.08)"
                />
              )}

              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(h, 4)}
                rx="6"
                fill={isHovered ? 'url(#stageBarHover)' : 'url(#stageBarGrad)'}
                className="transition-all duration-200"
                style={{
                  filter: isHovered ? 'drop-shadow(0 2px 6px rgba(16, 185, 129, 0.4))' : 'none',
                }}
              />

              <text
                x={x + barWidth / 2}
                y={Math.max(y - 5, 15)}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="bold"
                fill={isHovered ? '#059669' : '#6b21a8'}
                fontFamily="monospace"
              >
                ₹{Math.round(st.revenue / 1000)}k
              </text>

              <text
                x={x + barWidth / 2}
                y="156"
                textAnchor="middle"
                fontSize="9"
                fontWeight={isHovered ? 'bold' : 'normal'}
                fill={isHovered ? '#0f172a' : '#64748b'}
                fontFamily="sans-serif"
              >
                {st.label.split(' ')[0]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const BiDashboardPage: React.FC = () => {
  const { seasonFilter, summary, loading, setSeasonFilter, refreshMetrics, exportCsv } = useBiStore();

  useEffect(() => {
    refreshMetrics();
  }, [refreshMetrics]);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Executive Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-black uppercase tracking-wider">
              Management Intelligence
            </span>
            <span className="text-xs text-slate-500 font-medium">Theog Core Depot • Apple Belt Insights</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-purple-600" /> BI Dashboard & Deep Agri Analytics
          </h1>
          <p className="text-xs text-slate-500">
            Real-time seasonal revenue curves, margin distributions, village heatmaps & product runout velocities.
          </p>
        </div>

        {/* Actions & Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Season Selector */}
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setSeasonFilter('FULL_2026')}
              className={`px-3 py-1.5 rounded-xl transition ${
                seasonFilter === 'FULL_2026'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Full 2026 Season
            </button>
            <button
              type="button"
              onClick={() => setSeasonFilter('PRE_BLOOM')}
              className={`px-3 py-1.5 rounded-xl transition ${
                seasonFilter === 'PRE_BLOOM'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pre-Bloom Focus
            </button>
            <button
              type="button"
              onClick={() => setSeasonFilter('SUMMER_COVER')}
              className={`px-3 py-1.5 rounded-xl transition ${
                seasonFilter === 'SUMMER_COVER'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Summer Cover
            </button>
            <button
              type="button"
              onClick={() => setSeasonFilter('HARVEST')}
              className={`px-3 py-1.5 rounded-xl transition ${
                seasonFilter === 'HARVEST'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Harvest
            </button>
          </div>

          <button
            type="button"
            onClick={refreshMetrics}
            disabled={loading}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
            title="Refresh Analytics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={exportCsv}
            className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-extrabold shadow-xs transition active:scale-98"
          >
            <Download className="w-3.5 h-3.5" /> Export BI CSV
          </button>
        </div>
      </div>

      {/* Top Executive KPI Cards: Hero Metric + Compact Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {/* KPI 1: Gross Agri Turnover (Hero Card) */}
        <div className="md:col-span-2 p-4 sm:p-5 bg-white rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Gross Agri Turnover</span>
            <span className="text-[10px] font-semibold text-slate-400">YTD</span>
          </div>
          <p className="text-3xl font-black text-slate-900 font-mono tabular-nums tracking-tight">
            {formatINR(summary.totalTurnover)}
          </p>
          <div className="flex items-center gap-2 text-xs pt-1">
            <span className="font-bold text-emerald-700 tabular-nums">+18.5% YoY</span>
            <svg className="w-12 h-4 text-emerald-600 stroke-current fill-none stroke-[2]" viewBox="0 0 48 16">
              <path d="M0 12 L12 10 L24 13 L36 4 L48 2" />
            </svg>
            <span className="text-slate-400 font-normal">vs 2025</span>
          </div>
        </div>

        {/* Secondary Compact Metrics: 3-column split */}
        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* KPI 2: Gross Profit Margin */}
          <div className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Blended Margin</span>
            <p className="text-xl font-black text-slate-900 font-mono tabular-nums my-1">{summary.blendedMarginPercent}%</p>
            <p className="text-[10px] text-slate-400">Target: 22.0%</p>
          </div>

          {/* KPI 3: Unique Growers Served */}
          <div className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active Growers</span>
            <p className="text-xl font-black text-slate-900 font-mono tabular-nums my-1">{summary.activeGrowersCount}</p>
            <p className="text-[10px] text-slate-400">14 Panchayat Clusters</p>
          </div>

          {/* KPI 4: Credit vs Cash Outstanding */}
          <div className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Khata Credit Out</span>
            <p className="text-xl font-black text-amber-700 font-mono tabular-nums my-1">
              {formatINR(summary.totalKhataCreditOutstanding)}
            </p>
            <p className="text-[10px] text-slate-400">
              {summary.cashRealizationPercent}% Cash/UPI Realized
            </p>
          </div>
        </div>
      </div>

      {/* Phenological Stage Curves with Bar Graph */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-600" /> Apple Phenological Stage Revenue Curves (Bar Graph)
            </h2>
            <p className="text-xs text-slate-500">
              Seasonal spray calendar distribution and demand surges from dormancy to harvest.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500">{summary.seasonName}</span>
        </div>

        {/* Visual Bar Graph */}
        <BiStageBarGraph stages={summary.stages} />

        {/* Stage Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {summary.stages.map((st) => {
            const pct = Math.round((st.revenue / summary.totalTurnover) * 100);

            return (
              <div
                key={st.stage}
                className="p-4 bg-slate-50 rounded-2xl border border-slate-200/90 space-y-3 hover:border-slate-300 transition"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-black text-slate-900 block">{st.label}</span>
                    <span className="text-[11px] font-medium text-slate-500">{st.months}</span>
                  </div>
                  <span className="text-xs font-black font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                    {pct}% Share
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Stage Turnover</span>
                    <span className="font-black font-mono text-slate-900">{formatINR(st.revenue)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Gross Margin</span>
                    <span className="font-bold text-emerald-700">{st.marginPercent}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden mt-1">
                    <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/70 text-[11px] text-slate-600">
                  <span className="font-bold text-slate-700 block text-[10px] uppercase tracking-wider">
                    Primary Chemicals:
                  </span>
                  <span className="line-clamp-1 italic text-slate-500">{st.primaryChemicals}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Layout: Category Profitability with Donut Chart (Left) & Village Heatmap (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Contribution with Donut Chart (6 cols) */}
        <div className="lg:col-span-6 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-600" /> Category Contribution Donut / Pie Chart
              </h2>
              <p className="text-xs text-slate-500">Sales volume and gross profit percentage by chemical category</p>
            </div>
          </div>

          {/* Visual Donut Chart */}
          <BiCategoryDonutChart categories={summary.categories} totalTurnover={summary.totalTurnover} />

          {/* Detail List */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            {summary.categories.map((cat) => {
              const pct = Math.round((cat.revenue / summary.totalTurnover) * 100);

              return (
                <div key={cat.category} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 line-clamp-1">{cat.category}</span>
                    <span className="text-xs font-mono font-black text-slate-900">{formatINR(cat.revenue)}</span>
                  </div>

                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                    <span>
                      {cat.unitsSold} units • Top: <strong className="text-slate-700">{cat.topBrand}</strong>
                    </span>
                    <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                      {cat.grossMarginPercent}% margin
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Village Geographical Revenue Heatmap (6 cols) */}
        <div className="lg:col-span-6 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-600" /> Village Market Share & Altitude Map
              </h2>
              <p className="text-xs text-slate-500">Turnover distribution across Shimla apple belt valleys</p>
            </div>
          </div>

          <div className="space-y-3">
            {summary.villages.map((v) => (
              <div key={v.village} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{v.village}</span>
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-200/70 px-1.5 py-0.5 rounded">
                      {v.altitudeMeters}m
                    </span>
                  </div>
                  <span className="text-xs font-mono font-black text-slate-900">{formatINR(v.revenue)}</span>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-rose-500 h-1.5 rounded-full"
                    style={{ width: `${v.percentageOfTotal * 2}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                  <span>{v.activeGrowers} Growers</span>
                  <span className="font-bold text-rose-700">{v.percentageOfTotal}% share</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
