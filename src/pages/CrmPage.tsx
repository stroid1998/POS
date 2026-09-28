import React, { useEffect, useState, useMemo } from 'react';
import { useCrmStore } from '../store/useCrmStore';
import { Lead, LeadStage } from '../types/database';
import { LeadCard } from '../components/crm/LeadCard';
import { LeadModal } from '../components/crm/LeadModal';
import { LeadDetailModal } from '../components/crm/LeadDetailModal';
import { ConvertLeadModal } from '../components/crm/ConvertLeadModal';
import { LeadImportModal } from '../components/crm/LeadImportModal';
import {
  Users,
  UserPlus,
  Upload,
  Search,
  Kanban,
  List,
  Calendar,
  IndianRupee,
  Clock,
  CheckCircle,
  MessageSquare,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

const STAGES: Array<{ id: LeadStage; title: string; color: string; badge: string }> = [
  { id: 'NEW', title: 'New Inquiries', color: 'border-blue-400', badge: 'bg-blue-100 text-blue-800' },
  { id: 'CONTACTED', title: 'Contacted', color: 'border-amber-400', badge: 'bg-amber-100 text-amber-800' },
  { id: 'QUALIFIED', title: 'Qualified Growers', color: 'border-purple-400', badge: 'bg-purple-100 text-purple-800' },
  { id: 'PROPOSAL', title: 'Spray Proposal', color: 'border-indigo-400', badge: 'bg-indigo-100 text-indigo-800' },
  { id: 'WON', title: 'Converted (Won)', color: 'border-emerald-500', badge: 'bg-emerald-100 text-emerald-800' },
  { id: 'LOST', title: 'Lost / Inactive', color: 'border-slate-300', badge: 'bg-slate-100 text-slate-700' },
];

export const CrmPage: React.FC = () => {
  const {
    leads,
    interactions,
    isLoading,
    searchQuery,
    selectedStage,
    selectedVillage,
    selectedLead,
    activeTab,
    setSearchQuery,
    setSelectedStage,
    setSelectedVillage,
    setActiveTab,
    setSelectedLead,
    fetchLeads,
    createLead,
    updateLeadStage,
    updateLead,
    fetchInteractions,
    addInteraction,
    convertLeadToCustomer,
    importLeads,
  } = useCrmStore();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [showBroadcastNotice, setShowBroadcastNotice] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Load interactions when selected lead changes
  useEffect(() => {
    if (selectedLead) {
      fetchInteractions(selectedLead.id);
    }
  }, [selectedLead, fetchInteractions]);

  // Unique villages for filter dropdown
  const villages = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.village) set.add(l.village);
    });
    return Array.from(set).sort();
  }, [leads]);

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch =
        lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.phone.includes(searchQuery) ||
        (lead.village && lead.village.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (lead.orchard_name && lead.orchard_name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStage = selectedStage === 'ALL' || lead.stage === selectedStage;
      const matchesVillage = selectedVillage === 'ALL' || lead.village === selectedVillage;

      return matchesSearch && matchesStage && matchesVillage;
    });
  }, [leads, searchQuery, selectedStage, selectedVillage]);

  // KPI Calculations
  const stats = useMemo(() => {
    const totalCount = leads.length;
    const totalPipelineValue = leads
      .filter((l) => l.stage !== 'LOST')
      .reduce((sum, l) => sum + (l.expected_value || 0), 0);
    const wonCount = leads.filter((l) => l.stage === 'WON').length;
    const conversionRate = totalCount > 0 ? Math.round((wonCount / totalCount) * 100) : 0;

    return { totalCount, totalPipelineValue, wonCount, conversionRate };
  }, [leads]);

  // Follow-ups list
  const followUpLeads = useMemo(() => {
    return leads.filter((l) => l.stage !== 'WON' && l.stage !== 'LOST');
  }, [leads]);

  const handleOpenLead = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDetailModalOpen(true);
  };

  const handleEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setIsDetailModalOpen(false);
    setIsAddModalOpen(true);
  };

  const handleConvertLeadPrompt = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDetailModalOpen(false);
    setIsConvertModalOpen(true);
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Top Banner & Primary Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Grower CRM & Sales Pipeline
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track orchard inquiries, schedule farm visits, and convert leads to active retail Khata accounts.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Refresh button */}
          <button
            onClick={() => fetchLeads()}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs"
            title="Refresh Leads"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>

          {/* Broadcast SMS/WhatsApp Placeholder */}
          <button
            onClick={() => setShowBroadcastNotice(true)}
            className="px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <MessageSquare className="w-4 h-4 text-emerald-600" />
            <span>Advisory Broadcast</span>
          </button>

          {/* Bulk Import */}
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <Upload className="w-4 h-4 text-slate-500" />
            <span>Import CSV/JSON</span>
          </button>

          {/* Add New Lead */}
          <button
            onClick={() => {
              setEditingLead(null);
              setIsAddModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Grower Lead</span>
          </button>
        </div>
      </div>

      {/* Broadcast Notice Banner (Placeholder for external SMS/WhatsApp API) */}
      {showBroadcastNotice && (
        <div className="p-3.5 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-start justify-between gap-3 text-xs text-indigo-900 animate-in fade-in duration-200">
          <div className="flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">SMS & WhatsApp Gateway Integration Ready</p>
              <p className="mt-0.5 text-indigo-700">
                The CRM data architecture is built and ready. In the future, connecting your SMS/WhatsApp API key will
                allow 1-click broadcast of University Spray Advisories and weather warnings directly to all growers in this list.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowBroadcastNotice(false)}
            className="text-xs font-bold text-indigo-700 hover:text-indigo-950 px-2 py-1 rounded-md hover:bg-indigo-100 transition-colors shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Inquiries</span>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.totalCount}</span>
            <span className="text-xs text-slate-400 font-medium">Growers</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Pipeline Value</span>
            <IndianRupee className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              ₹{stats.totalPipelineValue.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Converted to Khata</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.wonCount}</span>
            <span className="text-xs text-emerald-600 font-bold">({stats.conversionRate}%)</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Pending Leads</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              {stats.totalCount - stats.wonCount}
            </span>
            <span className="text-xs text-amber-600 font-medium">In Pipeline</span>
          </div>
        </div>
      </div>

      {/* Search, Filter & Tab Controls */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search & Village Filter */}
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by grower name, mobile, orchard or village..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:border-emerald-500 font-medium"
            />
          </div>

          <div className="w-28 sm:w-36 shrink-0">
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value as any)}
              className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium bg-white"
            >
              <option value="ALL">All Stages</option>
              {STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div className="w-32 sm:w-40 shrink-0">
            <select
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium bg-white"
            >
              <option value="ALL">All Villages</option>
              {villages.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* View Switcher Tabs: Kanban vs List vs Follow-ups */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('kanban')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'kanban'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pipeline</span>
            <span>Board</span>
          </button>

          <button
            onClick={() => setActiveTab('list')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'list'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List Table</span>
          </button>

          <button
            onClick={() => setActiveTab('followups')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'followups'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Follow-ups</span>
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'kanban' && (
        /* KANBAN BOARD VIEW */
        <div className="overflow-x-auto pb-4 pt-1">
          <div className="flex gap-4 min-w-[1050px]">
            {STAGES.map((col) => {
              const columnLeads = filteredLeads.filter((l) => l.stage === col.id);
              return (
                <div
                  key={col.id}
                  className="flex-1 bg-slate-100/80 border border-slate-200 rounded-2xl flex flex-col min-w-[240px] max-w-[320px] max-h-[75vh]"
                >
                  {/* Column Header */}
                  <div className={`p-3 border-b-2 bg-white rounded-t-2xl flex items-center justify-between ${col.color}`}>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-slate-900">{col.title}</span>
                      <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${col.badge}`}>
                        {columnLeads.length}
                      </span>
                    </div>
                  </div>

                  {/* Cards Container */}
                  <div className="p-2.5 flex-1 overflow-y-auto space-y-2.5">
                    {columnLeads.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400 font-medium">
                        No leads in this stage
                      </div>
                    ) : (
                      columnLeads.map((lead) => (
                        <LeadCard
                          key={lead.id}
                          lead={lead}
                          onSelect={handleOpenLead}
                          onStageChange={updateLeadStage}
                          onConvert={handleConvertLeadPrompt}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'list' && (
        /* LIST TABLE VIEW */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          {filteredLeads.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm font-medium">
              No grower leads match your current search and village filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Grower Name</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Village / Orchard</th>
                    <th className="py-3 px-4">Acreage & Crop</th>
                    <th className="py-3 px-4">Stage</th>
                    <th className="py-3 px-4 text-right">Potential Value</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                      onClick={() => handleOpenLead(lead)}
                    >
                      <td className="py-3 px-4 font-bold text-slate-900 text-sm">{lead.name}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">📞 +91 {lead.phone}</td>
                      <td className="py-3 px-4 text-slate-700">
                        <div className="font-semibold">{lead.village || 'Theog'}</div>
                        {lead.orchard_name && (
                          <div className="text-[11px] text-slate-400">{lead.orchard_name}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {lead.land_size_acres ? `${lead.land_size_acres} Ac` : '-'} • {lead.crop_type || 'Apple'}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                          {lead.stage}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        ₹{(lead.expected_value || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenLead(lead)}
                            className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px]"
                          >
                            Details
                          </button>
                          {lead.stage !== 'WON' && (
                            <button
                              onClick={() => handleConvertLeadPrompt(lead)}
                              className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px]"
                            >
                              Convert
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'followups' && (
        /* FOLLOW-UPS SCHEDULE TAB */
        <div className="space-y-3">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>Active Pipeline Follow-Up List ({followUpLeads.length})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Quickly dial or message growers currently evaluating spray bundles, fertilizer rates, or credit khata.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {followUpLeads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onSelect={handleOpenLead}
                onStageChange={updateLeadStage}
                onConvert={handleConvertLeadPrompt}
              />
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      {/* Create / Edit Lead Modal */}
      <LeadModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingLead(null);
        }}
        onSave={async (data) => {
          if (editingLead) {
            await updateLead(editingLead.id, data);
          } else {
            await createLead(data);
          }
        }}
        initialLead={editingLead}
      />

      {/* Lead Detail & Interaction Timeline Modal */}
      <LeadDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        lead={selectedLead}
        interactions={selectedLead ? interactions[selectedLead.id] || [] : []}
        onAddInteraction={addInteraction}
        onEditLead={handleEditLead}
        onConvertLead={handleConvertLeadPrompt}
      />

      {/* Convert to Khata Customer Modal */}
      <ConvertLeadModal
        isOpen={isConvertModalOpen}
        onClose={() => setIsConvertModalOpen(false)}
        lead={selectedLead}
        onConfirm={async (lead, overrides) => {
          await convertLeadToCustomer(lead, overrides);
        }}
      />

      {/* CSV / JSON Bulk Import Modal */}
      <LeadImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={importLeads}
      />
    </div>
  );
};
