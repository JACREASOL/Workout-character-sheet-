import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { BackupFile } from '../store/store';
import { todayStr } from '../logic/dates';

/** Remove secrets (the optional API key) before a backup leaves the device. */
export function stripSecrets(b: BackupFile): BackupFile {
  const profiles = Object.fromEntries(
    Object.entries(b.profiles).map(([id, p]) => [id, { ...p, settings: { ...p.settings, askClaude: { ...p.settings.askClaude, apiKey: '' } } }]),
  );
  return { ...b, profiles };
}

export async function shareBackup(b: BackupFile): Promise<void> {
  const json = JSON.stringify(stripSecrets(b), null, 2);
  const name = `lift-log-backup-${todayStr()}.json`;
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(json);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save Lift Log backup' });
}

/** Lets the user pick a backup JSON file and returns its parsed contents (null if cancelled). */
export async function pickBackup(): Promise<unknown | null> {
  const picked = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', '*/*'] });
  if (picked.canceled) return null;
  return JSON.parse(await picked.result.text());
}
