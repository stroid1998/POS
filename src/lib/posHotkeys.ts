/**
 * POS Hotkey & Fast-Finger Quick Action Configuration
 * Enables retailers and cashiers to customize keyboard shortcuts and quick action buttons
 * to match their unique store hardware, workflow, and habits.
 */

export interface PosHotkeyMapping {
  search: string;         // Focus catalog search palette
  tenderCash: string;     // 1-Key instant cash billing
  tenderUpi: string;      // Instant UPI QR billing
  tenderKhata: string;    // Instant Udhar/Khata billing
  parkCart: string;       // Hold/Park active cart
  recallCart: string;     // Recall held cart queue
  customerSelect: string; // Open customer lookup modal
  helpSheet: string;      // Open hotkey cheat sheet
}

export interface PosButtonVisibility {
  showSearch: boolean;
  showCash: boolean;
  showUpi: boolean;
  showKhata: boolean;
  showHoldCart: boolean;
  showRecallCart: boolean;
  showCustomer: boolean;
  showVoiceBill: boolean;
  showAgriDoctor: boolean;
  showBarcodeModal: boolean;
}

export interface PosCustomizationSettings {
  hotkeys: PosHotkeyMapping;
  buttons: PosButtonVisibility;
}

export const DEFAULT_POS_HOTKEYS: PosHotkeyMapping = {
  search: 'F1',
  tenderCash: 'F2',
  tenderUpi: 'F3',
  tenderKhata: 'F4',
  parkCart: 'F6',
  recallCart: 'F7',
  customerSelect: 'F8',
  helpSheet: 'F12',
};

export const DEFAULT_POS_BUTTONS: PosButtonVisibility = {
  showSearch: true,
  showCash: true,
  showUpi: true,
  showKhata: true,
  showHoldCart: true,
  showRecallCart: true,
  showCustomer: true,
  showVoiceBill: true,
  showAgriDoctor: true,
  showBarcodeModal: true,
};

const STORAGE_KEY = 'kanwar_pos_custom_settings';

export function getPosCustomSettings(): PosCustomizationSettings {
  if (typeof window === 'undefined') {
    return { hotkeys: DEFAULT_POS_HOTKEYS, buttons: DEFAULT_POS_BUTTONS };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { hotkeys: DEFAULT_POS_HOTKEYS, buttons: DEFAULT_POS_BUTTONS };
    const parsed = JSON.parse(raw);
    return {
      hotkeys: { ...DEFAULT_POS_HOTKEYS, ...(parsed.hotkeys || {}) },
      buttons: { ...DEFAULT_POS_BUTTONS, ...(parsed.buttons || {}) },
    };
  } catch (err) {
    console.warn('Failed to parse custom POS hotkeys from storage, using defaults:', err);
    return { hotkeys: DEFAULT_POS_HOTKEYS, buttons: DEFAULT_POS_BUTTONS };
  }
}

export function savePosCustomSettings(settings: PosCustomizationSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    // Dispatch a custom event so active POS tabs immediately react
    window.dispatchEvent(new Event('pos_hotkeys_updated'));
  } catch (err) {
    console.error('Failed to save POS custom settings:', err);
  }
}

export function resetPosCustomSettings(): PosCustomizationSettings {
  const defaults = { hotkeys: DEFAULT_POS_HOTKEYS, buttons: DEFAULT_POS_BUTTONS };
  savePosCustomSettings(defaults);
  return defaults;
}

/**
 * Normalizes keyboard event key combination into a string format:
 * e.g. "F1", "F2", "Alt+S", "Ctrl+K", "Escape"
 */
export function formatKeyboardEventToString(e: KeyboardEvent): string {
  const parts: string[] = [];
  if (e.ctrlKey && e.key !== 'Control') parts.push('Ctrl');
  if (e.altKey && e.key !== 'Alt') parts.push('Alt');
  if (e.shiftKey && e.key !== 'Shift') parts.push('Shift');
  if (e.metaKey && e.key !== 'Meta') parts.push('Meta');

  let keyName = e.key;
  if (keyName === ' ') keyName = 'Space';
  else if (keyName.length === 1) keyName = keyName.toUpperCase();

  parts.push(keyName);
  return parts.join('+');
}

/**
 * Checks if a KeyboardEvent matches a configured hotkey string
 */
export function matchesHotkey(e: KeyboardEvent, targetKeyStr: string): boolean {
  if (!targetKeyStr) return false;
  const currentStr = formatKeyboardEventToString(e);
  return currentStr.toLowerCase() === targetKeyStr.trim().toLowerCase();
}
