import { getExercise } from '../../data/exercises';
import { SEED_SESSIONS } from '../../data/seed';
import { bestReps, lastSessionWith, progressSeries } from '../history';
import { e1rm, suggestNext } from '../suggest';
import type { SetEntry } from '../../types';

const ex = (id: string) => getExercise(id)!;
const sets = (exerciseId: string, rows: [number | null, number][]): SetEntry[] =>
  rows.map(([weight, reps], i) => ({ id: String(i), exerciseId, weight, reps, ts: i }));

describe('suggestNext', () => {
  it('adds 5 lb and aims low when every set hit the top (3+ sets)', () => {
    const s = suggestNext(ex('ez-curl'), sets('ez-curl', [[70, 10], [70, 10], [70, 10]]));
    expect(s).toMatchObject({ weight: 75, reps: 8 });
  });
  it('stays and aims for the top when a set missed', () => {
    const s = suggestNext(ex('ez-curl'), sets('ez-curl', [[70, 10], [70, 10], [70, 7]]));
    expect(s).toMatchObject({ weight: 70, reps: 10 });
  });
  it('requires at least 3 sets to progress', () => {
    const s = suggestNext(ex('hammer-curl'), sets('hammer-curl', [[40, 12], [40, 12]]));
    expect(s).toMatchObject({ weight: 40, reps: 12 });
  });
  it('never auto-increases hold exercises', () => {
    const s = suggestNext(ex('db-press'), sets('db-press', [[45, 10], [45, 10], [45, 10]]));
    expect(s).toMatchObject({ weight: 45, reps: 10 });
  });
  it('uses the starting weight the first time', () => {
    expect(suggestNext(ex('one-arm-row'), [])).toMatchObject({ weight: 50, reps: 8 });
  });
  it('bodyweight: beat best reps by one', () => {
    expect(suggestNext(ex('push-up'), [], 16)).toMatchObject({ weight: null, reps: 17 });
    expect(suggestNext(ex('push-up'), [], 0)).toMatchObject({ weight: null, reps: 12 });
  });
  it('works from the seeded history', () => {
    const last = lastSessionWith(SEED_SESSIONS, 'ez-curl')!;
    expect(last.session.date).toBe('2026-11-23');
    expect(suggestNext(ex('ez-curl'), last.sets)).toMatchObject({ weight: 75, reps: 8 });
    expect(bestReps(SEED_SESSIONS, 'push-up')).toBe(16);
    expect(suggestNext(ex('goblet-squat'), lastSessionWith(SEED_SESSIONS, 'goblet-squat')!.sets)).toMatchObject({
      weight: 50,
      reps: 12,
    });
  });
});

describe('progress', () => {
  it('computes Epley e1RM', () => {
    expect(e1rm(70, 10)).toBeCloseTo(93.333, 2);
  });
  it('builds a per-session series', () => {
    expect(progressSeries(SEED_SESSIONS, ex('hammer-curl'))).toEqual([49, 53.3]);
    expect(progressSeries(SEED_SESSIONS, ex('push-up'))).toEqual([16]);
  });
});
