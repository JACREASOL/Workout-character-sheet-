import React, { useMemo, useState } from 'react';
import { Linking, View } from 'react-native';
import { Sparkline } from '../components/Sparkline';
import { Button, Card, Chip, Field, Row, Stepper, Title, Txt } from '../components/ui';
import { DAYS, getExercise, videoUrl } from '../data/exercises';
import { shortDate } from '../logic/dates';
import { computeSheet, diffSheets, isTopOfRange } from '../logic/game';
import { bestReps, lastSessionWith, progressSeries, setsFor } from '../logic/history';
import { isBodyweight, suggestNext } from '../logic/suggest';
import { sessionId, useProfile, useStore } from '../store/store';
import { useUI } from '../store/ui';
import { useToday } from '../store/useSheet';
import { useTheme } from '../theme';
import type { DayId, Exercise, SetEntry } from '../types';

const TARGET_SETS = 3;
const fmtSet = (s: Pick<SetEntry, 'weight' | 'reps'>) => (s.weight === null ? `${s.reps} reps` : `${s.weight}×${s.reps}`);

/** Log a set, then toast what changed and start the rest timer when appropriate. */
function useLogSet(date: string, dayId: DayId) {
  return (exerciseId: string, weight: number | null, reps: number, isFinalSet: boolean) => {
    const st = useStore.getState();
    const before = computeSheet(st.profiles[st.activeId], date);
    st.logSet(date, dayId, exerciseId, weight, reps);
    const after = computeSheet(useStore.getState().profiles[st.activeId], date);
    const events = diffSheets(before, after);
    const big = events.some((e) => e.kind !== 'xp');
    useUI.getState().toast(
      events.map((e) => (e.kind === 'pr' ? `🏆 ${e.text}` : e.kind === 'level' ? `⚔ ${e.text}` : e.kind === 'badge' ? `🎖 ${e.text}` : e.text)),
      big,
    );
    if (isFinalSet) useUI.getState().skipRest();
    else useUI.getState().startRest(st.profiles[st.activeId].settings.restSeconds);
  };
}

function ExerciseCard({
  ex,
  date,
  dayId,
  isLastExercise,
  onRemoveExtra,
}: {
  ex: Exercise;
  date: string;
  dayId: DayId;
  isLastExercise: boolean;
  onRemoveExtra?: () => void;
}) {
  const t = useTheme();
  const profile = useProfile();
  const removeSet = useStore((s) => s.removeSet);
  const log = useLogSet(date, dayId);
  const sid = sessionId(date, dayId);
  const today = profile.sessions.find((s) => s.id === sid);
  const todaySets = today ? setsFor(today, ex.id) : [];
  const last = useMemo(() => lastSessionWith(profile.sessions, ex.id, sid), [profile.sessions, ex.id, sid]);
  const best = useMemo(() => bestReps(profile.sessions, ex.id, sid), [profile.sessions, ex.id, sid]);
  const suggestion = suggestNext(ex, last?.sets ?? [], best);
  const series = useMemo(() => progressSeries(profile.sessions, ex), [profile.sessions, ex]);
  const bw = isBodyweight(ex);

  // Weight defaults to the previous set's weight ("if I don't say, it's the same").
  const prevWeight = todaySets.length ? todaySets[todaySets.length - 1].weight : suggestion.weight;
  const [weight, setWeight] = useState<number>(prevWeight ?? 0);
  const [reps, setReps] = useState<number>(suggestion.reps);
  const n = todaySets.length + 1;
  const isFinal = isLastExercise && n >= TARGET_SETS;

  return (
    <Card
      title={ex.name}
      right={
        <Txt
          accessibilityRole="link"
          onPress={() => Linking.openURL(videoUrl(ex.name))}
          size={14}
          style={{ color: t.accent, textDecorationLine: 'underline' }}
        >
          ▶ Form video
        </Txt>
      }
    >
      {ex.warnings?.length || ex.hold || ex.eachHand || onRemoveExtra ? (
        <Row wrap gap={4}>
          {ex.warnings?.map((w) => <Chip key={w} small tone="warn" label={`⚠ ${w}`} />)}
          {ex.hold ? <Chip small tone="gold" label="hold weight" /> : null}
          {ex.eachHand ? <Chip small label="each hand" /> : null}
          {onRemoveExtra ? <Chip small label="extra" onRemove={todaySets.length ? undefined : onRemoveExtra} /> : null}
        </Row>
      ) : null}

      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={15}>
            <Txt bold size={15}>
              Last:{' '}
            </Txt>
            {last ? `${last.sets.map(fmtSet).join(', ')} (${shortDate(last.session.date)})` : 'No history yet'}
          </Txt>
          <Txt size={15}>
            <Txt bold size={15}>
              Next:{' '}
            </Txt>
            {suggestion.weight === null ? `${suggestion.reps} reps` : `${suggestion.weight} lb × ${suggestion.reps}`}
            <Txt muted italic size={14}>
              {'  '}
              {suggestion.reason}
            </Txt>
          </Txt>
          <Txt muted size={14}>
            Target {TARGET_SETS} sets × {ex.repMin}–{ex.repMax}
            {bw ? ' (bodyweight)' : ''}
          </Txt>
        </View>
        <Sparkline data={series} width={90} />
      </Row>

      {todaySets.length ? (
        <Row wrap gap={6}>
          {todaySets.map((s, i) => (
            <Chip
              key={s.id}
              label={`${i + 1}: ${fmtSet(s)}${isTopOfRange(s) ? ' ★' : ''}`}
              onRemove={() => removeSet(sid, s.id)}
            />
          ))}
        </Row>
      ) : null}

      <Row gap={4}>
        {bw ? (
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Txt muted size={13}>
              Weight
            </Txt>
            <Title size={22} style={{ marginTop: 14 }}>
              BW
            </Title>
          </View>
        ) : (
          <Stepper label="Weight (lb)" value={weight} step={5} onChange={setWeight} />
        )}
        <Stepper label="Reps" value={reps} step={1} min={1} onChange={setReps} />
      </Row>
      <Button big label={`Log set ${n}`} onPress={() => log(ex.id, bw ? null : weight, reps, isFinal)} />
    </Card>
  );
}

export function WorkoutDay({ dayId }: { dayId: DayId }) {
  const date = useToday();
  const profile = useProfile();
  const { setNotes, finishWorkout, removeExtra } = useStore.getState();
  const day = DAYS.find((d) => d.id === dayId)!;
  const session = profile.sessions.find((s) => s.id === sessionId(date, dayId));
  const extras = (session?.extras ?? []).filter((id) => !day.exercises.includes(id));
  const list = [...day.exercises, ...extras].map(getExercise).filter((e): e is Exercise => !!e);
  const setCount = session?.sets.length ?? 0;

  return (
    <View>
      <Row style={{ justifyContent: 'space-between', marginBottom: 8 }}>
        <Title size={22}>{day.name}</Title>
        <Txt muted>
          {shortDate(date)} · {setCount} sets{session?.finished ? ' · finished' : ''}
        </Txt>
      </Row>
      {list.map((ex, i) => (
        <ExerciseCard
          key={`${date}-${ex.id}`}
          ex={ex}
          date={date}
          dayId={dayId}
          isLastExercise={i === list.length - 1}
          onRemoveExtra={extras.includes(ex.id) ? () => removeExtra(date, dayId, ex.id) : undefined}
        />
      ))}
      <Card title="Workout notes">
        <Field
          multiline
          placeholder="How did it feel? Anything to remember next time?"
          value={session?.notes ?? ''}
          onChangeText={(v) => setNotes(date, dayId, v)}
          style={{ minHeight: 70, textAlignVertical: 'top' }}
        />
      </Card>
      <Button
        big
        label={session?.finished ? 'Workout finished ✓' : 'Finish workout'}
        disabled={!setCount}
        onPress={() => {
          finishWorkout(date, dayId);
          useUI.getState().skipRest();
          useUI.getState().toast([`${day.name} complete`, `${setCount} sets logged. Well fought.`], true);
        }}
      />
      <Txt muted size={13} style={{ textAlign: 'center', marginTop: 6 }}>
        Add extras for today from the Library or Sports tabs.
      </Txt>
    </View>
  );
}
