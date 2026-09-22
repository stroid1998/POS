import React from 'react';
import { TrendingUp, ShieldAlert, Lock } from 'lucide-react';
import { Badge } from '../components/ui/Badge';

export const AuditPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Top Banner with Strict Security Badge */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-6 h-6 text-amber-400" />
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">Owner Audit & Margins</h1>
            <Badge variant="warning" className="bg-amber-500/20 text-amber-300 border-amber-500/30 font-mono text-[10px]">
              STRICTLY CONFIDENTIAL
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Wholesale landed costs, distributor margins, and net profitability. Gated via PostgreSQL Row Level Security.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700 text-slate-300">
          <Lock className="w-4 h-4 text-emerald-400" />
          <span>RLS Protected (Owner Only)</span>
        </div>
      </div>

      {/* KPI Cards Preview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Gross Margin Average</span>
          <div className="text-2xl font-black text-emerald-600 font-mono">0.0%</div>
          <p className="text-[11px] text-slate-400">Across active fungicides & feeds</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Distributor Payables</span>
          <div className="text-2xl font-black text-slate-900 font-mono">₹0.00</div>
          <p className="text-[11px] text-slate-400">Syngenta, Bayer, UPL, Tata Rallis</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Daily Cash in Drawer</span>
          <div className="text-2xl font-black text-slate-900 font-mono">₹0.00</div>
          <p className="text-[11px] text-slate-400">Pending evening bank deposit</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">UPI Payments Settled</span>
          <div className="text-2xl font-black text-sky-600 font-mono">₹0.00</div>
          <p className="text-[11px] text-slate-400">Instant merchant QR collections</p>
        </div>
      </div>

      {/* Architecture note */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
          <ShieldAlert className="w-5 h-5 text-amber-500" />
          <span>Zero-Leak Wholesale Cost Isolation</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          The <code className="bg-slate-100 text-slate-800 px-1 py-0.5 rounded font-mono">product_margins</code> table is stored in Supabase with explicit Postgres RLS policies preventing counter staff tokens from accessing wholesale costs, distributor invoices, and net margin percentages.
        </p>
      </div>
    </div>
  );
};
