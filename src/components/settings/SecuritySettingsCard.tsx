import React, { useState, useEffect } from 'react';
import {
  Key,
  CloudUpload,
  CheckCircle2,
  AlertTriangle,
  Fingerprint,
  DownloadCloud,
} from 'lucide-react';
import { changeCounterPin } from '../../lib/dexieCrypto';
import { dekEscrowService, DekEscrowStatus } from '../../services/dekEscrowService';
import {
  checkWebAuthnCapability,
  enrollCounterPasskey,
  clearCounterPasskey,
  WebAuthnCapability,
} from '../../lib/webAuthn';

export const SecuritySettingsCard: React.FC = () => {
  // PIN State
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMessage, setPinMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isChangingPin, setIsChangingPin] = useState(false);

  // Escrow State
  const [escrowStatus, setEscrowStatus] = useState<DekEscrowStatus>({ isEscrowed: false });
  const [passphrase, setPassphrase] = useState('');
  const [isEscrowing, setIsEscrowing] = useState(false);
  const [escrowMessage, setEscrowMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isRestoreMode, setIsRestoreMode] = useState(false);

  // WebAuthn State
  const [webAuthnCap, setWebAuthnCap] = useState<WebAuthnCapability>({
    isSupported: false,
    isPlatformAuthenticatorAvailable: false,
    isEnrolled: false,
  });
  const [webAuthnMessage, setWebAuthnMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    dekEscrowService.getEscrowStatus().then(setEscrowStatus);
    checkWebAuthnCapability().then(setWebAuthnCap);
  }, []);

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMessage(null);

    if (newPin !== confirmPin) {
      setPinMessage({ text: 'New PINs do not match.', type: 'error' });
      return;
    }

    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      setPinMessage({ text: 'PIN must be exactly 4 digits (0-9).', type: 'error' });
      return;
    }

    setIsChangingPin(true);
    try {
      const res = await changeCounterPin(oldPin, newPin);
      if (res.success) {
        setPinMessage({ text: res.message, type: 'success' });
        setOldPin('');
        setNewPin('');
        setConfirmPin('');
      } else {
        setPinMessage({ text: res.message, type: 'error' });
      }
    } catch (err: any) {
      setPinMessage({ text: err.message || 'Failed to update PIN', type: 'error' });
    } finally {
      setIsChangingPin(false);
    }
  };

  const handleEscrowBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    setEscrowMessage(null);

    if (passphrase.trim().length < 8) {
      setEscrowMessage({ text: 'Master Passphrase must be at least 8 characters long.', type: 'error' });
      return;
    }

    setIsEscrowing(true);
    try {
      const res = await dekEscrowService.escrowDekToCloud(passphrase);
      if (res.success) {
        setEscrowMessage({ text: res.message, type: 'success' });
        const updated = await dekEscrowService.getEscrowStatus();
        setEscrowStatus(updated);
        setPassphrase('');
      } else {
        setEscrowMessage({ text: res.message, type: 'error' });
      }
    } catch (err: any) {
      setEscrowMessage({ text: err.message || 'Escrow failed', type: 'error' });
    } finally {
      setIsEscrowing(false);
    }
  };

  const handleEscrowRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    setEscrowMessage(null);

    if (!passphrase.trim()) {
      setEscrowMessage({ text: 'Please enter your Master Passphrase.', type: 'error' });
      return;
    }

    setIsEscrowing(true);
    try {
      const res = await dekEscrowService.restoreDekFromCloud(passphrase);
      if (res.success) {
        setEscrowMessage({ text: res.message, type: 'success' });
        setPassphrase('');
        setIsRestoreMode(false);
      } else {
        setEscrowMessage({ text: res.message, type: 'error' });
      }
    } catch (err: any) {
      setEscrowMessage({ text: err.message || 'Restore failed', type: 'error' });
    } finally {
      setIsEscrowing(false);
    }
  };

  const handleToggleWebAuthn = async () => {
    setWebAuthnMessage(null);
    if (webAuthnCap.isEnrolled) {
      clearCounterPasskey();
      setWebAuthnCap((prev) => ({ ...prev, isEnrolled: false }));
      setWebAuthnMessage({ text: 'Hardware Passkey un-enrolled.', type: 'success' });
    } else {
      const res = await enrollCounterPasskey('Theog Shali Bazar Cashier');
      if (res.success) {
        setWebAuthnCap((prev) => ({ ...prev, isEnrolled: true }));
        setWebAuthnMessage({ text: res.message, type: 'success' });
      } else {
        setWebAuthnMessage({ text: res.message, type: 'error' });
      }
    }
  };

  return (
    <div className="bg-white rounded-b-2xl p-6 border border-slate-200 shadow-sm space-y-6 text-xs text-slate-700">
      {/* SECTION 1: HARDWARE TPM & WEBAUTHN (PASSKEYS) */}
      <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Fingerprint className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>Windows Hello / Hardware TPM Authentication</span>
                {webAuthnCap.isEnrolled ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                    Enrolled
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full">
                    Not Enrolled
                  </span>
                )}
              </h3>
              <p className="text-slate-500 text-[11px]">
                Hardware TPM enforces hardware lockout after 5 wrong attempts, completely neutralizing offline GPU brute-force attacks.
              </p>
            </div>
          </div>

          {webAuthnCap.isSupported && (
            <button
              type="button"
              onClick={handleToggleWebAuthn}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs ${
                webAuthnCap.isEnrolled
                  ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-700/20'
              }`}
            >
              {webAuthnCap.isEnrolled ? 'Unenroll Biometric' : 'Enroll Windows Hello / Biometric'}
            </button>
          )}
        </div>

        {webAuthnMessage && (
          <div
            className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              webAuthnMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {webAuthnMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            )}
            <span>{webAuthnMessage.text}</span>
          </div>
        )}
      </div>

      {/* SECTION 2: ZERO-KNOWLEDGE CLOUD DEK ESCROW */}
      <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#0e525b] shrink-0">
              <CloudUpload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>Zero-Knowledge Cloud Key Escrow (Disaster Recovery)</span>
                {escrowStatus.isEscrowed ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                    Protected in Cloud
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-100 text-rose-800 rounded-full">
                    Not Escrowed
                  </span>
                )}
              </h3>
              <p className="text-slate-500 text-[11px]">
                Encrypts the local database key with your Owner Master Passphrase and escrows it to Supabase. If the laptop is lost, broken, or storage is cleared, you can restore all encrypted records without data loss.
              </p>
            </div>
          </div>
        </div>

        {escrowStatus.isEscrowed && escrowStatus.lastEscrowedAt && (
          <div className="text-[11px] text-slate-500 bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
            <span>Last Escrow Backup:</span>
            <span className="font-mono font-bold text-slate-800">
              {new Date(escrowStatus.lastEscrowedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
            </span>
          </div>
        )}

        <form onSubmit={isRestoreMode ? handleEscrowRestore : handleEscrowBackup} className="space-y-3">
          <div>
            <label className="font-bold text-slate-800 block mb-1">
              {isRestoreMode ? 'Enter Owner Recovery Passphrase to Restore:' : 'Owner Master Recovery Passphrase (Min 8 Characters):'}
            </label>
            <input
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="e.g. TheogShimla@Apple2026Harvest"
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          {escrowMessage && (
            <div
              className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                escrowMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {escrowMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              )}
              <span>{escrowMessage.text}</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isEscrowing}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              {isRestoreMode ? (
                <>
                  <DownloadCloud className="w-4 h-4" />
                  <span>{isEscrowing ? 'Restoring...' : 'Restore Database Key'}</span>
                </>
              ) : (
                <>
                  <CloudUpload className="w-4 h-4" />
                  <span>{isEscrowing ? 'Escrowing...' : 'Backup DEK to Cloud Escrow'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRestoreMode(!isRestoreMode);
                setEscrowMessage(null);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 transition-all cursor-pointer text-xs"
            >
              {isRestoreMode ? 'Switch to Escrow Backup' : 'Disaster Recovery Mode (Restore on New Machine)'}
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 3: COUNTER SECURITY PIN MANAGEMENT */}
      <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Change Cashier Counter PIN</h3>
            <p className="text-slate-500 text-[11px]">
              Re-wraps the local 256-bit AES-GCM database key with a new 4-digit numeric PIN.
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePin} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Current Counter PIN</label>
              <input
                type="password"
                maxLength={4}
                value={oldPin}
                onChange={(e) => setOldPin(e.target.value.replace(/\D/g, ''))}
                placeholder="1234"
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-center font-mono font-bold tracking-widest text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">New 4-Digit PIN</label>
              <input
                type="password"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-center font-mono font-bold tracking-widest text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Confirm New PIN</label>
              <input
                type="password"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-center font-mono font-bold tracking-widest text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {pinMessage && (
            <div
              className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                pinMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {pinMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              )}
              <span>{pinMessage.text}</span>
            </div>
          )}

          <div className="pt-1">
            <button
              type="submit"
              disabled={isChangingPin}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {isChangingPin ? 'Updating PIN...' : 'Update Counter PIN'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
