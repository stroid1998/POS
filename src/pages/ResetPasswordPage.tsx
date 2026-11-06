import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Lock, CheckCircle2, AlertCircle, ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { updateUserPassword } = useAuth();
  const { tenant } = useTenant();
  const navigate = useNavigate();

  // Supabase automatically parses tokens in the URL hash (#access_token=...&type=recovery)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('error=')) {
      setError('Password recovery link is invalid or has expired. Please request a new one.');
    }
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);
    const result = await updateUserPassword(password);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setSuccess(true);
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-primary selection:text-white">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div
            className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transition-colors"
            style={{ backgroundColor: tenant.theme.primary }}
          >
            <KeyRound className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight uppercase">
            Reset Password
          </h1>
          <p className="text-xs text-slate-400">
            Set a new secure password for your {tenant.business_name} account
          </p>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-400">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <div>
              <p className="text-sm font-bold text-emerald-300">Password Updated Successfully!</p>
              <p className="text-xs text-slate-400 mt-1">
                Your credentials have been securely updated. Redirecting to login in 3 seconds...
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => navigate('/login', { replace: true })}
              style={{ backgroundColor: tenant.theme.primary }}
              className="w-full text-white font-bold text-xs"
            >
              Sign In Now
            </Button>
          </div>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">
                New Password
              </label>
              <Input
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                leftIcon={<Lock className="w-4 h-4" />}
                className="bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 focus:border-primary focus:ring-primary/30"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">
                Confirm New Password
              </label>
              <Input
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                leftIcon={<ShieldCheck className="w-4 h-4" />}
                className="bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 focus:border-primary focus:ring-primary/30"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={loading}
              style={{ backgroundColor: tenant.theme.primary }}
              className="w-full font-bold text-sm tracking-wide shadow-md hover:brightness-110 active:scale-98 transition-all text-white border-transparent"
            >
              Save New Password
            </Button>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800">
          <span>{tenant.business_name} • Secure Auth</span>
          <span className="font-mono text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            256-Bit TLS
          </span>
        </div>
      </div>
    </div>
  );
};
