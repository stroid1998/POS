import { soundFx } from './soundFx';

/**
 * Enhanced audio & haptic feedback module
 * Backwards compatible with existing pos calls, powered by soundFx
 */
export function playBeep(_frequency?: number, _durationMs?: number): void {
  soundFx.playScanBeep();
}

export function triggerHaptic(durationMs: number = 40): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(durationMs);
    } catch {}
  }
}

export { soundFx };
