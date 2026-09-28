import React, { useState, useEffect } from 'react';
import { Lead, CrmInteraction, CrmInteractionType } from '../../types/database';
import {
  X,
  Phone,
  MessageSquare,
  MapPin,
  Trees,
  IndianRupee,
  Calendar,
  Clock,
  UserCheck,
  Edit,
  PlusCircle,
  FileText,
} from 'lucide-react';

interface LeadDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  interactions: CrmInteraction[];
  onAddInteraction: (data: Omit<CrmInteraction, 'id' | 'created_at'>) => Promise<void>;
  onEditLead: (lead: Lead) => void;
  onConvertLead: (lead: Lead) => void;
}

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({
  isOpen,
  onClose,
  lead,
  interactions,
  onAddInteraction,
  onEditLead,
  onConvertLead,
}) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'log'>('timeline');
  const [interactionType, setInteractionType] = useState<CrmInteractionType>('CALL');
  const [summary, setSummary] = useState('');
  const [nextFollowUp, setNextFollowUp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab('timeline');
    setSummary('');
    setNextFollowUp('');
    setError(null);
  }, [lead, isOpen]);

  if (!isOpen || !lead) return null;

  const cleanPhone = lead.phone.replace(/[^0-9]/g, '');

  const handleLogInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) {
      setError('Please provide a brief summary of the conversation or meeting.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onAddInteraction({
        lead_id: lead.id,
        interaction_type: interactionType,
        summary: summary.trim(),
        next_follow_up: nextFollowUp ? new Date(nextFollowUp).toISOString() : null,
      });
      setSummary('');
      setNextFollowUp('');
      setActiveTab('timeline');
    } catch (err: any) {
      setError(err?.message || 'Failed to record interaction.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base sm:text-xl">{lead.name}</h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {lead.stage}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {lead.village || 'Theog Valley'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Trees className="w-3.5 h-3.5 text-emerald-400" />
                {lead.orchard_name ? `${lead.orchard_name} (${lead.land_size_acres || 0} Ac)` : `${lead.land_size_acres || 0} Acres`}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <IndianRupee className="w-3 h-3 text-amber-400" />
                ₹{(lead.expected_value || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Communication Bar */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <a
              href={`tel:${cleanPhone}`}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 {lead.phone}</span>
            </a>

            <a
              href={`https://wa.me/91${cleanPhone}?text=Namaste%20${encodeURIComponent(
                lead.name
              )}%20ji,%20Kanwar%20Enterprises%20Theog%20se.`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
              <span>WhatsApp</span>
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onEditLead(lead)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs font-semibold flex items-center gap-1 transition-colors"
              title="Edit Lead"
            >
              <Edit className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>

            {lead.stage !== 'WON' && (
              <button
                onClick={() => onConvertLead(lead)}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Convert to Khata</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Switcher: Timeline vs Log Interaction */}
        <div className="flex border-b border-slate-200 bg-white px-5 pt-2">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'timeline'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Interaction History ({interactions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('log')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'log'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Log Call / Meeting</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 overflow-y-auto flex-1">
          {activeTab === 'timeline' ? (
            <div className="space-y-4">
              {/* Lead Details Notes */}
              {lead.notes && (
                <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                  <FileText className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Agronomist Notes: </span>
                    {lead.notes}
                  </div>
                </div>
              )}

              {/* Interactions Timeline */}
              {interactions.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium">No calls or meetings recorded yet.</p>
                  <button
                    onClick={() => setActiveTab('log')}
                    className="mt-3 text-xs font-bold text-emerald-600 hover:underline"
                  >
                    + Record first interaction
                  </button>
                </div>
              ) : (
                <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
                  {interactions.map((item) => (
                    <div key={item.id} className="relative flex items-start gap-3 pl-1">
                      <div className="h-6 w-6 rounded-full bg-emerald-100 border-2 border-white shadow-xs flex items-center justify-center shrink-0 z-10 text-emerald-700 text-[10px] font-bold">
                        {item.interaction_type === 'CALL'
                          ? '📞'
                          : item.interaction_type === 'VISIT'
                          ? '🏡'
                          : item.interaction_type === 'WHATSAPP'
                          ? '💬'
                          : '📝'}
                      </div>
                      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                            {item.interaction_type}
                          </span>
                          <span className="text-slate-400 text-[10px]">
                            {new Date(item.created_at || '').toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed font-medium">{item.summary}</p>
                        {item.next_follow_up && (
                          <div className="mt-2 pt-2 border-t border-slate-200/70 flex items-center gap-1.5 text-emerald-700 font-semibold text-[11px]">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>
                              Follow-up scheduled:{' '}
                              {new Date(item.next_follow_up).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Log New Interaction Form */
            <form onSubmit={handleLogInteraction} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Interaction Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'CALL', label: 'Call', icon: '📞' },
                    { id: 'VISIT', label: 'Farm Visit', icon: '🏡' },
                    { id: 'WHATSAPP', label: 'WhatsApp', icon: '💬' },
                    { id: 'NOTE', label: 'Note', icon: '📝' },
                  ].map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setInteractionType(t.id as CrmInteractionType)}
                      className={`p-2 rounded-lg border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        interactionType === t.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base">{t.icon}</span>
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Conversation / Advice Summary <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Discussed Mancozeb spray cycle. Farmer mentioned slight mite infestation on Royal Delicious."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full p-2.5 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Next Follow-up Reminder</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="date"
                    value={nextFollowUp}
                    onChange={(e) => setNextFollowUp(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-emerald-500 font-medium bg-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('timeline')}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Interaction'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
