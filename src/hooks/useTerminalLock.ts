import { useState, useEffect, useRef, useCallback } from 'react';
import {
  lockEnvelopePurgeMemory,
  isEnvelopeInitialized,
  isEnvelopeUnlocked,
} from '../lib/dexieCrypto';

export type LockReason = 'IDLE_TIMEOUT' | 'HIGH_VALUE_KHATA' | 'CASH_DRAWER' | 'MANUAL_LOCK';

interface UseTerminalLockOptions {
  timeoutMs?: number; // Default 45,000 ms (45 seconds) on desktop
  enabled?: boolean;
}

export function useTerminalLock({
  timeoutMs = 45000,
  enabled = true,
}: UseTerminalLockOptions = {}) {
  // Mobile handset detection (narrow screen phone only, not touchscreen POS monitors or counter laptops)
  const isNarrowPhone = typeof window !== 'undefined' && window.innerWidth < 640;

  // Terminal idle lock remains enabled on counter terminals, touchscreen POS machines, and laptops
  const effectiveEnabled = enabled && !isNarrowPhone;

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
    if (effectiveEnabled && !isLocked) {
      timerRef.current = setTimeout(() => {
        // Purge cryptographic key from JavaScript RAM
        lockEnvelopePurgeMemory();
        setLockReason('IDLE_TIMEOUT');
        setAuthAmount(undefined);
        setIsLocked(true);
      }, timeoutMs);
    }
  }, [effectiveEnabled, isLocked, timeoutMs]);

  // Set up global activity listeners
  useEffect(() => {
    if (!effectiveEnabled) return;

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
  }, [effectiveEnabled, isLocked, resetTimer]);

  const lockManually = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    // Clear any dangling authorization callback to prevent stale executions
    onApprovedCallbackRef.current = null;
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
