// Owner Master Override PIN Service
// Allows the store owner to customize their counter authorization PIN (used for price overrides, credit limit bypasses, voids).
// Falls back to '1968' (commemorating the Insecticides Act) if not set.

const OWNER_PIN_STORAGE_KEY = 'kanwar_owner_master_pin';
export const DEFAULT_OWNER_PIN = '1968';

export const getOwnerMasterPin = (): string => {
  if (typeof window === 'undefined') return DEFAULT_OWNER_PIN;
  return localStorage.getItem(OWNER_PIN_STORAGE_KEY) || DEFAULT_OWNER_PIN;
};

export const setOwnerMasterPin = (newPin: string): { success: boolean; message: string } => {
  if (!newPin || newPin.trim().length < 4) {
    return { success: false, message: 'Owner PIN must be at least 4 digits.' };
  }
  if (!/^\d+$/.test(newPin.trim())) {
    return { success: false, message: 'Owner PIN must contain only numbers.' };
  }
  localStorage.setItem(OWNER_PIN_STORAGE_KEY, newPin.trim());
  return { success: true, message: 'Owner Master PIN updated successfully.' };
};

export const verifyOwnerMasterPin = (enteredPin: string, _isOwnerUser: boolean = false): boolean => {
  // Phase 4 Audit Fix: Never allow role-based bypass of master override PIN.
  // Every sensitive override (credit limit, floor price, void) must require explicit PIN verification.
  const currentPin = getOwnerMasterPin();
  return enteredPin.trim() === currentPin;
};
