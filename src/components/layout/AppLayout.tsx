import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { useAuth } from '../../context/AuthContext';
import { WifiOff, AlertTriangle } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const { isOnline, isDemoMode } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Desktop Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen pb-16 md:pb-0">
        {/* Top Header */}
        <Header />

        {/* Offline Warning Banner (Non-intrusive notification) */}
        {!isOnline && (
          <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-inner">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-slate-950" />
              <span>
                Network disconnected. Kanwar POS is operating in local Dexie mode. Transactions will be queued and synced automatically once connection returns.
              </span>
            </div>
            <span className="bg-amber-600 text-white text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              Offline Queue Active
            </span>
          </div>
        )}

        {/* Demo Mode Banner (if running in mock/demo mode) */}
        {isDemoMode && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-1.5 text-xs text-emerald-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                Demo Evaluation Mode active. You can switch between <strong>Owner</strong> and <strong>Staff</strong> roles to test RBAC guards.
              </span>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />
    </div>
  );
};
