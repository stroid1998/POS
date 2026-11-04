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

  const { signIn } = useAuth();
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

        {/* 1-Click Quick Login for Local Terminal / Testing */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <p className="text-[11px] font-bold text-slate-400 text-center uppercase tracking-wider">
            Quick Offline / Terminal Login
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={async () => {
                await signIn(`demo-owner@${tenant.slug || 'kanwar'}.com`, 'demo');
                navigate(from, { replace: true });
              }}
              className="py-2 px-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-400 text-xs font-bold transition-all text-center cursor-pointer active:scale-95"
            >
              👑 Owner
            </button>
            <button
              type="button"
              onClick={async () => {
                await signIn(`demo-manager@${tenant.slug || 'kanwar'}.com`, 'demo');
                navigate(from, { replace: true });
              }}
              className="py-2 px-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-400 text-xs font-bold transition-all text-center cursor-pointer active:scale-95"
            >
              💼 Manager
            </button>
            <button
              type="button"
              onClick={async () => {
                await signIn(`demo-staff@${tenant.slug || 'kanwar'}.com`, 'demo');
                navigate(from, { replace: true });
              }}
              className="py-2 px-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-400 text-xs font-bold transition-all text-center cursor-pointer active:scale-95"
            >
              🛒 Cashier
            </button>
            <button
              type="button"
              onClick={async () => {
                await signIn(`demo-field@${tenant.slug || 'kanwar'}.com`, 'demo');
                navigate('/field-sales', { replace: true });
              }}
              className="py-2 px-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-400 text-xs font-bold transition-all text-center cursor-pointer active:scale-95"
            >
              📱 Field Agent
            </button>
          </div>

          {/* Super Admin Access: Only revealed when ?admin=true is passed */}
          {isAdminMode && (
            <button
              type="button"
              onClick={async () => {
                await signIn('demo-admin@dukaanhq.com', 'demo');
                navigate('/admin/tenants', { replace: true });
              }}
              className="w-full mt-2 py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-2 active:scale-95"
            >
              <Shield className="w-4 h-4 text-amber-400" />
              <span>⚡ DukaanHQ Super Admin Master Portal</span>
            </button>
          )}
        </div>

        {/* Footer: For store customers, shows store copyright; for platform admin, shows HQ toggle */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800">
          <span>{tenant.business_name} • Point of Sale</span>
          {isAdminMode ? (
            <button
              type="button"
              onClick={async () => {
                await signIn('demo-admin@dukaanhq.com', 'demo');
                navigate('/admin/tenants', { replace: true });
              }}
              className="flex items-center gap-1 text-slate-400 hover:text-amber-400 font-semibold transition-colors cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-amber-500" />
              <span>Platform HQ</span>
            </button>
          ) : (
            <span className="font-mono text-[10px] text-slate-600">v1.0 Retail PWA</span>
          )}
        </div>
      </div>
    </div>
  );
};
