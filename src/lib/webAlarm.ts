// Web-only helpers for the rest timer. Browsers can't ring with the screen off, so while a
// rest is running we ask the screen to stay awake and play a short chime at zero.
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';

type WakeLockSentinelLike = { release: () => Promise<void> };
let audio: AudioContext | null = null;
let wakeLock: WakeLockSentinelLike | null = null;

/** Call from a tap handler: unlocks audio (required on iPhone) and keeps the screen on. */
export function webRestStarted(): void {
  if (!isWeb) return;
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audio ??= new Ctx();
      void audio.resume();
    }
  } catch {
    audio = null;
  }
  const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } };
  if (!wakeLock && nav.wakeLock) {
    nav.wakeLock
      .request('screen')
      .then((l) => {
        wakeLock = l;
      })
      .catch(() => undefined);
  }
}

export function webRestEnded(chime: boolean): void {
  if (!isWeb) return;
  if (chime && audio) {
    // Three short bell-like beeps.
    const now = audio.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      const t = now + i * 0.35;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }
  if (wakeLock) {
    void wakeLock.release().catch(() => undefined);
    wakeLock = null;
  }
}
