// Builds the text context sent with an "Ask Claude" question. Pure, so it is easy to test.
import { getExercise } from '../data/exercises';
import { computeSheet } from '../logic/game';
import { sortSessions } from '../logic/history';
import type { ProfileData } from '../types';

export const ASK_SYSTEM_PROMPT = [
  'You are a strength coach helping one lifter inside Lift Log, a workout tracker styled like a D&D character sheet.',
  'Units are pounds. Respect the lifter’s injuries and limits in every suggestion, and say when something should be checked',
  'with their physical therapist or doctor. You are not giving medical advice.',
  'Answer in a few short paragraphs or a short list that can be read between sets.',
].join(' ');

export function buildAskContext(p: ProfileData, today: string): string {
  const sheet = computeSheet(p, today);
  const recent = sortSessions(p.sessions.filter((s) => s.sets.length)).slice(-6);
  const sessions = recent.map((s) => {
    const byEx: Record<string, string[]> = {};
    for (const set of s.sets) (byEx[set.exerciseId] ??= []).push(set.weight === null ? `${set.reps}` : `${set.weight}x${set.reps}`);
    const lines = Object.entries(byEx).map(([id, sets]) => `  ${getExercise(id)?.name ?? id}: ${sets.join(', ')}`);
    return `${s.date} (${s.dayId})${s.notes ? ` notes: ${s.notes}` : ''}\n${lines.join('\n')}`;
  });
  const pain = p.pain.slice(-8).map((x) => `${x.date} ${x.area} ${x.level}/10`);
  return [
    `Today: ${today}`,
    `Lifter: ${p.character.name}, level ${sheet.level}, ${sheet.streak}-week streak.`,
    `Injuries and limits:\n${p.character.limits || 'none listed'}`,
    `Current conditions: ${sheet.conditions.map((c) => `${c.area} ${c.level}/10`).join(', ') || 'none'}`,
    `Recent pain log: ${pain.join('; ') || 'none'}`,
    `Recent workouts (weight x reps):\n${sessions.join('\n') || 'none'}`,
  ].join('\n\n');
}
