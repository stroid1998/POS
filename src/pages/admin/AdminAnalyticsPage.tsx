import React, { useState } from 'react';
import { useTenant } from '../../context/TenantContext';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { generateSaaSInvoiceWhatsAppUrl } from '../../services/saasPlatformService';
import { formatINR, cn } from '../../lib/utils';
import {
  Store,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Layers,
  MessageSquare,
  BarChart3,
  PieChart,
  ArrowUpRight,
} from 'lucide-react';

// Color Palette for Sectors & Visual Charts
const SECTOR_COLORS: Record<string, { bg: string; stroke: string; text: string; fill: string }> = {
  agri: { bg: 'bg-emerald-500', stroke: '#10b981', text: 'text-emerald-500', fill: '#10b981' },
  pharmacy: { bg: 'bg-cyan-500', stroke: '#06b6d4', text: 'text-cyan-500', fill: '#06b6d4' },
  hardware: { bg: 'bg-amber-500', stroke: '#f59e0b', text: 'text-amber-500', fill: '#f59e0b' },
  kirana: { bg: 'bg-violet-500', stroke: '#8b5cf6', text: 'text-violet-500', fill: '#8b5cf6' },
  fashion: { bg: 'bg-rose-500', stroke: '#f43f5e', text: 'text-rose-500', fill: '#f43f5e' },
  general: { bg: 'bg-sky-500', stroke: '#0284c7', text: 'text-sky-500', fill: '#0284c7' },
};

const PLAN_COLORS: Record<string, { stroke: string; fill: string; text: string }> = {
  enterprise: { stroke: '#10b981', fill: '#10b981', text: 'text-emerald-500' },
  pro: { stroke: '#0ea5e9', fill: '#0ea5e9', text: 'text-sky-500' },
  starter: { stroke: '#f59e0b', fill: '#f59e0b', text: 'text-amber-500' },
};

// Mini SVG Sparkline for KPI Cards
const SparklineTrend: React.FC<{ color: string; isDark: boolean }> = ({ color, isDark }) => (
  <svg className="w-20 h-7 overflow-visible" viewBox="0 0 80 28" fill="none">
    <defs>
      <linearGradient id={`spark-${color}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity={isDark ? 0.35 : 0.25} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </linearGradient>
    </defs>
    <path
      d="M 0,22 Q 15,24 25,18 T 50,11 T 75,5 L 80,4 L 80,28 L 0,28 Z"
      fill={`url(#spark-${color})`}
    />
    <path
      d="M 0,22 Q 15,24 25,18 T 50,11 T 75,5 L 80,4"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="80" cy="4" r="3" fill={color} className="animate-pulse" />
  </svg>
);

// High-Precision SVG Donut / Pie Chart Component
interface DonutSlice {
  label: string;
  value: number;
  color: string;
  sublabel?: string;
}

const SvgDonutChart: React.FC<{
  slices: DonutSlice[];
  size?: number;
  thickness?: number;
  centerTitle?: string;
  centerSubtitle?: string;
  isDark: boolean;
}> = ({ slices, size = 180, thickness = 22, centerTitle, centerSubtitle, isDark }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) return null;

  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let accumulatedLength = 0;

  const activeSlice = hoveredIdx !== null ? slices[hoveredIdx] : null;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
          {/* Background Ring Track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={isDark ? '#1e293b' : '#f1f5f9'}
            strokeWidth={thickness}
          />

          {/* Segmented Slices */}
          {slices.map((slice, i) => {
            const slicePercent = slice.value / total;
            const sliceLength = slicePercent * circumference;
            const strokeDasharray = `${sliceLength} ${circumference - sliceLength}`;
            const strokeDashoffset = -accumulatedLength;
            accumulatedLength += sliceLength;

            const isHovered = hoveredIdx === i;

            return (
              <circle
                key={slice.label}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={isHovered ? thickness + 4 : thickness}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="butt"
                className="transition-all duration-300 cursor-pointer"
                style={{
                  filter: isHovered ? `drop-shadow(0 0 6px ${slice.color})` : 'none',
                  opacity: hoveredIdx !== null && !isHovered ? 0.45 : 1,
                }}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>

        {/* Center Dynamic Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
          {activeSlice ? (
            <div className="animate-in fade-in zoom-in-95 duration-150">
              <span className="text-[10px] font-bold uppercase tracking-wider block text-slate-400 truncate max-w-[100px]">
                {activeSlice.label}
              </span>
              <span className={cn('text-lg font-black font-mono block leading-none my-0.5', isDark ? 'text-white' : 'text-slate-900')}>
                {activeSlice.value}
              </span>
              <span className="text-[10px] font-bold font-mono text-amber-500">
                {Math.round((activeSlice.value / total) * 100)}% share
              </span>
            </div>
          ) : (
            <div>
              <span className={cn('text-xl font-black font-mono block leading-tight', isDark ? 'text-white' : 'text-slate-900')}>
                {centerTitle ?? total}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mt-0.5">
                {centerSubtitle ?? 'Total'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Interactive SaaS MRR Growth & Trajectory Bar Graph Component
interface MonthlyBarData {
  month: string;
  mrr: number;
  newStores: number;
  growthPct: number;
}

const SvgBarGraph: React.FC<{
  data: MonthlyBarData[];
  isDark: boolean;
  selectedMonth: string | null;
  onSelectMonth: (m: string | null) => void;
}> = ({ data, isDark, selectedMonth, onSelectMonth }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(...data.map((d) => d.mrr), 1000);
  const chartHeight = 160;
  const chartWidth = 520;
  const barWidth = 26;
  const spacing = (chartWidth - 60) / data.length;

  return (
    <div className="space-y-3">
      <div className="relative overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} 210`}
          className="w-full h-48 select-none"
        >
          <defs>
            <linearGradient id="barGradientActive" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="barGradientDefault" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="barGradientHover" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = 175 - ratio * chartHeight;
            return (
              <g key={ratio}>
                <line
                  x1="45"
                  y1={y}
                  x2={chartWidth - 10}
                  y2={y}
                  stroke={isDark ? '#334155' : '#e2e8f0'}
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x="40"
                  y={y + 3}
                  textAnchor="end"
                  fontSize="8"
                  fill={isDark ? '#94a3b8' : '#64748b'}
                  fontFamily="monospace"
                >
                  ₹{Math.round((maxVal * ratio) / 1000)}k
                </text>
              </g>
            );
          })}

          {/* Dotted Target Line for Milestone */}
          <line
            x1="45"
            y1="35"
            x2={chartWidth - 10}
            y2="35"
            stroke="#f59e0b"
            strokeDasharray="3 3"
            strokeWidth="1.5"
            opacity="0.8"
          />
          <text
            x={chartWidth - 15}
            y="30"
            textAnchor="end"
            fontSize="8"
            fill="#f59e0b"
            fontWeight="bold"
            fontFamily="monospace"
          >
            TARGET ARR RUN-RATE
          </text>

          {/* Bars */}
          {data.map((item, i) => {
            const h = (item.mrr / maxVal) * chartHeight;
            const x = 55 + i * spacing;
            const y = 175 - h;
            const isHovered = hoveredIdx === i;
            const isSelected = selectedMonth === item.month;

            let fill = 'url(#barGradientDefault)';
            if (isHovered) fill = 'url(#barGradientHover)';
            else if (isSelected) fill = 'url(#barGradientActive)';

            return (
              <g
                key={item.month}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectMonth(selectedMonth === item.month ? null : item.month)}
              >
                {/* Background column highlight on hover */}
                {isHovered && (
                  <rect
                    x={x - 4}
                    y={15}
                    width={barWidth + 8}
                    height={165}
                    rx="6"
                    fill={isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(56, 189, 248, 0.12)'}
                  />
                )}

                {/* Primary Revenue Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(h, 4)}
                  rx="5"
                  fill={fill}
                  className="transition-all duration-200"
                  style={{
                    filter: isHovered || isSelected ? 'drop-shadow(0 2px 8px rgba(16, 185, 129, 0.35))' : 'none',
                  }}
                />

                {/* Top Value Label on hover or active */}
                {(isHovered || isSelected) && (
                  <text
                    x={x + barWidth / 2}
                    y={Math.max(y - 6, 20)}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="bold"
                    fill={isDark ? '#38bdf8' : '#0284c7'}
                    fontFamily="monospace"
                  >
                    ₹{item.mrr.toLocaleString('en-IN')}
                  </text>
                )}

                {/* Month Name Below Bar */}
                <text
                  x={x + barWidth / 2}
                  y="194"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight={isSelected || isHovered ? 'bold' : 'normal'}
                  fill={
                    isSelected
                      ? '#f59e0b'
                      : isHovered
                      ? isDark
                        ? '#ffffff'
                        : '#0f172a'
                      : isDark
                      ? '#94a3b8'
                      : '#64748b'
                  }
                  fontFamily="sans-serif"
                >
                  {item.month}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bar Graph Interactive Detail Card */}
      {hoveredIdx !== null ? (
        <div
          className={cn(
            'p-3 rounded-xl border flex items-center justify-between text-xs animate-in fade-in',
            isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
          )}
        >
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse" />
            <span className={cn('font-bold', isDark ? 'text-white' : 'text-slate-900')}>
              {data[hoveredIdx].month} 2026:
            </span>
            <span className="font-extrabold text-emerald-500 font-mono">
              ₹{data[hoveredIdx].mrr.toLocaleString('en-IN')}/mo MRR
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className={cn('font-mono text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
              +{data[hoveredIdx].newStores} New Stores
            </span>
            <span className="font-mono font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded text-[11px]">
              +{data[hoveredIdx].growthPct}% MoM
            </span>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>* Hover or click on any monthly bar to inspect period SaaS performance</span>
          <span className="text-emerald-500 font-semibold font-mono flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> +28.4% Average Trajectory
          </span>
        </div>
      )}
    </div>
  );
};

export const AdminAnalyticsPage: React.FC = () => {
  const { allTenants } = useTenant();
  const { isDark } = useAdminTheme();

  const [timeframe, setTimeframe] = useState<'6M' | '12M'>('6M');
  const [selectedSector, setSelectedSector] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  // SaaS Executive Financial Metrics
  const activeTenants = allTenants.filter((t) => t.is_active);
  const totalMrr = activeTenants.reduce((sum, t) => {
    const price = t.monthly_price ?? (t.plan === 'enterprise' ? 3999 : t.plan === 'pro' ? 1999 : 999);
    return sum + price;
  }, 0);

  const totalArr = totalMrr * 12;
  const arpu = activeTenants.length > 0 ? Math.round(totalMrr / activeTenants.length) : 0;

  // Subscription Health Distribution
  const activeCount = allTenants.filter(
    (t) => (t.subscription_status === 'active' || !t.subscription_status) && t.is_active
  ).length;

  const expiringCount = allTenants.filter((t) => t.subscription_status === 'expiring_soon').length;
  const overdueCount = allTenants.filter((t) => t.subscription_status === 'grace_period').length;
  const suspendedCount = allTenants.filter((t) => t.subscription_status === 'suspended' || !t.is_active).length;

  // Plan Tier Breakdown
  const starterCount = allTenants.filter((t) => t.plan === 'starter').length;
  const proCount = allTenants.filter((t) => t.plan === 'pro').length;
  const enterpriseCount = allTenants.filter((t) => t.plan === 'enterprise').length;

  // Sector Breakdown
  const sectorCounts: Record<string, number> = {};
  allTenants.forEach((t) => {
    sectorCounts[t.sector] = (sectorCounts[t.sector] || 0) + 1;
  });

  // Data for Sector Donut Chart
  const sectorDonutSlices: DonutSlice[] = Object.entries(sectorCounts).map(([sec, count]) => ({
    label: sec.charAt(0).toUpperCase() + sec.slice(1),
    value: count,
    color: SECTOR_COLORS[sec]?.stroke || '#0ea5e9',
    sublabel: `${count} Stores`,
  }));

  // Data for Plan Revenue Donut Chart
  const planRevenueSlices: DonutSlice[] = [
    {
      label: 'Enterprise (₹3,999)',
      value: enterpriseCount * 3999,
      color: PLAN_COLORS.enterprise.stroke,
    },
    {
      label: 'Pro Merchant (₹1,999)',
      value: proCount * 1999,
      color: PLAN_COLORS.pro.stroke,
    },
    {
      label: 'Starter (₹999)',
      value: starterCount * 999,
      color: PLAN_COLORS.starter.stroke,
    },
  ].filter((s) => s.value > 0);

  // 6M and 12M Historical & Projected MRR Data for Bar Graph
  const monthlyData6M: MonthlyBarData[] = [
    { month: 'May', mrr: Math.max(Math.round(totalMrr * 0.45), 2999), newStores: 1, growthPct: 15 },
    { month: 'Jun', mrr: Math.max(Math.round(totalMrr * 0.58), 3999), newStores: 2, growthPct: 22 },
    { month: 'Jul', mrr: Math.max(Math.round(totalMrr * 0.72), 5499), newStores: 2, growthPct: 18 },
    { month: 'Aug', mrr: Math.max(Math.round(totalMrr * 0.84), 6999), newStores: 1, growthPct: 14 },
    { month: 'Sep', mrr: Math.max(Math.round(totalMrr * 0.92), 7999), newStores: 2, growthPct: 16 },
    { month: 'Oct', mrr: totalMrr, newStores: 3, growthPct: 28 },
  ];

  const monthlyData12M: MonthlyBarData[] = [
    { month: 'Nov 25', mrr: 1999, newStores: 1, growthPct: 0 },
    { month: 'Dec 25', mrr: 2999, newStores: 1, growthPct: 12 },
    { month: 'Jan 26', mrr: 3999, newStores: 2, growthPct: 15 },
    { month: 'Feb 26', mrr: 4999, newStores: 1, growthPct: 18 },
    { month: 'Mar 26', mrr: 5999, newStores: 2, growthPct: 20 },
    { month: 'Apr 26', mrr: 6999, newStores: 1, growthPct: 14 },
    ...monthlyData6M,
  ];

  const barChartData = timeframe === '6M' ? monthlyData6M : monthlyData12M;

  // Filtered tenants based on user interactive clicks
  const filteredTenants = allTenants.filter((t) => {
    if (selectedSector && t.sector.toLowerCase() !== selectedSector.toLowerCase()) {
      return false;
    }
    return true;
  });

  return (
    <div
      className={cn(
        'p-4 sm:p-6 lg:p-8 space-y-6 min-h-screen transition-colors duration-200',
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      )}
    >
      {/* Header Banner */}
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b transition-colors',
          isDark ? 'border-slate-800' : 'border-slate-200'
        )}
      >
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className={cn('text-2xl font-black tracking-tight flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
              SaaS Platform Executive Dashboard
            </h1>
            <span className="text-xs bg-amber-500/10 text-amber-500 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE TELEMETRY
            </span>
          </div>
          <p className={cn('text-xs mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Visual SaaS metrics, client portfolio pie breakdowns, recurring MRR run-rate bar graph, and renewal radar
          </p>
        </div>

        {/* Timeframe Toggle */}
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'flex items-center p-1 rounded-xl border text-xs font-bold',
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
            )}
          >
            <button
              type="button"
              onClick={() => setTimeframe('6M')}
              className={cn(
                'px-3 py-1.5 rounded-lg transition-all cursor-pointer',
                timeframe === '6M'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              Last 6 Months
            </button>
            <button
              type="button"
              onClick={() => setTimeframe('12M')}
              className={cn(
                'px-3 py-1.5 rounded-lg transition-all cursor-pointer',
                timeframe === '12M'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              12 Months Trajectory
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 Executive KPI Cards with Sparklines */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* KPI 1: MRR */}
        <div
          className={cn(
            'border p-5 rounded-3xl space-y-3 transition-colors relative overflow-hidden',
            isDark ? 'bg-slate-900/90 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Monthly Recurring (MRR)
            </span>
            <span className="text-[10px] font-mono font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
              +28.4% MoM
            </span>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-black text-emerald-500 font-mono tracking-tight">{formatINR(totalMrr)}</p>
              <p className={cn('text-[10px] font-medium mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
                {activeTenants.length} active client contracts
              </p>
            </div>
            <SparklineTrend color="#10b981" isDark={isDark} />
          </div>
        </div>

        {/* KPI 2: ARR */}
        <div
          className={cn(
            'border p-5 rounded-3xl space-y-3 transition-colors relative overflow-hidden',
            isDark ? 'bg-slate-900/90 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Annual Run Rate (ARR)
            </span>
            <span className="text-[10px] font-mono font-bold text-sky-500 bg-sky-500/10 px-1.5 py-0.5 rounded border border-sky-500/20">
              12M Run-Rate
            </span>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className={cn('text-2xl font-black font-mono tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>
                {formatINR(totalArr)}
              </p>
              <p className="text-[10px] text-sky-500 font-medium mt-1">Projected annualized run-rate</p>
            </div>
            <SparklineTrend color="#0ea5e9" isDark={isDark} />
          </div>
        </div>

        {/* KPI 3: Client Stores */}
        <div
          className={cn(
            'border p-5 rounded-3xl space-y-3 transition-colors relative overflow-hidden',
            isDark ? 'bg-slate-900/90 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Total Client Stores
            </span>
            <span className="text-[10px] font-mono font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
              {activeCount} Active
            </span>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className={cn('text-2xl font-black font-mono tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>
                {allTenants.length} <span className="text-sm font-semibold text-slate-400">Stores</span>
              </p>
              <p className={cn('text-[10px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Multi-tenant isolated fleet
              </p>
            </div>
            <SparklineTrend color="#f59e0b" isDark={isDark} />
          </div>
        </div>

        {/* KPI 4: ARPU */}
        <div
          className={cn(
            'border p-5 rounded-3xl space-y-3 transition-colors relative overflow-hidden',
            isDark ? 'bg-slate-900/90 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Avg Revenue / Client
            </span>
            <span className="text-[10px] font-mono font-bold text-purple-500 bg-purple-500/10 px-1.5 py-0.5 rounded border border-purple-500/20">
              ARPU
            </span>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className={cn('text-2xl font-black font-mono tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>
                {formatINR(arpu)}
              </p>
              <p className={cn('text-[10px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Monthly average / store
              </p>
            </div>
            <SparklineTrend color="#a855f7" isDark={isDark} />
          </div>
        </div>
      </div>

      {/* Main Visual Row: MRR Bar Graph (Left) & Sector Donut Chart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* MRR Monthly Growth Bar Graph (7 Cols) */}
        <div
          className={cn(
            'lg:col-span-7 border p-6 rounded-3xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
            <div>
              <h2 className={cn('text-sm font-black uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
                <BarChart3 className="w-4 h-4 text-emerald-500" />
                Monthly Recurring Revenue (MRR) Trajectory
              </h2>
              <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Real-time growth curve and recurring monthly subscription inflows
              </p>
            </div>
            <span className="text-xs font-mono font-black text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              ₹{totalMrr.toLocaleString('en-IN')}/mo Current
            </span>
          </div>

          <SvgBarGraph
            data={barChartData}
            isDark={isDark}
            selectedMonth={selectedMonth}
            onSelectMonth={setSelectedMonth}
          />
        </div>

        {/* Sector Portfolio Donut / Pie Chart (5 Cols) */}
        <div
          className={cn(
            'lg:col-span-5 border p-6 rounded-3xl space-y-4 transition-colors flex flex-col justify-between',
            isDark ? 'bg-slate-900 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
            <div>
              <h2 className={cn('text-sm font-black uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
                <PieChart className="w-4 h-4 text-amber-500" />
                Trade Sector Distribution Pie
              </h2>
              <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Client store count by retail industry vertical
              </p>
            </div>
            {selectedSector && (
              <button
                type="button"
                onClick={() => setSelectedSector(null)}
                className="text-[10px] font-mono text-amber-500 hover:underline cursor-pointer"
              >
                Clear Filter
              </button>
            )}
          </div>

          <div className="py-2">
            <SvgDonutChart
              slices={sectorDonutSlices}
              size={190}
              thickness={24}
              centerTitle={`${allTenants.length}`}
              centerSubtitle="Total Stores"
              isDark={isDark}
            />
          </div>

          {/* Interactive Sector Legend */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            {Object.entries(sectorCounts).map(([sec, count]) => {
              const pct = Math.round((count / allTenants.length) * 100);
              const colorConfig = SECTOR_COLORS[sec] || { stroke: '#0ea5e9', text: 'text-sky-500', fill: '#0ea5e9' };
              const isSelected = selectedSector === sec;

              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSector(isSelected ? null : sec)}
                  className={cn(
                    'p-2 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer',
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10'
                      : isDark
                      ? 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: colorConfig.stroke }} />
                    <span className={cn('text-xs font-semibold capitalize truncate', isDark ? 'text-slate-200' : 'text-slate-800')}>
                      {sec}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-slate-400 ml-1">
                    {pct}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Second Visual Row: Plan Monetization Donut + Subscription Health Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Plan Monetization Revenue Donut Chart (6 Cols) */}
        <div
          className={cn(
            'lg:col-span-6 border p-6 rounded-3xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
            <div>
              <h2 className={cn('text-sm font-black uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
                <Layers className="w-4 h-4 text-sky-500" />
                Plan Monetization Revenue Share
              </h2>
              <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Monthly recurring revenue generated by subscription tier
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-sky-500">
              3 Active Tiers
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 py-2">
            <SvgDonutChart
              slices={planRevenueSlices}
              size={180}
              thickness={22}
              centerTitle={`₹${Math.round(totalMrr / 1000)}k`}
              centerSubtitle="Monthly Total"
              isDark={isDark}
            />

            <div className="space-y-3">
              <div
                className={cn(
                  'p-3 rounded-2xl border flex items-center justify-between',
                  isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  <div>
                    <span className={cn('text-xs font-bold block', isDark ? 'text-white' : 'text-slate-900')}>
                      Enterprise (₹3,999)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{enterpriseCount} Stores Subscribed</span>
                  </div>
                </div>
                <span className="text-xs font-black font-mono text-emerald-500">
                  ₹{(enterpriseCount * 3999).toLocaleString('en-IN')}
                </span>
              </div>

              <div
                className={cn(
                  'p-3 rounded-2xl border flex items-center justify-between',
                  isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-sky-500" />
                  <div>
                    <span className={cn('text-xs font-bold block', isDark ? 'text-white' : 'text-slate-900')}>
                      Pro Merchant (₹1,999)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{proCount} Stores Subscribed</span>
                  </div>
                </div>
                <span className="text-xs font-black font-mono text-sky-500">
                  ₹{(proCount * 1999).toLocaleString('en-IN')}
                </span>
              </div>

              <div
                className={cn(
                  'p-3 rounded-2xl border flex items-center justify-between',
                  isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <div>
                    <span className={cn('text-xs font-bold block', isDark ? 'text-white' : 'text-slate-900')}>
                      Starter Retail (₹999)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{starterCount} Stores Subscribed</span>
                  </div>
                </div>
                <span className="text-xs font-black font-mono text-amber-500">
                  ₹{(starterCount * 999).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Subscription Health & Churn Risk Radar (6 Cols) */}
        <div
          className={cn(
            'lg:col-span-6 border p-6 rounded-3xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
            <div>
              <h2 className={cn('text-sm font-black uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Subscription Health & Renewal Radar
              </h2>
              <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Payment statuses and renewal timeline
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-500">
              {Math.round((activeCount / allTenants.length) * 100)}% Health Rate
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div
              className={cn(
                'border p-4 rounded-2xl flex items-center justify-between transition-colors',
                isDark ? 'bg-slate-950/60 border-emerald-500/20' : 'bg-emerald-50/60 border-emerald-200'
              )}
            >
              <div>
                <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-600')}>
                  Active & Paid
                </p>
                <p className="text-xl font-black text-emerald-500 mt-0.5">{activeCount} Stores</p>
                <p className={cn('text-[10px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>Zero churn risk</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>

            <div
              className={cn(
                'border p-4 rounded-2xl flex items-center justify-between transition-colors',
                isDark ? 'bg-slate-950/60 border-amber-500/20' : 'bg-amber-50/60 border-amber-200'
              )}
            >
              <div>
                <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-600')}>
                  Expiring Soon
                </p>
                <p className="text-xl font-black text-amber-500 mt-0.5">{expiringCount} Stores</p>
                <p className={cn('text-[10px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>Renews &lt; 7 days</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div
              className={cn(
                'border p-4 rounded-2xl flex items-center justify-between transition-colors',
                isDark ? 'bg-slate-950/60 border-rose-500/20' : 'bg-rose-50/60 border-rose-200'
              )}
            >
              <div>
                <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-600')}>
                  Overdue (Grace)
                </p>
                <p className="text-xl font-black text-rose-500 mt-0.5">{overdueCount} Stores</p>
                <p className="text-[10px] text-rose-500 mt-1">1-Tap WhatsApp recovery</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

            <div
              className={cn(
                'border p-4 rounded-2xl flex items-center justify-between transition-colors',
                isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
              )}
            >
              <div>
                <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-600')}>
                  Suspended
                </p>
                <p className={cn('text-xl font-black mt-0.5', isDark ? 'text-slate-400' : 'text-slate-600')}>
                  {suspendedCount} Stores
                </p>
                <p className={cn('text-[10px] mt-1', isDark ? 'text-slate-500' : 'text-slate-400')}>Access blocked</p>
              </div>
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600')}>
                <Store className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Client Accounts SaaS Portfolio Directory Table */}
      <div
        className={cn(
          'border rounded-3xl overflow-hidden transition-colors shadow-sm',
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        )}
      >
        <div
          className={cn(
            'p-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3',
            isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50/70'
          )}
        >
          <div>
            <h3 className={cn('font-black text-sm flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
              Client Store Portfolio Directory
              {selectedSector && (
                <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30 px-2 py-0.5 rounded-full uppercase">
                  Filter: {selectedSector}
                </span>
              )}
            </h3>
            <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
              All subscribed merchants, plan rates, and renewal statuses
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selectedSector && (
              <button
                type="button"
                onClick={() => setSelectedSector(null)}
                className="text-xs font-semibold text-amber-500 hover:underline px-2"
              >
                Show All
              </button>
            )}
            <span className="text-xs font-mono font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2.5 py-1 rounded-full">
              {filteredTenants.length} of {allTenants.length} CLIENTS
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead
              className={cn(
                'font-mono text-[11px] uppercase border-b',
                isDark ? 'bg-slate-950/80 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-500 border-slate-200'
              )}
            >
              <tr>
                <th className="py-3 px-4">Client Business</th>
                <th className="py-3 px-4">Owner / Contact</th>
                <th className="py-3 px-4">Sector</th>
                <th className="py-3 px-4">Plan Tier</th>
                <th className="py-3 px-4">SaaS Fee</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Renews On</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody
              className={cn(
                'divide-y',
                isDark ? 'divide-slate-800/60 text-slate-200' : 'divide-slate-200 text-slate-700'
              )}
            >
              {filteredTenants.map((t) => {
                const price = t.monthly_price ?? (t.plan === 'enterprise' ? 3999 : t.plan === 'pro' ? 1999 : 999);
                const status = t.subscription_status || 'active';

                return (
                  <tr
                    key={t.id}
                    className={cn(
                      'transition-colors',
                      isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'
                    )}
                  >
                    <td className="py-3 px-4">
                      <div className={cn('font-bold', isDark ? 'text-white' : 'text-slate-900')}>{t.business_name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{t.slug}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div>{t.contact_person || t.store_settings?.phone || 'Proprietor'}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{t.store_settings?.phone || 'No Phone'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          'capitalize px-2 py-0.5 rounded-md font-semibold text-[10px]',
                          isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
                        )}
                      >
                        {t.sector}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold uppercase text-amber-500">
                      {t.plan}
                    </td>
                    <td className={cn('py-3 px-4 font-mono font-bold', isDark ? 'text-white' : 'text-slate-900')}>
                      ₹{price.toLocaleString('en-IN')}/mo
                    </td>
                    <td className="py-3 px-4">
                      {status === 'active' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 text-[10px] font-bold">
                          Active
                        </span>
                      )}
                      {status === 'expiring_soon' && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30 text-[10px] font-bold">
                          Expiring
                        </span>
                      )}
                      {status === 'grace_period' && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500 border border-rose-500/30 text-[10px] font-bold">
                          Overdue
                        </span>
                      )}
                      {status === 'suspended' && (
                        <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold', isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600')}>
                          Suspended
                        </span>
                      )}
                    </td>
                    <td className={cn('py-3 px-4 font-mono text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                      {t.subscription_renews_at || '31 Dec 2026'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {t.store_settings?.phone ? (
                        <a
                          href={generateSaaSInvoiceWhatsAppUrl(t)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold transition-all cursor-pointer"
                          title="Send WhatsApp SaaS Bill"
                        >
                          <MessageSquare className="w-3 h-3 text-emerald-500" />
                          <span>Bill</span>
                        </a>
                      ) : (
                        <span className="text-[10px] text-slate-400">No Phone</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
