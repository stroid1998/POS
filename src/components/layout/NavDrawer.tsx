import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  X,
  ChevronRight,
  ShoppingCart,
  BookOpen,
  Package,
  FileText,
  Building2,
  TrendingUp,
  Settings,
  Shield,
  Store,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NavDrawer: React.FC<NavDrawerProps> = ({ isOpen, onClose }) => {
  const { role, isDemoMode, switchDemoRole } = useAuth();

  if (!isOpen) return null;

  const links = [
    {
      name: 'Store Dashboard (Home)',
      to: '/',
      icon: Store,
      badge: 'Home',
    },
    {
      name: 'Invoice / POS Terminal',
      to: '/pos',
      icon: ShoppingCart,
      badge: 'Fast Bill',
    },
    {
      name: 'Party / Customers (Khata)',
      to: '/ledger',
      icon: BookOpen,
      badge: 'Ledger',
    },
    {
      name: 'Inventory & Catalog',
      to: '/products',
      icon: Package,
      badge: '473 Items',
    },
  ];

  if (role === 'owner' || role === 'manager') {
    links.push({
      name: 'Inward Purchases',
      to: '/purchases',
      icon: FileText,
      badge: 'Bills',
    });
    links.push({
      name: 'Suppliers & Depots',
      to: '/suppliers',
      icon: Building2,
      badge: '18 Depots',
    });
  }

  if (role === 'owner') {
    links.push({
      name: 'Owner Audit & Margins',
      to: '/audit',
      icon: TrendingUp,
      badge: 'Admin',
    });
  }

  // Always accessible in mobile drawer menu
  links.push({
    name: 'App Settings & Store Config',
    to: '/settings',
    icon: Settings,
    badge: 'Settings',
  });

  return (
    <div className="fixed inset-0 z-50 flex md:hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Drawer content */}
      <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-200">
        {/* Header */}
        <div>
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-[#f0f5f7]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0e525b] text-white flex items-center justify-center font-black text-lg shadow-sm">
                KE
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 leading-tight">
                  Kanwar Enterprises
                </h3>
                <p className="text-[11px] text-[#0e525b] font-medium">
                  Shali Bazar, Theog
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links matching Screen 9 */}
          <div className="p-3 space-y-1.5 overflow-y-auto max-h-[calc(100vh-180px)]">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all ${
                    isActive
                      ? 'bg-[#e8f3f4] text-[#0e525b] font-bold shadow-xs'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                    <link.icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs">{link.name}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </NavLink>
            ))}
          </div>
        </div>

        {/* Footer info & Quick Demo Role Switcher */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1 font-semibold text-slate-700">
              <Shield className="w-3.5 h-3.5 text-[#0e525b]" />
              Role: {(role || 'STAFF').toUpperCase()}
            </span>
            <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">
              v1.0 PWA
            </span>
          </div>

          {/* Mobile Demo Role Toggle */}
          {isDemoMode && (
            <div className="space-y-1.5 pt-1 border-t border-slate-200/60">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Switch Role (Demo Mode)
              </p>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => switchDemoRole('staff')}
                  className={`py-1.5 px-2 rounded-xl font-bold text-center transition-all ${
                    role === 'staff'
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Cashier
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoRole('manager')}
                  className={`py-1.5 px-2 rounded-xl font-bold text-center transition-all ${
                    role === 'manager'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Manager
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoRole('owner')}
                  className={`py-1.5 px-2 rounded-xl font-bold text-center transition-all ${
                    role === 'owner'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Owner
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
