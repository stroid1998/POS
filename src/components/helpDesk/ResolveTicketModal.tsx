import React, { useState } from 'react';
import { X, CheckCircle2, FlaskConical, FileText } from 'lucide-react';
import { useHelpDeskStore } from '../../store/useHelpDeskStore';

export const ResolveTicketModal: React.FC = () => {
  const { isResolveModalOpen, closeResolveModal, selectedTicketId, tickets, resolveTicket } = useHelpDeskStore();

  const ticket = tickets.find((t) => t.id === selectedTicketId);

  const [notes, setNotes] = useState('');
  const [prescription, setPrescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isResolveModalOpen || !ticket) return null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      alert('Please provide resolution notes.');
      return;
    }

    setSubmitting(true);
    try {
      await resolveTicket(ticket.id, notes.trim(), prescription.trim() || undefined);
      setNotes('');
      setPrescription('');
    } catch (err) {
      console.error('Failed to resolve ticket:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-emerald-700 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">Resolve Support Ticket</h2>
              <p className="text-xs text-emerald-100">{ticket.ticket_number} • {ticket.customer_name || 'Grower'}</p>
            </div>
          </div>
          <button
            onClick={closeResolveModal}
            className="text-emerald-200 hover:text-white p-2 rounded-xl hover:bg-emerald-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleConfirm} className="p-6 space-y-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Subject</span>
            <p className="text-xs font-bold text-slate-900">{ticket.subject}</p>
            <p className="text-[11px] text-slate-500">{ticket.village} • {ticket.customer_phone}</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Agronomy Resolution & Root Cause <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Explain the diagnosis, action taken, and guidance provided to the grower..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Remedial Chemical / Spray Prescription (Optional)
            </label>
            <div className="relative">
              <FlaskConical className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <textarea
                rows={2}
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                placeholder="e.g. Spray Bayer Nativo 75 WG @ 0.5g/L + sticker. Repeat after 12 days."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={closeResolveModal}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition active:scale-98 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? 'Resolving...' : 'Confirm Resolution'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
