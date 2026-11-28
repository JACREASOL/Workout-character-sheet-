import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Chip, Field, Row, Stepper, Title, Txt } from '../components/ui';
import { MIND_CATEGORIES } from '../data/content';
import { shortDate } from '../logic/dates';
import { mindMinutes, modifier } from '../logic/game';
import { useProfile, useStore } from '../store/store';
import { useSheet, useToday } from '../store/useSheet';
import { useTheme } from '../theme';
import type { MindCategory } from '../types';

export function Mind() {
  const t = useTheme();
  const date = useToday();
  const p = useProfile();
  const sheet = useSheet();
  const st = useStore.getState();
  const [cat, setCat] = useState<MindCategory>('learning');
  const category = MIND_CATEGORIES.find((c) => c.id === cat)!;
  const [activity, setActivity] = useState(category.activities[0]);
  const [minutes, setMinutes] = useState(15);
  const [note, setNote] = useState('');

  return (
    <View>
      <Title size={22} style={{ marginBottom: 8 }}>
        Mind
      </Title>
      <Card title="Scores">
        {MIND_CATEGORIES.map((c) => {
          const score = sheet.abilities[c.ability];
          const mins = mindMinutes(p, c.id);
          return (
            <Row key={c.id} style={{ justifyContent: 'space-between' }}>
              <Txt bold style={{ width: 110 }}>
                {c.ability} · {c.name}
              </Txt>
              <Txt muted size={14} style={{ flex: 1 }}>
                {mins} min · {120 - (mins % 120)} min to next
              </Txt>
              <Title size={18} color={t.gold}>
                {score} ({modifier(score) >= 0 ? '+' : ''}
                {modifier(score)})
              </Title>
            </Row>
          );
        })}
      </Card>
      <Card title="Log time">
        <Row wrap gap={6}>
          {MIND_CATEGORIES.map((c) => (
            <Chip
              key={c.id}
              label={c.name}
              active={cat === c.id}
              onPress={() => {
                setCat(c.id);
                setActivity(c.activities[0]);
              }}
            />
          ))}
        </Row>
        <Row wrap gap={6}>
          {category.activities.map((a) => (
            <Chip key={a} small label={a} active={activity === a} onPress={() => setActivity(a)} />
          ))}
        </Row>
        <Stepper label="Minutes" value={minutes} step={5} min={5} onChange={setMinutes} />
        <Field value={note} onChangeText={setNote} placeholder="Note (optional)" />
        <Button
          label={`Log ${minutes} min`}
          onPress={() => {
            st.addMind({ date, category: cat, activity, minutes, note: note.trim() });
            setNote('');
          }}
        />
      </Card>
      <Card title="Recent">
        {p.mind.length ? (
          [...p.mind]
            .reverse()
            .slice(0, 15)
            .map((m) => (
              <Row key={m.id} style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <Txt bold>
                    {shortDate(m.date)} · {m.activity} · {m.minutes} min
                  </Txt>
                  {m.note ? (
                    <Txt muted size={14}>
                      {m.note}
                    </Txt>
                  ) : null}
                </View>
                <Chip small label="remove" onPress={() => st.removeMind(m.id)} />
              </Row>
            ))
        ) : (
          <Txt muted italic>
            Nothing logged yet.
          </Txt>
        )}
      </Card>
    </View>
  );
}
