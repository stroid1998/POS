import React, { useState } from 'react';
import { X, Key, Shield, Copy, Check, AlertTriangle } from 'lucide-react';
import { useApiIntegrationStore } from '../../store/useApiIntegrationStore';
import { ApiScope } from '../../types/apiIntegration';

const ALL_SCOPES: { id: ApiScope; label: string; description: string }[] = [
  { id: 'catalog:read', label: 'Catalog Read', description: 'Read-only access to products, formulations and prices' },
  { id: 'inventory:read', label: 'Inventory Read', description: 'Read stock levels and batch numbers' },
  { id: 'mandi:read', label: 'Mandi Rates Read', description: 'Access regional Himachal APMC rates and apple grades' },
  { id: 'orders:webhook', label: 'Order Notifications', description: 'Permission to receive order placement webhooks' },
];

export const GenerateKeyModal: React.FC = () => {
  const { isKeyModalOpen, closeKeyModal, recentlyCreatedKey, createApiKey } = useApiIntegrationStore();

  const [partnerName, setPartnerName] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<ApiScope[]>(['catalog:read', 'mandi:read']);
  const [rateLimit, setRateLimit] = useState(120);
  const [copied, setCopied] = useState(false);

  if (!isKeyModalOpen) return null;

  const handleToggleScope = (scope: ApiScope) => {
    if (selectedScopes.includes(scope)) {
      if (selectedScopes.length > 1) {
        setSelectedScopes(selectedScopes.filter((s) => s !== scope));
      }
    } else {
      setSelectedScopes([...selectedScopes, scope]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim()) {
      alert('Please enter partner / organization name.');
      return;
    }
    createApiKey(partnerName.trim(), selectedScopes, rateLimit);
  };

  const handleCopy = () => {
    if (recentlyCreatedKey?.fullToken) {
      navigator.clipboard.writeText(recentlyCreatedKey.fullToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">Generate Partner API Key</h2>
              <p className="text-xs text-slate-400">Read-only tokens with scopes and rate limiting</p>
            </div>
          </div>
          <button
            onClick={closeKeyModal}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form or Key Display */}
        {recentlyCreatedKey ? (
          <div className="p-6 space-y-5">
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 space-y-2">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Copy your Secret API Key Now!
              </div>
              <p className="text-xs text-amber-700">
                For security reasons, this token will never be displayed again. Store it securely in your partner backend environment.
              </p>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Partner</label>
              <p className="text-xs font-bold text-slate-900">{recentlyCreatedKey.partnerName}</p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">API Key Token</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={recentlyCreatedKey.fullToken}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 select-all"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={closeKeyModal}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold transition"
              >
                Done & Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Partner / Organization Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder="e.g. APMC Shimla Mandi or Bayer Partner Network"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Allowed Scopes & Permissions
              </label>
              <div className="space-y-2">
                {ALL_SCOPES.map((sc) => {
                  const isChecked = selectedScopes.includes(sc.id);
                  return (
                    <div
                      key={sc.id}
                      onClick={() => handleToggleScope(sc.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition flex items-start gap-2.5 ${
                        isChecked
                          ? 'bg-emerald-50/50 border-emerald-300'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-slate-900 block">{sc.label}</span>
                        <span className="text-[11px] text-slate-500 block">{sc.description}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Rate Limit (Requests / Minute)
              </label>
              <select
                value={rateLimit}
                onChange={(e) => setRateLimit(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value={60}>60 req / min (Standard)</option>
                <option value={120}>120 req / min (High throughput)</option>
                <option value={300}>300 req / min (Enterprise / Mandi aggregator)</option>
              </select>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-emerald-600" /> Read-only token
              </span>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={closeKeyModal}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition active:scale-98"
                >
                  Create API Key
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
