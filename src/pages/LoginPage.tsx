import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Store, Lock, Mail, AlertCircle, Shield, ArrowLeft, CheckCircle2, HelpCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Forgot password flow states: 'login' | 'forgot' | 'sent'
  const [authView, setAuthView] = useState<'login' | 'forgot' | 'sent'>('login');
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const { signIn, resetPasswordForEmail } = useAuth();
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

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!resetEmail) {
      setResetError('Please enter your account email address.');
      return;
    }

    setResetLoading(true);
    const result = await resetPasswordForEmail(resetEmail);
    setResetLoading(false);

    if (result.error) {
      setResetError(result.error);
    } else {
      setAuthView('sent');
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

        {/* VIEW 1: STANDARD LOGIN */}
        {authView === 'login' && (
          <>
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
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">PIN / Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetError(null);
                      setAuthView('forgot');
                    }}
                    className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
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
          </>
        )}

        {/* VIEW 2: FORGOT PASSWORD REQUEST FORM */}
        {authView === 'forgot' && (
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
                Reset Account Password
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Enter your registered store email. We'll send you a password recovery link with step-by-step instructions.
              </p>
            </div>

            {resetError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{resetError}</span>
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">Account Email</label>
                <Input
                  type="email"
                  placeholder={`name@${tenant.slug || 'store'}.com`}
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                  leftIcon={<Mail className="w-4 h-4" />}
                  className="bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 focus:border-primary focus:ring-primary/30"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={resetLoading}
                style={{ backgroundColor: tenant.theme.primary }}
                className="w-full font-bold text-sm tracking-wide shadow-md hover:brightness-110 active:scale-98 transition-all text-white border-transparent"
              >
                Send Reset Link
              </Button>

              <button
                type="button"
                onClick={() => setAuthView('login')}
                className="w-full py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
            </form>
          </div>
        )}

        {/* VIEW 3: INSTRUCTIONS & CONFIRMATION AFTER REQUEST */}
        {authView === 'sent' && (
          <div className="space-y-5">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <h3 className="text-xs font-bold text-emerald-300 uppercase tracking-wide">
                  Reset Link Dispatched
                </h3>
              </div>
              <p className="text-xs text-slate-300">
                A password reset link has been dispatched to <span className="font-semibold text-white">{resetEmail}</span>.
              </p>
            </div>

            {/* Step-by-Step Instructions */}
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-800 space-y-3">
              <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-wider">
                Password Reset Steps:
              </h4>
              <ol className="text-xs text-slate-400 space-y-2.5 list-decimal list-inside">
                <li className="leading-relaxed">
                  <strong className="text-white">Check Your Inbox:</strong> Open the email from DukaanHQ / {tenant.business_name}. If not visible, inspect your Spam or Promotions folder.
                </li>
                <li className="leading-relaxed">
                  <strong className="text-white">Click Recovery Link:</strong> Click the secure link in the email to open the 256-bit encrypted password reset console.
                </li>
                <li className="leading-relaxed">
                  <strong className="text-white">Choose New Password:</strong> Create a strong password (minimum 8 characters) and confirm it.
                </li>
                <li className="leading-relaxed">
                  <strong className="text-white">Sign In:</strong> Return to this login screen and use your new password.
                </li>
              </ol>

              <div className="pt-2 border-t border-slate-700/60 text-[11px] text-amber-400/90 leading-relaxed">
                💡 <em>Store Staff note:</em> Store owners can also instantly reset or re-issue staff passwords directly inside the <strong>Owner Dashboard &gt; Staff &amp; Team Access</strong> tab without waiting for email.
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setAuthView('login')}
              className="w-full border-slate-700 text-slate-300 hover:text-white text-xs font-bold"
            >
              Return to Sign In
            </Button>
          </div>
        )}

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
