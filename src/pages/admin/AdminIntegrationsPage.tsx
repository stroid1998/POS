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

export const AdminIntegrationsPage: React.FC = () => {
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
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            REST API & Webhooks Developer Hub
            <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full">
              PLATFORM ONLY
            </span>
          </h1>
          <p className="text-xs text-slate-400">
            Secure machine-to-machine tokens, third-party ERP webhooks, and partner data sync
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={openKeyModal}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs border-transparent flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Generate API Key</span>
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={openWebhookModal}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 font-bold text-xs flex items-center gap-1.5"
          >
            <Radio className="w-4 h-4 text-emerald-400" />
            <span>Add Webhook</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('KEYS')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'KEYS' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Key className="w-3.5 h-3.5" />
          <span>API Tokens ({apiKeys.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('WEBHOOKS')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'WEBHOOKS' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Webhooks ({webhooks.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('DOCS')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'DOCS' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
          }`}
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
              <div key={key.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-white">{key.partnerName}</h3>
                    <p className="text-[11px] text-slate-400">Created: {formatISTDate(key.createdAt)}</p>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono font-bold px-2 py-0.5 rounded-full">
                    {key.status}
                  </span>
                </div>

                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between font-mono text-xs text-slate-300">
                  <span className="truncate pr-2">{key.tokenMasked}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyMasked(key.id, key.tokenMasked)}
                    className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedKeyId === key.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500 text-[11px]">
                    Rate Limit: {key.rateLimitPerMinute} req/min
                  </span>
                  <button
                    type="button"
                    onClick={() => revokeApiKey(key.id)}
                    className="text-rose-400 hover:text-rose-300 text-xs font-semibold cursor-pointer flex items-center gap-1"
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
            <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 text-xs">
              No webhook destinations configured yet. Click "+ Add Webhook" above.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {webhooks.map((wh) => (
                <div key={wh.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-white font-mono truncate max-w-xs">{wh.targetUrl}</h3>
                      <p className="text-[11px] text-slate-400">Status: {wh.status}</p>
                    </div>
                    <span className="text-[10px] bg-sky-500/20 text-sky-300 font-mono font-bold px-2 py-0.5 rounded-full">
                      {wh.events.join(', ')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
                    <span className="text-slate-500 text-[11px]">
                      Delivered: {wh.deliverySuccessCount} | Failed: {wh.deliveryFailureCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => testWebhook(wh.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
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
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Available Endpoints</h3>
            {API_DOCS.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => selectEndpoint(doc.id)}
                className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                  selectedEndpoint.id === doc.id
                    ? 'bg-amber-500/10 border-amber-500 text-amber-300 font-bold'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded font-mono font-bold text-emerald-400">
                    {doc.method}
                  </span>
                  <span className="font-mono text-xs">{doc.path}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{doc.description}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-white">{selectedEndpoint.category} Endpoint</h3>
                <p className="font-mono text-xs text-amber-400 mt-0.5">{selectedEndpoint.method} {selectedEndpoint.path}</p>
              </div>
              <Button
                size="sm"
                onClick={handleRunEndpointTest}
                disabled={testingEndpoint}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 border-transparent cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{testingEndpoint ? 'Executing...' : 'Test Sandbox Call'}</span>
              </Button>
            </div>

            <p className="text-xs text-slate-300">{selectedEndpoint.description}</p>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sample JSON Response:</span>
              <pre className="bg-slate-950 border border-slate-800 p-4 rounded-xl font-mono text-xs text-emerald-300 overflow-x-auto max-h-64">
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
