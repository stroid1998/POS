import { BroadcastMessage, BroadcastSeverity } from '../types/broadcast';
import { TenantSector } from '../types/tenant';

const BROADCASTS_KEY = 'dukaanhq_global_broadcasts';

const INITIAL_BROADCASTS: BroadcastMessage[] = [
  {
    id: 'bc-001',
    title: '🍎 HP Agriculture Department Advisory (Apple Scab)',
    message: 'Frequent rainfall expected in Shimla/Kullu. Advise growers on Captan/Dithane M-45 protective spray before pink bud stage.',
    severity: 'advisory',
    target_sector: 'agri',
    action_label: 'View Spray Schedule',
    action_url: '/pos',
    is_active: true,
    created_at: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
    author: 'DukaanHQ Agri Team',
  },
  {
    id: 'bc-002',
    title: '⚡ DukaanHQ Multi-Counter Offline Sync v2.4 Live',
    message: 'Raw ESC/POS thermal printing and Fast-Finger Numpad hotkeys (F1-F12) are now active across all terminals.',
    severity: 'info',
    target_sector: 'ALL',
    is_active: true,
    created_at: new Date(Date.now() - 3600 * 1000 * 48).toISOString(),
    author: 'Platform Ops',
  },
];

class BroadcastService {
  private getBroadcasts(): BroadcastMessage[] {
    try {
      const raw = localStorage.getItem(BROADCASTS_KEY);
      if (!raw) {
        localStorage.setItem(BROADCASTS_KEY, JSON.stringify(INITIAL_BROADCASTS));
        return INITIAL_BROADCASTS;
      }
      return JSON.parse(raw);
    } catch {
      return INITIAL_BROADCASTS;
    }
  }

  private saveBroadcasts(list: BroadcastMessage[]): void {
    localStorage.setItem(BROADCASTS_KEY, JSON.stringify(list));
  }

  public getAll(): BroadcastMessage[] {
    return this.getBroadcasts();
  }

  public getActiveForSector(sector: TenantSector): BroadcastMessage[] {
    const all = this.getBroadcasts();
    return all.filter((b) => b.is_active && (b.target_sector === 'ALL' || b.target_sector === sector));
  }

  public create(payload: {
    title: string;
    message: string;
    severity: BroadcastSeverity;
    target_sector: 'ALL' | TenantSector;
    action_label?: string;
    action_url?: string;
  }): BroadcastMessage {
    const all = this.getBroadcasts();
    const newBroadcast: BroadcastMessage = {
      id: `bc-${Date.now().toString().slice(-6)}`,
      title: payload.title.trim(),
      message: payload.message.trim(),
      severity: payload.severity,
      target_sector: payload.target_sector,
      action_label: payload.action_label?.trim(),
      action_url: payload.action_url?.trim(),
      is_active: true,
      created_at: new Date().toISOString(),
      author: 'Super Admin',
    };

    this.saveBroadcasts([newBroadcast, ...all]);
    return newBroadcast;
  }

  public toggleActive(id: string): void {
    const all = this.getBroadcasts();
    const updated = all.map((b) => (b.id === id ? { ...b, is_active: !b.is_active } : b));
    this.saveBroadcasts(updated);
  }

  public delete(id: string): void {
    const all = this.getBroadcasts();
    this.saveBroadcasts(all.filter((b) => b.id !== id));
  }
}

export const broadcastService = new BroadcastService();
