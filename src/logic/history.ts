import type { Exercise, SetEntry, WorkoutSession } from '../types';
import { e1rm, isBodyweight } from './suggest';

/** Sessions in chronological order (date, then first set time). */
export function sortSessions(sessions: WorkoutSession[]): WorkoutSession[] {
  const first = (s: WorkoutSession) => (s.sets.length ? Math.min(...s.sets.map((x) => x.ts)) : Number.MAX_SAFE_INTEGER);
  return [...sessions].sort((a, b) => (a.date === b.date ? first(a) - first(b) : a.date < b.date ? -1 : 1));
}

export function setsFor(session: WorkoutSession, exerciseId: string): SetEntry[] {
  return session.sets.filter((s) => s.exerciseId === exerciseId);
}

/** Most recent session (other than `excludeId`) that contains this exercise. */
export function lastSessionWith(
  sessions: WorkoutSession[],
  exerciseId: string,
  excludeId?: string,
): { session: WorkoutSession; sets: SetEntry[] } | null {
  const sorted = sortSessions(sessions).reverse();
  for (const s of sorted) {
    if (s.id === excludeId) continue;
    const sets = setsFor(s, exerciseId);
    if (sets.length) return { session: s, sets };
  }
  return null;
}

/** Session metric: best estimated 1RM, or best reps for bodyweight moves. */
export function sessionMetric(ex: Exercise, sets: SetEntry[]): number {
  if (!sets.length) return 0;
  if (isBodyweight(ex)) return Math.max(...sets.map((s) => s.reps));
  return Math.max(...sets.map((s) => (s.weight === null ? 0 : e1rm(s.weight, s.reps))));
}

export function bestReps(sessions: WorkoutSession[], exerciseId: string, excludeId?: string): number {
  let best = 0;
  for (const s of sessions) {
    if (s.id === excludeId) continue;
    for (const set of setsFor(s, exerciseId)) best = Math.max(best, set.reps);
  }
  return best;
}

/** Per-session progress series for the sparkline. */
export function progressSeries(sessions: WorkoutSession[], ex: Exercise): number[] {
  return sortSessions(sessions)
    .map((s) => setsFor(s, ex.id))
    .filter((sets) => sets.length > 0)
    .map((sets) => Math.round(sessionMetric(ex, sets) * 10) / 10);
}
