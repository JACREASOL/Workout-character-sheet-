import React, { useState } from 'react';
import { View } from 'react-native';
import { DayPicker, useAddToToday } from '../components/DayPicker';
import { Button, Card, Chip, Field, Row, Title, Toggle, Txt } from '../components/ui';
import { SPORTS } from '../data/content';
import { getExercise } from '../data/exercises';
import { shortDate } from '../logic/dates';
import { useProfile, useStore } from '../store/store';
import { useToday } from '../store/useSheet';

export function Sports() {
  const date = useToday();
  const p = useProfile();
  const st = useStore.getState();
  const add = useAddToToday(date);
  const [sportId, setSportId] = useState(SPORTS[0].id);
  const [minutes, setMinutes] = useState('60');
  const [rounds, setRounds] = useState('5');
  const [notes, setNotes] = useState('');
  const sport = SPORTS.find((s) => s.id === sportId)!;
  const done = p.drillsDone[date] ?? [];
  const classes = p.classes.filter((c) => c.sport === sportId);

  return (
    <View>
      <Title size={22} style={{ marginBottom: 8 }}>
        Sports
      </Title>
      <Row wrap gap={6} style={{ marginBottom: 10 }}>
        {SPORTS.map((s) => (
          <Chip key={s.id} label={s.name} active={s.id === sportId} onPress={() => setSportId(s.id)} />
        ))}
      </Row>

      {sport.hasClassLog ? (
        <Card title="Class log" right={<Txt muted>+30 XP · +1 DEX</Txt>}>
          <Row>
            <Field label="Minutes" width="48%" keyboardType="numeric" value={minutes} onChangeText={setMinutes} />
            <Field label="Rounds" width="48%" keyboardType="numeric" value={rounds} onChangeText={setRounds} />
          </Row>
          <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="What you drilled, who you rolled with" />
          <Button
            label="Log class"
            onPress={() => {
              st.addClass({ date, sport: sportId, minutes: parseInt(minutes, 10) || 0, rounds: parseInt(rounds, 10) || 0, notes: notes.trim() });
              setNotes('');
            }}
          />
          {[...classes]
            .reverse()
            .slice(0, 8)
            .map((c) => (
              <Row key={c.id} style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <Txt bold>
                    {shortDate(c.date)} · {c.minutes} min · {c.rounds} rounds
                  </Txt>
                  {c.notes ? (
                    <Txt muted size={14}>
                      {c.notes}
                    </Txt>
                  ) : null}
                </View>
                <Chip small label="remove" onPress={() => st.removeClass(c.id)} />
              </Row>
            ))}
        </Card>
      ) : null}

      <Card title="Practice drills" right={<Txt muted>+4 XP each</Txt>}>
        {sport.drills.map((d) => (
          <Toggle key={d.id} label={d.name} warnings={d.warnings} done={done.includes(d.id)} onPress={() => st.toggleDrill(date, d.id)} />
        ))}
      </Card>

      <Card title="Helpful exercises">
        <DayPicker />
        {sport.exercises.map((id) => {
          const e = getExercise(id);
          if (!e) return null;
          return (
            <Row key={id} style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Txt bold>{e.name}</Txt>
                <Row wrap gap={4}>
                  <Txt muted size={14}>
                    {e.repMin}–{e.repMax} reps
                  </Txt>
                  {e.warnings?.map((w) => <Chip key={w} small tone="warn" label={`⚠ ${w}`} />)}
                </Row>
              </View>
              <Button kind="ghost" label="Add to today" onPress={() => add(e.id, e.name)} />
            </Row>
          );
        })}
      </Card>
    </View>
  );
}
