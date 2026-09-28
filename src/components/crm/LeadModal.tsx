import React, { useState, useEffect } from 'react';
import { Lead, LeadStage, LeadSource } from '../../types/database';
import { X, User, Phone, MapPin, Trees, IndianRupee, Layers } from 'lucide-react';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (lead: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  initialLead?: Lead | null;
}

const COMMON_VILLAGES = [
  'Theog',
  'Shali Bazar',
  'Sandhu',
  'Narkanda',
  'Kotkhai',
  'Kharapathar',
  'Rohru',
  'Matiana',
  'Fagu',
  'Kumarsain',
];

const CROPS = ['Apple (Standard / Delicious)', 'Apple (High Density Gala / Spur)', 'Cherry', 'Pear', 'Garlic', 'Other'];

export const LeadModal: React.FC<LeadModalProps> = ({ isOpen, onClose, onSave, initialLead }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('Theog');
  const [orchardName, setOrchardName] = useState('');
  const [cropType, setCropType] = useState('Apple (Standard / Delicious)');
  const [landSizeAcres, setLandSizeAcres] = useState<number | ''>(5);
  const [stage, setStage] = useState<LeadStage>('NEW');
  const [source, setSource] = useState<LeadSource>('WALK_IN');
  const [expectedValue, setExpectedValue] = useState<number | ''>(25000);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialLead) {
      setName(initialLead.name);
      setPhone(initialLead.phone);
      setVillage(initialLead.village || 'Theog');
      setOrchardName(initialLead.orchard_name || '');
      setCropType(initialLead.crop_type || 'Apple (Standard / Delicious)');
      setLandSizeAcres(initialLead.land_size_acres ?? '');
      setStage(initialLead.stage);
      setSource((initialLead.source as LeadSource) || 'WALK_IN');
      setExpectedValue(initialLead.expected_value ?? '');
      setNotes(initialLead.notes || '');
    } else {
      setName('');
      setPhone('');
      setVillage('Theog');
      setOrchardName('');
      setCropType('Apple (Standard / Delicious)');
      setLandSizeAcres(5);
      setStage('NEW');
      setSource('WALK_IN');
      setExpectedValue(25000);
      setNotes('');
    }
    setError(null);
  }, [initialLead, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter grower/farmer name.');
      return;
    }
    if (!phone.trim() || phone.replace(/[^0-9]/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onSave({
        name: name.trim(),
        phone: phone.trim(),
        village: village.trim(),
        orchard_name: orchardName.trim() || null,
        crop_type: cropType,
        land_size_acres: landSizeAcres ? Number(landSizeAcres) : 0,
        stage,
        source,
        expected_value: expectedValue ? Number(expectedValue) : 0,
        notes: notes.trim() || null,
        is_active: true,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save lead record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-600/30 text-emerald-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">
                {initialLead ? 'Edit Grower Lead' : 'Add New Grower Lead'}
              </h3>
              <p className="text-xs text-slate-400">Track orchards, spray interest, and potential khata accounts</p>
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
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Grower Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Verma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  required
                  placeholder="98160XXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Village & Orchard Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Village / Region</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  list="villages-list"
                  placeholder="e.g. Sandhu / Theog"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
                />
                <datalist id="villages-list">
                  {COMMON_VILLAGES.map((v) => (
                    <option key={v} value={v} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Orchard Name (Optional)</label>
              <div className="relative">
                <Trees className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="e.g. Verma Apple Orchards"
                  value={orchardName}
                  onChange={(e) => setOrchardName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Crop & Land Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Primary Crop</label>
              <select
                value={cropType}
                onChange={(e) => setCropType(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium bg-white"
              >
                {CROPS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Orchard Acreage (Acres)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                placeholder="e.g. 8"
                value={landSizeAcres}
                onChange={(e) => setLandSizeAcres(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
              />
            </div>
          </div>

          {/* Pipeline Stage & Expected Revenue */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pipeline Stage</label>
              <div className="relative">
                <Layers className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as LeadStage)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium bg-white"
                >
                  <option value="NEW">New Lead</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="QUALIFIED">Qualified</option>
                  <option value="PROPOSAL">Spray Schedule Proposal</option>
                  <option value="WON">Won (Ready for Khata)</option>
                  <option value="LOST">Lost / Archived</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Expected Seasonal Value (₹)</label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="number"
                  step="1000"
                  min="0"
                  placeholder="e.g. 50000"
                  value={expectedValue}
                  onChange={(e) => setExpectedValue(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Lead Source */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Lead Source</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as LeadSource)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium bg-white"
            >
              <option value="WALK_IN">Store Walk-in (Theog)</option>
              <option value="REFERRAL">Grower / Farmer Referral</option>
              <option value="FIELD_VISIT">Agronomist Field Visit</option>
              <option value="PHONE">Inquiry Call</option>
              <option value="CAMPAIGN">WhatsApp / SMS Advisory</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Agronomy Notes / Specific Requirements</label>
            <textarea
              rows={3}
              placeholder="e.g. Interested in High Density Gala dormant spray bundle and Mancozeb bulk rate..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Modal Footer */}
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
              disabled={isSubmitting}
              className="w-full sm:w-auto px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : initialLead ? 'Save Changes' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
