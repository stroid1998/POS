import { useState, useEffect, useRef, useCallback } from 'react';
import {
  lockEnvelopePurgeMemory,
  isEnvelopeInitialized,
  isEnvelopeUnlocked,
} from '../lib/dexieCrypto';

export type LockReason = 'IDLE_TIMEOUT' | 'HIGH_VALUE_KHATA' | 'CASH_DRAWER' | 'MANUAL_LOCK';

interface UseTerminalLockOptions {
  timeoutMs?: number; // Default 30,000 ms (30 seconds) per expert audit recommendation
  enabled?: boolean;
}

export function useTerminalLock({
  timeoutMs = 30000,
  enabled = true,
}: UseTerminalLockOptions = {}) {
  // If envelope was initialized in past session and active DEK is not in RAM, start locked
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    return isEnvelopeInitialized() && !isEnvelopeUnlocked();
  });
  const [lockReason, setLockReason] = useState<LockReason>('IDLE_TIMEOUT');
  const [authAmount, setAuthAmount] = useState<number | undefined>(undefined);
  const onApprovedCallbackRef = useRef<((authHash?: string) => void) | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    if (enabled && !isLocked) {
      timerRef.current = setTimeout(() => {
        // Purge cryptographic key from JavaScript RAM
        lockEnvelopePurgeMemory();
        setLockReason('IDLE_TIMEOUT');
        setAuthAmount(undefined);
        setIsLocked(true);
      }, timeoutMs);
    }
  }, [enabled, isLocked, timeoutMs]);

  // Set up global activity listeners
  useEffect(() => {
    if (!enabled) return;

    const activityEvents = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll'];
    const handleActivity = () => {
      if (!isLocked) {
        resetTimer();
      }
    };

    activityEvents.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }));
    resetTimer();

    return () => {
      activityEvents.forEach((ev) => window.removeEventListener(ev, handleActivity));
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [enabled, isLocked, resetTimer]);

  const lockManually = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    // Purge cryptographic key from JavaScript RAM immediately
    lockEnvelopePurgeMemory();
    setLockReason('MANUAL_LOCK');
    setAuthAmount(undefined);
    setIsLocked(true);
  }, []);

  const requestAuthForKhata = useCallback((amountRupees: number, onApproved: (authHash?: string) => void) => {
    if (amountRupees >= 5000) {
      if (timerRef.current) clearTimeout(timerRef.current);
      onApprovedCallbackRef.current = onApproved;
      setLockReason('HIGH_VALUE_KHATA');
      setAuthAmount(amountRupees);
      setIsLocked(true);
      return true; // Requires authorization
    }
    onApproved();
    return false; // Under ₹5,000 threshold, bypass
  }, []);

  const unlock = useCallback((authHash?: string) => {
    setIsLocked(false);
    if (onApprovedCallbackRef.current) {
      const cb = onApprovedCallbackRef.current;
      onApprovedCallbackRef.current = null;
      cb(authHash);
    }
    resetTimer();
  }, [resetTimer]);

  return {
    isLocked,
    lockReason,
    authAmount,
    unlock,
    lockManually,
    requestAuthForKhata,
  };
}
