export type ApiScope = 'catalog:read' | 'inventory:read' | 'mandi:read' | 'orders:webhook';

export interface ApiKey {
  id: string;
  partnerName: string;
  keyPrefix: string;
  tokenMasked: string;
  fullToken?: string; // only shown once upon creation
  scopes: ApiScope[];
  status: 'ACTIVE' | 'REVOKED';
  rateLimitPerMinute: number;
  lastUsedAt?: string;
  createdAt: string;
}

export type WebhookEvent = 'order.created' | 'ticket.urgent' | 'stock.low';

export interface WebhookSubscription {
  id: string;
  targetUrl: string;
  events: WebhookEvent[];
  secretToken: string;
  status: 'ACTIVE' | 'PAUSED' | 'FAILED';
  deliverySuccessCount: number;
  deliveryFailureCount: number;
  lastTriggeredAt?: string;
  createdAt: string;
}

export interface ApiEndpointDoc {
  id: string;
  path: string;
  method: 'GET' | 'POST';
  description: string;
  category: 'Catalog' | 'Mandi & Weather' | 'Webhooks';
  sampleResponse: Record<string, unknown>;
}
