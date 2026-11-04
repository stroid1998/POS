import { TenantSector } from './tenant';

export type BroadcastSeverity = 'info' | 'warning' | 'alert' | 'advisory';

export interface BroadcastMessage {
  id: string;
  title: string;
  message: string;
  severity: BroadcastSeverity;
  target_sector: 'ALL' | TenantSector;
  action_label?: string;
  action_url?: string;
  is_active: boolean;
  created_at: string;
  expires_at?: string;
  author: string;
}
