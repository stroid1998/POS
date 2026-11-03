import React, { useState } from 'react';
import {
  Radio,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Send,
} from 'lucide-react';
import { broadcastService } from '../../services/broadcastService';
import { BroadcastMessage, BroadcastSeverity } from '../../types/broadcast';
import { TenantSector } from '../../types/tenant';
import { SECTOR_TEMPLATES } from '../../config/sectorTemplates';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const AdminBroadcastsPage: React.FC = () => {
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>(() => broadcastService.getAll());
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<BroadcastSeverity>('info');
  const [targetSector, setTargetSector] = useState<'ALL' | TenantSector>('ALL');
  const [actionLabel, setActionLabel] = useState('');
  const [actionUrl, setActionUrl] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    broadcastService.create({
      title,
      message,
      severity,
      target_sector: targetSector,
      action_label: actionLabel,
      action_url: actionUrl,
    });

    setBroadcasts(broadcastService.getAll());
    setTitle('');
    setMessage('');
    setActionLabel('');
    setActionUrl('');
    setIsCreateOpen(false);
  };

  const handleToggle = (id: string) => {
    broadcastService.toggleActive(id);
    setBroadcasts(broadcastService.getAll());
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this broadcast announcement?')) {
      broadcastService.delete(id);
      setBroadcasts(broadcastService.getAll());
    }
  };

  const getSeverityBadge = (s: BroadcastSeverity) => {
    switch (s) {
      case 'advisory':
        return <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">Agri / Crop Advisory</span>;
      case 'warning':
        return <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">Warning Notice</span>;
      case 'alert':
        return <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded-full font-bold">Critical Alert</span>;
      default:
        return <span className="text-[10px] bg-sky-500/20 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded-full font-bold">General Platform Info</span>;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            Merchant Broadcasts & Announcements
            <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full">
              LIVE TICKER
            </span>
          </h1>
          <p className="text-xs text-slate-400">
            Publish instant news, government agricultural spray advisories, and maintenance alerts to client store POS screens
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsCreateOpen(true)}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 border-transparent shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>New Broadcast Notice</span>
        </Button>
      </div>

      {/* Broadcasts List */}
      <div className="space-y-3">
        {broadcasts.length === 0 ? (
          <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl space-y-2">
            <Radio className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-bold text-slate-300">No broadcast announcements published yet</p>
            <p className="text-xs text-slate-500">
              Create an announcement to show on active POS counter screens across all retail shops.
            </p>
          </div>
        ) : (
          broadcasts.map((b) => (
            <div
              key={b.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                b.is_active
                  ? 'bg-slate-900 border-slate-700/80'
                  : 'bg-slate-950/60 border-slate-800/60 opacity-60'
              }`}
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {getSeverityBadge(b.severity)}
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded capitalize">
                    Sector: {b.target_sector}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(b.created_at).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <h3 className="font-bold text-white text-sm">{b.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{b.message}</p>
                {b.action_label && (
                  <p className="text-[11px] text-amber-400 font-semibold">
                    Action Button: &quot;{b.action_label}&quot; → {b.action_url || 'None'}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
                <button
                  type="button"
                  onClick={() => handleToggle(b.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    b.is_active
                      ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                  title={b.is_active ? 'Active on all terminals (Click to Pause)' : 'Paused (Click to Resume)'}
                >
                  {b.is_active ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Live on POS</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Paused</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(b.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                  title="Delete notice"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Broadcast Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Send className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-base font-black text-white">Create Broadcast Notice</h2>
                  <p className="text-xs text-slate-400">Instantly appears on merchant POS ticker ribbons</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Headline / Title *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. 🍎 HP Agriculture Department Spray Advisory"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Message Body *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Pink bud spray schedule released by Dr. YS Parmar University. High humidity predicted..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Target Sector</label>
                  <select
                    value={targetSector}
                    onChange={(e) => setTargetSector(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white capitalize focus:outline-hidden"
                  >
                    <option value="ALL">All Client Stores</option>
                    {Object.keys(SECTOR_TEMPLATES).map((sec) => (
                      <option key={sec} value={sec}>
                        {sec} stores only
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Notice Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden"
                  >
                    <option value="info">General Info (Blue)</option>
                    <option value="advisory">Agri / Crop Advisory (Green)</option>
                    <option value="warning">Warning / Weather (Amber)</option>
                    <option value="alert">Critical / Outage (Red)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Action Button Label (Optional)</label>
                  <Input
                    type="text"
                    placeholder="e.g. Open Advisory"
                    value={actionLabel}
                    onChange={(e) => setActionLabel(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Action Route / URL</label>
                  <Input
                    type="text"
                    placeholder="e.g. /pos"
                    value={actionUrl}
                    onChange={(e) => setActionUrl(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-white text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex justify-end gap-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
                >
                  Publish Notice Now
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
