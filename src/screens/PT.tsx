import React, { useState } from 'react';
import { Platform, Pressable, Switch, View } from 'react-native';
import { Button, Card, Chip, Divider, Field, Row, Stepper, Title, Toggle, Txt } from '../components/ui';
import { BODY_AREAS, PT_STARTERS } from '../data/content';
import { shortDate } from '../logic/dates';
import { setPTReminder } from '../lib/notify';
import { useProfile, useStore } from '../store/store';
import { useUI } from '../store/ui';
import { useToday } from '../store/useSheet';
import { FONTS, useTheme } from '../theme';
import type { BodyArea } from '../types';

export function PT() {
  const t = useTheme();
  const date = useToday();
  const p = useProfile();
  const st = useStore.getState();
  const [area, setArea] = useState<BodyArea>('shoulder');
  const [painArea, setPainArea] = useState<BodyArea>('shoulder');
  const [name, setName] = useState('');
  const [dose, setDose] = useState('3 x 10');
  const [notes, setNotes] = useState('');
  const done = p.ptDone[date] ?? [];
  const all = [...p.ptCustom, ...PT_STARTERS.filter((s) => !p.ptRemoved.includes(s.id))];
  const reminder = p.settings.ptReminder;

  const saveReminder = async (next: typeof reminder) => {
    st.updateSettings({ ptReminder: next });
    const ok = await setPTReminder(next.enabled, next.hour, next.minute);
    if (next.enabled && !ok) useUI.getState().toast(['Notifications unavailable', 'Allow notifications to get reminders.']);
  };

  return (
    <View>
      <Title size={22} style={{ marginBottom: 8 }}>
        Physical therapy
      </Title>
      <Card style={{ borderColor: t.danger }}>
        <Txt size={14} italic>
          This is not medical advice. Starter moves are general and not from your therapist. Follow your physical therapist’s plan, and stop
          any exercise that causes sharp or worsening pain.
        </Txt>
      </Card>

      <Card title="Pain log (0–10)">
        <Row wrap gap={6}>
          {BODY_AREAS.map((a) => (
            <Chip key={a} small label={a} active={painArea === a} onPress={() => setPainArea(a)} />
          ))}
        </Row>
        <Row wrap gap={6}>
          {Array.from({ length: 11 }, (_, n) => (
            <Pressable
              key={n}
              accessibilityLabel={`Pain ${n} of 10 for ${painArea}`}
              onPress={() => {
                st.logPain(date, painArea, n);
                useUI.getState().toast([`${painArea}: ${n}/10 logged`]);
              }}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 1.5,
                borderColor: t.border,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: n >= 7 ? t.danger + '44' : n >= 4 ? t.warnBg : t.cardAlt,
              }}
            >
              <Txt style={{ fontFamily: FONTS.head }}>{n}</Txt>
            </Pressable>
          ))}
        </Row>
        <Divider />
        {BODY_AREAS.map((a) => {
          const recent = p.pain.filter((x) => x.area === a).slice(-6);
          if (!recent.length) return null;
          return (
            <Row key={a} wrap gap={4}>
              <Txt bold style={{ width: 80 }}>
                {a}
              </Txt>
              {recent.map((x) => (
                <Chip key={x.id} small label={`${x.level} · ${shortDate(x.date)}`} tone={x.level >= 4 ? 'warn' : 'normal'} onRemove={() => st.removePain(x.id)} />
              ))}
            </Row>
          );
        })}
      </Card>

      {BODY_AREAS.map((a) => {
        const items = all.filter((x) => x.area === a);
        if (!items.length) return null;
        return (
          <Card key={a} title={a[0].toUpperCase() + a.slice(1)}>
            {items.map((x) => (
              <Row key={x.id} style={{ alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <Toggle
                    label={x.name}
                    done={done.includes(x.id)}
                    onPress={() => st.togglePT(date, x.id)}
                    sub={`${x.dose}${x.notes ? ` · ${x.notes}` : ''}\n${x.starter ? 'Starter (general, not from my therapist)' : 'From my therapist'}`}
                  />
                </View>
                <Pressable accessibilityLabel={`Remove ${x.name}`} hitSlop={10} onPress={() => st.removePT(x.id)} style={{ paddingTop: 10 }}>
                  <Txt muted>✕</Txt>
                </Pressable>
              </Row>
            ))}
          </Card>
        );
      })}

      <Card title="Add a therapist exercise">
        <Row wrap gap={6}>
          {BODY_AREAS.map((a) => (
            <Chip key={a} small label={a} active={area === a} onPress={() => setArea(a)} />
          ))}
        </Row>
        <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. Side-lying external rotation" />
        <Field label="Sets x reps" value={dose} onChangeText={setDose} />
        <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Cues from your therapist" />
        <Button
          label="Add exercise"
          disabled={!name.trim()}
          onPress={() => {
            st.addPT({ area, name: name.trim(), dose: dose.trim(), notes: notes.trim() || undefined });
            setName('');
            setNotes('');
          }}
        />
      </Card>

      {Platform.OS === 'web' ? (
        <Card title="Daily reminder">
          <Txt muted size={14}>
            Daily reminders need the Android app. In the web app, set a repeating alarm on your phone instead.
          </Txt>
        </Card>
      ) : (
      <Card title="Daily reminder">
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt>Remind me every day</Txt>
          <Switch value={reminder.enabled} onValueChange={(v) => saveReminder({ ...reminder, enabled: v })} trackColor={{ true: t.accent, false: t.track }} />
        </Row>
        <Row>
          <Stepper label="Hour" value={reminder.hour} step={1} onChange={(h) => saveReminder({ ...reminder, hour: h % 24 })} />
          <Stepper
            label="Minute"
            value={reminder.minute}
            display={String(reminder.minute).padStart(2, '0')}
            step={15}
            onChange={(m) => saveReminder({ ...reminder, minute: m % 60 })}
          />
        </Row>
        <Txt muted size={14} style={{ textAlign: 'center' }}>
          {String(reminder.hour).padStart(2, '0')}:{String(reminder.minute).padStart(2, '0')}
        </Txt>
      </Card>
      )}
    </View>
  );
}
