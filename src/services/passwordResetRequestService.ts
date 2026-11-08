// Credential Request & Approval Service
// Enforces Role-Based Password Governance:
// Staff/Cashiers and Field Agents CANNOT change passwords unilaterally.
// Instead, they submit a "Credential Reset Request" with an optional justification.
// Only the Store Owner or Store Manager (or Super Admin) has the authority to approve,
// reject, or directly issue a new password.

export interface PasswordResetRequest {
  id: string;
  tenant_id: string;
  tenant_name?: string;
  requester_id?: string;
  requester_name: string;
  requester_email: string;
  requester_role: string;
  requested_type: 'PASSWORD' | 'PIN';
  requested_new_pin?: string;
  notes?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  decided_at?: string;
  decided_by?: string;
}

const REQUESTS_STORAGE_KEY = 'dukaanhq_password_reset_requests_v1';

export const passwordResetRequestService = {
  // Submit a new request by a cashier or field agent
  submitRequest(req: Omit<PasswordResetRequest, 'id' | 'status' | 'created_at'>): PasswordResetRequest {
    const list = this.getAllRequests();
    const newReq: PasswordResetRequest = {
      ...req,
      id: `req-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };

    const updated = [newReq, ...list].slice(0, 100);
    try {
      localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save reset request', e);
    }
    return newReq;
  },

  // Get all requests across fleet (for Super Admin)
  getAllRequests(): PasswordResetRequest[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(REQUESTS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  // Get pending or all requests for a specific store (for Store Owner / Manager)
  getTenantRequests(tenantId: string): PasswordResetRequest[] {
    return this.getAllRequests().filter((r) => r.tenant_id === tenantId);
  },

  getTenantPendingRequests(tenantId: string): PasswordResetRequest[] {
    return this.getTenantRequests(tenantId).filter((r) => r.status === 'PENDING');
  },

  // Decide on request: Approve or Reject
  resolveRequest(
    requestId: string,
    decision: 'APPROVED' | 'REJECTED',
    decidedByName: string
  ): boolean {
    const list = this.getAllRequests();
    const idx = list.findIndex((r) => r.id === requestId);
    if (idx === -1) return false;

    list[idx] = {
      ...list[idx],
      status: decision,
      decided_at: new Date().toISOString(),
      decided_by: decidedByName,
    };

    try {
      localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch {
      return false;
    }
  },
};
