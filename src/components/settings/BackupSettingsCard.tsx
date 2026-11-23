import React, { useState, useEffect } from 'react';
import {
  Database,
  Download,
  Upload,
  Calendar,
  Clock,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileJson,
  ShieldCheck,
} from 'lucide-react';
import { backupService, AutoBackupConfig, DEFAULT_AUTO_BACKUP_CONFIG } from '../../services/backupService';
import { db } from '../../lib/db';
import { Button } from '../ui/Button';
import { playBeep, triggerHaptic } from '../../lib/sound';

export const BackupSettingsCard: React.FC = () => {
  const [config, setConfig] = useState<AutoBackupConfig>(DEFAULT_AUTO_BACKUP_CONFIG);
  const [isExporting, setIsExporting] = useState(false);
  const [isWiping, setIsWiping] = useState(false);

  const handleClearLocalData = async () => {
    if (!window.confirm('Are you sure you want to completely wipe all locally cached data from this browser? This will delete the IndexedDB database, clear local storage, and reset the app completely.')) {
      return;
    }

    try {
      setIsWiping(true);
      await db.delete();
      localStorage.clear();
      sessionStorage.clear();
      
      // Clear all Service Worker caches if supported
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
      }
      
      setStatusMessage({
        type: 'success',
        text: 'Local device storage and offline caches wiped successfully! Reloading...',
      });
      setTimeout(() => {
        window.location.href = '/';
      }, 1000);
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: `Failed to clear local database: ${err.message}`,
      });
    } finally {
      setIsWiping(false);
    }
  };
  const [isRestoring, setIsRestoring] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [lastBackupTime, setLastBackupTime] = useState<string | null>(null);

  useEffect(() => {
    setConfig(backupService.getConfig());
    const last = localStorage.getItem('kanwar_pos_last_backup_time');
    setLastBackupTime(last);
  }, []);

  const handleSaveConfig = (updates: Partial<AutoBackupConfig>) => {
    const updated = backupService.saveConfig(updates);
    setConfig(updated);
    setStatusMessage({ type: 'success', text: 'Backup preferences saved successfully.' });
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleManualBackup = async () => {
    setIsExporting(true);
    setStatusMessage(null);
    try {
      const archive = await backupService.exportAndDownloadBackup('MANUAL_EXPORT');
      playBeep(2200, 150);
      triggerHaptic(80);
      const timeStr = new Date().toISOString();
      setLastBackupTime(timeStr);
      setStatusMessage({
        type: 'success',
        text: `Full snapshot created and downloaded! (${archive.metadata.totalRecords} records across ${
          Object.keys(archive.metadata.tables).length
        } tables).`,
      });
    } catch (err: any) {
      console.error(err);
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to generate database backup.' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      setIsRestoring(true);
      setStatusMessage(null);
      try {
        const text = event.target?.result as string;
        const archive = JSON.parse(text);
        const result = await backupService.restoreFromArchive(archive);
        playBeep(2400, 200);
        triggerHaptic(100);
        setStatusMessage({
          type: 'success',
          text: `Backup successfully restored! Restored ${result.restoredRecords} records into local storage.`,
        });
      } catch (err: any) {
        console.error(err);
        setStatusMessage({
          type: 'error',
          text: `Restore failed: ${err?.message || 'Invalid or corrupted JSON backup archive.'}`,
        });
      } finally {
        setIsRestoring(false);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0e525b] flex items-center justify-center shrink-0">
            <Database className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Database Backup &amp; Disaster Recovery</h3>
            <p className="text-xs text-slate-500">
              Automated offline IndexedDB snapshots, nightly triggers, and cloud synchronization
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Append-Only Safe
          </span>
        </div>
      </div>

      {/* Status banner */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 transition-all animate-in fade-in ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span className="font-semibold">{statusMessage.text}</span>
        </div>
      )}

      {/* Quick Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Immediate Manual Export */}
        <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-3 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Download className="w-4 h-4 text-[#0e525b]" />
              <span>Export Full Database Snapshot</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Creates a point-in-time JSON dump containing your catalog, customer Khata, orders, sync queues, and orchard spray schedules.
            </p>
            {lastBackupTime && (
              <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1 pt-1">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>Last Snapshot: {new Date(lastBackupTime).toLocaleString('en-IN')}</span>
              </p>
            )}
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={handleManualBackup}
            disabled={isExporting}
            className="w-full font-bold shadow-sm justify-center gap-2 cursor-pointer mt-2"
          >
            {isExporting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Generating Snapshot...</span>
              </>
            ) : (
              <>
                <FileJson className="w-4 h-4" />
                <span>Download Local Backup</span>
              </>
            )}
          </Button>
        </div>

        {/* Card 2: Restore from Snapshot */}
        <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-3 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Upload className="w-4 h-4 text-emerald-700" />
              <span>Restore Database from File</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Import a verified backup archive to restore or migrate data to this terminal. Safe, non-destructive upserts preserve referential integrity.
            </p>
          </div>
          <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer transition-colors shadow-2xs mt-2">
            {isRestoring ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                <span>Restoring Records...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 text-emerald-700" />
                <span>Select .JSON Backup File</span>
              </>
            )}
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleFileUpload}
              disabled={isRestoring}
            />
          </label>
        </div>

        {/* Card 3: Clear Local Cache */}
        <div className="p-4 rounded-xl border border-red-200/80 bg-red-50/30 space-y-3 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-red-900 font-bold text-sm">
              <RefreshCw className="w-4 h-4 text-red-700" />
              <span>Wipe Local Device Storage</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Clears the IndexedDB cache (products, customers, offline orders) on this browser to start fresh or remove old demo items.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearLocalData}
            disabled={isWiping}
            className="w-full bg-white hover:bg-red-50 text-red-700 border-red-300 text-xs font-bold mt-2"
          >
            {isWiping ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-red-600 mr-2" />
                <span>Clearing Local Data...</span>
              </>
            ) : (
              <span>Clear Local Data</span>
            )}
          </Button>
        </div>
      </div>

      {/* Automated Scheduling Controls */}
      <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-700" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-950">
              Automated Backup Routine
            </h4>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => handleSaveConfig({ enabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Backup Frequency</label>
            <select
              value={config.frequency}
              disabled={!config.enabled}
              onChange={(e) => handleSaveConfig({ frequency: e.target.value as any })}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 disabled:opacity-50"
            >
              <option value="NIGHTLY">Nightly (Daily Closing at 10:00 PM IST)</option>
              <option value="EVERY_12_HOURS">Every 12 Hours (Twice Daily)</option>
              <option value="HOURLY">Hourly Continuous (High Velocity)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Cloud Mirroring</label>
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="cloud-mirror-toggle"
                checked={config.autoUploadToCloud}
                disabled={!config.enabled}
                onChange={(e) => handleSaveConfig({ autoUploadToCloud: e.target.checked })}
                className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
              />
              <label htmlFor="cloud-mirror-toggle" className="text-xs text-slate-700 font-medium cursor-pointer flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-sky-600" />
                <span>Upload encrypted snapshot hash to Supabase cloud audit</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
