import React, { useState, useEffect } from 'react';
import { useTenant } from '../../context/TenantContext';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { planService, SaasPlanTier } from '../../services/planService';
import { TenantConfig } from '../../types/tenant';
import {
  Check,
  Plus,
  Edit,
  Trash2,
  Package,
  Users,
  Receipt,
  HardDrive,
  RotateCcw,
  Sparkles,
  Layers,
  X,
  CreditCard,
  BarChart3,
  PieChart,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/utils';

interface PlanFormData {
  id?: string;
  name: string;
  price: number;
  period: string;
  badge: string;
  description: string;
  max_products: number;
  max_staff: number;
  max_monthly_bills: number;
  max_storage_mb: number;
  features: string[];
  is_active: boolean;
}

const DEFAULT_FORM_DATA: PlanFormData = {
  name: '',
  price: 1499,
  period: '/ month',
  badge: '',
  description: '',
  max_products: 3000,
  max_staff: 3,
  max_monthly_bills: 5000,
  max_storage_mb: 1024,
  features: [
    'Fast-Finger Keyboard POS',
    'Customer Khata Udhar Ledger',
    '100% Offline Dexie Engine',
    'Thermal Receipt Printing (58/80mm)',
  ],
  is_active: true,
};

// SVG Donut Chart for Plan Seats Distribution
interface PlanSeatSlice {
  label: string;
  value: number;
  color: string;
  sublabel?: string;
}

const PlanSeatsDonutChart: React.FC<{
  slices: PlanSeatSlice[];
  total: number;
  isDark: boolean;
}> = ({ slices, total, isDark }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (total === 0) return null;

  const size = 180;
  const thickness = 22;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let accumulatedLength = 0;
  const activeSlice = hoveredIdx !== null ? slices[hoveredIdx] : null;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={isDark ? '#1e293b' : '#f1f5f9'}
            strokeWidth={thickness}
          />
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
              <span className={cn('text-xl font-black font-mono block tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>
                {total}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mt-0.5">
                Staff Seats
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// SVG Bar Graph for Staff Capacity per Store
const PlanStaffQuotaBarGraph: React.FC<{
  tenants: TenantConfig[];
  isDark: boolean;
}> = ({ tenants, isDark }) => {
  if (tenants.length === 0) return null;

  return (
    <div className="overflow-x-auto pt-2">
      <svg viewBox="0 0 500 150" className="w-full h-36 select-none overflow-visible">
        {[0.33, 0.66, 1].map((ratio) => {
          const y = 115 - ratio * 100;
          return (
            <line
              key={ratio}
              x1="25"
              y1={y}
              x2="490"
              y2={y}
              stroke={isDark ? '#334155' : '#e2e8f0'}
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}
        {tenants.map((t, i) => {
          const staff = t.quota_limits?.max_staff || (t.plan === 'enterprise' ? 15 : t.plan === 'pro' ? 5 : 2);
          const maxStaffVal = 18;
          const h = (staff / maxStaffVal) * 100;
          const spacing = 460 / tenants.length;
          const x = 30 + i * spacing;
          const barWidth = 32;
          const y = 115 - h;
          const color = t.plan === 'enterprise' ? '#10b981' : t.plan === 'pro' ? '#0ea5e9' : '#f59e0b';

          return (
            <g key={t.id} className="cursor-pointer">
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(h, 4)}
                rx="4"
                fill={color}
                style={{ filter: `drop-shadow(0 2px 6px ${color}55)` }}
              />
              <text
                x={x + barWidth / 2}
                y={Math.max(y - 4, 12)}
                textAnchor="middle"
                fontSize="8"
                fontWeight="bold"
                fill={color}
                fontFamily="monospace"
              >
                {staff} Users
              </text>
              <text
                x={x + barWidth / 2}
                y="132"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill={isDark ? '#94a3b8' : '#64748b'}
              >
                {(t.business_name || 'Store').split(' ')[0].slice(0, 8)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const AdminPlansPage: React.FC = () => {
  const { allTenants } = useTenant();
  const { isDark } = useAdminTheme();

  const [plans, setPlans] = useState<SaasPlanTier[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [formData, setFormData] = useState<PlanFormData>(DEFAULT_FORM_DATA);
  const [newFeatureText, setNewFeatureText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Load plans from planService on mount
  const refreshPlans = () => {
    const list = planService.getAll();
    setPlans(list);
  };

  useEffect(() => {
    refreshPlans();
  }, []);

  const getSubscribedCount = (planId: string) => {
    return allTenants.filter((t) => t.plan === planId).length;
  };

  const handleOpenCreateModal = () => {
    setEditingPlanId(null);
    setFormData(DEFAULT_FORM_DATA);
    setNewFeatureText('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (plan: SaasPlanTier) => {
    setEditingPlanId(plan.id);
    setFormData({
      id: plan.id,
      name: plan.name,
      price: plan.price,
      period: plan.period || '/ month',
      badge: plan.badge || '',
      description: plan.description || '',
      max_products: plan.quota_limits.max_products,
      max_staff: plan.quota_limits.max_staff,
      max_monthly_bills: plan.quota_limits.max_monthly_bills,
      max_storage_mb: plan.quota_limits.max_storage_mb,
      features: [...plan.features],
      is_active: plan.is_active,
    });
    setNewFeatureText('');
    setIsModalOpen(true);
  };

  const handleAddFeature = () => {
    if (!newFeatureText.trim()) return;
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, newFeatureText.trim()],
    }));
    setNewFeatureText('');
  };

  const handleRemoveFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert('Please enter a Plan Name.');
      return;
    }

    const payload: Omit<SaasPlanTier, 'id'> = {
      name: formData.name.trim(),
      price: Number(formData.price) || 0,
      period: formData.period || '/ month',
      badge: formData.badge.trim() || undefined,
      description: formData.description.trim(),
      quota_limits: {
        max_products: Number(formData.max_products) || 0,
        max_staff: Number(formData.max_staff) || 1,
        max_monthly_bills: Number(formData.max_monthly_bills) || 1000,
        max_storage_mb: Number(formData.max_storage_mb) || 512,
      },
      features: formData.features,
      is_active: formData.is_active,
    };

    if (editingPlanId) {
      const existing = planService.getById(editingPlanId);
      const updatedPlan: SaasPlanTier = {
        ...payload,
        id: editingPlanId,
        is_default: existing?.is_default,
      };
      planService.save(updatedPlan);
      setStatusMessage(`Plan "${updatedPlan.name}" updated successfully.`);
    } else {
      const created = planService.create(payload);
      setStatusMessage(`New Plan "${created.name}" created successfully.`);
    }

    setIsModalOpen(false);
    refreshPlans();
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleDeletePlan = (plan: SaasPlanTier) => {
    if (plan.is_default) {
      alert(`The core tier "${plan.name}" is a default platform tier and cannot be deleted.`);
      return;
    }

    const subscribers = getSubscribedCount(plan.id);
    if (subscribers > 0) {
      const confirmed = window.confirm(
        `Warning: There are ${subscribers} client store(s) currently subscribed to "${plan.name}". Are you sure you want to delete this plan?`
      );
      if (!confirmed) return;
    } else {
      const confirmed = window.confirm(`Are you sure you want to delete the plan "${plan.name}"?`);
      if (!confirmed) return;
    }

    const ok = planService.delete(plan.id);
    if (ok) {
      refreshPlans();
      setStatusMessage(`Plan "${plan.name}" was removed.`);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  const handleResetDefaults = () => {
    const confirmed = window.confirm(
      'Reset all plans back to DukaanHQ default tiers (Starter ₹999, Pro ₹1,999, Enterprise ₹3,999)? Custom tiers will be replaced.'
    );
    if (confirmed) {
      planService.reset();
      refreshPlans();
      setStatusMessage('Plans restored to platform defaults.');
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  const totalMonthlyPotential = plans.reduce((acc, p) => {
    const count = getSubscribedCount(p.id);
    return acc + count * p.price;
  }, 0);

  // User Seats & Staff Quotas calculations
  const totalStaffSeats = allTenants.reduce(
    (sum, t) => sum + (t.quota_limits?.max_staff || (t.plan === 'enterprise' ? 15 : t.plan === 'pro' ? 5 : 2)),
    0
  );

  const enterpriseCount = allTenants.filter((t) => t.plan === 'enterprise').length;
  const proCount = allTenants.filter((t) => t.plan === 'pro').length;
  const starterCount = allTenants.filter((t) => t.plan === 'starter').length;

  const staffSeatsSlices: PlanSeatSlice[] = [
    {
      label: 'Enterprise (15 seats)',
      value: enterpriseCount * 15,
      color: '#10b981',
      sublabel: `${enterpriseCount} stores`,
    },
    {
      label: 'Pro Merchant (5 seats)',
      value: proCount * 5,
      color: '#0ea5e9',
      sublabel: `${proCount} stores`,
    },
    {
      label: 'Starter (2 seats)',
      value: starterCount * 2,
      color: '#f59e0b',
      sublabel: `${starterCount} stores`,
    },
  ].filter((s) => s.value > 0);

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
              Subscription Plans & Quotas
            </h1>
            <span className="text-xs bg-amber-500/10 text-amber-500 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full">
              SaaS MONETIZATION
            </span>
          </div>
          <p className={cn('text-xs mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Configure pricing tiers, resource quotas (SKUs, Staff, Bills, Storage), and feature entitlements for client stores
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleResetDefaults}
            className={cn(
              'border text-xs font-semibold gap-1.5 transition-colors',
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            )}
            title="Restore default starter/pro/enterprise tiers"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenCreateModal}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs gap-1.5 shadow-md shadow-amber-500/20"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Add New Plan
          </Button>
        </div>
      </div>

      {/* Status Notice Toast */}
      {statusMessage && (
        <div
          className={cn(
            'p-3.5 rounded-2xl border text-xs font-semibold flex items-center justify-between animate-in fade-in',
            isDark
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
          )}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* SaaS Monetization Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div
          className={cn(
            'p-4 rounded-2xl border transition-colors',
            isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <span className={cn('text-[11px] font-bold uppercase tracking-wider block', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Configured Plans
          </span>
          <span className={cn('text-2xl font-black font-mono mt-1 block', isDark ? 'text-white' : 'text-slate-900')}>
            {plans.length} Tiers
          </span>
          <span className="text-[10px] text-amber-500 font-mono">Customizable Quotas</span>
        </div>

        <div
          className={cn(
            'p-4 rounded-2xl border transition-colors',
            isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <span className={cn('text-[11px] font-bold uppercase tracking-wider block', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Total Subscribed Clients
          </span>
          <span className={cn('text-2xl font-black font-mono mt-1 block text-amber-500')}>
            {allTenants.length} Stores
          </span>
          <span className={cn('text-[10px] font-mono', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Across all active tiers
          </span>
        </div>

        <div
          className={cn(
            'p-4 rounded-2xl border transition-colors',
            isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <span className={cn('text-[11px] font-bold uppercase tracking-wider block', isDark ? 'text-slate-400' : 'text-slate-500')}>
            SaaS Plan Run-Rate
          </span>
          <span className="text-2xl font-black font-mono mt-1 block text-emerald-500">
            ₹{totalMonthlyPotential.toLocaleString('en-IN')}/mo
          </span>
          <span className="text-[10px] text-emerald-500/80 font-mono">Recurring Revenue</span>
        </div>

        <div
          className={cn(
            'p-4 rounded-2xl border transition-colors',
            isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <span className={cn('text-[11px] font-bold uppercase tracking-wider block', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Average Plan Price
          </span>
          <span className={cn('text-2xl font-black font-mono mt-1 block', isDark ? 'text-white' : 'text-slate-900')}>
            ₹
            {plans.length > 0
              ? Math.round(plans.reduce((sum, p) => sum + p.price, 0) / plans.length).toLocaleString('en-IN')
              : 0}
          </span>
          <span className={cn('text-[10px] font-mono', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Tier average
          </span>
        </div>
      </div>

      {/* Visual Quota & Staff Seats Intelligence (Donut & Bar Graph) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Staff Seats by Plan Tier Donut (5 Cols) */}
        <div
          className={cn(
            'lg:col-span-5 border p-6 rounded-3xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
            <div>
              <h2 className={cn('text-sm font-black uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
                <PieChart className="w-4 h-4 text-purple-500" />
                Staff User Seats Allocation Donut
              </h2>
              <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Cashier & operator logins granted across client stores
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-purple-500">
              {totalStaffSeats} Total Seats
            </span>
          </div>

          <div className="py-2">
            <PlanSeatsDonutChart
              slices={staffSeatsSlices}
              total={totalStaffSeats}
              isDark={isDark}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-center">
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold block">Enterprise</span>
              <span className="text-sm font-black text-emerald-500 font-mono">{enterpriseCount * 15}</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold block">Pro Merchant</span>
              <span className="text-sm font-black text-sky-500 font-mono">{proCount * 5}</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold block">Starter Retail</span>
              <span className="text-sm font-black text-amber-500 font-mono">{starterCount * 2}</span>
            </div>
          </div>
        </div>

        {/* Staff Capacity per Store Bar Graph (7 Cols) */}
        <div
          className={cn(
            'lg:col-span-7 border p-6 rounded-3xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
          )}
        >
          <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
            <div>
              <h2 className={cn('text-sm font-black uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
                <BarChart3 className="w-4 h-4 text-purple-500" />
                Staff User Quotas per Tenant (Bar Graph)
              </h2>
              <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Authorized counter cashiers & field agents by merchant account
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-400">
              {allTenants.length} Client Accounts
            </span>
          </div>

          <PlanStaffQuotaBarGraph tenants={allTenants} isDark={isDark} />

          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 pt-1">
            <span>* Max concurrent counter logins per customer store tier</span>
            <span className="font-mono text-purple-500 font-bold">{totalStaffSeats} Active Seats Fleetwide</span>
          </div>
        </div>
      </div>

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
        {plans.map((p) => {
          const subscribers = getSubscribedCount(p.id);
          const isPopular = p.badge?.toLowerCase().includes('popular') || p.id === 'pro';

          return (
            <div
              key={p.id}
              className={cn(
                'rounded-3xl border p-6 flex flex-col justify-between space-y-6 relative transition-all duration-200',
                isDark
                  ? isPopular
                    ? 'bg-slate-900/90 border-amber-500/40 ring-1 ring-amber-500/20 shadow-xl shadow-amber-500/5'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  : isPopular
                  ? 'bg-white border-amber-500/50 ring-2 ring-amber-500/20 shadow-lg'
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
              )}
            >
              {p.badge && (
                <span className="absolute -top-3 left-6 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-[10px] px-3.5 py-1 rounded-full uppercase tracking-wider shadow-md">
                  {p.badge}
                </span>
              )}

              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className={cn('font-black text-xl tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>
                      {p.name}
                    </h3>
                    <p className={cn('text-xs mt-1 leading-relaxed', isDark ? 'text-slate-400' : 'text-slate-500')}>
                      {p.description || 'Flexible agri-retail subscription tier with configurable quotas'}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 uppercase',
                      p.is_active
                        ? isDark
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                        : isDark
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-slate-200 text-slate-600'
                    )}
                  >
                    {p.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {/* Price Display */}
                <div className="flex items-baseline gap-1.5 pt-1">
                  <span className={cn('text-3xl font-black font-mono tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>
                  <span className={cn('text-xs font-semibold', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    {p.period || '/ month'}
                  </span>
                </div>

                {/* Client Stores Subscribed Badge */}
                <div
                  className={cn(
                    'p-3 rounded-2xl border text-xs flex justify-between items-center transition-colors',
                    isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                  )}
                >
                  <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Subscribed Stores:</span>
                  <span className="font-bold text-amber-500 font-mono text-sm">
                    {subscribers} {subscribers === 1 ? 'Store' : 'Stores'}
                  </span>
                </div>

                {/* Quota Limits Grid */}
                <div className="space-y-2 pt-2">
                  <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    Enforced Quota Caps:
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div
                      className={cn(
                        'p-2.5 rounded-xl border flex items-center gap-2',
                        isDark ? 'bg-slate-950/60 border-slate-800/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                      )}
                    >
                      <Package className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-[10px] text-slate-400 font-mono">Max SKUs</span>
                        <span className="font-bold font-mono text-xs truncate">
                          {p.quota_limits.max_products.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div
                      className={cn(
                        'p-2.5 rounded-xl border flex items-center gap-2',
                        isDark ? 'bg-slate-950/60 border-slate-800/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                      )}
                    >
                      <Users className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-[10px] text-slate-400 font-mono">Staff Users</span>
                        <span className="font-bold font-mono text-xs truncate">
                          {p.quota_limits.max_staff} Cashiers
                        </span>
                      </div>
                    </div>

                    <div
                      className={cn(
                        'p-2.5 rounded-xl border flex items-center gap-2',
                        isDark ? 'bg-slate-950/60 border-slate-800/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                      )}
                    >
                      <Receipt className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-[10px] text-slate-400 font-mono">Monthly Bills</span>
                        <span className="font-bold font-mono text-xs truncate">
                          {p.quota_limits.max_monthly_bills.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div
                      className={cn(
                        'p-2.5 rounded-xl border flex items-center gap-2',
                        isDark ? 'bg-slate-950/60 border-slate-800/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                      )}
                    >
                      <HardDrive className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-[10px] text-slate-400 font-mono">Offline DB</span>
                        <span className="font-bold font-mono text-xs truncate">
                          {p.quota_limits.max_storage_mb} MB
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Feature Bullet List */}
                <div
                  className={cn(
                    'space-y-2 pt-3 border-t',
                    isDark ? 'border-slate-800' : 'border-slate-200'
                  )}
                >
                  <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    Entitled Capabilities:
                  </p>
                  <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {p.features.map((f, i) => (
                      <li key={i} className="text-xs flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className={cn(isDark ? 'text-slate-300' : 'text-slate-700')}>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Plan Action Footer Buttons */}
              <div
                className={cn(
                  'pt-4 border-t flex items-center gap-2',
                  isDark ? 'border-slate-800' : 'border-slate-200'
                )}
              >
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleOpenEditModal(p)}
                  className={cn(
                    'flex-1 text-xs font-bold gap-1.5 transition-colors',
                    isDark
                      ? 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-200'
                  )}
                >
                  <Edit className="w-3.5 h-3.5" />
                  Edit Plan & Quotas
                </Button>

                {!p.is_default && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeletePlan(p)}
                    className="p-2 text-rose-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                    title="Delete custom plan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Plan Full Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
          <div
            className={cn(
              'w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]',
              isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            )}
          >
            {/* Modal Header */}
            <div
              className={cn(
                'px-6 py-4 border-b flex items-center justify-between',
                isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
              )}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center font-bold">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-black text-base">
                    {editingPlanId ? 'Edit Plan & Quota Limits' : 'Create New Subscription Plan'}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Define client resource limits, pricing tier, and enabled features
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Scrollable Body */}
            <form onSubmit={handleSavePlan} className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Plan Name & Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-slate-400">
                    Plan Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Agri-Depot Pro"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={cn(
                      'w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-500/50',
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    )}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-slate-400">
                    Monthly Price (₹ INR) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-sm font-bold text-slate-400">₹</span>
                    <input
                      type="number"
                      required
                      min={0}
                      step={1}
                      placeholder="999"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                      className={cn(
                        'w-full pl-8 pr-3.5 py-2.5 rounded-xl border text-sm font-bold font-mono focus:outline-hidden focus:ring-2 focus:ring-amber-500/50',
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Badge & Period */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-slate-400">
                    Promotional Badge (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MOST POPULAR, NEW, ENTERPRISE"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className={cn(
                      'w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-500/50',
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    )}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-slate-400">
                    Billing Period
                  </label>
                  <input
                    type="text"
                    placeholder="/ month"
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    className={cn(
                      'w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-500/50',
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    )}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-slate-400">
                  Plan Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Target audience and primary use-case summary..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={cn(
                    'w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500/50',
                    isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  )}
                />
              </div>

              {/* Quota Limits Section */}
              <div
                className={cn(
                  'p-4 rounded-2xl border space-y-3',
                  isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                )}
              >
                <p className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Hard Resource Quotas
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Max SKUs
                    </label>
                    <input
                      type="number"
                      min={100}
                      step={500}
                      value={formData.max_products}
                      onChange={(e) => setFormData({ ...formData, max_products: Number(e.target.value) })}
                      className={cn(
                        'w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold font-mono',
                        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      )}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Staff / Cashiers
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={formData.max_staff}
                      onChange={(e) => setFormData({ ...formData, max_staff: Number(e.target.value) })}
                      className={cn(
                        'w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold font-mono',
                        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      )}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Monthly Invoices
                    </label>
                    <input
                      type="number"
                      min={500}
                      step={1000}
                      value={formData.max_monthly_bills}
                      onChange={(e) => setFormData({ ...formData, max_monthly_bills: Number(e.target.value) })}
                      className={cn(
                        'w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold font-mono',
                        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      )}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Storage (MB)
                    </label>
                    <input
                      type="number"
                      min={128}
                      step={256}
                      value={formData.max_storage_mb}
                      onChange={(e) => setFormData({ ...formData, max_storage_mb: Number(e.target.value) })}
                      className={cn(
                        'w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold font-mono',
                        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Features Bullet List Editor */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Plan Feature Entitlements
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. WhatsApp Invoicing, AI OCR Scanner, Route Sheets..."
                    value={newFeatureText}
                    onChange={(e) => setNewFeatureText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    className={cn(
                      'flex-1 px-3.5 py-2 rounded-xl border text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500/50',
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    )}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleAddFeature}
                    className="bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 text-xs px-3"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </Button>
                </div>

                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {formData.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        'flex items-center justify-between px-3 py-1.5 rounded-lg border text-xs',
                        isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                      )}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="text-slate-400 hover:text-rose-400 ml-2"
                        title="Remove feature"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Plan Checkbox */}
              <div className="flex items-center gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="is_active_plan"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500 border-slate-700 bg-slate-950"
                />
                <label htmlFor="is_active_plan" className="text-xs font-semibold select-none cursor-pointer">
                  Plan is Active (Available for merchant onboarding and upgrades)
                </label>
              </div>

              {/* Modal Buttons */}
              <div
                className={cn(
                  'pt-4 border-t flex items-center justify-end gap-3',
                  isDark ? 'border-slate-800' : 'border-slate-200'
                )}
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-5 shadow-md shadow-amber-500/20"
                >
                  {editingPlanId ? 'Save Plan Changes' : 'Create Plan Tier'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
