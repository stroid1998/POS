import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Store, Lock, Mail, AlertCircle, Shield } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { signIn, signInWithGoogle } = useAuth();
  const { tenant, allTenants, switchTenant } = useTenant();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/pos';
  const isAdminMode = location.search.includes('admin') || location.search.includes('portal');

  // Auto-heal: If not in platform admin mode, ensure active store is Kanwar Enterprises
  React.useEffect(() => {
    if (!isAdminMode && tenant.slug !== 'kanwar') {
      const kanwarTenant = allTenants.find((t) => t.slug === 'kanwar') || allTenants[0];
      if (kanwarTenant && kanwarTenant.id !== tenant.id) {
        switchTenant(kanwarTenant.id);
      }
    }
  }, [isAdminMode, tenant.id, tenant.slug, allTenants, switchTenant]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await signIn(email, password);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      navigate(from, { replace: true });
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    setGoogleLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-primary selection:text-white">
      {/* Container */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Multi-tenant fleet switcher (Strictly gated to Platform Super Admin maintenance mode) */}
        {isAdminMode && allTenants.length > 1 && (
          <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Store:</span>
            <select
              value={tenant.id}
              onChange={(e) => switchTenant(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-xs font-semibold text-white rounded-lg px-2.5 py-1 focus:ring-primary focus:border-primary outline-hidden cursor-pointer"
            >
              {allTenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.business_name} ({t.sector.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div
            className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transition-colors"
            style={{ backgroundColor: tenant.theme.primary }}
          >
            {tenant.logo_url ? (
              <img src={tenant.logo_url} alt={tenant.business_name} className="w-9 h-9 object-contain" />
            ) : (
              <Store className="w-8 h-8" />
            )}
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight uppercase">
            {tenant.business_name}
          </h1>
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: tenant.theme.primary_light }}
          >
            {tenant.tagline || 'Modern POS & Retail ERP'}
          </p>
          <p className="text-xs text-slate-400">
            Secure billing, offline sync & automated ledger
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-400">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">Email Address</label>
            <Input
              type="email"
              placeholder={`cashier@${tenant.slug || 'store'}.com`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              leftIcon={<Mail className="w-4 h-4" />}
              className="bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 focus:border-primary focus:ring-primary/30"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">PIN / Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              leftIcon={<Lock className="w-4 h-4" />}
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
            Sign In to {tenant.business_name}
          </Button>
        </form>

        {/* Google OAuth & Alternate Auth Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-slate-900 px-3 text-slate-400 font-semibold tracking-wider text-[10px]">
              Or continue with
            </span>
          </div>
        </div>

        {/* Google Sign In Button */}
        <div>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800/90 hover:bg-slate-750 border border-slate-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-3 cursor-pointer shadow-xs active:scale-98 hover:border-slate-600 disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{googleLoading ? 'Connecting to Google...' : 'Sign in with Google'}</span>
          </button>
        </div>

        {/* Super Admin Access: Only revealed when ?admin=true is passed in URL */}
        {isAdminMode && (
          <div className="pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={async () => {
                await signIn('demo-admin@dukaanhq.com', 'demo');
                navigate('/admin/tenants', { replace: true });
              }}
              className="w-full py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-2 active:scale-95"
            >
              <Shield className="w-4 h-4 text-amber-400" />
              <span>⚡ DukaanHQ Super Admin Master Portal</span>
            </button>
          </div>
        )}

        {/* Footer: For store customers, shows store copyright & offline capability */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800">
          <span>{tenant.business_name} • Point of Sale</span>
          <span className="font-mono text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Offline Sync Ready
          </span>
        </div>
      </div>
    </div>
  );
};
