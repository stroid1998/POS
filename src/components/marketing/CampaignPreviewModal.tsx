import React, { useState } from 'react';
import { CampaignTemplate } from '../../services/marketingService';
import { X, Smartphone, Copy, Check, Send, Sparkles } from 'lucide-react';

interface CampaignPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: CampaignTemplate | null;
}

export const CampaignPreviewModal: React.FC<CampaignPreviewModalProps> = ({
  isOpen,
  onClose,
  campaign,
}) => {
  const [copied, setCopied] = useState(false);
  const [showGatewayInfo, setShowGatewayInfo] = useState(false);

  if (!isOpen || !campaign) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(campaign.message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-600/30 text-emerald-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Campaign Message Preview</h3>
              <p className="text-xs text-slate-400">
                {campaign.channel === 'WHATSAPP' ? 'WhatsApp Advisory' : 'SMS Text Alert'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Target Audience Badge */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-600">Target Audience:</span>
            <span className="px-2.5 py-0.5 rounded-full font-bold bg-purple-50 border border-purple-200 text-purple-700">
              {campaign.target_audience.replace(/_/g, ' ')}
            </span>
          </div>

          {/* Smartphone Simulator */}
          <div className="bg-slate-900 rounded-3xl p-3 shadow-xl border-4 border-slate-800 max-w-[320px] mx-auto">
            {/* Phone Screen Bar */}
            <div className="h-4 flex items-center justify-between px-3 text-[10px] text-slate-400 mb-2 font-mono">
              <span>9:41</span>
              <span>📶 5G 🔋</span>
            </div>

            {/* Simulated Chat App Bar */}
            <div className="bg-slate-800 text-white px-3 py-2 rounded-t-xl flex items-center gap-2 border-b border-slate-700">
              <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                KE
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold leading-tight truncate">Kanwar Enterprises</p>
                <p className="text-[10px] text-emerald-400 leading-tight">Verified Business</p>
              </div>
            </div>

            {/* Message Bubble Container */}
            <div
              className={`p-3 rounded-b-xl min-h-[160px] flex flex-col justify-end ${
                campaign.channel === 'WHATSAPP' ? 'bg-[#efeae2]' : 'bg-slate-100'
              }`}
            >
              <div
                className={`p-3 rounded-2xl text-xs leading-relaxed shadow-xs max-w-[90%] self-start ${
                  campaign.channel === 'WHATSAPP'
                    ? 'bg-[#dcf8c6] text-slate-900 rounded-tl-xs'
                    : 'bg-white text-slate-900 rounded-tl-xs border border-slate-200'
                }`}
              >
                <p className="whitespace-pre-wrap font-medium">{campaign.message}</p>
                <span className="text-[10px] text-slate-400 block text-right mt-1">10:30 AM ✓✓</span>
              </div>
            </div>
          </div>

          {/* Gateway Status Info */}
          {showGatewayInfo && (
            <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900 space-y-1 animate-in fade-in duration-150">
              <div className="flex items-center gap-1.5 font-bold">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>API Gateway Integration Architecture</span>
              </div>
              <p className="text-indigo-800 leading-relaxed">
                External messaging gateways (e.g. Gupshup, Twilio, or MSG91) are designed to be connected in
                Settings via Supabase Edge Functions. Once connected, 1-click broadcast sends this alert to all{' '}
                {campaign.estimated_reach || 400}+ growers.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setShowGatewayInfo(!showGatewayInfo)}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline flex items-center gap-1"
          >
            <span>Gateway Status</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const cleanMsg = encodeURIComponent(campaign.message);
                window.open(`https://wa.me/?text=${cleanMsg}`, '_blank');
              }}
              className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Share WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
