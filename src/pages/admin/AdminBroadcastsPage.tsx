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
import { useAdminTheme } from '../../context/AdminThemeContext';
import { cn } from '../../lib/utils';

export const AdminBroadcastsPage: React.FC = () => {
  const { isDark } = useAdminTheme();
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
    <div
      className={cn(
        'p-4 sm:p-6 lg:p-8 space-y-6 min-h-screen transition-colors duration-200',
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      )}
    >
      {/* Header */}
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b transition-colors',
          isDark ? 'border-slate-800' : 'border-slate-200'
        )}
      >
        <div>
          <h1 className={cn('text-2xl font-black tracking-tight flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
            Merchant Broadcasts & Announcements
            <span className="text-xs bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full">
              LIVE TICKER
            </span>
          </h1>
          <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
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
          <div
            className={cn(
              'p-12 text-center border rounded-3xl space-y-2 transition-colors',
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
            )}
          >
            <Radio className={cn('w-10 h-10 mx-auto', isDark ? 'text-slate-600' : 'text-slate-400')} />
            <p className={cn('text-sm font-bold', isDark ? 'text-slate-300' : 'text-slate-800')}>No broadcast announcements published yet</p>
            <p className={cn('text-xs', isDark ? 'text-slate-500' : 'text-slate-500')}>
              Create an announcement to show on active POS counter screens across all retail shops.
            </p>
          </div>
        ) : (
          broadcasts.map((b) => (
            <div
              key={b.id}
              className={cn(
                'p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4',
                b.is_active
                  ? isDark
                    ? 'bg-slate-900 border-slate-700/80'
                    : 'bg-white border-slate-200 shadow-xs'
                  : isDark
                  ? 'bg-slate-950/60 border-slate-800/60 opacity-60'
                  : 'bg-slate-100 border-slate-200 opacity-60'
              )}
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {getSeverityBadge(b.severity)}
                  <span
                    className={cn(
                      'text-[10px] font-mono px-2 py-0.5 rounded capitalize font-medium',
                      isDark ? 'text-slate-400 bg-slate-800' : 'text-slate-600 bg-slate-100 border border-slate-200'
                    )}
                  >
                    Sector: {b.target_sector}
                  </span>
                  <span className={cn('text-[10px] font-mono', isDark ? 'text-slate-500' : 'text-slate-400')}>
                    {new Date(b.created_at).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <h3 className={cn('font-bold text-sm', isDark ? 'text-white' : 'text-slate-900')}>{b.title}</h3>
                <p className={cn('text-xs leading-relaxed', isDark ? 'text-slate-300' : 'text-slate-600')}>{b.message}</p>
                {b.action_label && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                    Action Button: &quot;{b.action_label}&quot; → {b.action_url || 'None'}
                  </p>
                )}
              </div>

              <div
                className={cn(
                  'flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0',
                  isDark ? 'border-slate-800' : 'border-slate-200'
                )}
              >
                <button
                  type="button"
                  onClick={() => handleToggle(b.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5',
                    b.is_active
                      ? isDark
                        ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                      : isDark
                      ? 'bg-slate-800 text-slate-400 hover:text-white'
                      : 'bg-slate-200 text-slate-600 hover:text-slate-900'
                  )}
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
                  className={cn(
                    'p-2 rounded-xl transition-colors cursor-pointer',
                    isDark
                      ? 'text-slate-400 hover:text-rose-400 hover:bg-rose-950/30'
                      : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                  )}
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
          <div
            className={cn(
              'w-full max-w-xl border rounded-3xl p-6 shadow-2xl space-y-4 transition-colors',
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            )}
          >
            <div
              className={cn(
                'flex items-center justify-between pb-3 border-b',
                isDark ? 'border-slate-800' : 'border-slate-200'
              )}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center">
                  <Send className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className={cn('text-base font-black', isDark ? 'text-white' : 'text-slate-900')}>Create Broadcast Notice</h2>
                  <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>Instantly appears on merchant POS ticker ribbons</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors',
                  isDark ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900'
                )}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>Headline / Title *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. 🍎 HP Agriculture Department Spray Advisory"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={cn(
                    'text-xs',
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  )}
                />
              </div>

              <div className="space-y-1">
                <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>Message Body *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Pink bud spray schedule released by Dr. YS Parmar University. High humidity predicted..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={cn(
                    'w-full rounded-xl p-3 text-xs focus:outline-hidden focus:border-amber-400',
                    isDark
                      ? 'bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500'
                      : 'bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400'
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>Target Sector</label>
                  <select
                    value={targetSector}
                    onChange={(e) => setTargetSector(e.target.value as any)}
                    className={cn(
                      'w-full rounded-xl px-3 py-2 text-xs capitalize focus:outline-hidden',
                      isDark
                        ? 'bg-slate-800 border border-slate-700 text-white'
                        : 'bg-slate-50 border border-slate-300 text-slate-900'
                    )}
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
                  <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>Notice Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as any)}
                    className={cn(
                      'w-full rounded-xl px-3 py-2 text-xs focus:outline-hidden',
                      isDark
                        ? 'bg-slate-800 border border-slate-700 text-white'
                        : 'bg-slate-50 border border-slate-300 text-slate-900'
                    )}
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
                  <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>Action Button Label (Optional)</label>
                  <Input
                    type="text"
                    placeholder="e.g. Open Advisory"
                    value={actionLabel}
                    onChange={(e) => setActionLabel(e.target.value)}
                    className={cn(
                      'text-xs',
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    )}
                  />
                </div>

                <div className="space-y-1">
                  <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>Action Route / URL</label>
                  <Input
                    type="text"
                    placeholder="e.g. /pos"
                    value={actionUrl}
                    onChange={(e) => setActionUrl(e.target.value)}
                    className={cn(
                      'text-xs font-mono',
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    )}
                  />
                </div>
              </div>

              <div
                className={cn(
                  'pt-2 border-t flex justify-end gap-2',
                  isDark ? 'border-slate-800' : 'border-slate-200'
                )}
              >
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
