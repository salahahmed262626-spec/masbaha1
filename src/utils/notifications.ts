import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { logger } from './logger';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleReminder(
  id: number,
  dhikrText: string,
  hour: number,
  minute: number
): Promise<string | undefined> {
  try {
    await Notifications.cancelScheduledNotificationAsync(String(id));
  } catch {}
  const trigger: Notifications.DailyTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour,
    minute,
  };
  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'تذكير الأذكار',
      body: `حان وقت ذكر: ${dhikrText}`,
      data: { reminderId: id },
      ...(Platform.OS === 'android' ? { color: '#58A6FF' } : {}),
    },
    trigger,
    identifier: String(id),
  });
  logger.info('Reminder scheduled', { id, hour, minute, notificationId });
  return notificationId;
}

export async function cancelReminder(id: number): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(String(id));
    logger.info('Reminder cancelled', { id });
  } catch (err) {
    logger.error('Failed to cancel reminder', err);
  }
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
