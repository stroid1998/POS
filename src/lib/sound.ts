/**
 * Synthesizes a high-frequency confirmation beep using the browser's Web Audio API.
 * Ensures zero-latency audio feedback without downloading external audio assets.
 */
export function playBeep(frequency: number = 1800, durationMs: number = 80): void {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    // Smooth envelope to prevent audio popping
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);

    // Clean up audio context
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, durationMs + 50);
  } catch (err) {
    console.warn('Audio feedback failed:', err);
  }
}

/**
 * Triggers hardware haptic vibration feedback on supported mobile devices
 */
export function triggerHaptic(durationMs: number = 60): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(durationMs);
    }
  } catch (err) {
    console.warn('Haptic vibration failed:', err);
  }
}
