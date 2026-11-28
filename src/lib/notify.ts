import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const native = Platform.OS !== 'web';
export const REST_CHANNEL = 'rest-timer';
export const PT_CHANNEL = 'pt-reminder';
const PT_ID = 'pt-daily-reminder';

/** Called once at startup. Shows banners + sound even while the app is open. */
export async function setupNotifications(): Promise<void> {
  if (!native) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(REST_CHANNEL, {
      name: 'Rest timer',
      importance: Notifications.AndroidImportance.MAX,
      sound: 'default',
      vibrationPattern: [0, 500, 200, 500],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      bypassDnd: false,
    });
    await Notifications.setNotificationChannelAsync(PT_CHANNEL, {
      name: 'PT reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });
  }
}

export async function ensurePermission(): Promise<boolean> {
  if (!native) return false;
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** Schedules the "rest over" alarm so it rings even with the screen off. Returns the id. */
export async function scheduleRestAlarm(seconds: number): Promise<string | null> {
  if (!native || seconds <= 0) return null;
  if (!(await ensurePermission())) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title: 'Rest is over', body: 'Time for your next set.', sound: 'default', priority: 'max' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.max(1, Math.round(seconds)), channelId: REST_CHANNEL },
  });
}

export async function cancelAlarm(id: string | null): Promise<void> {
  if (!native || !id) return;
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined);
}

export async function setPTReminder(enabled: boolean, hour: number, minute: number): Promise<boolean> {
  if (!native) return false;
  await Notifications.cancelScheduledNotificationAsync(PT_ID).catch(() => undefined);
  if (!enabled) return true;
  if (!(await ensurePermission())) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: PT_ID,
    content: { title: 'PT time', body: 'Your rehab moves are waiting. Mark them done in Lift Log.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: PT_CHANNEL },
  });
  return true;
}
