import React from 'react';
import { View } from 'react-native';
import { Card, ProgressBar, Row, Title, Txt } from '../components/ui';
import { getExercise } from '../data/exercises';
import { shortDate } from '../logic/dates';
import { useSheet } from '../store/useSheet';
import { useTheme } from '../theme';

export function Feats() {
  const t = useTheme();
  const sheet = useSheet();
  const x = sheet.xp;
  const rows: [string, number][] = [
    ['Sets', x.sets],
    ['Personal records', x.prs],
    ['PT', x.pt],
    ['Stretching', x.stretch],
    ['Drills', x.drills],
    ['Classes', x.classes],
    ['Mind', x.mind],
  ];
  return (
    <View>
      <Title size={22} style={{ marginBottom: 8 }}>
        Feats & Quests
      </Title>
      <Card title="Weekly quests" right={<Txt muted size={13}>reset Monday</Txt>}>
        {sheet.quests.map((q) => (
          <View key={q.id} style={{ gap: 3 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt bold={q.done} style={q.done ? { color: t.good } : undefined}>
                {q.done ? '✓ ' : ''}
                {q.name}
              </Txt>
              <Txt muted>
                {q.progress}/{q.goal}
              </Txt>
            </Row>
            <ProgressBar value={q.progress} max={q.goal} color={q.done ? t.good : t.gold} />
          </View>
        ))}
      </Card>
      <Card title="Feats">
        <Row wrap gap={8}>
          {sheet.badges.map((b) => (
            <View
              key={b.id}
              style={{
                width: '47%',
                borderWidth: 1.5,
                borderRadius: 8,
                padding: 8,
                borderColor: b.earned ? t.gold : t.border + '66',
                backgroundColor: b.earned ? t.cardAlt : 'transparent',
                opacity: b.earned ? 1 : 0.55,
              }}
            >
              <Title size={14} color={b.earned ? t.gold : t.muted}>
                {b.earned ? '🎖 ' : '◇ '}
                {b.name}
              </Title>
              <Txt muted size={13}>
                {b.description}
              </Txt>
            </View>
          ))}
        </Row>
      </Card>
      <Card title="Experience">
        {rows.map(([k, v]) => (
          <Row key={k} style={{ justifyContent: 'space-between' }}>
            <Txt>{k}</Txt>
            <Txt bold>{v} XP</Txt>
          </Row>
        ))}
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt bold>Total</Txt>
          <Txt bold style={{ color: t.gold }}>
            {x.total} XP
          </Txt>
        </Row>
        <Txt muted size={14}>
          Total lifted: {Math.round(sheet.totalLb).toLocaleString()} lb
        </Txt>
      </Card>
      <Card title="Personal records">
        {sheet.prs.length ? (
          [...sheet.prs]
            .reverse()
            .slice(0, 15)
            .map((r) => {
              const ex = getExercise(r.exerciseId);
              const bw = ex?.startWeight === null;
              return (
                <Row key={`${r.sessionId}-${r.exerciseId}`} style={{ justifyContent: 'space-between' }}>
                  <Txt style={{ flex: 1 }}>🏆 {ex?.name ?? r.exerciseId}</Txt>
                  <Txt muted size={14}>
                    {bw ? `${r.value} reps` : `e1RM ${Math.round(r.value)}`} · {shortDate(r.date)}
                  </Txt>
                </Row>
              );
            })
        ) : (
          <Txt muted italic>
            No records yet. Beat an earlier session to set one.
          </Txt>
        )}
      </Card>
    </View>
  );
}
