// Transient UI state (not persisted): toasts and the rest timer.
import { Vibration } from 'react-native';
import { create } from 'zustand';
import { cancelAlarm, scheduleRestAlarm } from '../lib/notify';
import { webRestEnded, webRestStarted } from '../lib/webAlarm';

export interface Toast {
  id: number;
  lines: string[];
  highlight: boolean;
}

interface Timer {
  endAt: number;
  total: number;
  alarmId: string | null;
}

interface UIState {
  toasts: Toast[];
  timer: Timer | null;
  toast: (lines: string[], highlight?: boolean) => void;
  dismiss: (id: number) => void;
  startRest: (seconds: number) => void;
  adjustRest: (delta: number) => void;
  skipRest: () => void;
  /** Called by the timer UI when it reaches zero. */
  restDone: () => void;
}

let nextId = 1;

export const useUI = create<UIState>()((set, get) => {
  /** Reschedule the OS alarm to match `endAt` (async; stale results are cancelled). */
  const reschedule = (endAt: number, total: number) => {
    const prev = get().timer?.alarmId ?? null;
    void cancelAlarm(prev);
    set({ timer: { endAt, total, alarmId: null } });
    void scheduleRestAlarm((endAt - Date.now()) / 1000).then((id) => {
      const t = get().timer;
      if (t && t.endAt === endAt) set({ timer: { ...t, alarmId: id } });
      else void cancelAlarm(id);
    });
  };

  return {
    toasts: [],
    timer: null,
    toast: (lines, highlight = false) => {
      if (!lines.length) return;
      const id = nextId++;
      set((s) => ({ toasts: [...s.toasts.slice(-2), { id, lines, highlight }] }));
      setTimeout(() => get().dismiss(id), highlight ? 4500 : 2500);
    },
    dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    startRest: (seconds) => {
      webRestStarted();
      reschedule(Date.now() + seconds * 1000, seconds);
    },
    adjustRest: (delta) => {
      const t = get().timer;
      if (!t) return;
      const endAt = Math.max(Date.now() + 1000, t.endAt + delta * 1000);
      reschedule(endAt, Math.max(t.total, (endAt - Date.now()) / 1000));
    },
    skipRest: () => {
      void cancelAlarm(get().timer?.alarmId ?? null);
      webRestEnded(false);
      set({ timer: null });
    },
    restDone: () => {
      // The scheduled notification provides the sound; vibrate here too in case it is muted.
      Vibration.vibrate([0, 500, 200, 500]);
      webRestEnded(true);
      set({ timer: null });
    },
  };
});
