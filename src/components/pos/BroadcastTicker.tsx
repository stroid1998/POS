import React, { useEffect, useState } from 'react';
import { useTenant } from '../../context/TenantContext';
import { broadcastService } from '../../services/broadcastService';
import { BroadcastMessage } from '../../types/broadcast';
import { AlertCircle, Info, Sparkles, X, ArrowRight, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const BroadcastTicker: React.FC = () => {
  const { tenant } = useTenant();
  const navigate = useNavigate();
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([]);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const list = broadcastService.getActiveForSector(tenant.sector);
    setBroadcasts(list);
  }, [tenant.sector]);

  const activeMessages = broadcasts.filter((b) => !dismissedIds.has(b.id));
  if (activeMessages.length === 0) return null;

  const current = activeMessages[0];

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => new Set(prev).add(id));
  };

  const getColors = () => {
    switch (current.severity) {
      case 'advisory':
        return 'bg-emerald-900 border-emerald-700 text-emerald-100';
      case 'warning':
        return 'bg-amber-900 border-amber-700 text-amber-100';
      case 'alert':
        return 'bg-rose-950 border-rose-800 text-rose-100';
      default:
        return 'bg-slate-900 border-slate-700 text-slate-100';
    }
  };

  const getIcon = () => {
    switch (current.severity) {
      case 'advisory':
        return <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'alert':
        return <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-sky-400 shrink-0" />;
    }
  };

  return (
    <div
      className={`px-4 py-2 border-b flex items-center justify-between text-xs transition-all shadow-xs ${getColors()}`}
    >
      <div className="flex items-center gap-2.5 min-w-0 pr-2">
        {getIcon()}
        <span className="font-bold shrink-0">{current.title}:</span>
        <span className="truncate opacity-90">{current.message}</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {current.action_label && current.action_url && (
          <button
            type="button"
            onClick={() => navigate(current.action_url!)}
            className="px-2 py-0.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>{current.action_label}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
        <button
          type="button"
          onClick={() => handleDismiss(current.id)}
          className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
          title="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
