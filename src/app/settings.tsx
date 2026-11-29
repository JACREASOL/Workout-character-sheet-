import React, { useState } from 'react';
import { Alert, Platform, ScrollView, Switch } from 'react-native';
import { Button, Card, Chip, Field, Row, Txt } from '../components/ui';
import { pickBackup, shareBackup } from '../lib/backup';
import { ASK_MODEL } from '../lib/askClaude';
import { useProfile, useStore } from '../store/store';
import { useUI } from '../store/ui';
import { useTheme } from '../theme';

function confirm(title: string, message: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Yes', style: 'destructive', onPress: onYes },
  ]);
}

export default function SettingsScreen() {
  const t = useTheme();
  const p = useProfile();
  const st = useStore.getState();
  const toast = useUI.getState().toast;
  const ask = p.settings.askClaude;
  const [key, setKey] = useState(ask.apiKey);
  const [url, setUrl] = useState(ask.backendUrl);
  const setAsk = (patch: Partial<typeof ask>) => st.updateSettings({ askClaude: { ...ask, ...patch } });

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 12, paddingBottom: 40 }}>
      <Card title="Rest timer">
        <Row gap={8}>
          {[60, 120, 180].map((s) => (
            <Chip key={s} label={`${s / 60} min`} active={p.settings.restSeconds === s} onPress={() => st.updateSettings({ restSeconds: s })} />
          ))}
        </Row>
        <Txt muted size={14}>
          {Platform.OS === 'web'
            ? 'Starts after each set (not after the last set of the workout). In the web app it keeps the screen on while resting and chimes at zero; it cannot ring once the screen is off.'
            : 'Starts after each set (not after the last set of the workout). Rings with the screen off.'}
        </Txt>
      </Card>

      <Card title="Ask Claude (optional)">
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt>Enable the Ask Claude box</Txt>
          <Switch value={ask.enabled} onValueChange={(v) => setAsk({ enabled: v })} trackColor={{ true: t.accent, false: t.track }} />
        </Row>
        {ask.enabled ? (
          <>
            <Txt muted size={14}>
              Sends your question with recent logs and your limits to the Anthropic API ({ASK_MODEL}). Off by default.
            </Txt>
            <Row gap={8}>
              <Chip label="Backend URL" active={ask.mode === 'backend'} onPress={() => setAsk({ mode: 'backend' })} />
              <Chip label="API key on device" active={ask.mode === 'key'} onPress={() => setAsk({ mode: 'key' })} />
            </Row>
            {ask.mode === 'backend' ? (
              <>
                <Field label="Backend URL" value={url} onChangeText={setUrl} autoCapitalize="none" placeholder="http://192.168.1.20:8787/ask" />
                <Button kind="ghost" label="Save URL" onPress={() => setAsk({ backendUrl: url.trim() })} />
                <Txt muted size={13}>
                  Run server/index.mjs from the repo with your key. See README.
                </Txt>
              </>
            ) : (
              <>
                <Field label="Anthropic API key" value={key} onChangeText={setKey} autoCapitalize="none" secureTextEntry placeholder="sk-ant-..." />
                <Button kind="ghost" label="Save key" onPress={() => setAsk({ apiKey: key.trim() })} />
                <Txt muted size={13}>
                  Stored only on this phone and never included in backups. Leave empty to use EXPO_PUBLIC_ANTHROPIC_API_KEY from the build.
                </Txt>
              </>
            )}
          </>
        ) : null}
      </Card>

      <Card title="Backup">
        {Platform.OS === 'web' ? (
          <Txt size={14} style={{ color: t.danger }}>
            Web app: your data lives only in this browser on this device. Clearing browser data or removing the app deletes it, so export a
            backup now and then.
          </Txt>
        ) : null}
        <Button
          label="Export JSON backup"
          onPress={() => shareBackup(st.exportBackup()).catch((e: unknown) => toast(['Export failed', String(e)]))}
        />
        <Button
          kind="ghost"
          label="Import JSON backup"
          onPress={async () => {
            try {
              const data = await pickBackup();
              if (data === null) return;
              confirm('Import backup?', 'This replaces all profiles on this phone with the backup.', () => {
                try {
                  useStore.getState().importBackup(data);
                  toast(['Backup imported'], true);
                } catch (e) {
                  toast(['Import failed', e instanceof Error ? e.message : String(e)]);
                }
              });
            } catch (e) {
              toast(['Import failed', e instanceof Error ? e.message : String(e)]);
            }
          }}
        />
      </Card>

      <Card title="Reset" style={{ borderColor: t.danger }}>
        <Txt muted size={14}>
          Clears every log for {p.character.name} (workouts, PT, food, mind…). Name, limits and settings are kept.
        </Txt>
        <Button
          kind="danger"
          label={`Reset ${p.character.name}`}
          onPress={() => confirm('Reset profile?', 'All logs for this profile will be deleted. Export a backup first if unsure.', () => st.resetProfile())}
        />
      </Card>
    </ScrollView>
  );
}
