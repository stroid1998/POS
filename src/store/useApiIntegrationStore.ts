import { create } from 'zustand';
import { ApiKey, WebhookSubscription, ApiScope, WebhookEvent } from '../types/apiIntegration';
import { apiIntegrationService, API_DOCS } from '../services/apiIntegrationService';

interface ApiIntegrationState {
  apiKeys: ApiKey[];
  webhooks: WebhookSubscription[];
  selectedEndpointId: string;
  isKeyModalOpen: boolean;
  isWebhookModalOpen: boolean;
  recentlyCreatedKey: ApiKey | null;
  loading: boolean;

  loadData: () => void;
  openKeyModal: () => void;
  closeKeyModal: () => void;
  openWebhookModal: () => void;
  closeWebhookModal: () => void;
  selectEndpoint: (id: string) => void;
  createApiKey: (partnerName: string, scopes: ApiScope[], rateLimit: number) => ApiKey;
  revokeApiKey: (id: string) => void;
  createWebhook: (targetUrl: string, events: WebhookEvent[]) => WebhookSubscription;
  testWebhook: (id: string) => void;
}

export const useApiIntegrationStore = create<ApiIntegrationState>((set) => ({
  apiKeys: [],
  webhooks: [],
  selectedEndpointId: API_DOCS[0].id,
  isKeyModalOpen: false,
  isWebhookModalOpen: false,
  recentlyCreatedKey: null,
  loading: false,

  loadData: () => {
    set({ loading: true });
    try {
      const apiKeys = apiIntegrationService.getApiKeys();
      const webhooks = apiIntegrationService.getWebhooks();
      set({ apiKeys, webhooks, loading: false });
    } catch (err) {
      console.error('Failed to load API integration data:', err);
      set({ loading: false });
    }
  },

  openKeyModal: () => set({ isKeyModalOpen: true, recentlyCreatedKey: null }),
  closeKeyModal: () => set({ isKeyModalOpen: false, recentlyCreatedKey: null }),
  openWebhookModal: () => set({ isWebhookModalOpen: true }),
  closeWebhookModal: () => set({ isWebhookModalOpen: false }),
  selectEndpoint: (id) => set({ selectedEndpointId: id }),

  createApiKey: (partnerName, scopes, rateLimit) => {
    const key = apiIntegrationService.createApiKey(partnerName, scopes, rateLimit);
    set((state) => ({
      apiKeys: [key, ...state.apiKeys],
      recentlyCreatedKey: key,
    }));
    return key;
  },

  revokeApiKey: (id) => {
    const updated = apiIntegrationService.revokeApiKey(id);
    if (updated) {
      set((state) => ({
        apiKeys: state.apiKeys.map((k) => (k.id === id ? updated : k)),
      }));
    }
  },

  createWebhook: (targetUrl, events) => {
    const wh = apiIntegrationService.createWebhook(targetUrl, events);
    set((state) => ({
      webhooks: [wh, ...state.webhooks],
      isWebhookModalOpen: false,
    }));
    return wh;
  },

  testWebhook: (id) => {
    apiIntegrationService.testWebhook(id);
    const updated = apiIntegrationService.getWebhooks();
    set({ webhooks: updated });
  },
}));
