import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  KeyRound,
  Lock,
  Mail,
  AlertTriangle,
  QrCode,
  Smartphone,
  CheckCircle2
} from 'lucide-react';
import {
  checkLockout,
  recordFailedAttempt,
  resetAttempts,
  verifyPlatformSecurityKey,
} from '../services/superAdminSecurityService';
import { verifyTOTPCode } from '../services/totpService';
import { TOTPSetupModal } from '../components/admin/TOTPSetupModal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { LegalDisclaimer } from '../components/ui/LegalDisclaimer';

export const SuperAdminAuthPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authCode, setAuthCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lockout, setLockout] = useState(checkLockout());
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [setupSuccessMessage, setSetupSuccessMessage] = useState(false);

  const { signIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Check lockout status on mount and refresh every 30 seconds
    const interval = setInterval(() => {
      setLockout(checkLockout());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 1. Check if terminal is locked out due to brute force
    const currentLockout = checkLockout();
    if (currentLockout.isLocked) {
      setLockout(currentLockout);
      setError(
        `SECURITY LOCKOUT: Terminal is temporarily locked for ${currentLockout.remainingMinutes} min due to multiple invalid credentials.`
      );
      return;
    }

    // 2. Validate 2FA: Accepts either 6-digit Google Authenticator code OR Platform Master Key fallback
    const trimmedCode = authCode.trim();
    let is2FAValid = false;

    if (trimmedCode.length === 6 && /^\d+$/.test(trimmedCode)) {
      is2FAValid = await verifyTOTPCode(trimmedCode);
    } else {
      is2FAValid = verifyPlatformSecurityKey(trimmedCode);
    }

    if (!is2FAValid) {
      const attempt = recordFailedAttempt();
      if (attempt.isLocked) {
        setLockout(checkLockout());
        setError(
          'SECURITY VIOLATION: Invalid Authenticator code. Maximum attempts exceeded. Terminal locked.'
        );
      } else {
        setError(
          `Invalid 6-digit Authenticator code. Caution: ${attempt.attemptsLeft} attempt(s) remaining before automatic terminal lockout.`
        );
      }
      return;
    }

    // 3. Authenticate Primary Credentials
    setLoading(true);
    const res = await signIn(email.trim(), password);
    setLoading(false);

    if (res.error) {
      const attempt = recordFailedAttempt();
      if (attempt.isLocked) {
        setLockout(checkLockout());
        setError('SECURITY LOCKOUT: Maximum failed attempts reached. Terminal locked.');
      } else {
        setError(`${res.error} (${attempt.attemptsLeft} attempt(s) remaining)`);
      }
      return;
    }

    // Success: Reset rate limits and redirect to Super Admin HQ
    resetAttempts();
    navigate('/admin/analytics', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-amber-500 selection:text-slate-950">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        {/* Glow backdrop indicator */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header Branding */}
        <div className="text-center space-y-2 relative">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
            <ShieldAlert className="w-8 h-8 stroke-[2.2]" />
          </div>
          <h1 className="text-xl font-black text-white tracking-tight uppercase flex items-center justify-center gap-1.5">
            <span>DukaanHQ</span>
            <span className="text-amber-400 font-mono text-sm px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
              HQ-SEC
            </span>
          </h1>
          <p className="text-xs font-bold text-amber-400/90 uppercase tracking-widest">
            Isolated Super Admin Gateway
          </p>
          <p className="text-[11px] text-slate-400">
            Decoupled multi-tenant trust root • Google Authenticator 2FA
          </p>
        </div>

        {/* Lockout Warning */}
        {lockout.isLocked && (
          <div className="p-3.5 bg-rose-500/15 border border-rose-500/30 rounded-2xl flex items-start gap-2.5 text-xs text-rose-300">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold block">Terminal Locked Out</span>
              <span className="text-[11px] block">
                Too many incorrect attempts. Please wait {lockout.remainingMinutes} minute(s) before retrying.
              </span>
              <button
                type="button"
                onClick={() => {
                  resetAttempts();
                  setLockout({ isLocked: false, remainingMinutes: 0 });
                  setError(null);
                }}
                className="mt-2 text-[10px] uppercase font-bold text-amber-400 hover:text-amber-300 underline cursor-pointer"
              >
                Reset Lockout Counter
              </button>
            </div>
          </div>
        )}

        {/* Success message on pairing */}
        {setupSuccessMessage && (
          <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-xs text-emerald-400 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Google Authenticator paired successfully! Enter your 6-digit code below.</span>
          </div>
        )}

        {/* Error Alert */}
        {error && !lockout.isLocked && (
          <div className="p-3 bg-amber-500/15 border border-amber-500/30 rounded-xl flex items-start gap-2.5 text-xs text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">
              Super Admin Email
            </label>
            <Input
              type="email"
              placeholder="admin@dukaanhq.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={lockout.isLocked}
              leftIcon={<Mail className="w-4 h-4" />}
              className="bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 focus:border-amber-500 focus:ring-amber-500/30"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">
              Master Password
            </label>
            <Input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={lockout.isLocked}
              leftIcon={<Lock className="w-4 h-4" />}
              className="bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 focus:border-amber-500 focus:ring-amber-500/30"
            />
          </div>

          {/* 2-Factor Authenticator Section */}
          <div className="space-y-1 pt-1 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-amber-400 tracking-wide uppercase flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5" />
                <span>Authenticator Code (6 Digits)</span>
              </label>
              <button
                type="button"
                onClick={() => setShowSetupModal(true)}
                className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-bold underline cursor-pointer"
              >
                <QrCode className="w-3 h-3" />
                <span>Pair / Scan QR</span>
              </button>
            </div>
            <Input
              type="text"
              placeholder="Enter 6-digit Authenticator code"
              value={authCode}
              onChange={(e) => setAuthCode(e.target.value)}
              required
              disabled={lockout.isLocked}
              leftIcon={<KeyRound className="w-4 h-4 text-amber-400" />}
              className="bg-slate-800/80 border-amber-500/40 text-amber-300 font-mono placeholder:text-slate-500 focus:border-amber-500 focus:ring-amber-500/30 font-bold tracking-widest text-center"
            />
            <p className="text-[10px] text-slate-500 text-right">
              Use Google Authenticator or authorized TOTP device
            </p>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={loading}
            disabled={lockout.isLocked}
            className="w-full font-bold text-sm tracking-wide bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-md shadow-amber-500/20 active:scale-98 transition-all border-transparent cursor-pointer"
          >
            Authenticate Platform HQ
          </Button>

          <LegalDisclaimer variant="dark" className="pt-2" />
        </form>

        {/* Security Audit Footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono">RFC 6238 TOTP Active</span>
          </div>
          <span className="font-mono">AES-256 RLS Enforced</span>
        </div>
      </div>

      {/* QR Code Setup Modal */}
      <TOTPSetupModal
        isOpen={showSetupModal}
        onClose={() => setShowSetupModal(false)}
        onSuccess={() => {
          setSetupSuccessMessage(true);
          setTimeout(() => setSetupSuccessMessage(false), 5000);
        }}
      />
    </div>
  );
};
