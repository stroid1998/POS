import React, { useEffect } from 'react';
import {
  LifeBuoy,
  Plus,
  Search,
  AlertTriangle,
  Clock,
  CheckCircle2,
  User,
  Phone,
  MapPin,
  FileText,
  FlaskConical,
  XCircle,
} from 'lucide-react';
import { useHelpDeskStore } from '../store/useHelpDeskStore';
import { formatISTDate } from '../lib/utils';
import { CreateTicketModal } from '../components/helpDesk/CreateTicketModal';
import { ResolveTicketModal } from '../components/helpDesk/ResolveTicketModal';
import { EmptyState } from '../components/ui/EmptyState';
import { TicketStatus, TicketPriority } from '../types/helpDesk';

export const HelpDeskPage: React.FC = () => {
  const {
    tickets,
    selectedTicketId,
    filterStatus,
    filterPriority,
    searchQuery,
    loadTickets,
    selectTicket,
    setFilterStatus,
    setFilterPriority,
    setSearchQuery,
    openCreateModal,
    openResolveModal,
    updateTicketStatus,
  } = useHelpDeskStore();

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || tickets[0];

  // Metric computations
  const openCount = tickets.filter((t) => t.status === 'OPEN').length;
  const urgentCount = tickets.filter((t) => t.priority === 'URGENT').length;
  const inProgressCount = tickets.filter((t) => t.status === 'IN_PROGRESS').length;
  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  // Filtering
  const filteredTickets = tickets.filter((t) => {
    if (filterStatus !== 'ALL' && t.status !== filterStatus) return false;
    if (filterPriority !== 'ALL' && t.priority !== filterPriority) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchSubject = t.subject.toLowerCase().includes(q);
      const matchNumber = t.ticket_number.toLowerCase().includes(q);
      const matchCustomer = (t.customer_name || '').toLowerCase().includes(q);
      const matchVillage = (t.village || '').toLowerCase().includes(q);
      return matchSubject || matchNumber || matchCustomer || matchVillage;
    }
    return true;
  });

  const getPriorityBadgeClass = (priority: TicketPriority) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'HIGH':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'MEDIUM':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadgeClass = (status: TicketStatus) => {
    switch (status) {
      case 'RESOLVED':
        return 'bg-emerald-100 text-emerald-800';
      case 'IN_PROGRESS':
        return 'bg-sky-100 text-sky-800';
      case 'CLOSED':
        return 'bg-slate-100 text-slate-600';
      default:
        return 'bg-rose-100 text-rose-800';
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-black uppercase tracking-wider">
              Farmer Care & Advisory
            </span>
            <span className="text-xs text-slate-500 font-medium">Shali Bazar Theog Agronomy Desk</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <LifeBuoy className="w-6 h-6 text-rose-600" /> Help-Desk & Support Tickets
          </h1>
          <p className="text-xs text-slate-500">
            Track apple disease outbreaks, chemical spray phytotoxicity, equipment repairs & grower queries.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs transition active:scale-98"
        >
          <Plus className="w-4 h-4" /> Open Ticket
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Open Tickets</span>
            <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-700 font-mono">{openCount}</p>
          <p className="text-[10px] text-slate-500">Requires triage or reply</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Urgent Outbreaks</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-700 font-mono">{urgentCount}</p>
          <p className="text-[10px] text-slate-500">Active scab or crop damage</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">In Progress</span>
            <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <LifeBuoy className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-sky-700 font-mono">{inProgressCount}</p>
          <p className="text-[10px] text-slate-500">Under agronomy review</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Resolved Tickets</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700 font-mono">{resolvedCount}</p>
          <p className="text-[10px] text-slate-500">Remedial advice completed</p>
        </div>
      </div>

      {/* Main Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Ticket List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Search & Filters */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ticket #, grower, subject..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-rose-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
              <div className="flex items-center gap-1 overflow-x-auto">
                {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilterStatus(st)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition whitespace-nowrap ${
                      filterStatus === st
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st === 'ALL' ? 'All' : st.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>

              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value as TicketPriority | 'ALL')}
                className="bg-slate-100 text-slate-700 border-none rounded-lg px-2 py-1 text-xs font-bold focus:ring-1 focus:ring-rose-500 focus:outline-hidden"
              >
                <option value="ALL">All Priority</option>
                <option value="URGENT">Urgent</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>

          {/* Ticket Cards List */}
          <div className="space-y-3">
            {filteredTickets.length === 0 ? (
              <EmptyState
                icon={LifeBuoy}
                title="No Support Tickets Found"
                description={
                  searchQuery || filterStatus !== 'ALL' || filterPriority !== 'ALL'
                    ? 'No farmer support tickets match your filter settings. Reset filters to see all tickets.'
                    : 'No farmer support tickets or complaints pending resolution.'
                }
                actionLabel={
                  searchQuery || filterStatus !== 'ALL' || filterPriority !== 'ALL'
                    ? 'Reset Filters'
                    : 'Open New Ticket'
                }
                onAction={() => {
                  if (searchQuery || filterStatus !== 'ALL' || filterPriority !== 'ALL') {
                    setSearchQuery('');
                    setFilterStatus('ALL');
                    setFilterPriority('ALL');
                  } else {
                    openCreateModal();
                  }
                }}
              />
            ) : (
              filteredTickets.map((t) => {
                const isSelected = t.id === selectedTicket?.id;

                return (
                  <div
                    key={t.id}
                    onClick={() => selectTicket(t.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition text-left space-y-2.5 ${
                      isSelected
                        ? 'bg-rose-50/40 border-rose-500 shadow-sm'
                        : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mono font-black text-slate-900">{t.ticket_number}</span>
                        <span
                          className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${getPriorityBadgeClass(
                            t.priority
                          )}`}
                        >
                          {t.priority}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${getStatusBadgeClass(
                          t.status
                        )}`}
                      >
                        {t.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                      {t.subject}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span className="font-medium text-slate-700">
                        {t.customer_name || 'Grower'} {t.village ? `(${t.village})` : ''}
                      </span>
                      <span className="font-mono text-[10px]">{formatISTDate(t.created_at)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Selected Ticket Full View (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {selectedTicket ? (
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
              {/* Header */}
              <div className="bg-slate-900 text-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2.5 py-1 bg-white/20 rounded-md">
                      {selectedTicket.ticket_number}
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${getPriorityBadgeClass(
                        selectedTicket.priority
                      )}`}
                    >
                      {selectedTicket.priority} Priority
                    </span>
                  </div>

                  {/* Status Dropdown */}
                  <select
                    value={selectedTicket.status}
                    onChange={(e) => updateTicketStatus(selectedTicket.id, e.target.value as TicketStatus)}
                    className="bg-slate-800 text-white text-xs font-bold border border-slate-700 rounded-xl px-3 py-1.5 focus:ring-1 focus:ring-rose-500 focus:outline-hidden"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>

                <h2 className="text-base font-black tracking-tight leading-snug">
                  {selectedTicket.subject}
                </h2>

                <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-800 text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Logged: {formatISTDate(selectedTicket.created_at)}
                  </span>
                  <span>Category: <strong>{selectedTicket.category.replace(/_/g, ' ')}</strong></span>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 space-y-5">
                {/* Farmer Info Card */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Farmer / Orchard Details
                    </span>
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      {selectedTicket.customer_name || 'Walk-in Apple Grower'}
                    </p>
                    <p className="text-slate-600 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {selectedTicket.village || 'Theog Basin'}
                    </p>
                  </div>

                  {selectedTicket.customer_phone && (
                    <a
                      href={`tel:${selectedTicket.customer_phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl font-bold transition self-start sm:self-auto"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call Grower ({selectedTicket.customer_phone})
                    </a>
                  )}
                </div>

                {/* Problem Description */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-400" /> Problem Description & Symptoms
                  </h3>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                    {selectedTicket.description}
                  </div>
                </div>

                {/* Remedial Spray Prescription Card (if present) */}
                {selectedTicket.remedial_spray_prescription && (
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1.5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4 text-emerald-700" /> Recommended Spray Prescription
                    </h3>
                    <p className="text-xs text-emerald-950 font-medium leading-relaxed">
                      {selectedTicket.remedial_spray_prescription}
                    </p>
                  </div>
                )}

                {/* Resolution Notes (if present) */}
                {selectedTicket.resolution_notes && (
                  <div className="p-4 bg-sky-50 rounded-2xl border border-sky-200 space-y-1.5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-sky-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-sky-700" /> Resolution & Advice Summary
                    </h3>
                    <p className="text-xs text-sky-950 leading-relaxed">
                      {selectedTicket.resolution_notes}
                    </p>
                  </div>
                )}

                {/* Action Bar */}
                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {selectedTicket.status !== 'IN_PROGRESS' && selectedTicket.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        onClick={() => updateTicketStatus(selectedTicket.id, 'IN_PROGRESS')}
                        className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-xl text-xs font-bold transition"
                      >
                        Mark In Progress
                      </button>
                    )}

                    {selectedTicket.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        onClick={openResolveModal}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-xs transition active:scale-98 flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Resolve & Prescribe
                      </button>
                    )}
                  </div>

                  {selectedTicket.status !== 'CLOSED' && (
                    <button
                      type="button"
                      onClick={() => updateTicketStatus(selectedTicket.id, 'CLOSED')}
                      className="px-3 py-1.5 text-slate-500 hover:text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Close Ticket
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
              <LifeBuoy className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">Select a Ticket</p>
              <p className="text-xs text-slate-400">View agronomy queries and record spray prescriptions.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateTicketModal />
      <ResolveTicketModal />
    </div>
  );
};

export default HelpDeskPage;
