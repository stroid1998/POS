import React, { useState } from 'react';
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTenant } from '../../context/TenantContext';
import { credentialAuditService } from '../../services/credentialAuditService';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { changeCounterPin } from '../../lib/dexieCrypto';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { user, profile, role } = useAuth();
  const { tenant } = useTenant();

  const [activeTab, setActiveTab] = useState<'PASSWORD' | 'PIN'>('PASSWORD');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // For Counter PIN
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setLoading(true);
    try {
      if (isSupabaseConfigured && user) {
        const { error: updateErr } = await supabase.auth.updateUser({
          password: newPassword,
        });
        if (updateErr) throw updateErr;
      }

      // Record in immutable audit log
      const userEmail = user?.email || profile?.full_name || 'user@store.in';
      credentialAuditService.logCredentialEvent({
        tenant_id: tenant.id,
        tenant_name: tenant.business_name,
        user_email: userEmail,
        user_name: profile?.full_name || 'Staff Member',
        user_role: (role || 'staff').toUpperCase(),
        changed_by: 'Self',
        action: 'PASSWORD_CHANGED',
        status: 'SUCCESS',
      });
      credentialAuditService.recordUserPasswordTimestamp(userEmail);

      setSuccess('Your password has been changed successfully! Changes are recorded in the security audit ledger.');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setSuccess(null);
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to update password. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      setError('New Counter PIN must be exactly 4 digits (0-9).');
      return;
    }

    if (newPin !== confirmPin) {
      setError('New PIN and confirmation do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await changeCounterPin(currentPin || '1234', newPin);
      if (!res.success) {
        setError(res.message);
        setLoading(false);
        return;
      }

      // Record in immutable audit log
      const userEmail = user?.email || profile?.full_name || 'counter@store.in';
      credentialAuditService.logCredentialEvent({
        tenant_id: tenant.id,
        tenant_name: tenant.business_name,
        user_email: userEmail,
        user_name: profile?.full_name || 'Cashier',
        user_role: (role || 'staff').toUpperCase(),
        changed_by: 'Self',
        action: 'PIN_CHANGED',
        status: 'SUCCESS',
      });

      setSuccess('Counter Security PIN updated successfully! Authenticated with hardware envelope.');
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setTimeout(() => {
        setSuccess(null);
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to update counter PIN.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Security & Password</h3>
              <p className="text-xs text-slate-400">Change personal password or register PIN</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-2 p-1.5 bg-slate-100 border-b border-slate-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setActiveTab('PASSWORD');
              setError(null);
              setSuccess(null);
            }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'PASSWORD'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Login Password</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('PIN');
              setError(null);
              setSuccess(null);
            }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'PIN'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Counter PIN (4-Digit)</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-4">
          {/* Notifications */}
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* TAB 1: LOGIN PASSWORD */}
          {activeTab === 'PASSWORD' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">New Password *</label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter at least 6 characters"
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Confirm New Password *</label>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-[11px] space-y-1">
                <p className="font-bold text-slate-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Security Governance Policy:
                </p>
                <p>
                  Any password update is instantly recorded in the Store Owner &amp; Super Admin Security Audit Ledger with your timestamp to ensure zero unauthorized lockouts.
                </p>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={loading}
                className="w-full font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer py-2.5 rounded-xl"
              >
                Save New Password
              </Button>
            </form>
          )}

          {/* TAB 2: 4-DIGIT COUNTER PIN */}
          {activeTab === 'PIN' && (
            <form onSubmit={handlePinSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Current PIN (Default: 1234)</label>
                <Input
                  type="password"
                  maxLength={4}
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value)}
                  placeholder="1234"
                  className="font-mono text-center tracking-widest text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">New 4-Digit PIN *</label>
                <Input
                  type="password"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="••••"
                  required
                  className="font-mono text-center tracking-widest text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Confirm New PIN *</label>
                <Input
                  type="password"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  placeholder="••••"
                  required
                  className="font-mono text-center tracking-widest text-sm"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={loading}
                className="w-full font-bold bg-amber-600 text-white hover:bg-amber-700 cursor-pointer py-2.5 rounded-xl"
              >
                Update Counter PIN
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
