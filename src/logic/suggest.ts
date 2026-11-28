import type { Exercise, SetEntry } from '../types';

export interface Suggestion {
  /** null = bodyweight */
  weight: number | null;
  reps: number;
  reason: string;
}

/** Estimated one-rep max (Epley). */
export function e1rm(weight: number, reps: number): number {
  return weight * (1 + reps / 30);
}

export function isBodyweight(ex: Exercise): boolean {
  return ex.startWeight === null;
}

/**
 * Suggest the next session's target.
 * - Weighted: if every set last session hit the top of the rep range (and there were at
 *   least 3 sets), add 5 lb and aim for the bottom of the range. Otherwise stay at the last
 *   weight and aim for the top. "Hold" exercises never auto-increase.
 * - Bodyweight: beat the best reps ever by one.
 *
 * @param lastSets sets from the most recent previous session with this exercise (or empty)
 * @param bestReps best reps ever on this exercise (bodyweight moves)
 */
export function suggestNext(ex: Exercise, lastSets: SetEntry[], bestReps = 0): Suggestion {
  if (isBodyweight(ex)) {
    if (bestReps <= 0) return { weight: null, reps: ex.repMin, reason: 'First time: aim for the bottom of the range' };
    return { weight: null, reps: bestReps + 1, reason: `Beat your best (${bestReps}) by one` };
  }
  const weighted = lastSets.filter((s) => s.weight !== null);
  if (weighted.length === 0) {
    return { weight: ex.startWeight, reps: ex.repMin, reason: 'Starting weight' };
  }
  const last = Math.max(...weighted.map((s) => s.weight as number));
  const allTop = lastSets.length >= 3 && lastSets.every((s) => s.reps >= ex.repMax);
  if (allTop && !ex.hold) {
    return { weight: last + 5, reps: ex.repMin, reason: `Hit ${ex.repMax} on every set: +5 lb` };
  }
  if (allTop && ex.hold) {
    return { weight: last, reps: ex.repMax, reason: 'Hold: no auto-increase' };
  }
  return { weight: last, reps: ex.repMax, reason: `Stay at ${last} and aim for ${ex.repMax}` };
}
