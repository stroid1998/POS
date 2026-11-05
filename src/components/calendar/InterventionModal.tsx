import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  ShieldCheck,
  Check,
  ShoppingCart,
  FlaskConical,
  Clock,
  Layers,
  MessageCircle,
} from 'lucide-react';
import { PhenologicalStageTemplate, MasterCrop } from '../../types/cropCalendar';
import { useCartStore } from '../../store/useCartStore';
import { db } from '../../lib/db';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface InterventionModalProps {
  stage: PhenologicalStageTemplate | null;
  crop: MasterCrop | null;
  isOpen: boolean;
  onClose: () => void;
}

export const InterventionModal: React.FC<InterventionModalProps> = ({
  stage,
  crop,
  isOpen,
  onClose,
}) => {
  const addItem = useCartStore((state) => state.addItem);
  const [addedItemName, setAddedItemName] = useState<string | null>(null);

  if (!isOpen || !stage || !crop) return null;

  const handleQuickAddProduct = async (productHint: string) => {
    try {
      const allProducts = await db.products.toArray();
      const match = allProducts.find(
        (p) =>
          p.name.toLowerCase().includes(productHint.toLowerCase()) ||
          productHint.toLowerCase().includes(p.name.toLowerCase())
      ) || allProducts[0];

      if (match) {
        addItem(match, 1);
        playBeep(1800, 100);
        triggerHaptic(50);
        setAddedItemName(productHint);
        setTimeout(() => setAddedItemName(null), 2000);
      }
    } catch (err) {
      console.error('Error adding product from calendar:', err);
    }
  };

  // 1-Click WhatsApp Advisory generator for farmers
  const handleShareWhatsAppAdvisory = () => {
    const spraysText = (stage.recommendedSpraysOrNutrients || [])
      .map(
        (s, idx) =>
          `${idx + 1}. *${s.productName}* (${s.saltName})\n   • Dosage: ${s.dosagePer200L} per 200L drum\n   • Target: ${s.purpose}${s.phiDays ? ` (PHI Lock: ${s.phiDays} days)` : ''}`
      )
      .join('\n\n');

    const message = `🌿 *AGRONOMIC ADVISORY - KANWAR ENTERPRISES*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `🌱 *Crop:* ${crop.commonName} (${crop.botanicalName})\n` +
      `📍 *Stage:* ${stage.name} [${stage.stageKey}]\n` +
      `⏱ *Duration:* Approx. ${stage.durationDays} Days\n\n` +
      `📋 *Key Recommended Activities:*\n` +
      `${stage.keyActivities.map((a) => `• ${a}`).join('\n')}\n\n` +
      `🧪 *University Recommended Formulations (200L Drum):*\n` +
      `${spraysText || 'Standard cultural management.'}\n\n` +
      `⚠️ *Advisory Note:* Always ensure clean spray water and spray during calm hours. For genuine chemicals and stock, visit *Kanwar Enterprises, Shali Bazar, Theog*.`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl p-1 bg-white rounded-xl shadow-xs border border-slate-200/60">{crop.icon}</span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900 tracking-tight">{stage.name}</h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stage.badgeBg} ${stage.badgeText}`}>
                  {stage.stageKey}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {crop.commonName} ({crop.botanicalName}) • Approx. {stage.durationDays} Days Duration
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Key Agronomic Activities */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Layers className="w-4 h-4 text-emerald-600" />
              <span>Core Agronomic Operations for this Phase</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {stage.keyActivities.map((act, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-medium text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                  <span>{act}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Formulations & Pre-Harvest Intervals */}
          {stage.recommendedSpraysOrNutrients && stage.recommendedSpraysOrNutrients.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <FlaskConical className="w-4 h-4 text-amber-600" />
                  <span>University Recommended Sprays & Nutrition</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">Dosage for 200L Water Drum</span>
              </div>

              <div className="space-y-2">
                {stage.recommendedSpraysOrNutrients.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-900">{item.productName}</span>
                        {item.phiDays ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-mono font-bold flex items-center gap-1 border border-rose-200">
                            <Clock className="w-3 h-3 text-rose-600" />
                            PHI Lock: {item.phiDays} Days
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold flex items-center gap-1 border border-emerald-200">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            Zero PHI Residue
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 font-mono">
                        Active Salt: {item.saltName} • <strong className="text-slate-800">{item.dosagePer200L}</strong>
                      </p>
                      <p className="text-[11px] text-slate-500 italic">
                        Target: {item.purpose}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickAddProduct(item.productName)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer ${
                        addedItemName === item.productName
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'
                      }`}
                    >
                      {addedItemName === item.productName ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-white" />
                          <span>Added to Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-3.5 h-3.5 text-slate-600" />
                          <span>Push to POS Cart</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Safety Notice regarding Pre-Harvest Intervals */}
          <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Statutory Agronomic Lockout:</strong> Any chemical application within this window that carries an active Pre-Harvest Interval (PHI) will trigger a visual striped lockout band on the harvest timeline to prevent regulatory residue violations.
            </p>
          </div>
        </div>

        {/* Footer with WhatsApp 1-Click Share & Close */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleShareWhatsAppAdvisory}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer active:scale-95"
            title="Send formatted crop advisory to farmer via WhatsApp"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Send Advisory on WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-700 transition-colors shadow-xs cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
