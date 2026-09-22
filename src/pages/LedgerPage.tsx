import React from 'react';
import { BookOpen, UserPlus, MapPin, IndianRupee } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const LedgerPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-6 h-6 text-emerald-700" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Orchardist Khata Ledger
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Seasonal apple spray credit, customer limits & Arhtiya post-harvest settlements.
          </p>
        </div>

        <Button variant="primary" size="sm" className="gap-2">
          <UserPlus className="w-4 h-4" />
          <span>New Customer Account</span>
        </Button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Credit Exposure</span>
          <div className="flex items-center gap-1 text-xl font-black text-slate-900 font-mono">
            <IndianRupee className="w-5 h-5 text-amber-600" />
            <span>0.00</span>
          </div>
          <p className="text-[11px] text-slate-400">Across Upper Shimla growers</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Registered Orchardists</span>
          <div className="text-xl font-black text-slate-900 font-mono">
            0 Accounts
          </div>
          <p className="text-[11px] text-slate-400">Theog, Fagu, Sandhu, Narkanda</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Settled This Month</span>
          <div className="flex items-center gap-1 text-xl font-black text-emerald-600 font-mono">
            <IndianRupee className="w-5 h-5 text-emerald-600" />
            <span>0.00</span>
          </div>
          <p className="text-[11px] text-slate-400">Arhtiya & UPI settlements</p>
        </div>
      </div>

      {/* Placeholder table */}
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3 shadow-sm">
        <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <MapPin className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-800">Khata Module Scaffolding Ready</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          In Phase 4, this view will list all orchardists, provide phone & village search, show spray round receipts, and generate one-click WhatsApp account statements.
        </p>
      </div>
    </div>
  );
};
