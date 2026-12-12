import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('vaccine-reminders', {
      name: 'Pengingat Vaksin IDAI',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 200, 250],
      lightColor: '#4E7861',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleVaccineReminder(params: {
  childName: string;
  vaccineName: string;
  dueDate: Date;
  daysBefore: number;
}): Promise<{ ok: true; notificationId: string; triggerDate: Date } | { ok: false; reason: 'denied' | 'past' }> {
  const granted = await ensureNotificationPermission();
  if (!granted) return { ok: false, reason: 'denied' };

  const triggerDate = new Date(params.dueDate.getTime());
  triggerDate.setDate(triggerDate.getDate() - params.daysBefore);
  triggerDate.setHours(8, 0, 0, 0);

  if (triggerDate.getTime() <= Date.now() + 5000) {
    return { ok: false, reason: 'past' };
  }

  const whenLabel =
    params.daysBefore === 0
      ? 'hari ini'
      : params.daysBefore === 1
      ? 'besok'
      : `${params.daysBefore} hari lagi`;

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `Pengingat Vaksin ${params.childName}`,
      body: `Jadwal ${params.vaccineName} ${whenLabel}. Jangan lupa bawa buku KIA ya!`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
      ...(Platform.OS === 'android' ? { channelId: 'vaccine-reminders' } : {}),
    },
  });

  return { ok: true, notificationId, triggerDate };
}

export async function cancelVaccineReminder(notificationId?: string): Promise<void> {
  if (!notificationId || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Ignore if already fired or cancelled
  }
}

export async function sendTestVaccineNotification(
  childName: string,
  vaccineName: string
): Promise<boolean> {
  const granted = await ensureNotificationPermission();
  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Pengingat Vaksin ${childName}`,
      body: `Tes notifikasi: Jadwal ${vaccineName} (IDAI) aktif!`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(Date.now() + 5000),
      ...(Platform.OS === 'android' ? { channelId: 'vaccine-reminders' } : {}),
    },
  });
  return true;
}
