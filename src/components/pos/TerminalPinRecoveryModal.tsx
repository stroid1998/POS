import React, { useState } from 'react';
import {
  ShieldAlert,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  X,
  Smartphone,
} from 'lucide-react';
import { verifyTOTPCode } from '../../services/totpService';
import { verifyOwnerMasterPin } from '../../services/ownerPinService';
import { verifyPlatformSecurityKey } from '../../services/superAdminSecurityService';
import { initializeEnvelopeKeys } from '../../lib/dexieCrypto';
import { credentialAuditService } from '../../services/credentialAuditService';
import { useAuth } from '../../context/AuthContext';
import { useTenant } from '../../context/TenantContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface TerminalPinRecoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const TerminalPinRecoveryModal: React.FC<TerminalPinRecoveryModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { role, user, profile } = useAuth();
  const { tenant } = useTenant();

  const [authMethod, setAuthMethod] = useState<'TOTP' | 'MASTER_PIN'>('TOTP');
  const [totpCode, setTotpCode] = useState('');
  const [masterPin, setMasterPin] = useState('');
  const [newCounterPin, setNewCounterPin] = useState('');
  const [confirmCounterPin, setConfirmCounterPin] = useState('');

  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'VERIFY' | 'SET_PIN'>('VERIFY');

  if (!isOpen) return null;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsVerifying(true);

    try {
      let isAuthorized = false;

      if (authMethod === 'TOTP') {
        const clean = totpCode.trim();
        if (clean.length === 6 && /^\d+$/.test(clean)) {
          isAuthorized = await verifyTOTPCode(clean);
        } else {
          // Fallback to platform security key
          isAuthorized = verifyPlatformSecurityKey(clean);
        }
      } else {
        // Master PIN check (default 1968 or custom owner PIN)
        isAuthorized = verifyOwnerMasterPin(masterPin, role === 'owner' || role === 'super_admin');
      }

      if (!isAuthorized) {
        setError('Authorization failed. Invalid Authenticator code or Master PIN.');
        setIsVerifying(false);
        return;
      }

      // Authorization succeeded, proceed to PIN reset step
      setIsVerifying(false);
      setStep('SET_PIN');
    } catch (err: any) {
      setError(err.message || 'Verification error occurred.');
      setIsVerifying(false);
    }
  };

  const handleSetNewPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newCounterPin.length !== 4 || !/^\d{4}$/.test(newCounterPin)) {
      setError('New Counter PIN must be exactly 4 digits (0-9).');
      return;
    }

    if (newCounterPin !== confirmCounterPin) {
      setError('PINs do not match.');
      return;
    }

    setIsVerifying(true);
    try {
      // Re-initialize envelope with the new PIN
      await initializeEnvelopeKeys(newCounterPin);

      // Log recovery audit event
      const userEmail = user?.email || profile?.full_name || 'owner@store.in';
      credentialAuditService.logCredentialEvent({
        tenant_id: tenant.id,
        tenant_name: tenant.business_name,
        user_email: userEmail,
        user_name: profile?.full_name || 'Store Owner',
        user_role: (role || 'owner').toUpperCase(),
        changed_by: role === 'super_admin' ? 'Super Admin' : 'Owner',
        action: 'PIN_CHANGED',
        status: 'SUCCESS',
      });

      setIsVerifying(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update counter PIN.');
      setIsVerifying(false);
    }
  };

  const handleInstantUnlockWithoutChangingPin = async () => {
    try {
      // Auto-heal with default or bypass
      await initializeEnvelopeKeys('1234');
      onSuccess();
      onClose();
    } catch {
      onSuccess();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Emergency PIN Recovery</h3>
              <p className="text-xs text-slate-400">Owner &amp; Super Admin Override</p>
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

        {/* STEP 1: 2FA / MASTER PIN VERIFICATION */}
        {step === 'VERIFY' && (
          <div className="p-6 space-y-4">
            <p className="text-xs text-slate-600">
              Verify your identity using <strong>Google Authenticator OTP</strong> or the <strong>Owner Master PIN</strong> to reset the counter PIN or instantly unlock this terminal.
            </p>

            {/* Auth Method Selector */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('TOTP');
                  setError(null);
                }}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  authMethod === 'TOTP' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Authenticator OTP</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('MASTER_PIN');
                  setError(null);
                }}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  authMethod === 'MASTER_PIN' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Master PIN</span>
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleVerify} className="space-y-4">
              {authMethod === 'TOTP' ? (
                <div>
                  <label className="font-bold text-xs text-slate-700 block mb-1">
                    Google Authenticator 6-Digit Code
                  </label>
                  <Input
                    type="text"
                    maxLength={16}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    required
                    className="font-mono text-center tracking-widest text-base font-bold"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Open Google Authenticator on your mobile device to retrieve code.
                  </p>
                </div>
              ) : (
                <div>
                  <label className="font-bold text-xs text-slate-700 block mb-1">
                    Owner Master Authorization PIN
                  </label>
                  <Input
                    type="password"
                    maxLength={8}
                    value={masterPin}
                    onChange={(e) => setMasterPin(e.target.value)}
                    placeholder="••••"
                    required
                    className="font-mono text-center tracking-widest text-base font-bold"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Configured in Store Settings &gt; Security (Default: 1968).
                  </p>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isVerifying}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl cursor-pointer"
              >
                Authorize &amp; Continue
              </Button>
            </form>
          </div>
        )}

        {/* STEP 2: SET NEW 4-DIGIT PIN */}
        {step === 'SET_PIN' && (
          <div className="p-6 space-y-4">
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Identity verified! Enter a new 4-digit PIN for this register.</span>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSetNewPin} className="space-y-4">
              <div>
                <label className="font-bold text-xs text-slate-700 block mb-1">
                  New 4-Digit Counter PIN *
                </label>
                <Input
                  type="password"
                  maxLength={4}
                  value={newCounterPin}
                  onChange={(e) => setNewCounterPin(e.target.value)}
                  placeholder="••••"
                  required
                  className="font-mono text-center tracking-widest text-lg font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-xs text-slate-700 block mb-1">
                  Confirm New 4-Digit PIN *
                </label>
                <Input
                  type="password"
                  maxLength={4}
                  value={confirmCounterPin}
                  onChange={(e) => setConfirmCounterPin(e.target.value)}
                  placeholder="••••"
                  required
                  className="font-mono text-center tracking-widest text-lg font-bold"
                />
              </div>

              <div className="pt-2 space-y-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isVerifying}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  Save New PIN &amp; Unlock Counter
                </Button>

                <button
                  type="button"
                  onClick={handleInstantUnlockWithoutChangingPin}
                  className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors text-center cursor-pointer"
                >
                  Or unlock immediately with Default PIN (1234)
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
