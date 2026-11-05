import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  Copy,
  CheckCircle2,
  RefreshCw,
  Send,
  X,
  Mail,
  Eye,
  EyeOff,
} from 'lucide-react';
import { TenantConfig } from '../../types/tenant';
import {
  generateStrongPassword,
  formatCredentialHandoverText,
} from '../../services/credentialGeneratorService';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Button } from '../ui/Button';

interface ProvisionCredentialsModalProps {
  tenant: TenantConfig;
  isOpen: boolean;
  onClose: () => void;
}

export const ProvisionCredentialsModal: React.FC<ProvisionCredentialsModalProps> = ({
  tenant,
  isOpen,
  onClose,
}) => {
  const [email, setEmail] = useState(
    tenant.store_settings.email || `owner@${tenant.slug || 'kanwar'}.in`
  );
  const [fullName, setFullName] = useState(tenant.contact_person || 'Business Owner');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'owner' | 'manager' | 'staff'>('owner');
  const [showPassword, setShowPassword] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);
  const [createdSummary, setCreatedSummary] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPassword(generateStrongPassword(16));
      setEmail(tenant.store_settings.email || `owner@${tenant.slug || 'kanwar'}.in`);
      setFullName(tenant.contact_person || 'Business Owner');
      setStatusMessage(null);
      setCreatedSummary(null);
      setCopied(false);
    }
  }, [isOpen, tenant]);

  if (!isOpen) return null;

  const handleRegeneratePassword = () => {
    setPassword(generateStrongPassword(16));
    setStatusMessage(null);
  };

  const handleCopyHandover = () => {
    if (!createdSummary) return;
    navigator.clipboard.writeText(createdSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    if (!createdSummary) return;
    const url = `https://wa.me/?text=${encodeURIComponent(createdSummary)}`;
    window.open(url, '_blank');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsCreating(true);

    const loginUrl = `${window.location.origin}/login`;
    const handover = formatCredentialHandoverText({
      businessName: tenant.business_name,
      loginUrl,
      email: email.trim(),
      temporaryPassword: password,
      role,
      ownerPin: role === 'owner' ? '1968' : undefined,
    });

    try {
      if (!isSupabaseConfigured) {
        // Local sandbox simulation
        await new Promise((r) => setTimeout(r, 600));
        setCreatedSummary(handover);
        setStatusMessage({
          text: `Credentials provisioned for ${email.trim()} in local demo session. Handover sheet generated.`,
          type: 'success',
        });
        setIsCreating(false);
        return;
      }

      // Try creating user in Supabase Auth via signUp
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            full_name: fullName.trim(),
            tenant_id: tenant.id,
            role: role,
          },
        },
      });

      if (authError) {
        // If user already exists, update their profile
        setStatusMessage({
          text: `Notice: ${authError.message}. Handover sheet generated with the generated password.`,
          type: 'error',
        });
      } else {
        // Insert or update profile
        if (authData.user) {
          await supabase.from('profiles').upsert({
            id: authData.user.id,
            full_name: fullName.trim(),
            role: role,
            tenant_id: tenant.id,
          });
        }
        setStatusMessage({
          text: `Account created successfully and linked to ${tenant.business_name}.`,
          type: 'success',
        });
      }

      setCreatedSummary(handover);
    } catch (err: any) {
      setStatusMessage({
        text: err.message || 'Credential provisioning error',
        type: 'error',
      });
      setCreatedSummary(handover);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-150 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                Provision Credentials: {tenant.business_name}
              </h3>
              <p className="text-xs text-slate-400">
                Directly register login credentials and generate secure handover dossier
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1 uppercase tracking-wider text-[11px]">
                Account Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold focus:ring-2 focus:ring-amber-500 outline-none"
              >
                <option value="owner">👑 Store Owner (Full Access)</option>
                <option value="manager">💼 Store Manager</option>
                <option value="staff">🛒 Counter Cashier</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-300 block mb-1 uppercase tracking-wider text-[11px]">
                Full Name / Contact Person
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1 uppercase tracking-wider text-[11px]">
              Login Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white font-mono font-semibold focus:ring-2 focus:ring-amber-500 outline-none"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
                Cryptographic Strong Password
              </label>
              <button
                type="button"
                onClick={handleRegeneratePassword}
                className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Regenerate (16 chars)</span>
              </button>
            </div>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-3 pr-10 py-2 text-amber-300 font-mono font-bold tracking-wider focus:ring-2 focus:ring-amber-500 outline-none text-xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMessage.text}</span>
            </div>
          )}

          {!createdSummary ? (
            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onClose}
                className="bg-slate-800 text-slate-300 border-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isCreating}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold border-transparent"
              >
                Create & Generate Handover
              </Button>
            </div>
          ) : (
            <div className="pt-2 space-y-3">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 whitespace-pre-wrap leading-relaxed">
                {createdSummary}
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyHandover}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center gap-1.5 transition-all text-xs border border-slate-700 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                    <span>{copied ? 'Copied to Clipboard!' : 'Copy Dossier'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 transition-all text-xs cursor-pointer shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>WhatsApp Handover</span>
                  </button>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={onClose}
                  className="bg-slate-800 text-slate-300 border-slate-700"
                >
                  Done
                </Button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
