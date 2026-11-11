import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Coins,
  Layers,
  TrendingUp,
  RefreshCw,
  Building2,
  Trash2,
} from 'lucide-react';
import { tokenTrackerService, TokenUsageRecord } from '../../services/tokenTrackerService';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { cn } from '../../lib/utils';

export const TokenUsageCard: React.FC = () => {
  const { isDark } = useAdminTheme();
  const [metrics, setMetrics] = useState(() => tokenTrackerService.getGlobalMetrics());
  const [logs, setLogs] = useState<TokenUsageRecord[]>(() => tokenTrackerService.getAllLogs().slice(0, 10));

  const refreshData = () => {
    setMetrics(tokenTrackerService.getGlobalMetrics());
    setLogs(tokenTrackerService.getAllLogs().slice(0, 10));
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleClearLogs = () => {
    if (window.confirm('Reset all token logs? This will clear local AI consumption history.')) {
      tokenTrackerService.clearLogs();
      refreshData();
    }
  };

  return (
    <div
      className={cn(
        'rounded-2xl border p-5 sm:p-6 space-y-6 shadow-sm',
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      )}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0 border border-sky-500/20">
            <Cpu className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h3 className={cn('text-base font-extrabold', isDark ? 'text-white' : 'text-slate-900')}>
              AI Token Ledger &amp; Cost Auditing
            </h3>
            <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Live accounting of input/output tokens across Gemini models &amp; multi-tenant API calls
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshData}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            title="Refresh Token Metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {metrics.totalOperations > 0 && (
            <button
              type="button"
              onClick={handleClearLogs}
              className="p-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer text-xs flex items-center gap-1 font-bold"
              title="Clear Token History"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1: Total Tokens */}
        <div
          className={cn(
            'p-4 rounded-xl border flex items-center justify-between',
            isDark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'
          )}
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Tokens Consumed
            </span>
            <div className={cn('text-xl font-black font-mono mt-1', isDark ? 'text-sky-400' : 'text-sky-700')}>
              {metrics.totalTokens.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
        </div>

        {/* Metric 2: Estimated Cost (INR) */}
        <div
          className={cn(
            'p-4 rounded-xl border flex items-center justify-between',
            isDark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'
          )}
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Estimated AI Cost
            </span>
            <div className={cn('text-xl font-black font-mono mt-1', isDark ? 'text-emerald-400' : 'text-emerald-700')}>
              ₹{metrics.totalCostINR.toFixed(2)}
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Coins className="w-4 h-4" />
          </div>
        </div>

        {/* Metric 3: Total Operations */}
        <div
          className={cn(
            'p-4 rounded-xl border flex items-center justify-between',
            isDark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'
          )}
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              API Calls Made
            </span>
            <div className={cn('text-xl font-black font-mono mt-1', isDark ? 'text-amber-400' : 'text-amber-700')}>
              {metrics.totalOperations}
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Tenant Breakdown */}
      {Object.keys(metrics.byTenant).length > 0 && (
        <div className="space-y-3">
          <h4 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-slate-700')}>
            Tenant Token Consumption Breakdown
          </h4>
          <div className="divide-y border rounded-xl overflow-hidden text-xs border-slate-200 dark:border-slate-800">
            {Object.entries(metrics.byTenant).map(([tenantId, data]) => (
              <div
                key={tenantId}
                className={cn(
                  'p-3 flex items-center justify-between',
                  isDark ? 'bg-slate-800/30' : 'bg-white'
                )}
              >
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span className="font-bold uppercase font-mono">{tenantId}</span>
                  <span className="text-[11px] text-slate-400">({data.operations} calls)</span>
                </div>
                <div className="flex items-center gap-4 font-mono">
                  <span className="text-slate-400">{data.tokens.toLocaleString('en-IN')} tokens</span>
                  <span className="font-bold text-emerald-400">₹{data.costINR.toFixed(3)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Ledger Entries */}
      <div className="space-y-3">
        <h4 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-slate-700')}>
          Recent AI Transactions
        </h4>
        {logs.length === 0 ? (
          <div
            className={cn(
              'p-6 text-center rounded-xl border border-dashed text-xs text-slate-400',
              isDark ? 'border-slate-800' : 'border-slate-200'
            )}
          >
            No AI token consumption recorded yet. When bills are processed via Gemini OCR or voice is transcribed, calls appear here.
          </div>
        ) : (
          <div className="border rounded-xl overflow-x-auto border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead
                className={cn(
                  'font-bold uppercase tracking-wider text-[10px] border-b',
                  isDark
                    ? 'bg-slate-800 text-slate-400 border-slate-700'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                )}
              >
                <tr>
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Operation</th>
                  <th className="py-2.5 px-3">Model</th>
                  <th className="py-2.5 px-3 text-right">Tokens</th>
                  <th className="py-2.5 px-3 text-right">Est. Cost (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2 px-3 font-mono text-[11px] text-slate-400">
                      {new Date(l.timestamp).toLocaleTimeString('en-IN')}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-200">
                      <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px]">
                        {l.operation}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px] text-slate-400">{l.model}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-300">
                      {l.totalTokens.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-emerald-400">
                      ₹{l.estimatedCostINR.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
