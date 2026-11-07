import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  CheckCircle2,
  Copy,
  RefreshCw,
  X,
  Smartphone,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  getActiveTOTPSecret,
  saveActiveTOTPSecret,
  generateNewTOTPSecret,
  getOtpAuthURI,
  verifyTOTPCode
} from '../../services/totpService';

interface TOTPSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const TOTPSetupModal: React.FC<TOTPSetupModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [secret, setSecret] = useState(getActiveTOTPSecret());
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [testCode, setTestCode] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const activeSec = getActiveTOTPSecret();
      setSecret(activeSec);
      renderQR(activeSec);
    }
  }, [isOpen]);

  const renderQR = async (sec: string) => {
    try {
      const uri = getOtpAuthURI(sec);
      const url = await QRCode.toDataURL(uri, {
        width: 220,
        margin: 1.5,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      });
      setQrDataUrl(url);
    } catch (err) {
      console.error('Failed to generate QR code', err);
    }
  };

  const handleGenerateNewSecret = () => {
    const newSec = generateNewTOTPSecret();
    setSecret(newSec);
    renderQR(newSec);
    setVerifyError(null);
  };

  const handleCopySecret = () => {
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);

    if (testCode.trim().length !== 6) {
      setVerifyError('Please enter the 6-digit code from Google Authenticator.');
      return;
    }

    const isValid = await verifyTOTPCode(testCode, secret);
    if (!isValid) {
      setVerifyError('Invalid 6-digit code. Ensure your device clock is synchronized and try again.');
      return;
    }

    // Save and commit secret
    saveActiveTOTPSecret(secret);
    onSuccess();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-7 space-y-5 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-white uppercase tracking-tight">
              Pair Google Authenticator
            </h2>
            <p className="text-xs text-slate-400">
              Scan with Google Authenticator or Microsoft Authenticator
            </p>
          </div>
        </div>

        {/* QR Code Container */}
        <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl shadow-inner mx-auto max-w-[240px]">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Google Authenticator QR Code" className="w-48 h-48 rounded-lg" />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center text-slate-400">
              <QrCode className="w-12 h-12 animate-pulse text-slate-400" />
            </div>
          )}
        </div>

        {/* Manual Key Code */}
        <div className="space-y-1.5 bg-slate-800/60 p-3 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Can't scan? Enter key manually:</span>
            <button
              type="button"
              onClick={handleGenerateNewSecret}
              className="text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Rotate Secret</span>
            </button>
          </div>
          <div className="flex items-center justify-between font-mono font-bold text-amber-300 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 text-xs">
            <span className="tracking-widest">{secret}</span>
            <button
              type="button"
              onClick={handleCopySecret}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Verification Form */}
        <form onSubmit={handleVerify} className="space-y-3">
          <label className="text-xs font-bold text-slate-300 block uppercase tracking-wide">
            Confirm 6-Digit Code from App
          </label>
          <div className="flex gap-2">
            <Input
              type="text"
              maxLength={6}
              placeholder="123456"
              value={testCode}
              onChange={(e) => setTestCode(e.target.value.replace(/\D/g, ''))}
              className="text-center font-mono text-lg font-black tracking-widest bg-slate-950 border-slate-800 text-white placeholder:text-slate-600 focus:border-amber-500 focus:ring-amber-500/20"
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 cursor-pointer shrink-0"
            >
              <ShieldCheck className="w-4 h-4 mr-1" />
              Verify &amp; Save
            </Button>
          </div>

          {verifyError && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{verifyError}</span>
            </div>
          )}
        </form>

        <p className="text-[11px] text-slate-400 text-center">
          Works with Google Authenticator, Microsoft Authenticator, Authy &amp; Apple Passwords.
        </p>
      </div>
    </div>
  );
};
