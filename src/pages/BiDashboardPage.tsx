import React from 'react';
import {
  TrendingUp,
  Download,
  Calendar,
  Users,
  ShieldAlert,
  BarChart3,
  MapPin,
  Package,
  Layers,
  Percent,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useBiStore } from '../store/useBiStore';
import { formatINR } from '../lib/utils';

export const BiDashboardPage: React.FC = () => {
  const { seasonFilter, summary, loading, setSeasonFilter, refreshMetrics, exportCsv } = useBiStore();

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

      {/* Top 4 Executive KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* KPI 1: Gross Agri Turnover */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Gross Agri Turnover</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{formatINR(summary.totalTurnover)}</p>
          <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold">
            <span>+24.2% YoY</span>
            <span className="text-slate-400 font-normal">across {summary.totalOrders} total bills</span>
          </div>
        </div>

        {/* KPI 2: Blended Gross Margin */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Blended Margin</span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-purple-700 font-mono">{summary.blendedMarginPercent}%</p>
          <p className="text-[10px] text-slate-500">Net supplier rebate & margin</p>
        </div>

        {/* KPI 3: Active Grower Base */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Growers</span>
            <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{summary.activeGrowersCount}</p>
          <p className="text-[10px] text-slate-500">Orchards in Theog/Shimla basin</p>
        </div>

        {/* KPI 4: Seasonal Khata Credit Exposure */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Khata Credit Exposure</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-700 font-mono">
            {formatINR(summary.totalKhataCreditOutstanding)}
          </p>
          <p className="text-[10px] text-slate-500">
            {summary.cashRealizationPercent}% Cash/UPI Realization
          </p>
        </div>
      </div>

      {/* Phenological Stage Curves */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" /> Apple Phenological Stage Revenue Curves
            </h2>
            <p className="text-xs text-slate-500">
              Seasonal spray calendar distribution and demand surges from dormancy to harvest.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500">{summary.seasonName}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

      {/* Two Column Layout: Category Profitability (Left) & Village Heatmap (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Contribution (6 cols) */}
        <div className="lg:col-span-6 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-600" /> Category Contribution & Margin Matrix
              </h2>
              <p className="text-xs text-slate-500">Sales volume and gross profit percentage by chemical category</p>
            </div>
          </div>

          <div className="space-y-3">
            {summary.categories.map((cat) => {
              const pct = Math.round((cat.revenue / summary.totalTurnover) * 100);

              return (
                <div key={cat.category} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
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
                  <div className="bg-rose-500 h-1.5 rounded-full" style={{ width: `${v.percentageOfTotal}%` }} />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                  <span>
                    {v.activeGrowers} growers • Avg Ticket: <strong>{formatINR(v.avgOrderValue)}</strong>
                  </span>
                  <span className="font-bold text-slate-700">{v.percentageOfTotal}% of total</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* High-Velocity Products & Runout Projections Table */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Package className="w-4 h-4 text-indigo-600" /> High-Velocity Products & Stock Runout Risk
            </h2>
            <p className="text-xs text-slate-500">
              Runout forecast based on seasonal daily sales velocity. Critical items require immediate purchase indents.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase tracking-wider text-[10px] font-bold">
                <th className="py-3 px-4">Product & Formulation</th>
                <th className="py-3 px-3">Brand</th>
                <th className="py-3 px-3">Units Sold</th>
                <th className="py-3 px-3">Revenue (₹)</th>
                <th className="py-3 px-3">Stock Left</th>
                <th className="py-3 px-3">Days to Stockout</th>
                <th className="py-3 px-4 text-right">Runout Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.topProducts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-4 font-bold text-slate-900">{p.name}</td>
                  <td className="py-3 px-3 text-slate-600">{p.brand}</td>
                  <td className="py-3 px-3 font-mono font-medium text-slate-700">{p.unitsSold}</td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">{formatINR(p.revenue)}</td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-800">{p.currentStock} units</td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-800">
                    {p.daysOfInventoryLeft} days
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                        p.runoutRisk === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : p.runoutRisk === 'WARNING'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {p.runoutRisk === 'CRITICAL' ? (
                        <AlertTriangle className="w-3 h-3 text-rose-600" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      )}
                      {p.runoutRisk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BiDashboardPage;
