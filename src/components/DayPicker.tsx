import React from 'react';
import { DAYS } from '../data/exercises';
import { useStore } from '../store/store';
import { useUI } from '../store/ui';
import { Chip, Row, Txt } from './ui';

/** Choose which workout day "Add to today" targets. */
export function DayPicker() {
  const lastDay = useStore((s) => s.lastDay);
  const setLastDay = useStore((s) => s.setLastDay);
  return (
    <Row wrap gap={6}>
      <Txt muted size={14}>
        Add to today’s:
      </Txt>
      {DAYS.map((d) => (
        <Chip key={d.id} small label={d.name} active={lastDay === d.id} onPress={() => setLastDay(d.id)} />
      ))}
    </Row>
  );
}

export function useAddToToday(date: string) {
  return (exerciseId: string, name: string) => {
    const st = useStore.getState();
    st.addExtra(date, st.lastDay, exerciseId);
    const day = DAYS.find((d) => d.id === st.lastDay)!;
    useUI.getState().toast([`Added ${name}`, `to today’s ${day.name}`]);
  };
}
