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
  PieChart,
  BarChart3,
} from 'lucide-react';
import { cn } from '../lib/utils';

const STAGES: Array<{ id: LeadStage; title: string; color: string; badge: string }> = [
  { id: 'NEW', title: 'New Inquiries', color: 'border-blue-400', badge: 'bg-blue-100 text-blue-800' },
  { id: 'CONTACTED', title: 'Contacted', color: 'border-amber-400', badge: 'bg-amber-100 text-amber-800' },
  { id: 'QUALIFIED', title: 'Qualified Growers', color: 'border-purple-400', badge: 'bg-purple-100 text-purple-800' },
  { id: 'PROPOSAL', title: 'Spray Proposal', color: 'border-indigo-400', badge: 'bg-indigo-100 text-indigo-800' },
  { id: 'WON', title: 'Converted (Won)', color: 'border-emerald-500', badge: 'bg-emerald-100 text-emerald-800' },
  { id: 'LOST', title: 'Lost / Inactive', color: 'border-slate-300', badge: 'bg-slate-100 text-slate-700' },
];

const STAGE_CHART_CONFIG: Record<LeadStage, { label: string; stroke: string; colorClass: string }> = {
  NEW: { label: 'New Inquiry', stroke: '#3b82f6', colorClass: 'text-blue-600 bg-blue-50' },
  CONTACTED: { label: 'Contacted', stroke: '#f59e0b', colorClass: 'text-amber-600 bg-amber-50' },
  QUALIFIED: { label: 'Qualified', stroke: '#a855f7', colorClass: 'text-purple-600 bg-purple-50' },
  PROPOSAL: { label: 'Proposal', stroke: '#6366f1', colorClass: 'text-indigo-600 bg-indigo-50' },
  WON: { label: 'Won (Khata)', stroke: '#10b981', colorClass: 'text-emerald-600 bg-emerald-50' },
  LOST: { label: 'Lost', stroke: '#94a3b8', colorClass: 'text-slate-500 bg-slate-50' },
};

// Responsive SVG Lead Stage Donut Chart
const CrmStageDonutChart: React.FC<{
  stageCounts: Record<LeadStage, number>;
  total: number;
}> = ({ stageCounts, total }) => {
  const [hoveredStage, setHoveredStage] = useState<LeadStage | null>(null);

  if (total === 0) {
    return (
      <div className="h-44 flex flex-col items-center justify-center text-xs text-slate-400 border border-dashed rounded-xl bg-slate-50/50">
        <Users className="w-8 h-8 text-slate-300 mb-1" />
        No leads recorded yet
      </div>
    );
  }

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const stagesList: LeadStage[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST'];

  let accumulatedPercent = 0;
  const slices = stagesList.map((stage) => {
    const count = stageCounts[stage] || 0;
    const percent = count / total;
    const strokeDasharray = `${percent * circumference} ${circumference}`;
    const strokeDashoffset = -(accumulatedPercent * circumference);
    accumulatedPercent += percent;

    return {
      stage,
      count,
      percent,
      strokeDasharray,
      strokeDashoffset,
      ...STAGE_CHART_CONFIG[stage],
    };
  });

  const activeSlice = hoveredStage ? slices.find((s) => s.stage === hoveredStage) : null;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg viewBox="0 0 140 140" className="w-full h-full transform -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="transparent"
            stroke="#f1f5f9"
            strokeWidth="16"
          />
          {slices.map((slice) =>
            slice.count > 0 ? (
              <circle
                key={slice.stage}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={slice.stroke}
                strokeWidth={hoveredStage === slice.stage ? '20' : '16'}
                strokeDasharray={slice.strokeDasharray}
                strokeDashoffset={slice.strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setHoveredStage(slice.stage)}
                onMouseLeave={() => setHoveredStage(null)}
              />
            ) : null
          )}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          {activeSlice ? (
            <div className="animate-in fade-in duration-150 px-1">
              <span className="text-lg font-black text-slate-900 leading-none block">
                {activeSlice.count}
              </span>
              <span className="text-[10px] font-bold text-slate-500 truncate block max-w-[80px]">
                {activeSlice.label}
              </span>
              <span className="text-[9px] font-mono text-emerald-600 font-bold block">
                {Math.round(activeSlice.percent * 100)}%
              </span>
            </div>
          ) : (
            <div>
              <span className="text-xl font-black text-slate-900 tracking-tight block">
                {total}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mt-0.5">
                Growers
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 w-full text-xs">
        {slices.map((slice) => {
          const pct = Math.round(slice.percent * 100);
          const isHovered = hoveredStage === slice.stage;

          return (
            <div
              key={slice.stage}
              onMouseEnter={() => setHoveredStage(slice.stage)}
              onMouseLeave={() => setHoveredStage(null)}
              className={cn(
                'p-1.5 rounded-lg border flex flex-col justify-between transition-colors cursor-pointer',
                isHovered ? 'bg-slate-100 border-slate-300' : 'bg-slate-50/70 border-slate-200'
              )}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: slice.stroke }} />
                <span className="text-[10px] font-semibold text-slate-700 truncate">{slice.label}</span>
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-[11px] font-black text-slate-800">{slice.count}</span>
                <span className="text-[9px] font-mono font-bold text-slate-400">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
      {/* Delete Inquiry Reason Modal */}
      {leadToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLeadToDelete(null)}
        >
          <div
            className="bg-white w-full max-w-sm rounded-2xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-slate-900">Delete Inquiry</h3>
            <p className="text-xs text-slate-600">
              Please enter a reason for deleting <span className="font-bold">{leadToDelete.farmer_name}</span>'s inquiry:
            </p>
            <textarea
              rows={3}
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Reason for deletion (required)..."
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLeadToDelete(null)}
                className="flex-1 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!deleteReason.trim()}
                onClick={async () => {
                  if (!deleteReason.trim()) return;
                  await updateLead(leadToDelete.id, {
                    stage: 'LOST',
                    notes: `[DELETED: ${deleteReason.trim()}] ${leadToDelete.notes || ''}`.trim(),
                  });
                  setLeadToDelete(null);
                  setDeleteReason('');
                }}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-40"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Responsive SVG Pipeline Value Bar Graph
const CrmValueBarGraph: React.FC<{
  stageValues: Record<LeadStage, number>;
  totalValue: number;
}> = ({ stageValues, totalValue }) => {
  const [hoveredStage, setHoveredStage] = useState<LeadStage | null>(null);

  const activeStages: Array<{ id: LeadStage; label: string; stroke: string }> = [
    { id: 'NEW', label: 'New', stroke: '#3b82f6' },
    { id: 'CONTACTED', label: 'Contacted', stroke: '#f59e0b' },
    { id: 'QUALIFIED', label: 'Qualified', stroke: '#a855f7' },
    { id: 'PROPOSAL', label: 'Proposal', stroke: '#6366f1' },
    { id: 'WON', label: 'Won', stroke: '#10b981' },
  ];

  if (totalValue <= 0) {
    return (
      <div className="h-44 flex flex-col items-center justify-center text-xs text-slate-400 border border-dashed rounded-xl bg-slate-50/50">
        <IndianRupee className="w-8 h-8 text-slate-300 mb-1" />
        No expected deal values set in pipeline yet
      </div>
    );
  }

  const values = activeStages.map((s) => stageValues[s.id] || 0);
  const maxVal = Math.max(...values, 10000);
  const chartHeight = 110;
  const chartWidth = 420;
  const barWidth = 32;
  const spacing = chartWidth / activeStages.length;

  return (
    <div className="space-y-2 w-full">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 35}`} className="w-full h-36 min-w-[340px]">
          {/* Subtle grid lines */}
          <line x1="0" y1="20" x2={chartWidth} y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="0" y1={chartHeight / 2 + 10} x2={chartWidth} y2={chartHeight / 2 + 10} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="0" y1={chartHeight} x2={chartWidth} y2={chartHeight} stroke="#e2e8f0" strokeWidth="1" />

          {activeStages.map((stage, idx) => {
            const val = stageValues[stage.id] || 0;
            const barHeight = maxVal > 0 ? (val / maxVal) * (chartHeight - 25) : 0;
            const x = idx * spacing + (spacing - barWidth) / 2;
            const y = chartHeight - barHeight;
            const isHovered = hoveredStage === stage.id;

            return (
              <g
                key={stage.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredStage(stage.id)}
                onMouseLeave={() => setHoveredStage(null)}
              >
                {/* Value on top of bar */}
                {val > 0 && (
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    className="text-[10px] font-black font-mono fill-slate-700"
                  >
                    {val >= 100000 ? `₹${(val / 100000).toFixed(1)}L` : `₹${Math.round(val / 1000)}k`}
                  </text>
                )}

                {/* The Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barHeight, 3)}
                  rx="5"
                  fill={stage.stroke}
                  opacity={isHovered ? 1 : 0.85}
                  className="transition-all duration-200"
                />

                {/* Stage Label */}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 16}
                  textAnchor="middle"
                  className={cn(
                    'text-[11px] font-semibold',
                    isHovered ? 'fill-slate-900 font-bold' : 'fill-slate-500'
                  )}
                >
                  {stage.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 text-slate-500">
        <span>Active Deal Value: <strong className="text-slate-800 font-mono">₹{totalValue.toLocaleString('en-IN')}</strong></span>
        <span>Stage Pipeline Projections</span>
      </div>
      {/* Delete Inquiry Reason Modal */}
      {leadToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLeadToDelete(null)}
        >
          <div
            className="bg-white w-full max-w-sm rounded-2xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-slate-900">Delete Inquiry</h3>
            <p className="text-xs text-slate-600">
              Please enter a reason for deleting <span className="font-bold">{leadToDelete.farmer_name}</span>'s inquiry:
            </p>
            <textarea
              rows={3}
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Reason for deletion (required)..."
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLeadToDelete(null)}
                className="flex-1 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!deleteReason.trim()}
                onClick={async () => {
                  if (!deleteReason.trim()) return;
                  await updateLead(leadToDelete.id, {
                    stage: 'LOST',
                    notes: `[DELETED: ${deleteReason.trim()}] ${leadToDelete.notes || ''}`.trim(),
                  });
                  setLeadToDelete(null);
                  setDeleteReason('');
                }}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-40"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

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
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({ NEW: true });
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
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

  // Stage distribution counts for Donut Chart
  const stageCounts = useMemo(() => {
    const counts: Record<LeadStage, number> = {
      NEW: 0,
      CONTACTED: 0,
      QUALIFIED: 0,
      PROPOSAL: 0,
      WON: 0,
      LOST: 0,
    };
    leads.forEach((l) => {
      if (counts[l.stage] !== undefined) {
        counts[l.stage]++;
      }
    });
    return counts;
  }, [leads]);

  // Stage value sums for Bar Graph
  const stageValues = useMemo(() => {
    const values: Record<LeadStage, number> = {
      NEW: 0,
      CONTACTED: 0,
      QUALIFIED: 0,
      PROPOSAL: 0,
      WON: 0,
      LOST: 0,
    };
    leads.forEach((l) => {
      if (values[l.stage] !== undefined) {
        values[l.stage] += l.expected_value || 0;
      }
    });
    return values;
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

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'analytics'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PieChart className="w-3.5 h-3.5 text-purple-600" />
            <span className="hidden sm:inline">Pipeline</span>
            <span>Analytics</span>
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'kanban' && (
        <>
          {/* MOBILE VIEW: Collapsible Stage Dropdowns (Scrollable Vertically) */}
          <div className="md:hidden space-y-2.5 pb-6">
            {STAGES.map((col) => {
              const columnLeads = filteredLeads.filter((l) => l.stage === col.id);
              const isExpanded = !!expandedStages[col.id];
              return (
                <div key={col.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setExpandedStages((prev) => ({ ...prev, [col.id]: !prev[col.id] }))}
                    className={`w-full p-3.5 flex items-center justify-between border-b-2 ${col.color} cursor-pointer`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{col.title}</span>
                      <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${col.badge}`}>
                        {columnLeads.length}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-500">{isExpanded ? '▲' : '▼'}</span>
                  </button>
                  {isExpanded && (
                    <div className="p-2.5 space-y-2.5 bg-slate-50/70">
                      {columnLeads.length === 0 ? (
                        <div className="py-5 text-center text-xs text-slate-400">No leads in this stage</div>
                      ) : (
                        columnLeads.map((lead) => (
                          <div key={lead.id} className="space-y-1.5">
                            <LeadCard
                              lead={lead}
                              onSelect={handleOpenLead}
                              onStageChange={updateLeadStage}
                            />
                            <div className="flex items-center justify-between gap-2 px-1">
                              <select
                                value={lead.stage}
                                onChange={(e) => updateLeadStage(lead.id, e.target.value as LeadStage)}
                                className="flex-1 text-[11px] font-semibold rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700"
                              >
                                {STAGES.map((s) => (
                                  <option key={s.id} value={s.id}>Move to: {s.title}</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  setLeadToDelete(lead);
                                  setDeleteReason('');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-[11px] font-bold hover:bg-red-100"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* DESKTOP VIEW: KANBAN BOARD */}
          <div className="hidden md:block overflow-x-auto pb-4 pt-1">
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
        </>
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
        </>
      )}

      {activeTab === 'analytics' && (
        /* DEDICATED PIPELINE & DEAL ANALYTICS TAB */
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-600" />
                <span>Grower CRM & Sales Pipeline Intelligence</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Comprehensive seasonal demand distribution, stage conversions, and projected agrochemical value.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                ₹{stats.totalPipelineValue.toLocaleString('en-IN')} Active Pipeline
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Stage Donut Chart (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
                <div>
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <PieChart className="w-3.5 h-3.5 text-purple-600" />
                    Grower Pipeline Distribution
                  </h4>
                  <p className="text-[11px] text-slate-400">Proportion of inquiries by stage</p>
                </div>
                <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-mono">
                  {leads.length} Prospects
                </span>
              </div>
              <CrmStageDonutChart stageCounts={stageCounts} total={leads.length} />
            </div>

            {/* Value Bar Graph (7 Cols) */}
            <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
                <div>
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
                    Expected Deal Value by Stage
                  </h4>
                  <p className="text-[11px] text-slate-400">Projected seasonal revenue across inquiry pipeline</p>
                </div>
                <span className="text-xs font-black font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  ₹{stats.totalPipelineValue.toLocaleString('en-IN')}
                </span>
              </div>
              <CrmValueBarGraph stageValues={stageValues} totalValue={stats.totalPipelineValue} />
            </div>
          </div>
          </div>
        </>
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
      {/* Delete Inquiry Reason Modal */}
      {leadToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLeadToDelete(null)}
        >
          <div
            className="bg-white w-full max-w-sm rounded-2xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-slate-900">Delete Inquiry</h3>
            <p className="text-xs text-slate-600">
              Please enter a reason for deleting <span className="font-bold">{leadToDelete.farmer_name}</span>'s inquiry:
            </p>
            <textarea
              rows={3}
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Reason for deletion (required)..."
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLeadToDelete(null)}
                className="flex-1 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!deleteReason.trim()}
                onClick={async () => {
                  if (!deleteReason.trim()) return;
                  await updateLead(leadToDelete.id, {
                    stage: 'LOST',
                    notes: `[DELETED: ${deleteReason.trim()}] ${leadToDelete.notes || ''}`.trim(),
                  });
                  setLeadToDelete(null);
                  setDeleteReason('');
                }}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-40"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
