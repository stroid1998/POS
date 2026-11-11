import React from 'react';
import { useTenant } from '../../context/TenantContext';
import {
  Zap,
  Sprout,
  Pill,
  Shirt,
  Smartphone,
  Hammer,
  UtensilsCrossed,
  Layers,
  Sparkles,
  Barcode,
  Calendar,
  AlertTriangle,
} from 'lucide-react';

interface SectorLayoutBannerProps {
  onOpenAgriDoctor?: () => void;
  className?: string;
}

export const SectorLayoutBanner: React.FC<SectorLayoutBannerProps> = ({
  onOpenAgriDoctor,
  className = '',
}) => {
  const { tenant } = useTenant();
  const layout = tenant.theme.layout_preset || 'speed_counter';

  // Render sector-specific interactive badge & workflow guidance
  const renderLayoutContent = () => {
    switch (layout) {
      case 'batch_matrix':
        return (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3 rounded-2xl bg-cyan-950/80 border border-cyan-800/80 text-cyan-100 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 border border-cyan-500/30">
                <Pill className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-cyan-200">
                    Pharmacy Batch & Expiry Compliance Active
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-cyan-900/80 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-700/50">
                    Rx Required
                  </span>
                </div>
                <p className="text-[11px] text-cyan-300/80 mt-0.5">
                  Every product item scanned automatically enforces manufacturing batch, expiry date validation, and strip/tablet unit dispensing.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-cyan-300/90 shrink-0 bg-cyan-900/40 px-2.5 py-1 rounded-xl border border-cyan-700/40">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>Schedule H / G compliant</span>
            </div>
          </div>
        );

      case 'table_kot':
        return (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3 rounded-2xl bg-rose-950/80 border border-rose-800/80 text-rose-100 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-rose-200">
                    Restaurant Table & KOT Terminal Mode
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-rose-900/80 text-rose-300 px-1.5 py-0.5 rounded border border-rose-700/50">
                    Touch-First
                  </span>
                </div>
                <p className="text-[11px] text-rose-300/80 mt-0.5">
                  Large touch tiles enabled. Orders print directly to Kitchen Order Ticket (KOT) with dining table and combo modifiers.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {['Table 1', 'Table 2', 'Table 3', 'Takeaway'].map((tbl, i) => (
                <span
                  key={tbl}
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-lg border font-bold ${
                    i === 0
                      ? 'bg-rose-500 text-white border-rose-400'
                      : 'bg-rose-900/40 text-rose-300 border-rose-800'
                  }`}
                >
                  {tbl}
                </span>
              ))}
            </div>
          </div>
        );

      case 'variant_showcase':
        return (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3 rounded-2xl bg-purple-950/80 border border-purple-800/80 text-purple-100 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/30">
                <Shirt className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-purple-200">
                    Apparel & Variant Style Grid
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-purple-900/80 text-purple-300 px-1.5 py-0.5 rounded border border-purple-700/50">
                    Size / Color Matrix
                  </span>
                </div>
                <p className="text-[11px] text-purple-300/80 mt-0.5">
                  Variant breakdown active: Size (S, M, L, XL, XXL) & Color swatches ready on item tap with customer loyalty rewards tracking.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-mono text-purple-300/90 shrink-0 bg-purple-900/40 px-2.5 py-1 rounded-xl border border-purple-700/40">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>Seasonal offers ready</span>
            </div>
          </div>
        );

      case 'imei_warranty':
        return (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-zinc-100 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/30">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-orange-200">
                    IMEI & Serial Number Registry Mode
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-orange-950 text-orange-400 px-1.5 py-0.5 rounded border border-orange-700/50">
                    Warranty Slip
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Device barcode scans prompt for IMEI/Serial tracking to auto-generate warranty slips and facilitate after-sales service.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-400 shrink-0 bg-zinc-900 px-2.5 py-1 rounded-xl border border-zinc-800">
              <Barcode className="w-3.5 h-3.5 text-orange-400" />
              <span>15-digit IMEI capture</span>
            </div>
          </div>
        );

      case 'bulk_contractor':
        return (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3 rounded-2xl bg-stone-950 border border-stone-800 text-stone-100 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
                <Hammer className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-amber-200">
                    Contractor Bulk & Dimensional Measurements
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-stone-900 text-amber-400 px-1.5 py-0.5 rounded border border-amber-700/50">
                    Square Feet / Running Meter
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Dimensional unit conversions enabled for cement, pipes, steel, and paints with contractor site delivery drop tags.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-mono text-amber-300 shrink-0 bg-stone-900 px-2.5 py-1 rounded-xl border border-stone-800">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>Site drop dispatch ready</span>
            </div>
          </div>
        );

      case 'agri_orchard':
        return (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3 rounded-2xl bg-emerald-950/80 border border-emerald-800/80 text-emerald-100 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                <Sprout className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-emerald-200">
                    Agri-Retail & Orchard Advisory Engine
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-emerald-900/80 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-700/50">
                    Dr. Y.S. Parmar UHF Nauni Sync
                  </span>
                </div>
                <p className="text-[11px] text-emerald-300/80 mt-0.5">
                  Integrated technical chemical formulas, seasonal apple spray schedules, and grower credit khata ledger with interest tracking.
                </p>
              </div>
            </div>
            {onOpenAgriDoctor && (
              <button
                type="button"
                onClick={onOpenAgriDoctor}
                className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Open Spray Schedule</span>
              </button>
            )}
          </div>
        );

      case 'speed_counter':
      default:
        return (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-blue-200">
                    High-Speed Barcode Counter Workflow
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-blue-950 text-blue-300 px-1.5 py-0.5 rounded border border-blue-700/50">
                    Ultra-Fast Checkout
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Keyboard-first continuous scanner stream with instantaneous item append, loose kg weight scaling, and rapid cash hotkeys.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 shrink-0">
              <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 font-bold">F2 Quick Cash</span>
              <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 font-bold">F4 Hold Cart</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div className={`transition-all ${className}`}>
      {renderLayoutContent()}
    </div>
  );
};
