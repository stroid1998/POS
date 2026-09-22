import { useEffect, useRef } from 'react';
import { findProductByBarcode, searchLocalProducts } from '../lib/db';
import { useCartStore } from '../store/useCartStore';
import { playBeep, triggerHaptic } from '../lib/sound';
import { Product } from '../types/database';

interface BarcodeScannerOptions {
  onScanSuccess?: (product: Product) => void;
  onScanNotFound?: (barcode: string) => void;
  enabled?: boolean;
}

export function useBarcodeScanner(options: BarcodeScannerOptions = {}) {
  const { onScanSuccess, onScanNotFound, enabled = true } = options;
  const addItem = useCartStore((state) => state.addItem);

  const bufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = async (e: KeyboardEvent) => {
      // Don't capture when typing in an active input field unless it's an Enter key with a rapid buffer
      const target = e.target as HTMLElement;
      const isInputFocused =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      const currentTime = Date.now();
      const timeDiff = currentTime - lastKeyTimeRef.current;
      lastKeyTimeRef.current = currentTime;

      // Enter key indicates end of barcode stream
      if (e.key === 'Enter') {
        const code = bufferRef.current.trim();
        bufferRef.current = '';

        if (code.length >= 3) {
          // If typed rapidly, it came from a hardware barcode scanner
          if (timeDiff < 100 || !isInputFocused) {
            e.preventDefault();
            console.log('[HardwareScanner] Barcode detected:', code);

            // Look up in Dexie IndexedDB
            let product = await findProductByBarcode(code);
            if (!product) {
              // Fallback: search by SKU
              const matches = await searchLocalProducts(code);
              if (matches.length > 0) {
                product = matches[0];
              }
            }

            if (product) {
              playBeep(1800, 80);
              triggerHaptic(60);
              addItem(product);
              if (onScanSuccess) onScanSuccess(product);
            } else {
              playBeep(400, 150); // Low frequency warning sound
              if (onScanNotFound) onScanNotFound(code);
            }
          }
        }
        return;
      }

      // Ignore special modifier keys
      if (e.key.length > 1) return;

      // If time interval exceeds 60ms and not currently empty, reset buffer
      if (timeDiff > 60 && bufferRef.current.length > 0) {
        bufferRef.current = '';
      }

      // Accumulate printable characters
      bufferRef.current += e.key;
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [enabled, addItem, onScanSuccess, onScanNotFound]);
}
