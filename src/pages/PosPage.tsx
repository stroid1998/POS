import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Barcode, Search, CreditCard, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const PosPage: React.FC = () => {
  const { profile } = useAuth();

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShoppingCart className="w-6 h-6 text-emerald-300" />
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">Point of Sale Terminal</h1>
          </div>
          <p className="text-xs sm:text-sm text-emerald-200">
            Welcome, <strong>{profile?.full_name}</strong>. Ready for rapid pesticide, fertilizer & tool billing.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="secondary"
            size="sm"
            className="bg-emerald-700/80 hover:bg-emerald-600 text-white border-0 text-xs gap-1.5 flex-1 sm:flex-initial"
          >
            <Barcode className="w-4 h-4" />
            <span>Scan Camera (Phase 3)</span>
          </Button>
        </div>
      </div>

      {/* POS Placeholder / Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Search & Catalog Preview */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Search className="w-4 h-4 text-emerald-600" />
                Product Quick Search
              </h2>
              <span className="text-[11px] font-mono text-slate-400">Shortcut: Ctrl + K</span>
            </div>

            <div className="relative">
              <input
                type="text"
                disabled
                placeholder="Type 3 chars: e.g. Score, Difenoconazole, Urea, 250 ML..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            <div className="p-4 bg-emerald-50/50 border border-dashed border-emerald-300/80 rounded-lg text-center space-y-2">
              <Sparkles className="w-6 h-6 text-emerald-600 mx-auto" />
              <p className="text-xs font-semibold text-emerald-900">
                Phase 1 App Shell & Authentication Active
              </p>
              <p className="text-xs text-emerald-700 max-w-md mx-auto">
                In Phase 2 & 3, this area will instantly search through local Dexie IndexedDB cache with zero latency and support barcode scans.
              </p>
            </div>
          </div>
        </div>

        {/* Right Col: Active Cart Summary Preview */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-slate-600" />
                Current Cart
              </h2>
              <span className="text-xs font-semibold text-slate-400">0 Items</span>
            </div>

            <div className="py-8 text-center space-y-2">
              <ShoppingCart className="w-10 h-10 text-slate-300 mx-auto stroke-1" />
              <p className="text-xs text-slate-500 font-medium">Cart is currently empty</p>
              <p className="text-[11px] text-slate-400">Scan or select items to start a bill</p>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono">₹0.00</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>GST Tax</span>
                <span className="font-mono">₹0.00</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
                <span>Net Total</span>
                <span className="font-mono text-emerald-600 text-base">₹0.00</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
