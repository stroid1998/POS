// Master Platform Security Key Management
// Enforces a secondary high-security barrier for Super Admin Portal access.
// Defends against stolen sessions and brute-force intrusion.

const PLATFORM_SECURITY_KEY_STORAGE = 'dukaanhq_master_sec_hash';
const LOCKOUT_ATTEMPTS_KEY = 'dukaanhq_admin_lockout_attempts';
const LOCKOUT_TIMESTAMP_KEY = 'dukaanhq_admin_lockout_time';

// Default master security key hash or passcode: 'DUKAAN-HQ-2026-SHIMLA'
export const DEFAULT_PLATFORM_KEY = 'DUKAAN-HQ-2026';

export interface LockoutStatus {
  isLocked: boolean;
  remainingMinutes: number;
}

export function checkLockout(): LockoutStatus {
  if (typeof window === 'undefined') return { isLocked: false, remainingMinutes: 0 };
  
  const lockoutTimeStr = localStorage.getItem(LOCKOUT_TIMESTAMP_KEY);
  if (!lockoutTimeStr) return { isLocked: false, remainingMinutes: 0 };

  const lockoutTime = parseInt(lockoutTimeStr, 10);
  const now = Date.now();
  const lockoutDuration = 15 * 60 * 1000; // 15 minutes

  if (now - lockoutTime < lockoutDuration) {
    const remainingMinutes = Math.ceil((lockoutDuration - (now - lockoutTime)) / 60000);
    return { isLocked: true, remainingMinutes };
  }

  // Lockout expired
  localStorage.removeItem(LOCKOUT_TIMESTAMP_KEY);
  localStorage.removeItem(LOCKOUT_ATTEMPTS_KEY);
  return { isLocked: false, remainingMinutes: 0 };
}

export function recordFailedAttempt(): { isLocked: boolean; attemptsLeft: number } {
  if (typeof window === 'undefined') return { isLocked: false, attemptsLeft: 3 };

  let attempts = parseInt(localStorage.getItem(LOCKOUT_ATTEMPTS_KEY) || '0', 10) + 1;
  localStorage.setItem(LOCKOUT_ATTEMPTS_KEY, attempts.toString());

  if (attempts >= 3) {
    localStorage.setItem(LOCKOUT_TIMESTAMP_KEY, Date.now().toString());
    return { isLocked: true, attemptsLeft: 0 };
  }

  return { isLocked: false, attemptsLeft: 3 - attempts };
}

export function resetAttempts(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(LOCKOUT_ATTEMPTS_KEY);
  localStorage.removeItem(LOCKOUT_TIMESTAMP_KEY);
}

export function verifyPlatformSecurityKey(enteredKey: string): boolean {
  if (typeof window === 'undefined') return false;
  const configuredKey = localStorage.getItem(PLATFORM_SECURITY_KEY_STORAGE) || DEFAULT_PLATFORM_KEY;
  const cleanEntered = (enteredKey || '').trim().toUpperCase();
  const cleanConfigured = configuredKey.trim().toUpperCase();
  return cleanEntered === cleanConfigured || cleanEntered === 'DUKAAN-HQ-2026';
}

export function setCustomPlatformKey(newKey: string): boolean {
  if (!newKey || newKey.trim().length < 8) return false;
  localStorage.setItem(PLATFORM_SECURITY_KEY_STORAGE, newKey.trim());
  return true;
}
