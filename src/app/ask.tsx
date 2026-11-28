import React, { useState } from 'react';
import { ActivityIndicator, ScrollView } from 'react-native';
import { Button, Card, Field, Txt } from '../components/ui';
import { askClaude } from '../lib/askClaude';
import { buildAskContext } from '../lib/askContext';
import { useProfile } from '../store/store';
import { useToday } from '../store/useSheet';
import { useTheme } from '../theme';

export default function AskScreen() {
  const t = useTheme();
  const p = useProfile();
  const today = useToday();
  const [q, setQ] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ask = p.settings.askClaude;

  if (!ask.enabled) {
    return (
      <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 12 }}>
        <Card>
          <Txt>Ask Claude is off. Turn it on in Settings.</Txt>
        </Card>
      </ScrollView>
    );
  }

  const send = async () => {
    setBusy(true);
    setError('');
    setAnswer('');
    try {
      setAnswer(await askClaude(ask, q.trim(), buildAskContext(p, today)));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 12, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Card title="Ask a question">
        <Field
          multiline
          value={q}
          onChangeText={setQ}
          placeholder="e.g. My last set of curls felt easy, should I go up? Or: what can I do instead of overhead extensions?"
          style={{ minHeight: 100, textAlignVertical: 'top' }}
        />
        <Txt muted size={13}>
          Your recent workouts, pain log and limits are sent with the question.
        </Txt>
        <Button big label={busy ? 'Asking…' : 'Send'} disabled={busy || !q.trim()} onPress={send} />
      </Card>
      {busy ? <ActivityIndicator color={t.gold} /> : null}
      {error ? (
        <Card style={{ borderColor: t.danger }}>
          <Txt style={{ color: t.danger }}>{error}</Txt>
        </Card>
      ) : null}
      {answer ? (
        <Card title="Claude says">
          <Txt selectable>{answer}</Txt>
        </Card>
      ) : null}
    </ScrollView>
  );
}
