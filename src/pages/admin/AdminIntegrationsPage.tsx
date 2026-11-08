import React, { useEffect, useState } from 'react';
import {
  Code2,
  Key,
  Radio,
  Plus,
  Copy,
  Check,
  Play,
  Trash2,
} from 'lucide-react';
import { useApiIntegrationStore } from '../../store/useApiIntegrationStore';
import { API_DOCS } from '../../services/apiIntegrationService';
import { formatISTDate } from '../../lib/utils';
import { GenerateKeyModal } from '../../components/integrations/GenerateKeyModal';
import { WebhookModal } from '../../components/integrations/WebhookModal';
import { Button } from '../../components/ui/Button';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { cn } from '../../lib/utils';

export const AdminIntegrationsPage: React.FC = () => {
  const { isDark } = useAdminTheme();
  const {
    apiKeys,
    webhooks,
    selectedEndpointId,
    loadData,
    openKeyModal,
    openWebhookModal,
    revokeApiKey,
    testWebhook,
    selectEndpoint,
  } = useApiIntegrationStore();

  const [activeTab, setActiveTab] = useState<'KEYS' | 'WEBHOOKS' | 'DOCS'>('KEYS');
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [testResponse, setTestResponse] = useState<Record<string, unknown> | null>(null);
  const [testingEndpoint, setTestingEndpoint] = useState(false);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedEndpoint = API_DOCS.find((e) => e.id === selectedEndpointId) || API_DOCS[0];

  const handleCopyMasked = (keyId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKeyId(keyId);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  const handleRunEndpointTest = () => {
    setTestingEndpoint(true);
    setTimeout(() => {
      setTestResponse({
        status: 200,
        latency_ms: 42,
        timestamp: new Date().toISOString(),
        tenant_context: 'GLOBAL_SUPER_ADMIN',
        sample_data: selectedEndpoint.sampleResponse,
      });
      setTestingEndpoint(false);
    }, 400);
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
            REST API & Webhooks Developer Hub
            <span className="text-xs bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full">
              PLATFORM ONLY
            </span>
          </h1>
          <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Secure machine-to-machine tokens, third-party ERP webhooks, and partner data sync
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={openKeyModal}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs border-transparent flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Generate API Key</span>
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={openWebhookModal}
            className={cn(
              'font-bold text-xs flex items-center gap-1.5 transition-colors',
              isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300 shadow-xs'
            )}
          >
            <Radio className="w-4 h-4 text-emerald-500" />
            <span>Add Webhook</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div
        className={cn(
          'flex items-center gap-2 border-b pb-2 transition-colors',
          isDark ? 'border-slate-800' : 'border-slate-200'
        )}
      >
        <button
          type="button"
          onClick={() => setActiveTab('KEYS')}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer',
            activeTab === 'KEYS'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : isDark
              ? 'text-slate-400 hover:text-white'
              : 'text-slate-600 hover:text-slate-950'
          )}
        >
          <Key className="w-3.5 h-3.5" />
          <span>API Tokens ({apiKeys.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('WEBHOOKS')}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer',
            activeTab === 'WEBHOOKS'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : isDark
              ? 'text-slate-400 hover:text-white'
              : 'text-slate-600 hover:text-slate-950'
          )}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Webhooks ({webhooks.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('DOCS')}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer',
            activeTab === 'DOCS'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : isDark
              ? 'text-slate-400 hover:text-white'
              : 'text-slate-600 hover:text-slate-950'
          )}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Endpoint Explorer & Sandbox</span>
        </button>
      </div>

      {/* API Keys Tab */}
      {activeTab === 'KEYS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {apiKeys.map((key) => (
              <div
                key={key.id}
                className={cn(
                  'border p-4 rounded-2xl space-y-3 transition-colors',
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className={cn('font-bold text-sm', isDark ? 'text-white' : 'text-slate-900')}>{key.partnerName}</h3>
                    <p className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>Created: {formatISTDate(key.createdAt)}</p>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                    {key.status}
                  </span>
                </div>

                <div
                  className={cn(
                    'p-2.5 rounded-xl border flex items-center justify-between font-mono text-xs transition-colors',
                    isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
                  )}
                >
                  <span className="truncate pr-2">{key.tokenMasked}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyMasked(key.id, key.tokenMasked)}
                    className={cn(
                      'p-1 rounded cursor-pointer transition-colors',
                      isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                    )}
                  >
                    {copiedKeyId === key.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className={cn('text-[11px]', isDark ? 'text-slate-500' : 'text-slate-400')}>
                    Rate Limit: {key.rateLimitPerMinute} req/min
                  </span>
                  <button
                    type="button"
                    onClick={() => revokeApiKey(key.id)}
                    className="text-rose-500 hover:text-rose-600 text-xs font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Revoke Key
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Webhooks Tab */}
      {activeTab === 'WEBHOOKS' && (
        <div className="space-y-4">
          {webhooks.length === 0 ? (
            <div
              className={cn(
                'text-center py-12 border rounded-2xl text-xs transition-colors',
                isDark ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500 shadow-xs'
              )}
            >
              No webhook destinations configured yet. Click &quot;+ Add Webhook&quot; above.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {webhooks.map((wh) => (
                <div
                  key={wh.id}
                  className={cn(
                    'border p-4 rounded-2xl space-y-3 transition-colors',
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={cn('font-bold text-sm font-mono truncate max-w-xs', isDark ? 'text-white' : 'text-slate-900')}>{wh.targetUrl}</h3>
                      <p className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>Status: {wh.status}</p>
                    </div>
                    <span className="text-[10px] bg-sky-500/20 text-sky-600 dark:text-sky-300 font-mono font-bold px-2 py-0.5 rounded-full border border-sky-500/30">
                      {wh.events.join(', ')}
                    </span>
                  </div>

                  <div
                    className={cn(
                      'flex items-center justify-between text-xs pt-2 border-t',
                      isDark ? 'border-slate-800' : 'border-slate-200'
                    )}
                  >
                    <span className={cn('text-[11px]', isDark ? 'text-slate-500' : 'text-slate-400')}>
                      Delivered: {wh.deliverySuccessCount} | Failed: {wh.deliveryFailureCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => testWebhook(wh.id)}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors',
                        isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                      )}
                    >
                      Ping Test
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Docs / Explorer Tab */}
      {activeTab === 'DOCS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div
            className={cn(
              'border rounded-2xl p-4 space-y-2 transition-colors',
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
            )}
          >
            <h3 className={cn('text-xs font-bold uppercase tracking-wider mb-2', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Available Endpoints
            </h3>
            {API_DOCS.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => selectEndpoint(doc.id)}
                className={cn(
                  'w-full text-left p-3 rounded-xl border transition-colors cursor-pointer',
                  selectedEndpoint.id === doc.id
                    ? isDark
                      ? 'bg-amber-500/10 border-amber-500 text-amber-300 font-bold'
                      : 'bg-amber-50 border-amber-500 text-amber-950 font-bold shadow-xs'
                    : isDark
                    ? 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded font-mono font-bold',
                      isDark ? 'bg-slate-800 text-emerald-400' : 'bg-emerald-100 text-emerald-800'
                    )}
                  >
                    {doc.method}
                  </span>
                  <span className="font-mono text-xs">{doc.path}</span>
                </div>
                <p className={cn('text-[11px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>{doc.description}</p>
              </button>
            ))}
          </div>

          <div
            className={cn(
              'lg:col-span-2 border rounded-2xl p-6 space-y-4 transition-colors',
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
            )}
          >
            <div
              className={cn(
                'flex items-center justify-between border-b pb-3',
                isDark ? 'border-slate-800' : 'border-slate-200'
              )}
            >
              <div>
                <h3 className={cn('font-extrabold text-base', isDark ? 'text-white' : 'text-slate-900')}>{selectedEndpoint.category} Endpoint</h3>
                <p className="font-mono text-xs text-amber-500 mt-0.5">{selectedEndpoint.method} {selectedEndpoint.path}</p>
              </div>
              <Button
                size="sm"
                onClick={handleRunEndpointTest}
                disabled={testingEndpoint}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 border-transparent cursor-pointer shadow-md shadow-emerald-700/20"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{testingEndpoint ? 'Executing...' : 'Test Sandbox Call'}</span>
              </Button>
            </div>

            <p className={cn('text-xs', isDark ? 'text-slate-300' : 'text-slate-600')}>{selectedEndpoint.description}</p>

            <div className="space-y-2">
              <span className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Sample JSON Response:
              </span>
              <pre
                className={cn(
                  'border p-4 rounded-xl font-mono text-xs overflow-x-auto max-h-64 transition-colors',
                  isDark ? 'bg-slate-950 border-slate-800 text-emerald-400' : 'bg-slate-950 border-slate-800 text-emerald-300'
                )}
              >
                {JSON.stringify(testResponse || selectedEndpoint.sampleResponse, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <GenerateKeyModal />
      <WebhookModal />
    </div>
  );
};
