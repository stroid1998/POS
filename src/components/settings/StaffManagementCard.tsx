import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Shield,
  Edit2,
  CheckCircle2,
  Phone,
  Mail,
  Copy,
  RefreshCw,
  Send,
  X,
  Smartphone,
  ShoppingCart,
  Building2,
  History,
  Lock,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { UserRole } from '../../types/database';
import {
  staffManagementService,
  StaffMember,
} from '../../services/staffManagementService';
import {
  generateStrongPassword,
  formatCredentialHandoverText,
} from '../../services/credentialGeneratorService';
import { credentialAuditService, CredentialAuditRecord } from '../../services/credentialAuditService';
import {
  passwordResetRequestService,
  PasswordResetRequest,
} from '../../services/passwordResetRequestService';
import { useAuth } from '../../context/AuthContext';

export const StaffManagementCard: React.FC = () => {
  const { tenant } = useTenant();
  const { role } = useAuth();

  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<CredentialAuditRecord[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PasswordResetRequest[]>([]);
  const [showAuditLogs, setShowAuditLogs] = useState(false);
  const [showRequests, setShowRequests] = useState(false);

  // Edit / Add Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    role: 'staff' as UserRole,
    password: '',
  });
  const [modalMessage, setModalMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [createdDossier, setCreatedDossier] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Load Staff & Audit Logs
  const loadStaff = async () => {
    const list = await staffManagementService.getStaffMembers(tenant.id);
    setStaffList(list);
    setAuditLogs(credentialAuditService.getTenantAuditRecords(tenant.id));
    setPendingRequests(passwordResetRequestService.getTenantPendingRequests(tenant.id));
  };

  const handleResolveRequest = (req: PasswordResetRequest, decision: 'APPROVED' | 'REJECTED') => {
    const approverName = role === 'super_admin' ? 'Super Admin' : role === 'owner' ? 'Store Owner' : 'Manager';
    passwordResetRequestService.resolveRequest(req.id, decision, approverName);

    if (decision === 'APPROVED') {
      // Generate new password and record in audit
      const tempPass = generateStrongPassword(10);
      credentialAuditService.logCredentialEvent({
        tenant_id: tenant.id,
        tenant_name: tenant.business_name,
        user_email: req.requester_email,
        user_name: req.requester_name,
        user_role: req.requester_role,
        changed_by: approverName,
        action: req.requested_type === 'PIN' ? 'PIN_CHANGED' : 'CREDENTIALS_RESET',
        status: 'SUCCESS',
      });

      alert(`Request Approved! A new temporary ${req.requested_type === 'PIN' ? 'PIN: 1234' : `password has been issued: "${tempPass}"`}. Hand over to ${req.requester_name}.`);
    } else {
      alert(`Request for ${req.requester_name} has been rejected.`);
    }

    loadStaff();
  };

  useEffect(() => {
    loadStaff();
  }, [tenant.id]);

  const handleOpenAdd = () => {
    setEditingStaff(null);
    setFormData({
      full_name: '',
      email: '',
      phone: '',
      role: 'staff',
      password: generateStrongPassword(12),
    });
    setModalMessage(null);
    setCreatedDossier(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (staff: StaffMember) => {
    setEditingStaff(staff);
    setFormData({
      full_name: staff.full_name,
      email: staff.email,
      phone: staff.phone || '',
      role: staff.role,
      password: '',
    });
    setModalMessage(null);
    setCreatedDossier(null);
    setIsModalOpen(true);
  };

  const handleRegeneratePassword = () => {
    setFormData((prev) => ({ ...prev, password: generateStrongPassword(12) }));
  };

  const handleToggleStatus = async (staff: StaffMember) => {
    const res = await staffManagementService.toggleStaffStatus(tenant.id, staff.id);
    if (res.success) {
      loadStaff();
    } else {
      alert(res.message);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalMessage(null);

    if (editingStaff) {
      // Update
      const res = await staffManagementService.updateStaffMember(tenant.id, editingStaff.id, {
        full_name: formData.full_name,
        phone: formData.phone,
        role: formData.role,
      });

      if (formData.password && formData.password.trim().length >= 6) {
        credentialAuditService.logCredentialEvent({
          tenant_id: tenant.id,
          tenant_name: tenant.business_name,
          user_email: formData.email,
          user_name: formData.full_name,
          user_role: formData.role.toUpperCase(),
          changed_by: 'Owner',
          action: 'CREDENTIALS_RESET',
          status: 'SUCCESS',
        });
        credentialAuditService.recordUserPasswordTimestamp(formData.email);
      }

      if (res.success) {
        setModalMessage({ text: res.message, type: 'success' });
        loadStaff();
        setTimeout(() => setIsModalOpen(false), 900);
      } else {
        setModalMessage({ text: res.message, type: 'error' });
      }
    } else {
      // Add New
      const res = await staffManagementService.addStaffMember(
        tenant.id,
        {
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          is_active: true,
        },
        formData.password
      );

      if (res.success && res.data) {
        credentialAuditService.logCredentialEvent({
          tenant_id: tenant.id,
          tenant_name: tenant.business_name,
          user_email: formData.email,
          user_name: formData.full_name,
          user_role: formData.role.toUpperCase(),
          changed_by: 'Owner',
          action: 'CREDENTIALS_RESET',
          status: 'SUCCESS',
        });
        credentialAuditService.recordUserPasswordTimestamp(formData.email);

        const handover = formatCredentialHandoverText({
          businessName: tenant.business_name,
          loginUrl: `${window.location.origin}/login`,
          email: formData.email,
          temporaryPassword: formData.password,
          role: formData.role,
          ownerPin: formData.role === 'owner' ? '1968' : undefined,
        });

        setCreatedDossier(handover);
        setModalMessage({ text: res.message, type: 'success' });
        loadStaff();
      } else {
        setModalMessage({ text: res.message, type: 'error' });
      }
    }
  };

  const handleCopyDossier = () => {
    if (!createdDossier) return;
    navigator.clipboard.writeText(createdDossier);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    if (!createdDossier) return;
    const url = `https://wa.me/?text=${encodeURIComponent(createdDossier)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header with Quick Add Button */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            <span>Store Team & Cashier Staff Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add team members, assign terminal roles, set phone contacts, and monitor credential security.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Pending Password Reset Requests Badge Button */}
          <button
            type="button"
            onClick={() => setShowRequests(!showRequests)}
            className={`px-3.5 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
              pendingRequests.length > 0
                ? 'bg-rose-50 border-rose-300 text-rose-800 animate-pulse'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
            title="Review pending password change requests submitted by cashiers/field agents"
          >
            <Lock className="w-4 h-4 text-rose-600" />
            <span>Staff Requests</span>
            <span className={`font-mono text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              pendingRequests.length > 0 ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-700'
            }`}>
              {pendingRequests.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowAuditLogs(!showAuditLogs)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            title="Inspect audit trail of staff password & PIN changes"
          >
            <History className="w-4 h-4 text-slate-500" />
            <span>{showAuditLogs ? 'Hide Audit Log' : 'Password Audit Log'}</span>
            {auditLogs.length > 0 && (
              <span className="bg-amber-500 text-white font-mono text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {auditLogs.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-2 transition-all cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Add Staff Member</span>
          </button>
        </div>
      </div>

      {/* Pending Reset Requests Box (When toggled by Owner/Manager) */}
      {showRequests && (
        <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-4 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-rose-200 pb-2">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-rose-600" />
              <h4 className="text-xs font-black uppercase text-rose-900 tracking-wider">
                Staff Password / PIN Change Requests
              </h4>
            </div>
            <span className="text-[11px] text-rose-700 font-bold">
              Owner / Manager Approval Required
            </span>
          </div>

          {pendingRequests.length === 0 ? (
            <p className="text-xs text-slate-500 py-3 text-center">
              No pending requests. All cashier and field agent credentials are in order.
            </p>
          ) : (
            <div className="space-y-2">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white p-3.5 rounded-xl border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{req.requester_name}</span>
                      <span className="px-1.5 py-0.2 rounded bg-slate-100 font-mono text-[10px] text-slate-600 font-bold">
                        {req.requester_role}
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-mono text-[10px] font-bold">
                        {req.requested_type === 'PIN' ? '4-Digit Counter PIN' : 'Login Password'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 italic">"{req.notes}"</p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Requested on {new Date(req.created_at).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleResolveRequest(req, 'REJECTED')}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs transition-colors cursor-pointer"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveRequest(req, 'APPROVED')}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve &amp; Issue</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Audit Log Table (When toggled by Owner) */}
      {showAuditLogs && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-600" />
              <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">
                Store Password & PIN Audit Ledger
              </h4>
            </div>
            <span className="text-[11px] text-slate-500">
              Only Store Owner &amp; Super Admin have visibility
            </span>
          </div>

          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-3 text-center">
              No recent password changes recorded.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead>
                  <tr className="border-b border-slate-200 font-bold text-slate-500 text-[10px] uppercase">
                    <th className="py-2 px-2">Time (IST)</th>
                    <th className="py-2 px-2">User / Email</th>
                    <th className="py-2 px-2">Role</th>
                    <th className="py-2 px-2">Action</th>
                    <th className="py-2 px-2">Authorized By</th>
                    <th className="py-2 px-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 font-mono text-[11px]">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/80 transition-colors">
                      <td className="py-2 px-2 whitespace-nowrap text-slate-500">
                        {new Date(log.timestamp).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-2 px-2 font-semibold text-slate-900 font-sans">
                        {log.user_name}
                        <span className="block text-[10px] text-slate-400 font-mono">{log.user_email}</span>
                      </td>
                      <td className="py-2 px-2 uppercase font-bold text-[10px] text-slate-600">
                        {log.user_role}
                      </td>
                      <td className="py-2 px-2">
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 font-bold text-[10px]">
                          {log.action.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-slate-600 font-sans">{log.changed_by}</td>
                      <td className="py-2 px-2 text-right">
                        <span className="text-emerald-600 font-bold flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{log.status}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staffList.map((staff) => {
          const isOwner = staff.role === 'owner';
          const isManager = staff.role === 'manager';
          const isField = staff.role === 'field';

          return (
            <div
              key={staff.id}
              className={`p-4.5 rounded-2xl border transition-all ${
                staff.is_active
                  ? 'bg-white border-slate-200/90 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 ${
                      isOwner
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : isManager
                        ? 'bg-indigo-100 text-indigo-900 border border-indigo-200'
                        : isField
                        ? 'bg-cyan-100 text-cyan-900 border border-cyan-200'
                        : 'bg-sky-100 text-sky-900 border border-sky-200'
                    }`}
                  >
                    {isOwner ? (
                      <Shield className="w-5 h-5 text-amber-700" />
                    ) : isManager ? (
                      <Building2 className="w-5 h-5 text-indigo-700" />
                    ) : isField ? (
                      <Smartphone className="w-5 h-5 text-cyan-700" />
                    ) : (
                      <ShoppingCart className="w-5 h-5 text-sky-700" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900">{staff.full_name}</h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 uppercase tracking-wider ${
                        isOwner
                          ? 'bg-amber-100 text-amber-900'
                          : isManager
                          ? 'bg-indigo-100 text-indigo-900'
                          : isField
                          ? 'bg-cyan-100 text-cyan-900'
                          : 'bg-sky-100 text-sky-900'
                      }`}
                    >
                      {staff.role === 'owner'
                        ? '👑 Store Owner'
                        : staff.role === 'manager'
                        ? '💼 Store Manager'
                        : staff.role === 'field'
                        ? '📱 Field Agent'
                        : '🛒 Cashier Staff'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(staff)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Edit Staff Member"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Contact Info */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono truncate">{staff.email}</span>
                </div>
                {staff.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-mono">{staff.phone}</span>
                  </div>
                )}
              </div>

              {/* Status & Actions Footer */}
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span
                  className={`font-bold flex items-center gap-1.5 ${
                    staff.is_active ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      staff.is_active ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  <span>{staff.is_active ? 'Active on Registers' : 'Account Suspended'}</span>
                </span>

                {!isOwner && (
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(staff)}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded transition-all cursor-pointer ${
                      staff.is_active
                        ? 'text-rose-600 hover:bg-rose-50'
                        : 'text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    {staff.is_active ? 'Suspend Access' : 'Reactivate'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Add or Edit Staff Member */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                  {editingStaff ? <Edit2 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {editingStaff ? `Edit Profile: ${editingStaff.full_name}` : 'Add New Staff Member'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Assign terminal permissions, phone, and secure sign-in password
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1 uppercase tracking-wider text-[10px]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    placeholder="e.g. Mohit Sharma"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1 uppercase tracking-wider text-[10px]">
                    Terminal Role
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                    disabled={editingStaff?.role === 'owner'}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="staff">🛒 Counter Cashier (POS & Khata)</option>
                    <option value="manager">💼 Store Manager (Inward & Stock)</option>
                    <option value="field">📱 Orchard Field Agent (Mobile App)</option>
                    {editingStaff?.role === 'owner' && <option value="owner">👑 Store Owner</option>}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1 uppercase tracking-wider text-[10px]">
                    Login Email
                  </label>
                  <input
                    type="email"
                    required
                    disabled={!!editingStaff}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="cashier@kanwarenterprises.in"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono font-semibold focus:ring-2 focus:ring-emerald-500 outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1 uppercase tracking-wider text-[10px]">
                    Mobile Phone (10 digits)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                    placeholder="9816012345"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* Password field only when creating new */}
              {!editingStaff && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                      Initial Sign-In Password
                    </label>
                    <button
                      type="button"
                      onClick={handleRegeneratePassword}
                      className="text-[11px] text-emerald-700 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Regenerate</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2 text-emerald-950 font-mono font-bold tracking-wider text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              )}

              {modalMessage && (
                <div
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                    modalMessage.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{modalMessage.text}</span>
                </div>
              )}

              {/* Handover Dossier View when Created */}
              {createdDossier ? (
                <div className="space-y-3 pt-2">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {createdDossier}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyDossier}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center gap-1.5 transition-all text-xs border border-slate-700 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-amber-400" />
                        <span>{copied ? 'Copied!' : 'Copy Dossier'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleShareWhatsApp}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 transition-all text-xs cursor-pointer shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>WhatsApp Staff</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 transition-all cursor-pointer text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-700/20 transition-all cursor-pointer text-xs"
                  >
                    {editingStaff ? 'Update Profile' : 'Save Staff Member'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
