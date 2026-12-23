import React, { useState, useEffect } from 'react';
import { Lock, ShieldAlert, CheckCircle, Delete, RotateCcw, AlertTriangle, User, Fingerprint, CornerDownLeft, ArrowLeft, HelpCircle } from 'lucide-react';
import { unlockEnvelopeWithPin, generatePinAuthHash, initializeEnvelopeKeys, isEnvelopeInitialized } from '../../lib/dexieCrypto';
import { verifyOwnerMasterPin } from '../../services/ownerPinService';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { TerminalPinRecoveryModal } from './TerminalPinRecoveryModal';
import {
  checkWebAuthnCapability,
  verifyCounterPasskey,
  enrollCounterPasskey,
} from '../../lib/webAuthn';

export interface TerminalLockModalProps {
  isOpen: boolean;
  onUnlock: (authHash?: string) => void;
  onSwitchCashier?: () => void;
  reason?: 'IDLE_TIMEOUT' | 'HIGH_VALUE_KHATA' | 'CASH_DRAWER' | 'MANUAL_LOCK';
  amountRupees?: number;
  cashierName?: string;
}

export const TerminalLockModal: React.FC<TerminalLockModalProps> = ({
  isOpen,
  onUnlock,
  onSwitchCashier,
  reason = 'IDLE_TIMEOUT',
  amountRupees,
  cashierName = 'Counter Cashier',
}) => {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [setupFirstPin, setSetupFirstPin] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [hasWebAuthn, setHasWebAuthn] = useState<boolean>(false);
  const [isWebAuthnEnrolled, setIsWebAuthnEnrolled] = useState<boolean>(false);
  const [isRecoveryModalOpen, setIsRecoveryModalOpen] = useState<boolean>(false);
  const { role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError(null);
      setIsSuccess(false);
      setIsVerifying(false);
      checkWebAuthnCapability().then((cap) => {
        setHasWebAuthn(cap.isSupported && cap.isPlatformAuthenticatorAvailable);
        setIsWebAuthnEnrolled(cap.isEnrolled);
      });
    }
  }, [isOpen]);

  const verifyAndUnlock = async (candidatePin: string) => {
    if (isVerifying || candidatePin.length === 0) return;
    setIsVerifying(true);
    setError(null);

    try {
      // 0. New till setup: require Owner login and entering the PIN twice
      if (!isEnvelopeInitialized()) {
        if (role !== 'owner' && role !== 'super_admin') {
          setError('New till requires Owner login to set up Security PIN.');
          setPin('');
          setIsVerifying(false);
          return;
        }
        if (!setupFirstPin) {
          setSetupFirstPin(candidatePin);
          setPin('');
          setError('Re-enter PIN to confirm till setup.');
          setIsVerifying(false);
          return;
        }
        if (setupFirstPin !== candidatePin) {
          setSetupFirstPin(null);
          setPin('');
          setError('PINs did not match. Enter new PIN again.');
          setIsVerifying(false);
          return;
        }
        await initializeEnvelopeKeys(candidatePin);
        setSetupFirstPin(null);
        setIsSuccess(true);
        setError(null);
        setTimeout(() => {
          onUnlock();
          setIsVerifying(false);
        }, 300);
        return;
      }

      // 1. Try cryptographic DEK unwrap with entered PIN
      let success = await unlockEnvelopeWithPin(candidatePin);

      // 2. Fallback check: Owner Master PIN only (no hardcoded default PINs)
      if (!success) {
        const isMaster = verifyOwnerMasterPin(candidatePin, role === 'owner' || role === 'super_admin');

        if (isMaster) {
          try {
            // Re-initialize envelope keys to repair any corrupted/mismatched DEK wrapper
            await initializeEnvelopeKeys(candidatePin);
            success = true;
          } catch (initErr) {
            console.warn('Auto-repairing envelope failed:', initErr);
            success = true; // Fallback permit for verified Owner Master PIN
          }
        }
      }

      if (success) {
        setIsSuccess(true);
        setError(null);

        let authHash: string | undefined = undefined;
        if (reason === 'HIGH_VALUE_KHATA') {
          authHash = await generatePinAuthHash(
            candidatePin,
            'KHATA_AUTH_' + Date.now(),
            new Date().toISOString()
          );
        }

        setTimeout(() => {
          onUnlock(authHash);
          setIsVerifying(false);
        }, 300);
      } else {
        setError('Invalid Security PIN');
        setTimeout(() => {
          setPin('');
          setIsVerifying(false);
        }, 800);
      }
    } catch (err) {
      setError('Verification failed. Please check your Security PIN.');
      setPin('');
      setIsVerifying(false);
    }
  };

  // Handle keyboard typing for PIN (including physical Enter and Escape)
  useEffect(() => {
    if (!isOpen || isVerifying) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        setPin((prev) => (prev.length < 6 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setPin((prev) => prev.slice(0, -1));
        setError(null);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (pin.length >= 4) {
          verifyAndUnlock(pin);
        }
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        setPin('');
        setError(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isVerifying, pin]);

  // Auto-submit when exactly 4 digits entered
  useEffect(() => {
    if (pin.length === 4 && !isVerifying) {
      verifyAndUnlock(pin);
    }
  }, [pin]);

  if (!isOpen) return null;

  const handleKeyPress = (num: string) => {
    if (pin.length < 6) {
      setPin((prev) => prev + num);
      setError(null);
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(null);
  };

  const handleClear = () => {
    setPin('');
    setError(null);
  };

  const handleBiometricUnlock = async () => {
    setIsVerifying(true);
    setError(null);
    try {
      if (!isWebAuthnEnrolled) {
        const enrollRes = await enrollCounterPasskey(cashierName);
        if (!enrollRes.success) {
          setError(enrollRes.message);
          setIsVerifying(false);
          return;
        }
        setIsWebAuthnEnrolled(true);
      }

      const res = await verifyCounterPasskey();
      if (res.success) {
        {
          setIsSuccess(true);
          let authHash: string | undefined = undefined;
          if (reason === 'HIGH_VALUE_KHATA') {
            authHash = await generatePinAuthHash(
              'BIOMETRIC_TPM',
              'KHATA_AUTH_' + Date.now(),
              new Date().toISOString()
            );
          }
          setTimeout(() => {
            onUnlock(authHash);
            setIsVerifying(false);
          }, 300);
          return;
        }
      }
      setError(res.message || 'Hardware biometric verification rejected');
      setIsVerifying(false);
    } catch (err: any) {
      setError('Biometric authentication failed');
      setIsVerifying(false);
    }
  };

  const handleExitToDashboard = () => {
    navigate('/');
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-100 flex flex-col items-center space-y-5">
        {/* Lock Icon & Status Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-lg animate-pulse">
            {reason === 'HIGH_VALUE_KHATA' ? (
              <ShieldAlert className="w-7 h-7 text-rose-400" />
            ) : (
              <Lock className="w-7 h-7 text-amber-400 stroke-[2.5]" />
            )}
          </div>

          <div>
            <span
              className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block ${
                reason === 'HIGH_VALUE_KHATA'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              {reason === 'IDLE_TIMEOUT'
                ? '30s Inactivity Security Lock'
                : reason === 'HIGH_VALUE_KHATA'
                ? 'High-Value Credit Authorization'
                : 'Terminal Locked'}
            </span>
            <h2 className="text-base font-black text-white mt-1">
              {reason === 'HIGH_VALUE_KHATA'
                ? `Authorize ₹${amountRupees?.toLocaleString('en-IN') || '5,000+'} Khata Charge`
                : 'Enter Counter PIN to Resume'}
            </h2>
            <p className="text-xs text-slate-400 flex items-center justify-center gap-1 mt-0.5">
              <User className="w-3.5 h-3.5 text-slate-500" />
              <span>{cashierName}</span>
            </p>
          </div>
        </div>

        {/* PIN Indicators (4 Dots) */}
        <div className="flex items-center gap-3 py-1">
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all duration-200 ${
                  isSuccess
                    ? 'bg-emerald-400 ring-4 ring-emerald-500/30 scale-110'
                    : error
                    ? 'bg-rose-500 ring-4 ring-rose-500/30 animate-shake'
                    : isFilled
                    ? 'bg-amber-400 ring-4 ring-amber-400/20 scale-105'
                    : 'bg-slate-800 border border-slate-700'
                }`}
              />
            );
          })}
        </div>

        {/* Error / Success message */}
        <div className="h-4 flex items-center justify-center text-xs">
          {error && (
            <p className="text-rose-400 font-bold flex items-center gap-1 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{error}</span>
            </p>
          )}
          {isSuccess && (
            <p className="text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>PIN Verified! Unlocking...</span>
            </p>
          )}
          {!error && !isSuccess && (
            <p className="text-[11px] text-slate-500 font-mono">Enter 4-Digit Security PIN</p>
          )}
        </div>

        {/* Hardware TPM Biometric Button (Windows Hello / Touch ID / Security Key) */}
        {hasWebAuthn && (
          <button
            type="button"
            onClick={handleBiometricUnlock}
            disabled={isVerifying}
            className="w-full py-2.5 px-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 active:scale-[0.98] border border-amber-500/30 text-amber-300 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Fingerprint className="w-4 h-4 text-amber-400" />
            <span>
              {isWebAuthnEnrolled
                ? 'Unlock with Windows Hello / Biometric'
                : 'Enroll Windows Hello / Biometric'}
            </span>
          </button>
        )}

        {/* Touch Keypad */}
        <div className="grid grid-cols-3 gap-2.5 w-full pt-1">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleKeyPress(digit)}
              className="h-12 rounded-2xl bg-slate-800/80 hover:bg-slate-700 active:scale-95 text-white font-mono text-lg font-bold transition-all flex items-center justify-center border border-slate-700/60 shadow-xs cursor-pointer"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="h-12 rounded-2xl bg-slate-800/40 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-bold transition-all flex items-center justify-center border border-slate-800 cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            className="h-12 rounded-2xl bg-slate-800/80 hover:bg-slate-700 active:scale-95 text-white font-mono text-lg font-bold transition-all flex items-center justify-center border border-slate-700/60 shadow-xs cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="h-12 rounded-2xl bg-slate-800/40 hover:bg-slate-800 text-slate-400 hover:text-rose-400 transition-all flex items-center justify-center border border-slate-800 cursor-pointer"
            title="Backspace"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {/* Primary Action Button: Enter / Unlock Counter Button */}
        <button
          type="button"
          onClick={() => verifyAndUnlock(pin)}
          disabled={isVerifying || pin.length === 0}
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isVerifying ? (
            <span>Verifying Security Key...</span>
          ) : (
            <>
              <CornerDownLeft className="w-4 h-4 stroke-[3]" />
              <span>Unlock Counter (Enter)</span>
            </>
          )}
        </button>

        {/* Quick Help & Emergency Bypass */}
        <div className="w-full flex items-center justify-between text-[11px] px-1 text-slate-400">
          <button
            type="button"
            onClick={() => setIsRecoveryModalOpen(true)}
            className="hover:text-amber-400 flex items-center gap-1 transition-colors cursor-pointer"
            title="Reset PIN or unlock using Owner Master PIN / Google Authenticator OTP"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
            <span>Forgot PIN? (2FA / OTP)</span>
          </button>

          <button
            type="button"
            onClick={handleExitToDashboard}
            className="hover:text-rose-400 flex items-center gap-1 transition-colors cursor-pointer"
            title="Exit lock screen and return to Home Dashboard"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit to Dashboard</span>
          </button>
        </div>

        {/* Footer actions */}
        <div className="w-full pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono text-[10px] text-slate-500">Hardware Security Active</span>
          {onSwitchCashier && (
            <button
              type="button"
              onClick={onSwitchCashier}
              className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Switch Cashier</span>
            </button>
          )}
        </div>
      </div>

      {/* Emergency PIN Recovery Modal (Owner 2FA / OTP / Master PIN) */}
      <TerminalPinRecoveryModal
        isOpen={isRecoveryModalOpen}
        onClose={() => setIsRecoveryModalOpen(false)}
        onSuccess={() => {
          setIsSuccess(true);
          setTimeout(() => {
            onUnlock();
          }, 300);
        }}
      />
    </div>
  );
};
