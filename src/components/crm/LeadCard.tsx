import React from 'react';
import { Lead, LeadStage } from '../../types/database';
import { Phone, MessageSquare, MapPin, Trees, IndianRupee, ArrowRight, UserCheck } from 'lucide-react';

interface LeadCardProps {
  lead: Lead;
  onSelect: (lead: Lead) => void;
  onStageChange: (id: string, stage: LeadStage) => void;
  onConvert?: (lead: Lead) => void;
}

const STAGE_CONFIG: Record<
  LeadStage,
  { label: string; bg: string; text: string; border: string; next?: LeadStage }
> = {
  NEW: { label: 'New Lead', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', next: 'CONTACTED' },
  CONTACTED: { label: 'Contacted', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', next: 'QUALIFIED' },
  QUALIFIED: { label: 'Qualified', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', next: 'PROPOSAL' },
  PROPOSAL: { label: 'Spray Proposal', bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', next: 'WON' },
  WON: { label: 'Converted (Won)', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  LOST: { label: 'Archived (Lost)', bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-300' },
};

export const LeadCard: React.FC<LeadCardProps> = ({ lead, onSelect, onStageChange, onConvert }) => {
  const stageInfo = STAGE_CONFIG[lead.stage] || STAGE_CONFIG.NEW;
  const cleanPhone = lead.phone.replace(/[^0-9]/g, '');

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all p-3.5 flex flex-col gap-2.5">
      {/* Top Header: Name & Stage Badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onSelect(lead)}>
          <h4 className="font-bold text-slate-900 text-sm sm:text-base leading-tight truncate hover:text-emerald-600 transition-colors">
            {lead.name}
          </h4>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{lead.village || 'Theog Valley'}</span>
            {lead.crop_type && (
              <>
                <span>•</span>
                <span className="font-medium text-slate-600">{lead.crop_type}</span>
              </>
            )}
          </div>
        </div>

        {/* Stage Badge */}
        <span
          className={`px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${stageInfo.bg} ${stageInfo.text} ${stageInfo.border}`}
        >
          {stageInfo.label}
        </span>
      </div>

      {/* Orchard & Potential Metrics */}
      <div className="flex items-center justify-between text-xs py-1 px-2 bg-slate-50 rounded-lg border border-slate-100">
        <div className="flex items-center gap-1.5 text-slate-600">
          <Trees className="w-3.5 h-3.5 text-emerald-600" />
          <span>{lead.land_size_acres ? `${lead.land_size_acres} Acres` : 'Orchard'}</span>
        </div>
        <div className="flex items-center gap-1 font-bold text-slate-900">
          <IndianRupee className="w-3 h-3 text-slate-500" />
          <span>{(lead.expected_value || 0).toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Action Buttons: Phone, WhatsApp, Fast Progress, or Convert */}
      <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-1">
          {/* Direct Phone Call */}
          <a
            href={`tel:${cleanPhone}`}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-300 text-slate-700 hover:text-emerald-700 transition-colors"
            title="Call Farmer"
          >
            <Phone className="w-3.5 h-3.5" />
          </a>

          {/* WhatsApp Direct Chat */}
          <a
            href={`https://wa.me/91${cleanPhone}?text=Namaste%20${encodeURIComponent(
              lead.name
            )}%20ji,%20Kanwar%20Enterprises%20Theog%20se.`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-300 text-slate-700 hover:text-emerald-700 transition-colors"
            title="Chat on WhatsApp"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
          </a>
        </div>

        {/* Stage Advancement or Customer Conversion */}
        <div className="flex items-center gap-1">
          {stageInfo.next && (
            <button
              onClick={() => onStageChange(lead.id, stageInfo.next!)}
              className="text-[11px] font-semibold flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-slate-700 transition-colors"
            >
              <span>{STAGE_CONFIG[stageInfo.next].label}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}

          {lead.stage !== 'WON' && onConvert && (
            <button
              onClick={() => onConvert(lead)}
              className="text-[11px] font-bold flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
              title="Convert to Customer Khata"
            >
              <UserCheck className="w-3 h-3" />
              <span>Convert</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
