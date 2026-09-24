import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSync } from '../../hooks/useSync';
import { Badge } from '../ui/Badge';
import { Wifi, WifiOff, LogOut, ShieldCheck, UserCheck, Clock, RefreshCw, Menu, Plus } from 'lucide-react';
import { formatISTDate } from '../../lib/utils';

interface HeaderProps {
  onOpenDrawer?: () => void;
  onOpenTransactionHub?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenDrawer, onOpenTransactionHub }) => {
  const { profile, role, isOnline, isDemoMode, signOut, switchDemoRole } = useAuth();
  const { isSyncing, pendingCount, triggerSync } = useSync();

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
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="font-black text-xs sm:text-base text-slate-900 tracking-tight truncate">
              KANWAR POS
            </span>
            <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded bg-[#e8f3f4] text-[#0e525b]">
              Theog, Shimla
            </span>
          </div>
          {/* Mobile Cashier & IST Time Bar */}
          <div className="flex items-center gap-1.5 text-[10px] sm:hidden text-slate-500 font-medium">
            <span className="text-slate-800 font-bold truncate max-w-[90px]">
              {profile?.full_name?.split(' ')[0] || 'Cashier'}
            </span>
            <span>•</span>
            <span className="font-mono text-emerald-700 font-semibold">{currentTime.replace(/:\d\d\s/, ' ')}</span>
          </div>
          <p className="text-[11px] text-slate-500 hidden sm:block">Agri-Retail POS & Mini-ERP</p>
        </div>
      </div>

      {/* Center / Actions */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        {/* Prominent + Quick Transaction Hub Button */}
        {onOpenTransactionHub && (
          <button
            type="button"
            onClick={onOpenTransactionHub}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-700/20 active:scale-95 transition-all shrink-0"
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

        {/* Sync Trigger & Pending Counter */}
        <button
          onClick={triggerSync}
          disabled={isSyncing}
          title="Synchronize Catalog & Queued Bills"
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isSyncing ? 'animate-spin text-emerald-500' : ''}`} />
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
            <p className="text-xs font-semibold text-slate-800">{profile?.full_name || 'Counter User'}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
              {role === 'owner' ? 'Store Owner' : role === 'manager' ? 'Store Manager' : 'Counter Cashier'}
            </p>
          </div>

          {role === 'owner' ? (
            <Badge variant="success" className="bg-emerald-600 text-white border-transparent gap-1">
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

          {/* Quick Demo Role Switcher for local development/testing */}
          {isDemoMode && (
            <div className="hidden lg:flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => switchDemoRole('owner')}
                className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                  role === 'owner' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Owner
              </button>
              <button
                type="button"
                onClick={() => switchDemoRole('manager')}
                className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                  role === 'manager' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Manager
              </button>
              <button
                type="button"
                onClick={() => switchDemoRole('staff')}
                className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                  role === 'staff' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cashier
              </button>
            </div>
          )}

          {/* Logout Action */}
          <button
            onClick={() => signOut()}
            title="Sign Out"
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-1"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
