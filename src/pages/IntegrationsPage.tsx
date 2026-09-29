import React, { useEffect, useState } from 'react';
import {
  Code2,
  Key,
  Radio,
  Plus,
  Copy,
  Check,
  Send,
  Trash2,
  Clock,
  Play,
} from 'lucide-react';
import { useApiIntegrationStore } from '../store/useApiIntegrationStore';
import { API_DOCS } from '../services/apiIntegrationService';
import { formatISTDate } from '../lib/utils';
import { GenerateKeyModal } from '../components/integrations/GenerateKeyModal';
import { WebhookModal } from '../components/integrations/WebhookModal';

export const IntegrationsPage: React.FC = () => {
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
      setTestResponse(selectedEndpoint.sampleResponse);
      setTestingEndpoint(false);
    }, 400);
  };

  const totalSuccess = webhooks.reduce((acc, w) => acc + w.deliverySuccessCount, 0);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-[10px] font-black uppercase tracking-wider">
              Developer Ecosystem
            </span>
            <span className="text-xs text-slate-500 font-medium">Read-Only REST APIs • Webhooks • Partner Data</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <Code2 className="w-6 h-6 text-cyan-600" /> Public API & Partner Integrations
          </h1>
          <p className="text-xs text-slate-500">
            Issue secure tokens for Mandi price aggregators, government portals, and supply-chain partners.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openWebhookModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition active:scale-98"
          >
            <Radio className="w-3.5 h-3.5" /> + Webhook
          </button>
          <button
            type="button"
            onClick={openKeyModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-xs transition active:scale-98"
          >
            <Plus className="w-4 h-4" /> Generate API Key
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Partner Keys</span>
            <div className="w-7 h-7 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center">
              <Key className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">
            {apiKeys.filter((k) => k.status === 'ACTIVE').length}
          </p>
          <p className="text-[10px] text-slate-500">Issued partner tokens</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Webhooks</span>
            <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <Radio className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-sky-700 font-mono">{webhooks.length}</p>
          <p className="text-[10px] text-slate-500">Registered partner URLs</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Events Delivered</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Send className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700 font-mono">{totalSuccess}</p>
          <p className="text-[10px] text-slate-500">100% success rate</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">REST Endpoints</span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
              <Code2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-purple-700 font-mono">{API_DOCS.length}</p>
          <p className="text-[10px] text-slate-500">Catalog, Mandi & Weather</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('KEYS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'KEYS'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          <Key className="w-3.5 h-3.5" /> API Keys ({apiKeys.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('WEBHOOKS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'WEBHOOKS'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5" /> Webhooks ({webhooks.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('DOCS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'DOCS'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" /> Interactive API Console
        </button>
      </div>

      {/* Tab 1: API Keys */}
      {activeTab === 'KEYS' && (
        <div className="space-y-3">
          {apiKeys.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
              <Key className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">No API keys generated</p>
              <p className="text-[11px] text-slate-400">Click &ldquo;Generate API Key&rdquo; to create a partner token.</p>
            </div>
          ) : (
            apiKeys.map((k) => (
              <div
                key={k.id}
                className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{k.partnerName}</span>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        k.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {k.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                      {k.tokenMasked}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyMasked(k.id, k.tokenMasked)}
                      className="p-1 text-slate-400 hover:text-slate-700 transition"
                      title="Copy Key Prefix"
                    >
                      {copiedKeyId === k.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
                    <span>Rate limit: <strong>{k.rateLimitPerMinute} req/min</strong></span>
                    <span>•</span>
                    <span>Scopes: </span>
                    {k.scopes.map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md font-mono text-[10px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right text-[11px] text-slate-400 hidden sm:block">
                    <span className="block font-medium">Created: {formatISTDate(k.createdAt)}</span>
                    {k.lastUsedAt && <span className="block">Last used: {formatISTDate(k.lastUsedAt)}</span>}
                  </div>

                  {k.status === 'ACTIVE' && (
                    <button
                      type="button"
                      onClick={() => revokeApiKey(k.id)}
                      className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Revoke Key
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Webhooks */}
      {activeTab === 'WEBHOOKS' && (
        <div className="space-y-3">
          {webhooks.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
              <Radio className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">No webhooks registered</p>
              <p className="text-[11px] text-slate-400">Add an HTTPS target URL to subscribe to real-time events.</p>
            </div>
          ) : (
            webhooks.map((w) => (
              <div
                key={w.id}
                className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">{w.targetUrl}</span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {w.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                    <span>Events:</span>
                    {w.events.map((e) => (
                      <span key={e} className="px-2 py-0.5 bg-sky-50 text-sky-800 rounded-md font-mono text-[10px] font-bold">
                        {e}
                      </span>
                    ))}
                  </div>

                  <div className="text-[11px] text-slate-400 flex items-center gap-3 pt-1">
                    <span>Delivered: <strong className="text-emerald-700">{w.deliverySuccessCount}</strong></span>
                    <span>Failures: <strong className="text-slate-600">{w.deliveryFailureCount}</strong></span>
                    {w.lastTriggeredAt && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Last: {formatISTDate(w.lastTriggeredAt)}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => testWebhook(w.id)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 self-start md:self-auto"
                >
                  <Play className="w-3 h-3 text-emerald-400" /> Send Ping
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Interactive API Console & Documentation */}
      {activeTab === 'DOCS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Endpoints Sidebar (4 cols) */}
          <div className="lg:col-span-4 space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">Available Endpoints</h3>
            {API_DOCS.map((doc) => {
              const isSelected = doc.id === selectedEndpoint.id;

              return (
                <div
                  key={doc.id}
                  onClick={() => {
                    selectEndpoint(doc.id);
                    setTestResponse(null);
                  }}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition text-left space-y-1 ${
                    isSelected
                      ? 'bg-cyan-50/50 border-cyan-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-mono font-bold text-[10px]">
                      {doc.method}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-900">{doc.path}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{doc.description}</p>
                </div>
              );
            })}
          </div>

          {/* Test Runner & Response (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-2 py-0.5 bg-emerald-500 text-slate-900 font-black rounded">
                    {selectedEndpoint.method}
                  </span>
                  <span className="font-bold text-slate-200">{selectedEndpoint.path}</span>
                </div>

                <button
                  type="button"
                  onClick={handleRunEndpointTest}
                  disabled={testingEndpoint}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 active:scale-98"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {testingEndpoint ? 'Executing...' : 'Send Request'}
                </button>
              </div>

              <p className="text-xs text-slate-400">{selectedEndpoint.description}</p>
            </div>

            {/* Response Viewer */}
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  Response Payload (JSON)
                </span>
                {testResponse && (
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    HTTP 200 OK
                  </span>
                )}
              </div>

              <pre className="p-4 bg-slate-950 text-emerald-400 rounded-2xl text-xs font-mono overflow-x-auto max-h-96 leading-relaxed border border-slate-800">
                {testResponse
                  ? JSON.stringify(testResponse, null, 2)
                  : JSON.stringify(selectedEndpoint.sampleResponse, null, 2)}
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

export default IntegrationsPage;
