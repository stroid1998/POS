import React, { useState } from 'react';
import { OrchardVisit } from '../../services/fieldSalesService';
import { X, Sprout, Check, AlertCircle } from 'lucide-react';

interface OrchardVisitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<OrchardVisit, 'id' | 'visitedAt' | 'synced'>) => void;
}

export const OrchardVisitModal: React.FC<OrchardVisitModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [growerName, setGrowerName] = useState('');
  const [growerPhone, setGrowerPhone] = useState('');
  const [village, setVillage] = useState('Theog');
  const [orchardLocation, setOrchardLocation] = useState('');
  const [cropStage, setCropStage] = useState<OrchardVisit['cropStage']>('PINK_BUD');
  const [observation, setObservation] = useState('');
  const [recommendedSpray, setRecommendedSpray] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!growerName.trim() || !observation.trim()) {
      setError('Please provide grower name and scouting observation.');
      return;
    }

    setError(null);
    onSave({
      growerName: growerName.trim(),
      growerPhone: growerPhone.trim() || '98160XXXXX',
      village: village.trim(),
      orchardLocation: orchardLocation.trim() || undefined,
      cropStage,
      observation: observation.trim(),
      recommendedSpray: recommendedSpray.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-600/30 text-emerald-400">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Log Orchard Scouting</h3>
              <p className="text-xs text-slate-400">Agronomy check and crop spray advisory</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Grower Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Verma"
                value={growerName}
                onChange={(e) => setGrowerName(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mobile</label>
              <input
                type="tel"
                placeholder="e.g. 98160XXXXX"
                value={growerPhone}
                onChange={(e) => setGrowerPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Village</label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Apple Phenology Stage</label>
              <select
                value={cropStage}
                onChange={(e) => setCropStage(e.target.value as any)}
                className="w-full px-2.5 py-2 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-lg focus:border-emerald-500"
              >
                <option value="DORMANT">Dormant Stage</option>
                <option value="PINK_BUD">Pink Bud</option>
                <option value="PETAL_FALL">Petal Fall</option>
                <option value="FRUIT_SET">Fruit Set & Growth</option>
                <option value="HARVEST">Pre-Harvest</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Elevation / Landmark</label>
            <input
              type="text"
              placeholder="e.g. 7400 ft altitude, North-facing slope"
              value={orchardLocation}
              onChange={(e) => setOrchardLocation(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Field Observation / Pest Symptoms <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              placeholder="e.g. Heavy mite webs on lower canopy; mild powdery mildew on spur shoots"
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              className="w-full p-2.5 text-xs rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Recommended Spray Prescription</label>
            <textarea
              rows={2}
              placeholder="e.g. Hexaconazole 5% EC + Fenpyroximate 5% EC tank mix"
              value={recommendedSpray}
              onChange={(e) => setRecommendedSpray(e.target.value)}
              className="w-full p-2.5 text-xs rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Save Scouting Note</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
