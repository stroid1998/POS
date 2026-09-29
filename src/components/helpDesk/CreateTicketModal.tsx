import React, { useState } from 'react';
import { X, LifeBuoy, AlertTriangle } from 'lucide-react';
import { useHelpDeskStore } from '../../store/useHelpDeskStore';
import { TicketCategory, TicketPriority } from '../../types/helpDesk';

const CATEGORIES: { value: TicketCategory; label: string }[] = [
  { value: 'SCAB_OUTBREAK', label: 'Apple Scab Outbreak (Venturia inaequalis)' },
  { value: 'PREMATURE_DEFOLIATION', label: 'Premature Leaf Fall (Marssonina coronaria)' },
  { value: 'SPRAY_BURN', label: 'Phytotoxicity & Chemical Spray Burn' },
  { value: 'EQUIPMENT_REPAIR', label: 'Power Sprayer & Pruner Workshop Repair' },
  { value: 'KHATA_BILLING', label: 'Khata Credit & Statement Discrepancy' },
  { value: 'GENERAL_ADVISORY', label: 'General Agronomy & Canopy Advisory' },
];

const VILLAGES = [
  'Theog',
  'Shali Bazar',
  'Sandhu',
  'Matiana',
  'Narkanda',
  'Thanedhar',
  'Kotkhai',
  'Kharapathar',
  'Rohru',
  'Kumarsain',
  'Kiari',
  'Chhaila',
  'Jubbal',
];

export const CreateTicketModal: React.FC = () => {
  const { isCreateModalOpen, closeCreateModal, createTicket } = useHelpDeskStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [village, setVillage] = useState('Theog');
  const [category, setCategory] = useState<TicketCategory>('SCAB_OUTBREAK');
  const [priority, setPriority] = useState<TicketPriority>('HIGH');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isCreateModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      alert('Please fill out ticket subject and description.');
      return;
    }

    setSubmitting(true);
    try {
      await createTicket({
        subject: subject.trim(),
        description: description.trim(),
        category,
        priority,
        customer_name: customerName.trim() || undefined,
        customer_phone: customerPhone.trim() || undefined,
        village,
      });
      // Reset
      setSubject('');
      setDescription('');
      setCustomerName('');
      setCustomerPhone('');
    } catch (err) {
      console.error('Failed to create ticket:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-rose-700 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">Open Farmer Support Ticket</h2>
              <p className="text-xs text-rose-100">Agronomy advisory, scab outbreak, burn or equipment repair</p>
            </div>
          </div>
          <button
            onClick={closeCreateModal}
            className="text-rose-200 hover:text-white p-2 rounded-xl hover:bg-rose-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Customer / Grower info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Grower Name</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Rameshwar Thakur"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91-98160..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Village</label>
              <select
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              >
                {VILLAGES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category & Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Issue Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TicketCategory)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Urgency / Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              >
                <option value="URGENT">URGENT (Active Crop Outbreak / Damage)</option>
                <option value="HIGH">HIGH (Requires same-day callback)</option>
                <option value="MEDIUM">MEDIUM (Standard query / Workshop)</option>
                <option value="LOW">LOW (General feedback)</option>
              </select>
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Ticket Subject <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Scab lesions spreading rapidly on Golden Delicious fruitlets"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Detailed Symptoms / Problem Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe symptoms, tree age, previous sprays, tank mix formulations, or equipment malfunction..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              required
            />
          </div>

          {/* Note */}
          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-2 text-xs text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Urgent tickets automatically ping store agronomists for prompt prescription or field visit scheduling.
            </span>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={closeCreateModal}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition active:scale-98"
            >
              {submitting ? 'Creating...' : 'Create Support Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
