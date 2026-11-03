import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  Search,
  Wand2,
} from 'lucide-react';
import { CustomSprayBundle, BundleItemRequirement, Product } from '../../types/database';
import { saveLocalBundle, deleteLocalBundle } from '../../lib/db';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface BundleBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (bundle: CustomSprayBundle) => void;
  onDeleted?: (bundleId: string) => void;
  bundleToEdit?: CustomSprayBundle | null;
  catalog: Product[];
}

const STAGE_OPTIONS = [
  { stage: 'Pink Bud', emoji: '🌸', color: 'border-pink-300 bg-pink-50 text-pink-800 hover:bg-pink-100' },
  { stage: 'Petal Fall', emoji: '🍎', color: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100' },
  { stage: 'Walnut Stage', emoji: '🍏', color: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100' },
  { stage: 'Post-Harvest', emoji: '🍂', color: 'border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100' },
  { stage: 'Foliar Nutrition', emoji: '🌿', color: 'border-lime-300 bg-lime-50 text-lime-800 hover:bg-lime-100' },
  { stage: 'Custom Stage', emoji: '⚡', color: 'border-purple-300 bg-purple-50 text-purple-800 hover:bg-purple-100' },
];

// Dictionary for auto-transliterating / translating popular Himachal apple farming terms
const HINDI_MAP: Record<string, string> = {
  'pink bud': 'गुलाबी कली (पिंक बड)',
  'petal fall': 'पंखुड़ी गिरना (पैटल फॉल)',
  'walnut stage': 'अखरोट अवस्था (वॉलनट)',
  'post-harvest': 'तुड़ान के बाद (पोस्ट-हार्वेस्ट)',
  'foliar nutrition': 'पत्तों का पोषण (फोलियर)',
  'combo': 'कॉम्बो',
  'bundle': 'स्प्रे बंडल',
  'spray': 'स्प्रे',
  'scab': 'स्कैब निवारक',
  'boron': 'बोरोन',
  'calcium': 'कैल्शियम',
  'mancozeb': 'मैंकोजेब',
  'dodine': 'डोडिन',
  'score': 'स्कोर',
  'nativo': 'नैटिवो',
  'contiv': 'कॉन्टिव',
  'bavistin': 'बाविस्टिन',
  'syllit': 'सिलिट',
  'special': 'विशेष',
  'protectant': 'सुरक्षा कवच',
};

function autoGenerateHindiTitle(englishTitle: string, stage: string): string {
  if (!englishTitle.trim()) return '';

  let generated = englishTitle;
  // Check exact phrases first
  Object.keys(HINDI_MAP).forEach((phrase) => {
    const reg = new RegExp(phrase, 'gi');
    generated = generated.replace(reg, HINDI_MAP[phrase]);
  });

  // If stage wasn't in title, optionally suffix stage hindi
  if (!englishTitle.toLowerCase().includes(stage.toLowerCase())) {
    const stageHindi = HINDI_MAP[stage.toLowerCase()];
    if (stageHindi) {
      generated = `${stageHindi} - ${generated}`;
    }
  }

  return generated;
}

export const BundleBuilderModal: React.FC<BundleBuilderModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  onDeleted,
  bundleToEdit,
  catalog,
}) => {
  const [title, setTitle] = useState('');
  const [hindiTitle, setHindiTitle] = useState('');
  const [isHindiManuallyEdited, setIsHindiManuallyEdited] = useState(false);
  const [selectedStage, setSelectedStage] = useState('Pink Bud');
  const [isCustomStageMode, setIsCustomStageMode] = useState(false);
  const [customStageName, setCustomStageName] = useState('');
  const [stageEmoji, setStageEmoji] = useState('🌸');
  const [badgeColor, setBadgeColor] = useState(STAGE_OPTIONS[0].color);
  const [timing, setTiming] = useState('');
  const [purpose, setPurpose] = useState('');
  const [items, setItems] = useState<BundleItemRequirement[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New item picker state
  const [searchProductQuery, setSearchProductQuery] = useState('');
  const [itemDefaultQty, setItemDefaultQty] = useState('1');
  const [itemDoseNote, setItemDoseNote] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (bundleToEdit) {
      setTitle(bundleToEdit.title);
      setHindiTitle(bundleToEdit.hindi_title || '');
      setIsHindiManuallyEdited(Boolean(bundleToEdit.hindi_title));
      
      const foundPreset = STAGE_OPTIONS.find((s) => s.stage === bundleToEdit.stage);
      if (foundPreset) {
        setSelectedStage(bundleToEdit.stage);
        setIsCustomStageMode(false);
      } else {
        setSelectedStage('Custom Stage');
        setIsCustomStageMode(true);
        setCustomStageName(bundleToEdit.stage);
      }
      
      setStageEmoji(bundleToEdit.stage_emoji || '🌸');
      setBadgeColor(bundleToEdit.badge_color || STAGE_OPTIONS[0].color);
      setTiming(bundleToEdit.timing || '');
      setPurpose(bundleToEdit.purpose || '');
      setItems([...bundleToEdit.items]);
    } else {
      // Default template for a new bundle variation
      setTitle('Pink Bud Combo 2');
      setHindiTitle('गुलाबी कली (पिंक बड) कॉम्बो 2');
      setIsHindiManuallyEdited(false);
      setSelectedStage('Pink Bud');
      setIsCustomStageMode(false);
      setCustomStageName('');
      setStageEmoji('🌸');
      setBadgeColor(STAGE_OPTIONS[0].color);
      setTiming('Early April / Pink Bud');
      setPurpose('Specialized alternative scab & nutrition formulation');
      setItems([]);
    }
  }, [bundleToEdit, isOpen]);

  if (!isOpen) return null;

  const handleStageSelect = (opt: typeof STAGE_OPTIONS[0]) => {
    setSelectedStage(opt.stage);
    setStageEmoji(opt.emoji);
    setBadgeColor(opt.color);
    if (opt.stage === 'Custom Stage') {
      setIsCustomStageMode(true);
    } else {
      setIsCustomStageMode(false);
    }

    // Auto-update Hindi title if not manually customized
    if (!isHindiManuallyEdited) {
      const effectiveStage = opt.stage === 'Custom Stage' ? (customStageName || 'Custom Stage') : opt.stage;
      setHindiTitle(autoGenerateHindiTitle(title, effectiveStage));
    }
  };

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!isHindiManuallyEdited) {
      const effectiveStage = isCustomStageMode ? (customStageName || 'Custom Stage') : selectedStage;
      setHindiTitle(autoGenerateHindiTitle(newTitle, effectiveStage));
    }
  };

  const handleManualHindiChange = (val: string) => {
    setHindiTitle(val);
    setIsHindiManuallyEdited(true);
  };

  const handleAutoTranslateClick = () => {
    const effectiveStage = isCustomStageMode ? (customStageName || 'Custom Stage') : selectedStage;
    const gen = autoGenerateHindiTitle(title, effectiveStage);
    setHindiTitle(gen);
    setIsHindiManuallyEdited(false);
    playBeep(2200, 80);
  };

  const handleAddItemToBundle = () => {
    if (!selectedProduct && !searchProductQuery.trim()) return;

    const keyword = selectedProduct ? selectedProduct.name : searchProductQuery.trim();
    const qty = parseFloat(itemDefaultQty) || 1;
    const dose =
      itemDoseNote.trim() ||
      `${keyword} - ${selectedProduct ? selectedProduct.pack_size + ' ' + selectedProduct.unit_measure : 'Standard dose'}`;

    setItems((prev) => [
      ...prev,
      {
        keyword,
        defaultQty: qty,
        technicalDose: dose,
        productId: selectedProduct?.id,
      },
    ]);

    // Reset picker
    setSelectedProduct(null);
    setSearchProductQuery('');
    setItemDefaultQty('1');
    setItemDoseNote('');
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || items.length === 0) {
      alert('Please provide a bundle title and at least one constituent chemical product.');
      return;
    }

    const effectiveStageName = isCustomStageMode && customStageName.trim()
      ? customStageName.trim()
      : selectedStage;

    setIsSubmitting(true);
    try {
      const bundleId = bundleToEdit?.id || `bundle-${Date.now()}`;
      const bundleData: CustomSprayBundle = {
        id: bundleId,
        title: title.trim(),
        hindi_title: hindiTitle.trim() || undefined,
        stage: effectiveStageName,
        stage_emoji: stageEmoji,
        badge_color: badgeColor,
        timing: timing.trim() || undefined,
        purpose: purpose.trim() || undefined,
        items,
        is_factory_preset: bundleToEdit?.is_factory_preset ?? false,
      };

      // 1. Save to Dexie local database
      await saveLocalBundle(bundleData);

      // 2. Sync to Supabase if connected
      if (isSupabaseConfigured && navigator.onLine) {
        await supabase.from('spray_bundles').upsert({
          id: bundleData.id,
          title: bundleData.title,
          hindi_title: bundleData.hindi_title,
          stage: bundleData.stage,
          stage_emoji: bundleData.stage_emoji,
          badge_color: bundleData.badge_color,
          timing: bundleData.timing,
          purpose: bundleData.purpose,
          items: bundleData.items,
          is_factory_preset: bundleData.is_factory_preset,
          updated_at: new Date().toISOString(),
        });
      }

      playBeep(2000, 100);
      triggerHaptic(50);
      onSaved(bundleData);
      onClose();
    } catch (err) {
      console.error('Failed to save spray bundle:', err);
      alert('Error saving spray bundle to database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!bundleToEdit) return;
    if (confirm(`Are you sure you want to delete "${bundleToEdit.title}"?`)) {
      try {
        await deleteLocalBundle(bundleToEdit.id);
        if (isSupabaseConfigured && navigator.onLine) {
          await supabase.from('spray_bundles').delete().eq('id', bundleToEdit.id);
        }
        if (onDeleted) onDeleted(bundleToEdit.id);
        onClose();
      } catch (err) {
        console.error('Failed to delete bundle:', err);
      }
    }
  };

  const filteredProducts = searchProductQuery
    ? catalog
        .filter((p) => {
          const q = searchProductQuery.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            (p.technical_name || '').toLowerCase().includes(q)
          );
        })
        .slice(0, 5)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-800 border border-slate-700">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">
                {bundleToEdit ? 'Edit Spray Recipe' : 'Create Custom Spray Recipe'}
              </h3>
              <p className="text-xs text-slate-400">
                Design multi-chemical tank combos (e.g. Pink Bud 1, Pink Bud 2, Petal Fall)
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Stage Selector Pills */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Orchard Stage Category *
              </label>
              {isCustomStageMode && (
                <span className="text-[10px] text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                  + Custom Stage Active
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {STAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.stage}
                  type="button"
                  onClick={() => handleStageSelect(opt)}
                  className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all font-bold ${
                    selectedStage === opt.stage
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-base">{opt.emoji}</span>
                  <span className="truncate">{opt.stage}</span>
                </button>
              ))}
            </div>

            {/* Custom Category Input if selected */}
            {isCustomStageMode && (
              <div className="mt-2 p-2.5 bg-purple-50/70 border border-purple-200 rounded-xl space-y-1 animate-in fade-in">
                <label className="font-bold text-purple-900 text-[10px] uppercase">
                  Write New Custom Category / Stage Name *
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Silver Tip, Fruit Development, Dormancy Spray..."
                    value={customStageName}
                    onChange={(e) => {
                      setCustomStageName(e.target.value);
                      if (!isHindiManuallyEdited) {
                        setHindiTitle(autoGenerateHindiTitle(title, e.target.value));
                      }
                    }}
                    className="flex-1 bg-white border border-purple-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-purple-600"
                  />
                  <input
                    type="text"
                    title="Category Emoji"
                    maxLength={2}
                    value={stageEmoji}
                    onChange={(e) => setStageEmoji(e.target.value)}
                    className="w-10 bg-white border border-purple-300 rounded-lg text-center text-sm py-1 font-bold"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Bundle Title & Hindi Title with Auto-Generate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Bundle Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Pink Bud Combo 2 (Dodine)"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  Hindi / Local Title
                </label>
                <button
                  type="button"
                  onClick={handleAutoTranslateClick}
                  className="text-[10px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200"
                  title="Auto translate title into Hindi"
                >
                  <Wand2 className="w-3 h-3 text-emerald-600" />
                  <span>Auto-Translate</span>
                </button>
              </div>
              <input
                type="text"
                placeholder="Auto-generated or type Hindi title..."
                value={hindiTitle}
                onChange={(e) => handleManualHindiChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white font-medium"
              />
            </div>
          </div>

          {/* Timing & Purpose */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Spray Timing
              </label>
              <input
                type="text"
                placeholder="e.g. Early April / Tight Cluster"
                value={timing}
                onChange={(e) => setTiming(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Purpose / Target
              </label>
              <input
                type="text"
                placeholder="e.g. Heavy rain scab protectant"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Constituent Chemicals Section */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">
                Constituent Tank Ingredients ({items.length}) *
              </label>
              <span className="text-[10px] text-slate-500 font-mono">
                Items added simultaneously in 1 click
              </span>
            </div>

            {/* Current Items Table */}
            <div className="space-y-1.5">
              {items.length === 0 ? (
                <div className="p-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-center text-slate-400 text-xs">
                  No chemical products added to this combo yet. Use the picker below.
                </div>
              ) : (
                items.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {idx + 1}. {it.keyword}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        Default Qty: <strong>{it.defaultQty}</strong> • Dose:{' '}
                        {it.technicalDose}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-md"
                      title="Remove product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add Item Widget */}
            <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-2 mt-2">
              <span className="font-bold text-emerald-900 text-[10px] uppercase">
                Add Chemical to Recipe
              </span>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Search catalog product (e.g. Syllit, Boron, Score, Nativo)..."
                  value={searchProductQuery}
                  onChange={(e) => setSearchProductQuery(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />

                {/* Autocomplete Dropdown */}
                {filteredProducts.length > 0 && (
                  <div className="absolute left-0 right-0 top-9 z-20 bg-white border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100 max-h-40 overflow-y-auto">
                    {filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSelectedProduct(p);
                          setSearchProductQuery(p.name);
                          setItemDoseNote(`${p.name} - ${p.pack_size} ${p.unit_measure} / 200L`);
                        }}
                        className="p-2 hover:bg-emerald-50 cursor-pointer flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-[10px] text-slate-500 font-mono">
                            {p.technical_name || p.brand} • Stock: {p.current_stock}
                          </p>
                        </div>
                        <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-bold text-slate-700">
                          Select
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-600 font-semibold">
                    Cart Quantity
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    value={itemDefaultQty}
                    onChange={(e) => setItemDefaultQty(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-600 font-semibold">
                    200L Tank Note
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 150g per 200L"
                    value={itemDoseNote}
                    onChange={(e) => setItemDoseNote(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddItemToBundle}
                className="w-full py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Include Chemical in Bundle</span>
              </button>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-4 bg-slate-50 -mx-5 -mb-5 border-t border-slate-200 flex items-center justify-between mt-4">
            {bundleToEdit && !bundleToEdit.is_factory_preset ? (
              <button
                type="button"
                onClick={handleDelete}
                className="text-rose-600 hover:text-rose-700 font-bold text-xs flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Recipe</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200 font-semibold text-xs"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting || items.length === 0}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-1.5 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{bundleToEdit ? 'Save Changes' : 'Create & Save Recipe'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
