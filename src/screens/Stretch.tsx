import React from 'react';
import { View } from 'react-native';
import { Card, Title, Toggle, Txt } from '../components/ui';
import { STRETCHES } from '../data/content';
import { useProfile, useStore } from '../store/store';
import { useToday } from '../store/useSheet';

export function Stretch() {
  const date = useToday();
  const p = useProfile();
  const toggle = useStore((s) => s.toggleStretch);
  const done = p.stretchDone[date] ?? [];
  return (
    <View>
      <Title size={22} style={{ marginBottom: 8 }}>
        Stretch
      </Title>
      <Card title="Today" right={<Txt muted>{done.length}/{STRETCHES.length}</Txt>}>
        {STRETCHES.map((s) => (
          <Toggle key={s.id} label={s.name} sub={s.dose} done={done.includes(s.id)} onPress={() => toggle(date, s.id)} />
        ))}
      </Card>
    </View>
  );
}
