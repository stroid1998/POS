import { useEffect, useCallback, useState } from 'react';
import { getPosCustomSettings, matchesHotkey, PosHotkeyMapping } from '../lib/posHotkeys';

export interface PosKeyboardHandlers {
  onFocusSearch: () => void;
  onTenderCash: () => void;
  onTenderUpi: () => void;
  onTenderKhata: () => void;
  onParkCart: () => void;
  onRecallCart: () => void;
  onOpenCustomerSelect: () => void;
  onOpenHelp: () => void;
  onCloseModals: () => void;
  isAnyModalOpen: boolean;
}

/**
 * Global Keyboard-First POS Event Listener
 * Supports customizable retail hotkeys (F1 - F12, Alt+Key, Escape) persisted per store/counter
 */
export function usePosKeyboardShortcuts(handlers: PosKeyboardHandlers) {
  const [hotkeys, setHotkeys] = useState<PosHotkeyMapping>(() => getPosCustomSettings().hotkeys);

  useEffect(() => {
    const handleUpdate = () => {
      setHotkeys(getPosCustomSettings().hotkeys);
    };
    window.addEventListener('pos_hotkeys_updated', handleUpdate);
    return () => window.removeEventListener('pos_hotkeys_updated', handleUpdate);
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't intercept function keys if user is editing inside a text input and presses normal typing keys
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      // --- ESCAPE (Close Modals / Deselect) ---
      if (e.key === 'Escape') {
        handlers.onCloseModals();
        return;
      }

      // --- Search Product Bar ---
      if (matchesHotkey(e, hotkeys.search)) {
        e.preventDefault();
        handlers.onFocusSearch();
        return;
      }

      // --- Tender Cash ---
      if (matchesHotkey(e, hotkeys.tenderCash)) {
        e.preventDefault();
        handlers.onTenderCash();
        return;
      }

      // --- Tender UPI / Dynamic QR ---
      if (matchesHotkey(e, hotkeys.tenderUpi)) {
        e.preventDefault();
        handlers.onTenderUpi();
        return;
      }

      // --- Tender Khata / Udhar ---
      if (matchesHotkey(e, hotkeys.tenderKhata)) {
        e.preventDefault();
        handlers.onTenderKhata();
        return;
      }

      // --- Park / Hold Cart ---
      if (matchesHotkey(e, hotkeys.parkCart)) {
        e.preventDefault();
        handlers.onParkCart();
        return;
      }

      // --- Recall Held Cart ---
      if (matchesHotkey(e, hotkeys.recallCart)) {
        e.preventDefault();
        handlers.onRecallCart();
        return;
      }

      // --- Customer Lookup ---
      if (matchesHotkey(e, hotkeys.customerSelect)) {
        e.preventDefault();
        handlers.onOpenCustomerSelect();
        return;
      }

      // --- Hotkey Help Sheet or '?' ---
      if (matchesHotkey(e, hotkeys.helpSheet) || (e.key === '?' && !isInput)) {
        e.preventDefault();
        handlers.onOpenHelp();
        return;
      }
    },
    [handlers, hotkeys]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
