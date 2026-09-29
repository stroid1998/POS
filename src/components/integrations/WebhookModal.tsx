import React, { useState } from 'react';
import { X, Radio, Globe } from 'lucide-react';
import { useApiIntegrationStore } from '../../store/useApiIntegrationStore';
import { WebhookEvent } from '../../types/apiIntegration';

const AVAILABLE_EVENTS: { id: WebhookEvent; label: string; desc: string }[] = [
  { id: 'order.created', label: 'order.created', desc: 'Triggered whenever a POS, web store, or field sales order is confirmed' },
  { id: 'ticket.urgent', label: 'ticket.urgent', desc: 'Triggered when an urgent crop disease or spray burn ticket is logged' },
  { id: 'stock.low', label: 'stock.low', desc: 'Triggered when inventory falls below minimum buffer threshold' },
];

export const WebhookModal: React.FC = () => {
  const { isWebhookModalOpen, closeWebhookModal, createWebhook } = useApiIntegrationStore();

  const [targetUrl, setTargetUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<WebhookEvent[]>(['order.created']);

  if (!isWebhookModalOpen) return null;

  const handleToggleEvent = (ev: WebhookEvent) => {
    if (selectedEvents.includes(ev)) {
      if (selectedEvents.length > 1) {
        setSelectedEvents(selectedEvents.filter((e) => e !== ev));
      }
    } else {
      setSelectedEvents([...selectedEvents, ev]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrl.startsWith('https://')) {
      alert('Webhook target URL must use secure HTTPS.');
      return;
    }
    createWebhook(targetUrl.trim(), selectedEvents);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-sky-700 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">Register Webhook Endpoint</h2>
              <p className="text-xs text-sky-100">Live JSON event payloads sent to your backend server</p>
            </div>
          </div>
          <button
            onClick={closeWebhookModal}
            className="text-sky-200 hover:text-white p-2 rounded-xl hover:bg-sky-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Destination URL (HTTPS Only) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://your-domain.com/webhooks/kanwar"
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Subscribe to Event Triggers
            </label>
            <div className="space-y-2">
              {AVAILABLE_EVENTS.map((ev) => {
                const isChecked = selectedEvents.includes(ev.id);
                return (
                  <div
                    key={ev.id}
                    onClick={() => handleToggleEvent(ev.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-start gap-2.5 ${
                      isChecked
                        ? 'bg-sky-50/50 border-sky-300'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="mt-0.5 rounded text-sky-600 focus:ring-sky-500"
                    />
                    <div className="space-y-0.5">
                      <span className="text-xs font-mono font-bold text-slate-900 block">{ev.label}</span>
                      <span className="text-[11px] text-slate-500 block">{ev.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={closeWebhookModal}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition active:scale-98"
            >
              Register Webhook
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
