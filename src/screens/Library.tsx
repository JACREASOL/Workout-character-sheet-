import React, { useState } from 'react';
import { Linking, View } from 'react-native';
import { DayPicker, useAddToToday } from '../components/DayPicker';
import { Button, Card, Chip, Row, Title, Txt } from '../components/ui';
import { ALL_EXERCISES, EQUIPMENT, MUSCLES, videoUrl } from '../data/exercises';
import { useToday } from '../store/useSheet';
import { useTheme } from '../theme';
import type { Equipment, Muscle } from '../types';

function toggleIn<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export function Library() {
  const t = useTheme();
  const date = useToday();
  const add = useAddToToday(date);
  const [equip, setEquip] = useState<Equipment[]>([]);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const list = ALL_EXERCISES.filter(
    (e) => (!equip.length || e.equipment.some((x) => equip.includes(x))) && (!muscles.length || e.muscles.some((x) => muscles.includes(x))),
  );
  return (
    <View>
      <Title size={22} style={{ marginBottom: 8 }}>
        Library
      </Title>
      <Card title="Filter">
        <Txt muted size={14}>
          Equipment
        </Txt>
        <Row wrap gap={6}>
          {EQUIPMENT.map((e) => (
            <Chip key={e} small label={e} active={equip.includes(e)} onPress={() => setEquip(toggleIn(equip, e))} />
          ))}
        </Row>
        <Txt muted size={14}>
          Muscle group
        </Txt>
        <Row wrap gap={6}>
          {MUSCLES.map((m) => (
            <Chip key={m} small label={m} active={muscles.includes(m)} onPress={() => setMuscles(toggleIn(muscles, m))} />
          ))}
        </Row>
        <DayPicker />
      </Card>
      <Txt muted size={14} style={{ marginBottom: 6 }}>
        {list.length} exercises
      </Txt>
      {list.map((e) => (
        <Card key={e.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Txt bold size={17}>
                {e.name}
              </Txt>
              <Txt muted size={14}>
                {e.repMin}–{e.repMax} reps · {e.startWeight === null ? 'bodyweight' : `${e.startWeight} lb${e.eachHand ? ' each hand' : ''}`} ·{' '}
                {e.equipment.join(', ')} · {e.muscles.join(', ')}
              </Txt>
              <Row wrap gap={4} style={{ marginTop: 4 }}>
                {e.warnings?.map((w) => <Chip key={w} small tone="warn" label={`⚠ ${w}`} />)}
                {e.hold ? <Chip small tone="gold" label="hold weight" /> : null}
                <Txt size={14} style={{ color: t.accent, textDecorationLine: 'underline' }} onPress={() => Linking.openURL(videoUrl(e.name))}>
                  ▶ Form video
                </Txt>
              </Row>
            </View>
            <Button label="Add to today" onPress={() => add(e.id, e.name)} />
          </Row>
        </Card>
      ))}
    </View>
  );
}
