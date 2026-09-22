import React, { useState } from 'react';
import { Sparkles, CheckCircle } from 'lucide-react';
import { APPLE_SPRAY_BUNDLES, SprayBundle, resolveBundleProducts } from '../../services/sprayBundles';
import { Product } from '../../types/database';
import { useCartStore } from '../../store/useCartStore';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface SprayBundleSelectorProps {
  products: Product[];
  onBundleAdded?: (bundleName: string, itemsCount: number) => void;
}

export const SprayBundleSelector: React.FC<SprayBundleSelectorProps> = ({
  products,
  onBundleAdded,
}) => {
  const addItem = useCartStore((state) => state.addItem);
  const [activeBundleId, setActiveBundleId] = useState<string | null>(null);

  const handleApplyBundle = (bundle: SprayBundle) => {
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

  return (
    <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 tracking-tight">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>1-Click Apple Spray Calendar Combos</span>
        </div>
        <span className="text-[10px] text-slate-500 font-medium hidden sm:inline-block">
          Exact tank proportions for 200L orchard sprayers
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {APPLE_SPRAY_BUNDLES.map((bundle) => {
          const isRecentlyAdded = activeBundleId === bundle.id;

          return (
            <button
              key={bundle.id}
              type="button"
              onClick={() => handleApplyBundle(bundle)}
              className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden group ${bundle.badgeColor}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-base">{bundle.stageEmoji}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono">
                  {bundle.stageBadge}
                </span>
              </div>

              <h4 className="font-extrabold text-xs text-slate-900 leading-snug group-hover:text-emerald-800 transition-colors">
                {bundle.title}
              </h4>
              <p className="text-[10px] text-slate-600 mt-0.5 line-clamp-1">{bundle.hindiTitle}</p>

              <div className="mt-2 pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
                <span className="text-slate-500">{bundle.timing.split(' ')[0]}</span>
                <span className="font-bold underline text-emerald-700">Add Combo +</span>
              </div>

              {isRecentlyAdded && (
                <div className="absolute inset-0 bg-emerald-700/95 text-white flex items-center justify-center gap-1.5 text-xs font-bold animate-in fade-in">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span>Combo Added!</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
