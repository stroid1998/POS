import { ApiKey, WebhookSubscription, ApiEndpointDoc, ApiScope, WebhookEvent } from '../types/apiIntegration';

const STORAGE_KEY_API_KEYS = 'kanwar_api_keys_v1';
const STORAGE_KEY_WEBHOOKS = 'kanwar_webhooks_v1';

const INITIAL_API_KEYS: ApiKey[] = [
  {
    id: 'key-1',
    partnerName: 'HP State APMC Mandi Aggregator (Dhalli / Parwanoo)',
    keyPrefix: 'knw_live_apmc',
    tokenMasked: 'knw_live_apmc_93f8••••••••••••4d12',
    scopes: ['catalog:read', 'mandi:read'],
    status: 'ACTIVE',
    rateLimitPerMinute: 120,
    lastUsedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 30).toISOString(),
  },
  {
    id: 'key-2',
    partnerName: 'Bayer CropScience Partner Portal Integration',
    keyPrefix: 'knw_live_bayer',
    tokenMasked: 'knw_live_bayer_41a2••••••••••••9c84',
    scopes: ['catalog:read', 'inventory:read', 'orders:webhook'],
    status: 'ACTIVE',
    rateLimitPerMinute: 300,
    lastUsedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 15).toISOString(),
  },
  {
    id: 'key-3',
    partnerName: 'Grower Mobile Advisory Sync Service',
    keyPrefix: 'knw_live_advisory',
    tokenMasked: 'knw_live_advis_77b1••••••••••••10e5',
    scopes: ['catalog:read', 'mandi:read'],
    status: 'ACTIVE',
    rateLimitPerMinute: 60,
    lastUsedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 7).toISOString(),
  },
];

const INITIAL_WEBHOOKS: WebhookSubscription[] = [
  {
    id: 'wh-1',
    targetUrl: 'https://api.agri-himachal.gov.in/v1/webhook/kanwar-theog',
    events: ['order.created', 'ticket.urgent'],
    secretToken: 'whsec_98fbc127d49811eef2a981c',
    status: 'ACTIVE',
    deliverySuccessCount: 342,
    deliveryFailureCount: 2,
    lastTriggeredAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 20).toISOString(),
  },
];

export const API_DOCS: ApiEndpointDoc[] = [
  {
    id: 'ep-catalog',
    path: '/api/v1/catalog',
    method: 'GET',
    category: 'Catalog',
    description: 'Fetch real-time agri-retail product catalog, packaging sizes, active formulations, and MRP.',
    sampleResponse: {
      status: 'success',
      timestamp: '2026-09-29T17:30:00Z',
      store: 'Kanwar Enterprises (Shali Bazar, Theog)',
      total_items: 28,
      data: [
        {
          id: 'prod-001',
          name: 'Bayer Nativo 75 WG',
          technical_name: 'Tebuconazole 50% + Trifloxystrobin 25% WG',
          brand: 'Bayer CropScience',
          pack_size: '500g',
          retail_price: 1900,
          in_stock: true,
          unit_measure: 'PACK',
        },
        {
          id: 'prod-002',
          name: 'YaraLiva CALCINIT',
          technical_name: 'Water Soluble Calcium Nitrate 15.5-0-0 + 18.8% Ca',
          brand: 'Yara Fertilisers',
          pack_size: '25kg',
          retail_price: 1600,
          in_stock: true,
          unit_measure: 'BAG',
        },
      ],
    },
  },
  {
    id: 'ep-mandi',
    path: '/api/v1/mandi-rates',
    method: 'GET',
    category: 'Mandi & Weather',
    description: 'Current APMC Mandi rates for apple varieties (Royal Delicious, Red Delicious, Gala) in Shimla belt.',
    sampleResponse: {
      status: 'success',
      source: 'APMC Himachal Pradesh (Dhalli, Parwanoo, Bhattakuffar)',
      updated_at: '2026-09-29T10:00:00+05:30',
      rates: [
        { variety: 'Royal Delicious (Extra Large)', grade: 'AAA', mandi: 'Dhalli (Shimla)', min_rate_box: 2400, max_rate_box: 3200, unit: '20kg Box' },
        { variety: 'Royal Delicious (Medium / Standard)', grade: 'AA', mandi: 'Dhalli (Shimla)', min_rate_box: 1800, max_rate_box: 2400, unit: '20kg Box' },
        { variety: 'Red Chief / Spur Varieties', grade: 'AAA', mandi: 'Bhattakuffar', min_rate_box: 2800, max_rate_box: 3600, unit: '20kg Box' },
        { variety: 'Golden Delicious', grade: 'Standard', mandi: 'Parwanoo', min_rate_box: 1200, max_rate_box: 1700, unit: '20kg Box' },
      ],
    },
  },
  {
    id: 'ep-weather',
    path: '/api/v1/weather-advisory',
    method: 'GET',
    category: 'Mandi & Weather',
    description: 'Microclimate weather station advisory for high-ridge orchards in Theog, Narkanda, and Kotkhai.',
    sampleResponse: {
      status: 'success',
      elevation_zone: '2,200m - 2,750m (Theog / Narkanda Basin)',
      current_conditions: {
        temp_c: 14.5,
        relative_humidity_pct: 82,
        leaf_wetness_hours: 6.5,
        rainfall_mm_24h: 18.2,
      },
      disease_risk_index: {
        apple_scab_infection_period: 'HIGH (Mills Period Triggered)',
        marssonina_blight_risk: 'MODERATE',
        recommended_action: 'Apply curative systemic fungicide within 48-72 hours of rain cessation.',
      },
    },
  },
];

export const apiIntegrationService = {
  getApiKeys(): ApiKey[] {
    const raw = localStorage.getItem(STORAGE_KEY_API_KEYS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_API_KEYS, JSON.stringify(INITIAL_API_KEYS));
      return INITIAL_API_KEYS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_API_KEYS;
    }
  },

  saveApiKeys(keys: ApiKey[]): void {
    localStorage.setItem(STORAGE_KEY_API_KEYS, JSON.stringify(keys));
  },

  createApiKey(partnerName: string, scopes: ApiScope[], rateLimit: number): ApiKey {
    const keys = this.getApiKeys();
    const randomHex = Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10);
    const prefix = partnerName.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 8);
    const fullToken = `knw_live_${prefix}_${randomHex}`;
    const tokenMasked = `knw_live_${prefix}_${randomHex.substring(0, 4)}••••••••••••${randomHex.substring(randomHex.length - 4)}`;

    const newKey: ApiKey = {
      id: `key-${Date.now()}`,
      partnerName,
      keyPrefix: `knw_live_${prefix}`,
      tokenMasked,
      fullToken,
      scopes,
      status: 'ACTIVE',
      rateLimitPerMinute: rateLimit,
      createdAt: new Date().toISOString(),
    };

    keys.unshift(newKey);
    this.saveApiKeys(keys);
    return newKey;
  },

  revokeApiKey(id: string): ApiKey | null {
    const keys = this.getApiKeys();
    const key = keys.find((k) => k.id === id);
    if (!key) return null;

    key.status = 'REVOKED';
    this.saveApiKeys(keys);
    return key;
  },

  getWebhooks(): WebhookSubscription[] {
    const raw = localStorage.getItem(STORAGE_KEY_WEBHOOKS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_WEBHOOKS, JSON.stringify(INITIAL_WEBHOOKS));
      return INITIAL_WEBHOOKS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_WEBHOOKS;
    }
  },

  saveWebhooks(webhooks: WebhookSubscription[]): void {
    localStorage.setItem(STORAGE_KEY_WEBHOOKS, JSON.stringify(webhooks));
  },

  createWebhook(targetUrl: string, events: WebhookEvent[]): WebhookSubscription {
    const webhooks = this.getWebhooks();
    const randomSecret = 'whsec_' + Math.random().toString(16).substring(2, 18);

    const newWebhook: WebhookSubscription = {
      id: `wh-${Date.now()}`,
      targetUrl,
      events,
      secretToken: randomSecret,
      status: 'ACTIVE',
      deliverySuccessCount: 0,
      deliveryFailureCount: 0,
      createdAt: new Date().toISOString(),
    };

    webhooks.unshift(newWebhook);
    this.saveWebhooks(webhooks);
    return newWebhook;
  },

  testWebhook(id: string): boolean {
    const webhooks = this.getWebhooks();
    const wh = webhooks.find((w) => w.id === id);
    if (!wh) return false;

    wh.deliverySuccessCount += 1;
    wh.lastTriggeredAt = new Date().toISOString();
    this.saveWebhooks(webhooks);
    return true;
  },
};
