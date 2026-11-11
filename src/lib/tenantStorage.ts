/**
 * Tenant-scoped Local Storage Isolation
 * Ensures multi-tenant data never collides or leaks on shared browser hardware.
 */

const ACTIVE_TENANT_KEY = 'saas_active_tenant_id';

export function getActiveTenantId(): string {
  if (typeof window === 'undefined') return '00000000-0000-0000-0000-000000000001';
  // Check URL query parameter first (allows instant multi-tenant demo links)
  try {
    const params = new URLSearchParams(window.location.search);
    const urlTenant = params.get('tenant');
    if (urlTenant) return urlTenant;
  } catch (_) {}

  // Non-super-admin sessions default to Kanwar Enterprises if not explicitly demoed
  const role = localStorage.getItem('kanwar_demo_role');
  if (role && role !== 'super_admin' && localStorage.getItem('kanwar_demo_mode') !== 'true') {
    return '00000000-0000-0000-0000-000000000001';
  }
  return localStorage.getItem(ACTIVE_TENANT_KEY) || '00000000-0000-0000-0000-000000000001';
}

export function setActiveTenantId(tenantId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACTIVE_TENANT_KEY, tenantId);
}

export class TenantStorage {
  private tenantId: string;

  constructor(tenantId?: string) {
    this.tenantId = tenantId || getActiveTenantId();
  }

  private key(name: string): string {
    return `tenant_${this.tenantId}_${name}`;
  }

  getItem(name: string): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(this.key(name));
  }

  setItem(name: string, value: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.key(name), value);
  }

  removeItem(name: string): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.key(name));
  }

  clearTenantData(): void {
    if (typeof window === 'undefined') return;
    const prefix = `tenant_${this.tenantId}_`;
    Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .forEach((k) => localStorage.removeItem(k));
  }
}

export const tenantStorage = new TenantStorage();
