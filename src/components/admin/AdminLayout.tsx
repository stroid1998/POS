import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTenant } from '../../context/TenantContext';
import { AdminThemeProvider, useAdminTheme } from '../../context/AdminThemeContext';
import { getSaasConfig } from '../../services/saasPlatformService';
import {
  Shield,
  Store,
  Code2,
  BarChart3,
  CreditCard,
  Settings,
  LogOut,
  Server,
  Database,
  Menu,
  X,
  Radio,
  Sun,
  Moon,
} from 'lucide-react';
import { cn } from '../../lib/utils';

const AdminLayoutContent: React.FC = () => {
  const { signOut, profile } = useAuth();
  const { allTenants } = useTenant();
  const { isDark, toggleThemeMode, themeMode } = useAdminTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const saasConfig = getSaasConfig();

  const totalMrr = allTenants.reduce((sum, t) => {
    const price = t.monthly_price ?? (t.plan === 'enterprise' ? 3999 : t.plan === 'pro' ? 1999 : 999);
    return sum + (t.is_active ? price : 0);
  }, 0);

  // Rearranged navigation with Platform Analytics 1st, Client Stores 2nd, Plans 3rd
  // Global Master Catalog is unpinned from primary menu as per multi-industry architecture
  const navItems = [
    {
      name: 'Platform Analytics',
      to: '/admin/analytics',
      icon: BarChart3,
      badge: 'LIVE',
      description: 'MRR, ARR & Client Growth',
    },
    {
      name: 'Client Stores',
      to: '/admin/tenants',
      icon: Store,
      badge: `${allTenants.length}`,
      description: 'Client Accounts & SaaS Billing',
    },
    {
      name: 'Plans & Quotas',
      to: '/admin/plans',
      icon: CreditCard,
      description: 'Pricing Tiers & Resource Limits',
    },
    {
      name: 'Broadcasts Center',
      to: '/admin/broadcasts',
      icon: Radio,
      badge: 'ALERTS',
      description: 'Flash Alerts & Store Tickers',
    },
    {
      name: 'APIs & Webhooks',
      to: '/admin/integrations',
      icon: Code2,
      badge: 'DEV',
      description: 'REST Keys, Webhooks & Docs',
    },
    {
      name: 'Platform Settings',
      to: '/admin/settings',
      icon: Settings,
      description: 'SaaS Gateway & Master Keys',
    },
  ];

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col md:flex-row font-sans transition-colors duration-200',
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'
      )}
    >
      {/* Mobile Top Header */}
      <header
        className={cn(
          'md:hidden flex items-center justify-between px-4 py-3 sticky top-0 z-40 border-b transition-colors duration-200',
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
        )}
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20">
            <Shield className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <span className={cn('font-black text-sm tracking-wide block leading-tight', isDark ? 'text-white' : 'text-slate-900')}>
              {saasConfig.platform_name}
            </span>
            <span className="text-[9px] font-mono font-bold text-amber-500 uppercase tracking-widest block">
              Super Admin HQ
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Theme Toggle */}
          <button
            type="button"
            onClick={toggleThemeMode}
            className={cn(
              'p-1.5 rounded-lg border transition-colors',
              isDark
                ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
            )}
            title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30 px-2 py-0.5 rounded-full">
            {allTenants.length} CLIENTS
          </span>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              isDark ? 'bg-slate-800 text-slate-300 hover:text-white' : 'bg-slate-100 text-slate-700 hover:text-slate-900'
            )}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer / Dropdown */}
      {mobileMenuOpen && (
        <div
          className={cn(
            'md:hidden border-b p-3 space-y-1 z-30 animate-in fade-in slide-in-from-top-2',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'
          )}
        >
          <div className="flex items-center justify-between px-3 py-1">
            <p className={cn('text-[10px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Super Admin Modules
            </p>
            <span className="text-[10px] font-mono text-amber-500 font-semibold uppercase">
              {themeMode} mode
            </span>
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all',
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                    : isDark
                    ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                )
              }
            >
              <div className="flex items-center gap-2">
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span
                  className={cn(
                    'text-[10px] font-mono px-1.5 py-0.5 rounded font-bold',
                    isDark ? 'bg-slate-800/80 text-slate-300' : 'bg-slate-200 text-slate-700'
                  )}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      )}

      {/* Super Admin Dedicated Sidebar (Desktop) */}
      <aside
        className={cn(
          'hidden md:flex w-72 flex-col shrink-0 border-r transition-colors duration-200',
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
        )}
      >
        {/* Brand Banner */}
        <div
          className={cn(
            'h-16 px-5 flex items-center justify-between border-b transition-colors',
            isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50/70'
          )}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <Shield className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <span className={cn('font-black text-sm tracking-wide block', isDark ? 'text-white' : 'text-slate-900')}>
                {saasConfig.platform_name}
              </span>
              <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest block">
                Super Admin HQ
              </span>
            </div>
          </div>

          {/* Desktop Theme Switcher Button */}
          <button
            type="button"
            onClick={toggleThemeMode}
            className={cn(
              'p-2 rounded-xl border transition-all flex items-center justify-center shadow-xs',
              isDark
                ? 'bg-slate-800/80 border-slate-700 text-amber-400 hover:bg-slate-800 hover:border-amber-500/50'
                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
            )}
            title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>

        {/* SaaS Platform Portfolio Summary Card */}
        <div
          className={cn(
            'p-3.5 mx-3 my-3 rounded-2xl border space-y-2.5 transition-colors',
            isDark ? 'bg-slate-950/90 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <span
              className={cn(
                'text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5',
                isDark ? 'text-slate-400' : 'text-slate-500'
              )}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              SaaS Portfolio
            </span>
            <span className="text-[9px] font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/20">
              HQ MASTER
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Total Clients:</span>
              <span className={cn('font-bold font-mono', isDark ? 'text-white' : 'text-slate-900')}>
                {allTenants.length} Stores
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Monthly SaaS MRR:</span>
              <span className="font-black text-emerald-600 dark:text-emerald-400 font-mono">
                ₹{totalMrr.toLocaleString('en-IN')}/mo
              </span>
            </div>
          </div>

          <div
            className={cn(
              'pt-1.5 border-t flex items-center justify-between text-[10px] font-mono',
              isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
            )}
          >
            <span>Status:</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">100% Operational</span>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          <p
            className={cn(
              'px-3 py-1 text-[10px] font-bold uppercase tracking-wider',
              isDark ? 'text-slate-400' : 'text-slate-500'
            )}
          >
            Platform Infrastructure
          </p>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all',
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                    : isDark
                    ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <item.icon
                      className={cn(
                        'w-4 h-4 shrink-0 transition-colors',
                        isActive
                          ? 'text-slate-950'
                          : isDark
                          ? 'text-slate-400 group-hover:text-amber-400'
                          : 'text-slate-500 group-hover:text-amber-600'
                      )}
                    />
                    <div className="flex flex-col min-w-0 text-left">
                      <span className="truncate">{item.name}</span>
                      <span
                        className={cn(
                          'text-[10px] font-normal truncate',
                          isActive
                            ? 'text-slate-900/80'
                            : isDark
                            ? 'text-slate-400'
                            : 'text-slate-500'
                        )}
                      >
                        {item.description}
                      </span>
                    </div>
                  </div>
                  {item.badge && (
                    <span
                      className={cn(
                        'text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0',
                        isActive
                          ? 'bg-slate-950/20 text-slate-950'
                          : isDark
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-slate-200 text-slate-600'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Server & System Status Card */}
        <div
          className={cn(
            'p-3 m-3 rounded-2xl border space-y-2 text-[11px] transition-colors',
            isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn('flex items-center gap-1.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
              <Database className="w-3.5 h-3.5 text-emerald-500" /> Multi-Tenant DB:
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">Isolated Dexie</span>
          </div>
          <div className="flex items-center justify-between">
            <span className={cn('flex items-center gap-1.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
              <Server className="w-3.5 h-3.5 text-sky-500" /> Platform:
            </span>
            <span className="text-sky-600 dark:text-sky-400 font-bold font-mono">DukaanHQ Core</span>
          </div>
        </div>

        {/* Admin User Footer */}
        <div
          className={cn(
            'p-3 border-t flex items-center justify-between transition-colors',
            isDark ? 'border-slate-800 bg-slate-950/80' : 'border-slate-200 bg-slate-50'
          )}
        >
          <div className="min-w-0">
            <p className={cn('text-xs font-bold truncate', isDark ? 'text-white' : 'text-slate-900')}>
              {profile?.full_name || 'Super Admin'}
            </p>
            <p className="text-[10px] text-amber-500 font-mono font-semibold">MASTER OPERATOR</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => signOut()}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
              title="Sign Out of Super Admin"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Content View */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export const AdminLayout: React.FC = () => {
  return (
    <AdminThemeProvider>
      <AdminLayoutContent />
    </AdminThemeProvider>
  );
};
