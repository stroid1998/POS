import React from 'react';
import { Package, Plus, Calendar, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export const ProductsPage: React.FC = () => {
  const { role } = useAuth();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-6 h-6 text-emerald-700" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Products & Batch Inventory
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Fungicides, insecticides, micronutrients, seeds & tools with FEFO expiry tracking.
          </p>
        </div>

        {role === 'owner' && (
          <Button variant="primary" size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            <span>Add New Product / Batch</span>
          </Button>
        )}
      </div>

      {/* Info notice about FEFO & Insecticides Act */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-bold text-emerald-950">Insecticides Act (1968) Compliance</p>
            <p className="text-emerald-800">
              Mandatory batch numbers, manufacturing dates, and expiry dates are tracked per inventory lot.
            </p>
          </div>
        </div>

        <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <Calendar className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-bold text-amber-950">First-Expired, First-Out (FEFO) Engine</p>
            <p className="text-amber-800">
              POS will automatically recommend the oldest active batch to prevent dead stock in the warehouse.
            </p>
          </div>
        </div>
      </div>

      {/* Empty State / Roadmap */}
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3 shadow-sm">
        <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <Package className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-800">Inventory Module Ready for Phase 2</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          In Phase 2, we will run the PostgreSQL schema migrations, hydrate Dexie with products and active batches, and allow live stock lookups.
        </p>
      </div>
    </div>
  );
};
