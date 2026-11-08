// Credential Audit & Password Governance Service
// Tracks password modifications across all tenants and users.
// Visible to both the Store Owner (for their store) and Super Admin (fleet-wide)
// Ensuring zero unauthorized lockouts or undetected credential tampering.

export interface CredentialAuditRecord {
  id: string;
  tenant_id: string;
  tenant_name?: string;
  user_email: string;
  user_name: string;
  user_role: string;
  changed_by: string; // 'Self' or 'Owner' or 'Super Admin'
  action: 'PASSWORD_CHANGED' | 'PIN_CHANGED' | 'CREDENTIALS_RESET' | 'ACCOUNT_LOCKED';
  timestamp: string;
  ip_source?: string;
  status: 'SUCCESS' | 'REVOKED';
}

const AUDIT_STORAGE_KEY = 'dukaanhq_credential_audit_log_v1';

export const credentialAuditService = {
  // Record a password or PIN update event
  logCredentialEvent(event: Omit<CredentialAuditRecord, 'id' | 'timestamp'>): CredentialAuditRecord {
    const records = this.getAllAuditRecords();
    const newRecord: CredentialAuditRecord = {
      ...event,
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
    };

    const updated = [newRecord, ...records].slice(0, 200); // keep recent 200 audit entries
    try {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not persist credential audit log', e);
    }
    return newRecord;
  },

  // Get all audit records (for Super Admin Fleet Overview)
  getAllAuditRecords(): CredentialAuditRecord[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(AUDIT_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Could not parse credential audit log', e);
    }
    return [];
  },

  // Get audit records for a specific tenant (for Store Owner)
  getTenantAuditRecords(tenantId: string): CredentialAuditRecord[] {
    return this.getAllAuditRecords().filter((r) => r.tenant_id === tenantId);
  },

  // Record user last password update time
  recordUserPasswordTimestamp(email: string): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(`user_pwd_updated_${email.toLowerCase().trim()}`, new Date().toISOString());
    } catch {}
  },

  getUserLastPasswordUpdate(email: string): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(`user_pwd_updated_${email.toLowerCase().trim()}`);
  }
};
