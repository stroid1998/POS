import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle, Plus, Edit2 } from 'lucide-react';
import {
  loadAllSprayBundles,
  resolveBundleProducts,
} from '../../services/sprayBundles';
import { Product, CustomSprayBundle } from '../../types/database';
import { useCartStore } from '../../store/useCartStore';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { BundleBuilderModal } from './BundleBuilderModal';

interface SprayBundleSelectorProps {
  products: Product[];
  onBundleAdded?: (bundleName: string, itemsCount: number) => void;
}

export const SprayBundleSelector: React.FC<SprayBundleSelectorProps> = ({
  products,
  onBundleAdded,
}) => {
  const addItem = useCartStore((state) => state.addItem);
  const [bundles, setBundles] = useState<CustomSprayBundle[]>([]);
  const [activeBundleId, setActiveBundleId] = useState<string | null>(null);
  const [selectedStageFilter, setSelectedStageFilter] = useState<string>('ALL');

  // Modal state
  const [isBuilderModalOpen, setIsBuilderModalOpen] = useState(false);
  const [bundleToEdit, setBundleToEdit] = useState<CustomSprayBundle | null>(null);

  const refreshBundles = async () => {
    try {
      const all = await loadAllSprayBundles();
      setBundles(all);
    } catch (err) {
      console.warn('Error loading dynamic bundles:', err);
    }
  };

  useEffect(() => {
    refreshBundles();
  }, []);

  const handleApplyBundle = (bundle: CustomSprayBundle) => {
    const resolved = resolveBundleProducts(bundle, products);

    if (resolved.length === 0) {
      alert(`No products found in local catalog matching items in "${bundle.title}".`);
      return;
    }

    let addedCount = 0;
    for (const match of resolved) {
      const res = addItem(match.product, match.quantity);
      if (res.success) addedCount++;
    }

    playBeep(1800, 100);
    triggerHaptic(60);

    setActiveBundleId(bundle.id);
    setTimeout(() => setActiveBundleId(null), 1500);

    if (onBundleAdded) {
      onBundleAdded(bundle.title, addedCount);
    }
  };

  const handleOpenCreateNew = () => {
    setBundleToEdit(null);
    setIsBuilderModalOpen(true);
  };

  const handleOpenEdit = (e: React.MouseEvent, bundle: CustomSprayBundle) => {
    e.stopPropagation();
    setBundleToEdit(bundle);
    setIsBuilderModalOpen(true);
  };

  // Unique stages for filter
  const stages = ['ALL', 'Pink Bud', 'Petal Fall', 'Walnut Stage', 'Post-Harvest'];

  const filteredBundles =
    selectedStageFilter === 'ALL'
      ? bundles
      : bundles.filter(
          (b) => b.stage.toLowerCase() === selectedStageFilter.toLowerCase()
        );

  return (
    <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs space-y-2.5">
      {/* Top Bar: Title & + Custom Recipe Action */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 tracking-tight min-w-0">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="truncate">Apple Spray Recipes</span>
          <span className="bg-emerald-50 text-emerald-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
            {bundles.length}
          </span>
        </div>

        {/* Create New Combo Button */}
        <button
          type="button"
          onClick={handleOpenCreateNew}
          className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-all shrink-0"
          title="Create a new custom spray recipe variation"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Custom Recipe</span>
        </button>
      </div>

      {/* Stage Filter Pills Strip (Full width, scrollable, smooth) */}
      <div
        className="w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-xs touch-pan-x flex-nowrap"
        onWheel={(e) => {
          if (e.deltaY !== 0) e.currentTarget.scrollLeft += e.deltaY;
        }}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {stages.map((stg) => {
          const isActive = selectedStageFilter.toLowerCase() === stg.toLowerCase();
          return (
            <button
              key={stg}
              type="button"
              onClick={() => setSelectedStageFilter(stg)}
              className={`h-8 px-3.5 rounded-xl font-extrabold transition-all whitespace-nowrap shrink-0 text-xs inline-flex items-center justify-center border active:scale-95 ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/80'
              }`}
            >
              {stg}
            </button>
          );
        })}
      </div>

      {/* Grid of Spray Bundles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {filteredBundles.map((bundle) => {
          const isRecentlyAdded = activeBundleId === bundle.id;

          return (
            <div
              key={bundle.id}
              onClick={() => handleApplyBundle(bundle)}
              className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all relative overflow-hidden group select-none ${
                bundle.badge_color ||
                'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-base">{bundle.stage_emoji || '🌸'}</span>
                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider font-mono bg-white/70 px-1.5 py-0.5 rounded">
                    {bundle.stage}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleOpenEdit(e, bundle)}
                    className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-white/80 transition-colors"
                    title="Edit or duplicate recipe"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <h4 className="font-extrabold text-xs text-slate-900 leading-snug group-hover:text-emerald-900 transition-colors line-clamp-1">
                {bundle.title}
              </h4>
              <p className="text-[10px] text-slate-600 mt-0.5 line-clamp-1">
                {bundle.hindi_title || bundle.purpose}
              </p>

              <div className="mt-2 pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
                <span className="text-slate-500 font-mono">
                  {bundle.items.length} {bundle.items.length === 1 ? 'item' : 'items'}
                </span>
                <span className="font-bold underline text-emerald-800">Add Combo +</span>
              </div>

              {isRecentlyAdded && (
                <div className="absolute inset-0 bg-emerald-700/95 text-white flex items-center justify-center gap-1.5 text-xs font-bold animate-in fade-in">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span>Combo Added!</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bundle Builder Modal */}
      <BundleBuilderModal
        isOpen={isBuilderModalOpen}
        onClose={() => setIsBuilderModalOpen(false)}
        bundleToEdit={bundleToEdit}
        catalog={products}
        onSaved={() => {
          refreshBundles();
        }}
        onDeleted={() => {
          refreshBundles();
        }}
      />
    </div>
  );
};
