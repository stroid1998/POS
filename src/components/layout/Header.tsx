import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTenant } from '../../context/TenantContext';
import { useSync } from '../../hooks/useSync';
import { Badge } from '../ui/Badge';
import { Wifi, WifiOff, LogOut, ShieldCheck, UserCheck, Clock, RefreshCw, Menu, Plus, Store, Shield, Stethoscope, Calendar, Droplets, KeyRound, Building2 } from 'lucide-react';
import { formatISTDate } from '../../lib/utils';
import { DiagnosticModal } from '../diagnostic/DiagnosticModal';
import { ChangePasswordModal } from '../auth/ChangePasswordModal';
import { BusinessProfileSwitcherModal } from './BusinessProfileSwitcherModal';

interface HeaderProps {
  onOpenDrawer?: () => void;
  onOpenTransactionHub?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenDrawer, onOpenTransactionHub }) => {
  const { profile, role, isOnline, signOut } = useAuth();
  const { tenant } = useTenant();
  const { isSyncing, pendingCount, triggerSync } = useSync();
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isBusinessModalOpen, setIsBusinessModalOpen] = useState(false);

  const [currentTime, setCurrentTime] = useState<string>(
    formatISTDate(new Date(), {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  );

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        formatISTDate(new Date(), {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
    <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Brand & Cashier Info */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        {onOpenDrawer && (
          <button
            type="button"
            onClick={onOpenDrawer}
            className="md:hidden w-9 h-9 rounded-2xl bg-[#f0f5f7] border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors shrink-0 active:scale-95"
            title="Open Menu"
          >
            <Menu className="w-5 h-5 text-slate-700" />
          </button>
        )}
        <div className="md:hidden flex items-center gap-1.5 min-w-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: tenant.theme.primary }}
          >
            <Store className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-xs text-slate-800 truncate">{tenant.business_name}</span>
        </div>
      </div>

      {/* Center / Actions */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        {/* Prominent Business Profile Test Switcher */}
        <button
          type="button"
          onClick={() => setIsBusinessModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-white font-extrabold text-xs shadow-md border border-slate-700 active:scale-95 transition-all shrink-0 cursor-pointer"
          title="Switch between Clinic, Kirana, Garments, Hardware, and Agri profiles"
        >
          <Building2 className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">Switch Business Profile</span>
          <span className="sm:hidden">Switch</span>
        </button>

        {/* Prominent + Quick Transaction Hub Button */}
        {onOpenTransactionHub && (
          <button
            type="button"
            onClick={onOpenTransactionHub}
            style={{ backgroundColor: tenant.theme.primary }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white font-extrabold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all shrink-0 cursor-pointer"
            title="Quick Transaction Hub (Sale, Payment In, Return, Shift)"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span className="hidden sm:inline">Actions</span>
          </button>
        )}

        {/* Desktop IST Clock */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono font-medium">{currentTime} (IST)</span>
        </div>

        {/* Strata Consultative Diagnostic & Agronomy Wiki Button */}
        {(tenant.sector === 'agri' || tenant.features.CRM) && (
          <>
            <NavLink
              to="/spray-schedule"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 text-teal-800 text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs active:scale-95"
              title="Open Stage-wise Crop Spray Protocols & Chemical Dosages"
            >
              <Droplets className="w-3.5 h-3.5 text-teal-600" />
              <span className="hidden sm:inline">Spray Schedules</span>
            </NavLink>

            <NavLink
              to="/crop-calendar"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-800 text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs active:scale-95"
              title="Open Interactive Crop Calendar & Weather Engine"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Crop Calendar</span>
            </NavLink>

            <button
              type="button"
              onClick={() => setIsDiagnosticOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-800 text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs active:scale-95"
              title="Open Diagnostic & Disease Remedy Wiki"
            >
              <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Diagnostic Wiki</span>
            </button>
          </>
        )}

        {/* Pinned Super Admin Module Link (Strictly isolated to authenticated platform Super Admins) */}
        {role === 'super_admin' && (
          <a
            href="/admin/analytics"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-900 text-xs font-black transition-all shrink-0 cursor-pointer shadow-xs active:scale-95"
            title="Open Super Admin Platform HQ"
          >
            <Shield className="w-3.5 h-3.5 text-amber-600 fill-amber-500/30" />
            <span className="hidden sm:inline">Super Admin HQ</span>
            <span className="sm:hidden font-mono">HQ</span>
          </a>
        )}

        {/* Sync Trigger & Pending Counter */}
        <button
          onClick={triggerSync}
          disabled={isSyncing}
          title="Synchronize Catalog & Queued Bills"
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} style={{ color: tenant.theme.primary }} />
          <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync'}</span>
          {pendingCount > 0 && (
            <span className="bg-amber-500 text-white font-mono text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {pendingCount}
            </span>
          )}
        </button>

        {/* Network Status Badge */}
        {isOnline ? (
          <Badge variant="success" className="gap-1.5">
            <Wifi className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Online</span>
          </Badge>
        ) : (
          <Badge variant="warning" className="gap-1.5 animate-pulse">
            <WifiOff className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden xs:inline">Offline (Dexie Mode)</span>
          </Badge>
        )}

        {/* User Role Badge */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-800">{profile?.full_name || 'Terminal User'}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
              {role === 'super_admin' ? 'Super Admin' : role === 'owner' ? 'Store Owner' : role === 'manager' ? 'Store Manager' : 'Counter Cashier'}
            </p>
          </div>

          {role === 'super_admin' ? (
            <Badge variant="warning" className="bg-amber-600 text-white border-transparent gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="text-[11px]">SuperAdmin</span>
            </Badge>
          ) : role === 'owner' ? (
            <Badge variant="success" style={{ backgroundColor: tenant.theme.primary }} className="text-white border-transparent gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="text-[11px]">Owner</span>
            </Badge>
          ) : role === 'manager' ? (
            <Badge variant="warning" className="bg-amber-600 text-white border-transparent gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              <span className="text-[11px]">Manager</span>
            </Badge>
          ) : (
            <Badge variant="info" className="bg-sky-600 text-white border-transparent gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              <span className="text-[11px]">Cashier</span>
            </Badge>
          )}

          {/* Change Password / PIN Action */}
          <button
            type="button"
            onClick={() => setIsPasswordModalOpen(true)}
            title="Change Personal Password or Counter PIN"
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-500 hover:bg-amber-50 transition-colors ml-1 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
          </button>

          {/* Logout Action */}
          <button
            onClick={() => signOut()}
            title="Sign Out"
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>

    {/* User Password / PIN Change Modal */}
    <ChangePasswordModal
      isOpen={isPasswordModalOpen}
      onClose={() => setIsPasswordModalOpen(false)}
    />

    {/* Diagnostic & Remedy Modal */}
    <DiagnosticModal
      isOpen={isDiagnosticOpen}
      onClose={() => setIsDiagnosticOpen(false)}
    />

    {/* Business Profile Demo Switcher Modal */}
    <BusinessProfileSwitcherModal
      isOpen={isBusinessModalOpen}
      onClose={() => setIsBusinessModalOpen(false)}
    />
    </>
  );
};
