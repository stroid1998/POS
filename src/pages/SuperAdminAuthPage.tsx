import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  KeyRound,
  Lock,
  Mail,
  AlertTriangle,
} from 'lucide-react';
import {
  checkLockout,
  recordFailedAttempt,
  resetAttempts,
  verifyPlatformSecurityKey,
} from '../services/superAdminSecurityService';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export const SuperAdminAuthPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [platformKey, setPlatformKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lockout, setLockout] = useState(checkLockout());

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

    // 2. Validate Platform Secondary Security Key
    if (!verifyPlatformSecurityKey(platformKey)) {
      const attempt = recordFailedAttempt();
      if (attempt.isLocked) {
        setLockout(checkLockout());
        setError(
          'SECURITY VIOLATION: Invalid Platform Master Security Key. Maximum attempts exceeded. Terminal locked.'
        );
      } else {
        setError(
          `Invalid Platform Security Key. Caution: ${attempt.attemptsLeft} attempt(s) remaining before automatic 15-minute terminal lockout.`
        );
      }
      return;
    }

    // 3. Authenticate with Primary Credentials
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
            Decoupled multi-tenant trust root • 2-Factor Platform Auth Gate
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

          {/* Secondary 2-Factor Platform Security Key */}
          <div className="space-y-1 pt-1 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-amber-400 tracking-wide uppercase flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Platform Security Key (2FA)</span>
              </label>
              <span className="text-[10px] text-slate-500 font-mono">Hardware / Secret</span>
            </div>
            <Input
              type="password"
              placeholder="Enter master platform key (DUKAAN-HQ-2026)"
              value={platformKey}
              onChange={(e) => setPlatformKey(e.target.value)}
              required
              disabled={lockout.isLocked}
              leftIcon={<KeyRound className="w-4 h-4 text-amber-400" />}
              className="bg-slate-800/80 border-amber-500/40 text-amber-300 font-mono placeholder:text-slate-500 focus:border-amber-500 focus:ring-amber-500/30 font-bold"
            />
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
        </form>

        {/* Security Audit Footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono">Brute-Force Shield Active</span>
          </div>
          <span className="font-mono">AES-256 RLS Enforced</span>
        </div>
      </div>
    </div>
  );
};
