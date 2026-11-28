import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { chrisProfile, emptyProfile } from '../data/seed';
import type {
  BodyArea,
  Character,
  ClassEntry,
  DayId,
  DoneMap,
  FoodEntry,
  MindEntry,
  ProfileData,
  PTExercise,
  Settings,
  WorkoutSession,
} from '../types';

export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
export const sessionId = (date: string, dayId: DayId) => `${date}-${dayId}`;

export interface BackupFile {
  app: 'lift-log';
  version: 1;
  exportedAt: string;
  activeId: string;
  profiles: Record<string, ProfileData>;
}

interface State {
  profiles: Record<string, ProfileData>;
  activeId: string;
  lastDay: DayId;
  // profile management
  addProfile: (name: string) => void;
  switchProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
  resetProfile: () => void;
  importBackup: (data: unknown) => void;
  exportBackup: () => BackupFile;
  setLastDay: (d: DayId) => void;
  // character / settings
  updateCharacter: (c: Partial<Character>) => void;
  updateSettings: (s: Partial<Settings>) => void;
  // workouts
  logSet: (date: string, dayId: DayId, exerciseId: string, weight: number | null, reps: number) => void;
  removeSet: (sessionId: string, setId: string) => void;
  setNotes: (date: string, dayId: DayId, notes: string) => void;
  finishWorkout: (date: string, dayId: DayId) => void;
  addExtra: (date: string, dayId: DayId, exerciseId: string) => void;
  removeExtra: (date: string, dayId: DayId, exerciseId: string) => void;
  // PT
  togglePT: (date: string, id: string) => void;
  addPT: (e: Omit<PTExercise, 'id'>) => void;
  removePT: (id: string) => void;
  logPain: (date: string, area: BodyArea, level: number) => void;
  removePain: (id: string) => void;
  // stretch / drills / classes
  toggleStretch: (date: string, id: string) => void;
  toggleDrill: (date: string, id: string) => void;
  addClass: (c: Omit<ClassEntry, 'id'>) => void;
  removeClass: (id: string) => void;
  // food
  addFood: (f: Omit<FoodEntry, 'id'>) => void;
  removeFood: (id: string) => void;
  setFoodGoals: (g: Partial<ProfileData['foodGoals']>) => void;
  addBodyweight: (date: string, lb: number) => void;
  removeBodyweight: (id: string) => void;
  // mind
  addMind: (m: Omit<MindEntry, 'id'>) => void;
  removeMind: (id: string) => void;
}

const toggle = (map: DoneMap, date: string, id: string): DoneMap => {
  const cur = map[date] ?? [];
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  const out = { ...map, [date]: next };
  if (!next.length) delete out[date];
  return out;
};

function upsertSession(
  sessions: WorkoutSession[],
  date: string,
  dayId: DayId,
  fn: (s: WorkoutSession) => WorkoutSession,
): WorkoutSession[] {
  const id = sessionId(date, dayId);
  const existing = sessions.find((s) => s.id === id);
  const base: WorkoutSession = existing ?? { id, date, dayId, sets: [], notes: '', extras: [], finished: false };
  const next = fn(base);
  return existing ? sessions.map((s) => (s.id === id ? next : s)) : [...sessions, next];
}

export function isBackup(x: unknown): x is BackupFile {
  if (!x || typeof x !== 'object') return false;
  const b = x as Partial<BackupFile>;
  return b.app === 'lift-log' && typeof b.activeId === 'string' && !!b.profiles && typeof b.profiles === 'object' && !!b.profiles[b.activeId];
}

const initial = chrisProfile();

export const useStore = create<State>()(
  persist(
    (set, get) => {
      /** Apply a change to the active profile. */
      const up = (fn: (p: ProfileData) => Partial<ProfileData>) =>
        set((s) => {
          const p = s.profiles[s.activeId];
          return { profiles: { ...s.profiles, [p.id]: { ...p, ...fn(p) } } };
        });

      return {
        profiles: { [initial.id]: initial },
        activeId: initial.id,
        lastDay: 'arms',

        addProfile: (name) => {
          const id = uid();
          set((s) => ({ profiles: { ...s.profiles, [id]: emptyProfile(id, name || 'Adventurer') }, activeId: id }));
        },
        switchProfile: (id) => set((s) => (s.profiles[id] ? { activeId: id } : {})),
        deleteProfile: (id) =>
          set((s) => {
            const ids = Object.keys(s.profiles);
            if (ids.length <= 1) return {};
            const profiles = { ...s.profiles };
            delete profiles[id];
            return { profiles, activeId: s.activeId === id ? Object.keys(profiles)[0] : s.activeId };
          }),
        resetProfile: () =>
          up((p) => {
            const fresh = emptyProfile(p.id, p.character.name);
            return { ...fresh, character: p.character, settings: p.settings };
          }),
        importBackup: (data) => {
          if (!isBackup(data)) throw new Error('This file is not a Lift Log backup.');
          set({ profiles: data.profiles, activeId: data.activeId });
        },
        exportBackup: () => ({
          app: 'lift-log',
          version: 1,
          exportedAt: new Date().toISOString(),
          activeId: get().activeId,
          profiles: get().profiles,
        }),
        setLastDay: (d) => set({ lastDay: d }),

        updateCharacter: (c) => up((p) => ({ character: { ...p.character, ...c } })),
        updateSettings: (st) => up((p) => ({ settings: { ...p.settings, ...st } })),

        logSet: (date, dayId, exerciseId, weight, reps) =>
          up((p) => ({
            sessions: upsertSession(p.sessions, date, dayId, (s) => ({
              ...s,
              finished: false,
              sets: [...s.sets, { id: uid(), exerciseId, weight, reps, ts: Date.now() }],
            })),
          })),
        removeSet: (sid, setId) =>
          up((p) => ({
            sessions: p.sessions.map((s) => (s.id === sid ? { ...s, sets: s.sets.filter((x) => x.id !== setId) } : s)),
          })),
        setNotes: (date, dayId, notes) => up((p) => ({ sessions: upsertSession(p.sessions, date, dayId, (s) => ({ ...s, notes })) })),
        finishWorkout: (date, dayId) =>
          up((p) => ({ sessions: upsertSession(p.sessions, date, dayId, (s) => ({ ...s, finished: true })) })),
        addExtra: (date, dayId, exerciseId) =>
          up((p) => ({
            sessions: upsertSession(p.sessions, date, dayId, (s) =>
              s.extras.includes(exerciseId) ? s : { ...s, extras: [...s.extras, exerciseId] },
            ),
          })),
        removeExtra: (date, dayId, exerciseId) =>
          up((p) => ({
            sessions: upsertSession(p.sessions, date, dayId, (s) => ({ ...s, extras: s.extras.filter((x) => x !== exerciseId) })),
          })),

        togglePT: (date, id) => up((p) => ({ ptDone: toggle(p.ptDone, date, id) })),
        addPT: (e) => up((p) => ({ ptCustom: [...p.ptCustom, { ...e, id: uid(), starter: false }] })),
        removePT: (id) =>
          up((p) =>
            p.ptCustom.some((x) => x.id === id)
              ? { ptCustom: p.ptCustom.filter((x) => x.id !== id) }
              : { ptRemoved: [...p.ptRemoved, id] },
          ),
        logPain: (date, area, level) => up((p) => ({ pain: [...p.pain, { id: uid(), date, area, level }] })),
        removePain: (id) => up((p) => ({ pain: p.pain.filter((x) => x.id !== id) })),

        toggleStretch: (date, id) => up((p) => ({ stretchDone: toggle(p.stretchDone, date, id) })),
        toggleDrill: (date, id) => up((p) => ({ drillsDone: toggle(p.drillsDone, date, id) })),
        addClass: (c) => up((p) => ({ classes: [...p.classes, { ...c, id: uid() }] })),
        removeClass: (id) => up((p) => ({ classes: p.classes.filter((x) => x.id !== id) })),

        addFood: (f) => up((p) => ({ food: [...p.food, { ...f, id: uid() }] })),
        removeFood: (id) => up((p) => ({ food: p.food.filter((x) => x.id !== id) })),
        setFoodGoals: (g) => up((p) => ({ foodGoals: { ...p.foodGoals, ...g } })),
        addBodyweight: (date, lb) => up((p) => ({ bodyweight: [...p.bodyweight, { id: uid(), date, lb }] })),
        removeBodyweight: (id) => up((p) => ({ bodyweight: p.bodyweight.filter((x) => x.id !== id) })),

        addMind: (m) => up((p) => ({ mind: [...p.mind, { ...m, id: uid() }] })),
        removeMind: (id) => up((p) => ({ mind: p.mind.filter((x) => x.id !== id) })),
      };
    },
    {
      name: 'lift-log',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ profiles: s.profiles, activeId: s.activeId, lastDay: s.lastDay }),
    },
  ),
);

export const useProfile = () => useStore((s) => s.profiles[s.activeId]);
