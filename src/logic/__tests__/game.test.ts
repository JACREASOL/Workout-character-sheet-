import { chrisProfile, emptyProfile } from '../../data/seed';
import {
  abilityScores,
  badges,
  computeSheet,
  computeXP,
  conditions,
  currentStreak,
  diffSheets,
  findPRs,
  levelForXP,
  longestStreak,
  modifier,
  questsForWeek,
  setXP,
  totalLbLifted,
  xpForLevel,
} from '../game';
import type { ProfileData, WorkoutSession } from '../../types';

const TODAY = '2026-11-28';

function withSession(p: ProfileData, s: Partial<WorkoutSession> & { date: string }): ProfileData {
  const session: WorkoutSession = { id: `t-${s.date}-${p.sessions.length}`, dayId: 'arms', sets: [], notes: '', extras: [], finished: false, ...s };
  return { ...p, sessions: [...p.sessions, session] };
}

describe('XP and level', () => {
  it('scores a set', () => {
    expect(setXP({ weight: 70, reps: 10 })).toBe(17);
    expect(setXP({ weight: null, reps: 16 })).toBe(26);
    expect(setXP({ weight: 52, reps: 30 })).toBe(25);
  });
  it('levels follow 60*(L-1)^2', () => {
    expect(levelForXP(0)).toBe(1);
    expect(levelForXP(59)).toBe(1);
    expect(levelForXP(60)).toBe(2);
    expect(levelForXP(239)).toBe(2);
    expect(levelForXP(240)).toBe(3);
    expect(xpForLevel(3)).toBe(240);
    for (let l = 1; l < 15; l++) expect(levelForXP(xpForLevel(l))).toBe(l);
  });
  it('computes the seeded XP (453 from sets + 1 PR)', () => {
    const p = chrisProfile();
    expect(findPRs(p.sessions).map((r) => r.exerciseId)).toEqual(['hammer-curl']);
    const xp = computeXP(p);
    expect(xp.sets).toBe(453);
    expect(xp.prs).toBe(25);
    expect(xp.total).toBe(478);
    expect(levelForXP(xp.total)).toBe(3);
  });
  it('adds XP for PT, stretch, drills, classes and mind minutes', () => {
    const p = emptyProfile('x', 'X');
    p.ptDone = { '2026-11-27': ['a', 'b'] };
    p.stretchDone = { '2026-11-27': ['c'] };
    p.drillsDone = { '2026-11-27': ['d'] };
    p.classes = [{ id: '1', date: '2026-11-27', sport: 'jiujitsu', minutes: 60, rounds: 5, notes: '' }];
    p.mind = [{ id: '1', date: '2026-11-27', category: 'learning', activity: 'reading', minutes: 27, note: '' }];
    expect(computeXP(p)).toMatchObject({ pt: 10, stretch: 3, drills: 4, classes: 30, mind: 5, total: 52 });
  });
  it('does not count an equal session as a PR, but counts a heavier one', () => {
    let p = chrisProfile();
    p = withSession(p, { date: '2026-11-28', sets: [{ id: 'n1', exerciseId: 'ez-curl', weight: 75, reps: 8, ts: 1 }] });
    expect(findPRs(p.sessions).map((r) => r.exerciseId)).toEqual(['hammer-curl', 'ez-curl']);
  });
});

describe('streak', () => {
  it('counts consecutive weeks including this week or last', () => {
    const p = chrisProfile();
    expect(currentStreak(p, TODAY)).toBe(1); // week of 11/23 only; 11/16 empty
    expect(longestStreak(p)).toBe(2); // weeks of 11/02 and 11/09
    expect(currentStreak(p, '2026-12-03')).toBe(1); // counts last week
    expect(currentStreak(p, '2026-12-08')).toBe(0);
  });
  it('PT, stretch, drills and classes count as activity', () => {
    const p = chrisProfile();
    p.stretchDone = { '2026-11-17': ['quad'] };
    expect(currentStreak(p, TODAY)).toBe(4);
  });
});

describe('quests', () => {
  it('tracks this week from the seed', () => {
    const q = Object.fromEntries(questsForWeek(chrisProfile(), '2026-11-23').map((x) => [x.id, x]));
    expect(q.train.progress).toBe(1);
    expect(q.sets.progress).toBe(7);
    expect(q.top.progress).toBe(4); // 3x EZ 70x10 + lying 10x20
    expect(q.pr.done).toBe(true);
    expect(q.pt.progress).toBe(0);
  });
  it('protein goal days use the goal', () => {
    const p = emptyProfile('x', 'X');
    p.food = [
      { id: '1', date: '2026-11-24', name: 'a', protein: 100, calories: 0 },
      { id: '2', date: '2026-11-24', name: 'b', protein: 60, calories: 0 },
      { id: '3', date: '2026-11-25', name: 'c', protein: 159, calories: 0 },
    ];
    const q = questsForWeek(p, '2026-11-23').find((x) => x.id === 'protein')!;
    expect(q.progress).toBe(1);
  });
});

describe('abilities', () => {
  it('derives scores from the logs', () => {
    const p = chrisProfile();
    expect(totalLbLifted(p)).toBe(18800);
    const s = abilityScores(p, 1);
    expect(s).toEqual({ STR: 11, DEX: 8, CON: 9, INT: 8, WIS: 8, CHA: 8 });
  });
  it('caps at 20 and computes modifiers', () => {
    const p = emptyProfile('x', 'X');
    p.mind = [{ id: '1', date: '2026-11-01', category: 'reflection', activity: 'prayer', minutes: 10_000, note: '' }];
    expect(abilityScores(p, 0).WIS).toBe(20);
    expect([8, 9, 10, 11, 12, 20].map(modifier)).toEqual([-1, -1, 0, 0, 1, 5]);
  });
});

describe('badges', () => {
  it('awards seeded feats', () => {
    const earned = badges(chrisProfile())
      .filter((b) => b.earned)
      .map((b) => b.id);
    expect(earned).toEqual(expect.arrayContaining(['first-rep', '70-club', 'ton', 'rep-machine']));
    expect(earned).not.toContain('regular');
    expect(earned).not.toContain('legs');
  });
  it('quest clear needs every quest in one week', () => {
    const p = emptyProfile('x', 'X');
    p.foodGoals.protein = 10;
    for (const [n, d] of ['2026-11-23', '2026-11-24', '2026-11-25'].entries()) {
      p.sessions.push({
        id: d,
        date: d,
        dayId: 'arms',
        notes: '',
        extras: [],
        finished: true,
        sets: Array.from({ length: 5 }, (_, i) => ({ id: `${d}${i}`, exerciseId: 'ez-curl', weight: 70 + n * 5 + i, reps: 10, ts: i })),
      });
      p.food.push({ id: d, date: d, name: 'eggs', protein: 20, calories: 200 });
    }
    p.ptDone = { '2026-11-23': ['a'], '2026-11-24': ['a'], '2026-11-25': ['a'], '2026-11-26': ['a'] };
    expect(badges(p).find((b) => b.id === 'quest-clear')!.earned).toBe(true);
  });
});

describe('conditions', () => {
  it('flags areas whose latest pain in 14 days is 4+', () => {
    const p = emptyProfile('x', 'X');
    p.pain = [
      { id: '1', date: '2026-11-20', area: 'shoulder', level: 6 },
      { id: '2', date: '2026-11-27', area: 'shoulder', level: 3 },
      { id: '3', date: '2026-11-26', area: 'knee', level: 5 },
      { id: '4', date: '2026-11-01', area: 'elbow', level: 9 },
    ];
    expect(conditions(p, TODAY)).toEqual([{ area: 'knee', level: 5, date: '2026-11-26' }]);
  });
});

describe('toast diff', () => {
  it('reports XP, PR, level and feats after a set', () => {
    const before = emptyProfile('x', 'X');
    const after = withSession(before, { date: TODAY, sets: [{ id: 's', exerciseId: 'ez-curl', weight: 70, reps: 10, ts: 1 }] });
    const ev = diffSheets(computeSheet(before, TODAY), computeSheet(after, TODAY));
    expect(ev.map((e) => e.text)).toEqual(['+17 XP', 'Feat unlocked: First rep', 'Feat unlocked: 70 Club']);
  });
});
