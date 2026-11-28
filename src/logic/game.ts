// The game layer. Every number here is derived from the logs in ProfileData.
import { getExercise } from '../data/exercises';
import type { BodyArea, ProfileData, SetEntry, WorkoutSession } from '../types';
import { addDays, inRange, weekStart } from './dates';
import { sessionMetric, setsFor, sortSessions } from './history';

// ---------- XP & level ----------

export function setXP(set: Pick<SetEntry, 'weight' | 'reps'>): number {
  return 10 + (set.weight === null ? set.reps : Math.floor((set.weight * set.reps) / 100));
}

export function levelForXP(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 60)) + 1;
}

/** XP at which level L starts. */
export function xpForLevel(level: number): number {
  return 60 * (level - 1) ** 2;
}

// ---------- PRs ----------

export interface PR {
  sessionId: string;
  date: string;
  exerciseId: string;
  value: number;
  previous: number;
}

/** A PR is a session whose best (est. 1RM, or reps for bodyweight) beats every earlier session. */
export function findPRs(sessions: WorkoutSession[]): PR[] {
  const best: Record<string, number> = {};
  const prs: PR[] = [];
  for (const s of sortSessions(sessions)) {
    const ids = [...new Set(s.sets.map((x) => x.exerciseId))];
    for (const id of ids) {
      const ex = getExercise(id);
      if (!ex) continue;
      const metric = sessionMetric(ex, setsFor(s, id));
      if (id in best) {
        if (metric > best[id] + 1e-9) {
          prs.push({ sessionId: s.id, date: s.date, exerciseId: id, value: metric, previous: best[id] });
          best[id] = metric;
        }
      } else {
        best[id] = metric;
      }
    }
  }
  return prs;
}

// ---------- totals ----------

const count = (m: Record<string, string[]>) => Object.values(m).reduce((n, ids) => n + ids.length, 0);
const activeDates = (m: Record<string, string[]>) => Object.keys(m).filter((d) => m[d].length > 0);

export function setVolume(set: SetEntry): number {
  if (set.weight === null) return 0;
  const ex = getExercise(set.exerciseId);
  return set.weight * set.reps * (ex?.eachHand ? 2 : 1);
}

export function allSets(p: ProfileData): SetEntry[] {
  return p.sessions.flatMap((s) => s.sets);
}

export function totalLbLifted(p: ProfileData): number {
  return allSets(p).reduce((n, s) => n + setVolume(s), 0);
}

export function proteinGoalDates(p: ProfileData): string[] {
  const byDate: Record<string, number> = {};
  for (const f of p.food) byDate[f.date] = (byDate[f.date] ?? 0) + f.protein;
  return Object.keys(byDate).filter((d) => byDate[d] >= p.foodGoals.protein);
}

export function mindMinutes(p: ProfileData, category?: string): number {
  return p.mind.filter((m) => !category || m.category === category).reduce((n, m) => n + m.minutes, 0);
}

export interface XPBreakdown {
  sets: number;
  prs: number;
  pt: number;
  stretch: number;
  drills: number;
  classes: number;
  mind: number;
  total: number;
}

export function computeXP(p: ProfileData, prs = findPRs(p.sessions)): XPBreakdown {
  const sets = allSets(p).reduce((n, s) => n + setXP(s), 0);
  const b = {
    sets,
    prs: prs.length * 25,
    pt: count(p.ptDone) * 5,
    stretch: count(p.stretchDone) * 3,
    drills: count(p.drillsDone) * 4,
    classes: p.classes.length * 30,
    mind: Math.floor(mindMinutes(p) / 5),
  };
  return { ...b, total: Object.values(b).reduce((x, y) => x + y, 0) };
}

// ---------- streak ----------

export function activityWeeks(p: ProfileData): Set<string> {
  const dates = [
    ...p.sessions.filter((s) => s.sets.length > 0).map((s) => s.date),
    ...activeDates(p.ptDone),
    ...activeDates(p.stretchDone),
    ...activeDates(p.drillsDone),
    ...p.classes.map((c) => c.date),
  ];
  return new Set(dates.map(weekStart));
}

/** Consecutive Monday-start weeks with any activity, counting from this week (or last week). */
export function currentStreak(p: ProfileData, today: string): number {
  const weeks = activityWeeks(p);
  let cur = weekStart(today);
  if (!weeks.has(cur)) cur = addDays(cur, -7);
  let n = 0;
  while (weeks.has(cur)) {
    n++;
    cur = addDays(cur, -7);
  }
  return n;
}

export function longestStreak(p: ProfileData): number {
  const weeks = [...activityWeeks(p)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const w of weeks) {
    run = prev && addDays(prev, 7) === w ? run + 1 : 1;
    best = Math.max(best, run);
    prev = w;
  }
  return best;
}

// ---------- quests ----------

export interface Quest {
  id: string;
  name: string;
  progress: number;
  goal: number;
  done: boolean;
}

export function isTopOfRange(set: SetEntry): boolean {
  const ex = getExercise(set.exerciseId);
  return !!ex && set.reps >= ex.repMax;
}

export function questsForWeek(p: ProfileData, monday: string, prs = findPRs(p.sessions)): Quest[] {
  const sunday = addDays(monday, 6);
  const inWeek = (d: string) => inRange(d, monday, sunday);
  const sessions = p.sessions.filter((s) => inWeek(s.date) && s.sets.length > 0);
  const sets = sessions.flatMap((s) => s.sets);
  const q = (id: string, name: string, progress: number, goal: number): Quest => ({
    id,
    name,
    progress: Math.min(progress, goal),
    goal,
    done: progress >= goal,
  });
  return [
    q('train', 'Train 3 days', new Set(sessions.map((s) => s.date)).size, 3),
    q('sets', 'Log 15 sets', sets.length, 15),
    q('top', 'Hit the top of the rep range 6 times', sets.filter(isTopOfRange).length, 6),
    q('pr', 'Set a personal record', prs.filter((r) => inWeek(r.date)).length, 1),
    q('pt', 'PT on 4 days', activeDates(p.ptDone).filter(inWeek).length, 4),
    q('protein', 'Hit protein goal 3 days', proteinGoalDates(p).filter(inWeek).length, 3),
  ];
}

// ---------- abilities ----------

export type AbilityKey = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';
export const ABILITY_KEYS: AbilityKey[] = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];

export const clampScore = (n: number) => Math.max(8, Math.min(20, n));
export const modifier = (score: number) => Math.floor((score - 10) / 2);

export function abilityScores(p: ProfileData, streak: number): Record<AbilityKey, number> {
  return {
    STR: clampScore(8 + Math.floor(totalLbLifted(p) / 5000)),
    DEX: clampScore(8 + Math.floor(count(p.drillsDone) / 3) + p.classes.length),
    CON: clampScore(8 + streak + Math.floor(proteinGoalDates(p).length / 3)),
    INT: clampScore(8 + Math.floor(mindMinutes(p, 'learning') / 120)),
    WIS: clampScore(8 + Math.floor(mindMinutes(p, 'reflection') / 120)),
    CHA: clampScore(8 + Math.floor(mindMinutes(p, 'people') / 120)),
  };
}

// ---------- conditions ----------

export interface Condition {
  area: BodyArea;
  level: number;
  date: string;
}

/** Any body area whose latest pain (within the last 14 days) is 4/10 or more. */
export function conditions(p: ProfileData, today: string): Condition[] {
  const since = addDays(today, -13);
  const latest: Partial<Record<BodyArea, { level: number; date: string }>> = {};
  for (const e of p.pain) {
    if (e.date < since || e.date > today) continue;
    const cur = latest[e.area];
    if (!cur || e.date >= cur.date) latest[e.area] = { level: e.level, date: e.date };
  }
  return (Object.keys(latest) as BodyArea[])
    .map((area) => ({ area, ...latest[area]! }))
    .filter((c) => c.level >= 4);
}

// ---------- badges (feats) ----------

export interface Badge {
  id: string;
  name: string;
  description: string;
  earned: boolean;
}

/** Sets of 30+ counted reps (timed / step-counted moves like "Plank (seconds)" don't count). */
function countsAsReps(set: SetEntry): boolean {
  const ex = getExercise(set.exerciseId);
  return !!ex && !ex.name.includes('(');
}

export function badges(p: ProfileData, prs = findPRs(p.sessions)): Badge[] {
  const sets = allSets(p);
  const workouts = p.sessions.filter((s) => s.sets.length > 0);
  const total = totalLbLifted(p);
  const legDays = new Set(
    workouts
      .filter((s) => s.dayId === 'lower' || s.sets.some((x) => getExercise(x.exerciseId)?.muscles.includes('legs')))
      .map((s) => s.date),
  ).size;
  const weeks = [...new Set([...activityWeeks(p), ...proteinGoalDates(p).map(weekStart)])];
  const questClear = weeks.some((w) => questsForWeek(p, w, prs).every((q) => q.done));
  const b = (id: string, name: string, description: string, earned: boolean): Badge => ({ id, name, description, earned });
  return [
    b('first-rep', 'First rep', 'Log your first set', sets.length > 0),
    b('regular', 'Regular', 'Finish 5 workouts', workouts.length >= 5),
    b('iron-habit', 'Iron habit', '15 workouts', workouts.length >= 15),
    b('70-club', '70 Club', 'Curl 70 lb', sets.some((s) => s.exerciseId.includes('curl') && (s.weight ?? 0) >= 70)),
    b('ton', 'Ton lifted', '10,000 lb total', total >= 10_000),
    b('heavy-hitter', 'Heavy hitter', '50,000 lb total', total >= 50_000),
    b('pr-hunter', 'PR hunter', 'Set 5 personal records', prs.length >= 5),
    b('on-a-roll', 'On a roll', 'A 3-week streak', longestStreak(p) >= 3),
    b('legs', 'Never skip legs', '3 leg days', legDays >= 3),
    b('rep-machine', 'Rep machine', 'A 30-rep set', sets.some((s) => s.reps >= 30 && countsAsReps(s))),
    b('rehab', 'Rehab regular', 'PT on 7 days', activeDates(p.ptDone).length >= 7),
    b('fueled', 'Fueled', 'Protein goal on 7 days', proteinGoalDates(p).length >= 7),
    b('quest-clear', 'Quest clear', 'Finish every weekly quest in one week', questClear),
  ];
}

// ---------- whole sheet ----------

export interface Sheet {
  xp: XPBreakdown;
  level: number;
  levelStart: number;
  nextLevel: number;
  streak: number;
  totalLb: number;
  prs: PR[];
  abilities: Record<AbilityKey, number>;
  quests: Quest[];
  badges: Badge[];
  conditions: Condition[];
}

export function computeSheet(p: ProfileData, today: string): Sheet {
  const prs = findPRs(p.sessions);
  const xp = computeXP(p, prs);
  const level = levelForXP(xp.total);
  const streak = currentStreak(p, today);
  return {
    xp,
    level,
    levelStart: xpForLevel(level),
    nextLevel: xpForLevel(level + 1),
    streak,
    totalLb: totalLbLifted(p),
    prs,
    abilities: abilityScores(p, streak),
    quests: questsForWeek(p, weekStart(today), prs),
    badges: badges(p, prs),
    conditions: conditions(p, today),
  };
}

export interface SheetEvent {
  kind: 'xp' | 'pr' | 'level' | 'badge' | 'quest';
  text: string;
}

/** What changed between two sheets — used for the toast after each set. */
export function diffSheets(before: Sheet, after: Sheet): SheetEvent[] {
  const ev: SheetEvent[] = [];
  const gained = after.xp.total - before.xp.total;
  if (gained > 0) ev.push({ kind: 'xp', text: `+${gained} XP` });
  // PR count can stay equal while a fresh PR replaces an in-session one; compare keys.
  const key = (r: PR) => `${r.sessionId}:${r.exerciseId}`;
  const beforePR = new Map(before.prs.map((r) => [key(r), r.value]));
  for (const r of after.prs) {
    const prev = beforePR.get(key(r));
    if (prev === undefined || r.value > prev + 1e-9) {
      ev.push({ kind: 'pr', text: `New PR: ${getExercise(r.exerciseId)?.name ?? r.exerciseId}` });
    }
  }
  if (after.level > before.level) ev.push({ kind: 'level', text: `Level up! Level ${after.level}` });
  const had = new Set(before.badges.filter((b) => b.earned).map((b) => b.id));
  for (const b of after.badges) if (b.earned && !had.has(b.id)) ev.push({ kind: 'badge', text: `Feat unlocked: ${b.name}` });
  const doneBefore = new Set(before.quests.filter((q) => q.done).map((q) => q.id));
  for (const q of after.quests) if (q.done && !doneBefore.has(q.id)) ev.push({ kind: 'quest', text: `Quest complete: ${q.name}` });
  return ev;
}
