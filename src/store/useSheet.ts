import { useMemo } from 'react';
import { computeSheet } from '../logic/game';
import { todayStr } from '../logic/dates';
import { useProfile } from './store';

export function useToday(): string {
  return todayStr();
}

export function useSheet() {
  const profile = useProfile();
  const today = useToday();
  return useMemo(() => computeSheet(profile, today), [profile, today]);
}
