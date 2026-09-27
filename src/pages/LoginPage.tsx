import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Store, Lock, Mail, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
            Agri POS & Mini-ERP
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

        {/* 1-Click Quick Login for Local Terminal / Testing */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <p className="text-[11px] font-bold text-slate-400 text-center uppercase tracking-wider">
            Quick Offline / Terminal Login
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={async () => {
                await signIn('demo-owner@kanwar.com', 'demo');
                navigate(from, { replace: true });
              }}
              className="py-2 px-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-400 text-xs font-bold transition-all text-center cursor-pointer active:scale-95"
            >
              👑 Owner
            </button>
            <button
              type="button"
              onClick={async () => {
                await signIn('demo-manager@kanwar.com', 'demo');
                navigate(from, { replace: true });
              }}
              className="py-2 px-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-400 text-xs font-bold transition-all text-center cursor-pointer active:scale-95"
            >
              💼 Manager
            </button>
            <button
              type="button"
              onClick={async () => {
                await signIn('demo-staff@kanwar.com', 'demo');
                navigate(from, { replace: true });
              }}
              className="py-2 px-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-400 text-xs font-bold transition-all text-center cursor-pointer active:scale-95"
            >
              🛒 Cashier
            </button>
          </div>
        </div>

        {/* Regulatory footer */}
        <div className="text-center text-[11px] text-slate-400 pt-1 border-t border-slate-800">
          <span>Protected by Postgres Row Level Security (RLS) & IndexedDB Dexie Cache</span>
        </div>
      </div>
    </div>
  );
};
