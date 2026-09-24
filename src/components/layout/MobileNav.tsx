import React from 'react';
import { NavLink } from 'react-router-dom';
import { Store, Receipt, Plus, Package, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MobileNavProps {
  onOpenTransactionHub?: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ onOpenTransactionHub }) => {
  return (
    <nav className="md:hidden fixed bottom-3 left-3 right-3 max-w-sm mx-auto h-16 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-full shadow-xl shadow-slate-900/10 flex items-center justify-between px-3 z-40">
      {/* 1. POS / Home */}
      <NavLink
        to="/pos"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all',
            isActive
              ? 'text-[#0e525b] font-bold bg-[#e8f3f4]'
              : 'text-slate-400 hover:text-slate-600'
          )
        }
      >
        <Store className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] tracking-tight">Home</span>
      </NavLink>

      {/* 2. Transactions */}
      <NavLink
        to="/ledger"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all',
            isActive
              ? 'text-[#0e525b] font-bold bg-[#e8f3f4]'
              : 'text-slate-400 hover:text-slate-600'
          )
        }
      >
        <Receipt className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] tracking-tight">Orders</span>
      </NavLink>

      {/* 3. Center Quick Action "+" button */}
      <button
        type="button"
        onClick={onOpenTransactionHub}
        className="w-12 h-12 -mt-4 rounded-full bg-[#0e525b] hover:bg-[#093c43] text-white shadow-lg shadow-[#0e525b]/30 flex items-center justify-center transition-all active:scale-95"
        title="Quick Transaction Hub"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* 4. Inventory */}
      <NavLink
        to="/products"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all',
            isActive
              ? 'text-[#0e525b] font-bold bg-[#e8f3f4]'
              : 'text-slate-400 hover:text-slate-600'
          )
        }
      >
        <Package className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] tracking-tight">Inventory</span>
      </NavLink>

      {/* 5. Settings */}
      <NavLink
        to="/settings"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all',
            isActive
              ? 'text-[#0e525b] font-bold bg-[#e8f3f4]'
              : 'text-slate-400 hover:text-slate-600'
          )
        }
      >
        <Settings className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] tracking-tight">Settings</span>
      </NavLink>
    </nav>
  );
};
