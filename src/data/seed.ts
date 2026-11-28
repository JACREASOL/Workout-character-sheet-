import type { DayId, ProfileData, SetEntry, WorkoutSession } from '../types';

export const DEFAULT_SETTINGS: ProfileData['settings'] = {
  restSeconds: 120,
  ptReminder: { enabled: false, hour: 19, minute: 0 },
  askClaude: { enabled: false, mode: 'key', apiKey: '', backendUrl: '' },
};

export function emptyProfile(id: string, name: string): ProfileData {
  return {
    id,
    character: { name, limits: '' },
    sessions: [],
    ptCustom: [],
    ptRemoved: [],
    ptDone: {},
    pain: [],
    stretchDone: {},
    drillsDone: {},
    classes: [],
    food: [],
    foodGoals: { protein: 160, calories: 2400 },
    bodyweight: [],
    mind: [],
    settings: { ...DEFAULT_SETTINGS, ptReminder: { ...DEFAULT_SETTINGS.ptReminder }, askClaude: { ...DEFAULT_SETTINGS.askClaude } },
  };
}

type Raw = [exerciseId: string, weight: number | null, reps: number];

function session(date: string, dayId: DayId, raw: Raw[]): WorkoutSession {
  const base = Date.parse(`${date}T18:00:00`);
  const sets: SetEntry[] = raw.map(([exerciseId, weight, reps], i) => ({
    id: `seed-${date}-${i}`,
    exerciseId,
    weight,
    reps,
    ts: base + i * 180_000,
  }));
  return { id: `seed-${date}-${dayId}`, date, dayId, sets, notes: '', extras: [], finished: true };
}

const x3 = (r: Raw): Raw[] => [r, r, r];
const x2 = (r: Raw): Raw[] => [r, r];

/** Chris's current numbers, seeded as history. */
export const SEED_SESSIONS: WorkoutSession[] = [
  session('2026-11-02', 'lower', [
    ['goblet-squat', 50, 10],
    ['goblet-squat', 30, 10],
    ['goblet-squat', 30, 10],
    ['rdl', 30, 10],
    ['rdl', 30, 14],
    ['rdl', 50, 10],
    ['calf-raise', 40, 30],
    ['calf-raise', 52, 30],
  ]),
  session('2026-11-10', 'arms', [
    ['ez-curl', 70, 10],
    ['ez-curl', 70, 10],
    ['ez-curl', 70, 7],
    ...x3(['hammer-curl', 35, 12]),
    ['cg-db-press', 40, 15],
    ['cg-db-press', 45, 11],
    ['cg-db-press', 45, 10],
  ]),
  session('2026-11-12', 'chest', [
    ['push-up', null, 16],
    ['push-up', null, 15],
    ['push-up', null, 13],
    ['db-press', 50, 4],
  ]),
  session('2026-11-23', 'arms', [
    ...x3(['ez-curl', 70, 10]),
    ...x2(['hammer-curl', 40, 10]),
    ['lying-db-ext', 20, 10],
    ['lying-db-ext', 10, 20],
  ]),
];

export const CHRIS_LIMITS = [
  'Sore shoulder: avoid heavy pressing and overhead work.',
  'Knee injury: no lunges, moderate squats only.',
  'Elbows get sore on lying extensions.',
  'Back pressure on weighted glute bridges.',
].join('\n');

export function chrisProfile(): ProfileData {
  const p = emptyProfile('chris', 'Chris');
  p.character.limits = CHRIS_LIMITS;
  p.sessions = SEED_SESSIONS.map((s) => ({ ...s, sets: [...s.sets] }));
  return p;
}
