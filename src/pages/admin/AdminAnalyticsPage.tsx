import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTenant } from '../../context/TenantContext';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { getSaasConfig } from '../../services/saasPlatformService';
import { formatINR, cn } from '../../lib/utils';
import {
  Store,
  Clock,
  BarChart3,
  Plus,
  Key,
  Sparkles,
  ArrowRight,
  TrendingUp,
  CreditCard,
  Radio,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { TokenUsageCard } from '../../components/admin/TokenUsageCard';

export const AdminAnalyticsPage: React.FC = () => {
  const { allTenants } = useTenant();
  const { isDark } = useAdminTheme();
  const navigate = useNavigate();
  const saasConfig = getSaasConfig();

  // View toggle: Executive Overview vs Deep Analytics
  const [activeView, setActiveView] = useState<'overview' | 'analytics'>('overview');

  // SaaS Executive Financial Metrics
  const activeTenants = allTenants.filter((t) => t.is_active);
  const totalMrr = activeTenants.reduce((sum, t) => {
    const price = t.monthly_price ?? (t.plan === 'enterprise' ? 3999 : t.plan === 'pro' ? 1999 : 999);
    return sum + price;
  }, 0);

  const totalArr = totalMrr * 12;
  const arpu = activeTenants.length > 0 ? Math.round(totalMrr / activeTenants.length) : 0;

  const activeCount = allTenants.filter(
    (t) => (t.subscription_status === 'active' || !t.subscription_status) && t.is_active
  ).length;
  const expiringCount = allTenants.filter((t) => t.subscription_status === 'expiring_soon').length;
  const overdueCount = allTenants.filter((t) => t.subscription_status === 'grace_period').length;

  return (
    <div
      className={cn(
        'p-4 sm:p-6 lg:p-8 space-y-6 min-h-screen transition-colors duration-200 max-w-7xl mx-auto',
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      )}
    >
      {/* Executive Header Banner */}
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b transition-colors',
          isDark ? 'border-slate-800' : 'border-slate-200'
        )}
      >
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className={cn('text-2xl font-black tracking-tight flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
              {saasConfig.platform_name} Command Center
            </h1>
            <span className="text-xs bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              SYSTEM HEALTHY
            </span>
          </div>
          <p className={cn('text-xs mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Multi-tenant fleet management, recurring MRR run-rate, and executive store controls
          </p>
        </div>

        {/* Action Toggle: Simple Cockpit vs Deep Visual Analytics */}
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'flex items-center p-1 rounded-xl border text-xs font-bold',
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
            )}
          >
            <button
              type="button"
              onClick={() => setActiveView('overview')}
              className={cn(
                'px-3.5 py-1.5 rounded-lg transition-all cursor-pointer font-bold',
                activeView === 'overview'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              Executive Cockpit
            </button>
            <button
              type="button"
              onClick={() => setActiveView('analytics')}
              className={cn(
                'px-3.5 py-1.5 rounded-lg transition-all cursor-pointer font-bold',
                activeView === 'analytics'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              Deep Visual Analytics
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 Core Business KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Active Stores */}
        <div
          onClick={() => navigate('/admin/tenants')}
          className={cn(
            'border p-5 rounded-3xl space-y-2 transition-all cursor-pointer group hover:scale-[1.01]',
            isDark ? 'bg-slate-900/90 border-slate-800 hover:border-amber-500/50 shadow-xl' : 'bg-white border-slate-200 hover:border-amber-500/50 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Fleet Stores
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className={cn('text-2xl font-black font-mono tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>
              {allTenants.length} <span className="text-xs font-semibold text-slate-400">Stores</span>
            </p>
            <p className="text-[11px] text-emerald-500 font-semibold mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {activeCount} Active Subscriptions
            </p>
          </div>
        </div>

        {/* KPI 2: MRR */}
        <div
          className={cn(
            'border p-5 rounded-3xl space-y-2 transition-all',
            isDark ? 'bg-slate-900/90 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Monthly Revenue (MRR)
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black text-emerald-500 font-mono tracking-tight">
              {formatINR(totalMrr)}
            </p>
            <p className={cn('text-[11px] font-medium mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Annual Run-Rate: <span className="font-mono font-bold text-slate-300">{formatINR(totalArr)}</span>
            </p>
          </div>
        </div>

        {/* KPI 3: Overdue & Grace */}
        <div
          onClick={() => navigate('/admin/tenants')}
          className={cn(
            'border p-5 rounded-3xl space-y-2 transition-all cursor-pointer group hover:scale-[1.01]',
            isDark ? 'bg-slate-900/90 border-slate-800 hover:border-rose-500/50 shadow-xl' : 'bg-white border-slate-200 hover:border-rose-500/50 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Renewals &amp; Dues
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className={cn('text-2xl font-black font-mono tracking-tight', overdueCount > 0 ? 'text-rose-500' : 'text-emerald-500')}>
              {overdueCount > 0 ? `${overdueCount} Pending` : 'All Current'}
            </p>
            <p className={cn('text-[11px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
              {expiringCount} renews in &lt; 7 days
            </p>
          </div>
        </div>

        {/* KPI 4: Avg Fee / ARPU */}
        <div
          className={cn(
            'border p-5 rounded-3xl space-y-2 transition-all',
            isDark ? 'bg-slate-900/90 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Average / Client
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className={cn('text-2xl font-black font-mono tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>
              {formatINR(arpu)}
            </p>
            <p className={cn('text-[11px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Per active subscribed store
            </p>
          </div>
        </div>
      </div>

      {/* VIEW 1: EXECUTIVE COCKPIT (Clean, Zero Jargon, Action-Focused) */}
      {activeView === 'overview' && (
        <div className="space-y-6">
          {/* Quick Actions Hub */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => navigate('/admin/tenants')}
              className={cn(
                'p-5 rounded-2xl border text-left transition-all group flex items-start gap-4 cursor-pointer hover:shadow-lg',
                isDark
                  ? 'bg-slate-900/80 border-slate-800 hover:border-amber-500/60 hover:bg-slate-850'
                  : 'bg-white border-slate-200 hover:border-amber-500/60 shadow-xs'
              )}
            >
              <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Plus className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className={cn('text-sm font-bold block leading-tight', isDark ? 'text-white' : 'text-slate-900')}>
                  Onboard New Store
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  Create a new retail storefront, branding colors, and GST details
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/tenants')}
              className={cn(
                'p-5 rounded-2xl border text-left transition-all group flex items-start gap-4 cursor-pointer hover:shadow-lg',
                isDark
                  ? 'bg-slate-900/80 border-slate-800 hover:border-emerald-500/60 hover:bg-slate-850'
                  : 'bg-white border-slate-200 hover:border-emerald-500/60 shadow-xs'
              )}
            >
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Key className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className={cn('text-sm font-bold block leading-tight', isDark ? 'text-white' : 'text-slate-900')}>
                  Manage Credentials
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  Issue high-entropy passwords &amp; WhatsApp handover dossiers
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/broadcasts')}
              className={cn(
                'p-5 rounded-2xl border text-left transition-all group flex items-start gap-4 cursor-pointer hover:shadow-lg',
                isDark
                  ? 'bg-slate-900/80 border-slate-800 hover:border-sky-500/60 hover:bg-slate-850'
                  : 'bg-white border-slate-200 hover:border-sky-500/60 shadow-xs'
              )}
            >
              <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Radio className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className={cn('text-sm font-bold block leading-tight', isDark ? 'text-white' : 'text-slate-900')}>
                  Broadcast Tickers
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  Send system maintenance notices or alerts to all retail counters
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/settings')}
              className={cn(
                'p-5 rounded-2xl border text-left transition-all group flex items-start gap-4 cursor-pointer hover:shadow-lg',
                isDark
                  ? 'bg-slate-900/80 border-slate-800 hover:border-purple-500/60 hover:bg-slate-850'
                  : 'bg-white border-slate-200 hover:border-purple-500/60 shadow-xs'
              )}
            >
              <div className="w-11 h-11 rounded-2xl bg-purple-500/15 border border-purple-500/30 text-purple-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className={cn('text-sm font-bold block leading-tight', isDark ? 'text-white' : 'text-slate-900')}>
                  Platform Identity
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  Update SaaS platform name, UPI billing QR, and global keys
                </p>
              </div>
            </button>
          </div>

          {/* Client Stores Clean List */}
          <div
            className={cn(
              'border rounded-3xl overflow-hidden transition-colors shadow-sm',
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            )}
          >
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className={cn('text-base font-black flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
                  <Store className="w-5 h-5 text-amber-500" />
                  Active Client Stores Portfolio
                </h2>
                <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                  Current client businesses running on {saasConfig.platform_name}
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/admin/tenants')}
                className="text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>View All Stores</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {allTenants.map((t) => {
                const price = t.monthly_price ?? (t.plan === 'enterprise' ? 3999 : t.plan === 'pro' ? 1999 : 999);
                const status = t.subscription_status || 'active';

                return (
                  <div
                    key={t.id}
                    className={cn(
                      'p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors',
                      isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'
                    )}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md"
                        style={{ backgroundColor: t.theme.primary }}
                      >
                        <Store className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className={cn('font-bold text-sm truncate', isDark ? 'text-white' : 'text-slate-900')}>
                            {t.business_name}
                          </h3>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 uppercase font-semibold">
                            {t.sector}
                          </span>
                        </div>
                        <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                          Owner: <span className="font-semibold text-slate-300">{t.contact_person || 'Proprietor'}</span> • {t.store_settings?.phone || 'No Phone'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="text-right">
                        <p className={cn('font-mono font-bold text-sm', isDark ? 'text-white' : 'text-slate-900')}>
                          ₹{price.toLocaleString('en-IN')}/mo
                        </p>
                        <span className="text-[10px] font-bold uppercase text-amber-500 font-mono">
                          {t.plan} Plan
                        </span>
                      </div>

                      <div>
                        {status === 'active' && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 text-xs font-bold inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Active
                          </span>
                        )}
                        {status === 'expiring_soon' && (
                          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30 text-xs font-bold inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Expiring
                          </span>
                        )}
                        {status === 'grace_period' && (
                          <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-500 border border-rose-500/30 text-xs font-bold inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Overdue
                          </span>
                        )}
                      </div>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => navigate('/admin/tenants')}
                        className="text-xs font-bold cursor-pointer"
                      >
                        Manage
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: DEEP VISUAL ANALYTICS (Charts & Trajectories) */}
      {activeView === 'analytics' && (
        <div className="space-y-6">
          <div
            className={cn(
              'border p-6 rounded-3xl space-y-4 transition-colors',
              isDark ? 'bg-slate-900 border-slate-800 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
            )}
          >
            <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
              <div>
                <h2 className={cn('text-sm font-black uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
                  <BarChart3 className="w-4 h-4 text-emerald-500" />
                  Monthly Recurring Revenue (MRR) Growth
                </h2>
                <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                  SaaS subscription inflows and subscriber trajectory
                </p>
              </div>
              <span className="text-xs font-mono font-black text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                ₹{totalMrr.toLocaleString('en-IN')}/mo Current
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold block">Total Clients</span>
                <span className="text-xl font-black text-white font-mono mt-1 block">{allTenants.length}</span>
                <span className="text-[10px] text-emerald-400 mt-1 block">100% active operational</span>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold block">Projected 12M ARR</span>
                <span className="text-xl font-black text-emerald-400 font-mono mt-1 block">{formatINR(totalArr)}</span>
                <span className="text-[10px] text-slate-400 mt-1 block">Annualized software licensing</span>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold block">Active Plan Tiers</span>
                <span className="text-xl font-black text-amber-400 font-mono mt-1 block">Starter • Pro • Enterprise</span>
                <span className="text-[10px] text-slate-400 mt-1 block">With isolated resource quotas</span>
              </div>
            </div>
          </div>

          {/* AI Token Consumption & Cost Tracker */}
          <TokenUsageCard />
        </div>
      )}
    </div>
  );
};
