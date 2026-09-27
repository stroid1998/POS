import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Store, ShieldCheck, UserCheck, Lock, Mail, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDemoAccess, setShowDemoAccess] = useState(false);

  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/pos';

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

  const handleQuickLogin = async (role: 'owner' | 'manager' | 'staff') => {
    setError(null);
    setLoading(true);
    const demoEmail =
      role === 'owner'
        ? 'demo-owner@kanwar.com'
        : role === 'manager'
        ? 'demo-manager@kanwar.com'
        : 'demo-staff@kanwar.com';
    const result = await signIn(demoEmail, 'demo');
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-emerald-500 selection:text-white">
      {/* Container */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/30">
            <Store className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">KANWAR ENTERPRISES</h1>
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">
            Shali Bazar, Theog • Agri POS & Mini-ERP
          </p>
          <p className="text-xs text-slate-400">
            Secure billing, orchard credit khata & FEFO batch control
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
              placeholder="cashier@kanwar.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              leftIcon={<Mail className="w-4 h-4" />}
              className="bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 focus:border-emerald-500 focus:ring-emerald-500/30"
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
              className="bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 focus:border-emerald-500 focus:ring-emerald-500/30"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 font-bold text-sm tracking-wide shadow-emerald-700/30"
          >
            Sign In to Terminal
          </Button>
        </form>

        {/* Quick Demo Logins */}
        {/* Toggle between Live Auth & Demo Mode */}
        <div className="pt-3 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {showDemoAccess ? 'Evaluation Quick Access' : 'Demo Evaluation'}
            </span>
            <button
              type="button"
              onClick={() => setShowDemoAccess(!showDemoAccess)}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-2 transition-colors cursor-pointer"
            >
              {showDemoAccess ? 'Hide Demo Logins' : 'Show Demo Logins (1-Click)'}
            </button>
          </div>

          {showDemoAccess && (
            <div className="grid grid-cols-3 gap-2 animate-in fade-in duration-200">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin('owner')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-800/60 border border-slate-700 hover:border-emerald-500/50 hover:bg-slate-800 transition-all text-center group cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-white">Kanwar Ji</span>
                <span className="text-[10px] text-emerald-400 font-medium">Owner</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin('manager')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-800/60 border border-slate-700 hover:border-amber-500/50 hover:bg-slate-800 transition-all text-center group cursor-pointer"
              >
                <UserCheck className="w-5 h-5 text-amber-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-white">Virender</span>
                <span className="text-[10px] text-amber-400 font-medium">Manager</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin('staff')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-800/60 border border-slate-700 hover:border-sky-500/50 hover:bg-slate-800 transition-all text-center group cursor-pointer"
              >
                <UserCheck className="w-5 h-5 text-sky-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-white">Mohit</span>
                <span className="text-[10px] text-sky-400 font-medium">Cashier</span>
              </button>
            </div>
          )}
        </div>

        {/* Regulatory footer */}
        <div className="text-center text-[11px] text-slate-400 pt-2">
          <span>Protected by Postgres Row Level Security (RLS) & IndexedDB Dexie Cache</span>
        </div>
      </div>
    </div>
  );
};
