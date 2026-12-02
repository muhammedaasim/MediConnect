import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_QUEUED_OCCURRENCES = 30;
const PERMISSION_REQUESTED_KEY = 'mediconnect.notificationsPermissionRequested';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function getNotificationPermission() {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'MediConnect reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const permission = await Notifications.getPermissionsAsync();
  return permission.granted;
}

export async function requestNotificationPermission() {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'MediConnect reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (current.canAskAgain === false) return false;
  if (await AsyncStorage.getItem(PERMISSION_REQUESTED_KEY) === 'true') return false;
  await AsyncStorage.setItem(PERMISSION_REQUESTED_KEY, 'true');
  const result = await Notifications.requestPermissionsAsync();
  return result.granted;
}

export async function scheduleLocalNotification({ title, body, date, data = {}, repeats }) {
  if (Platform.OS === 'web') return null;
  const trigger = repeats || {
    type: Notifications.SchedulableTriggerInputTypes.DATE,
    date,
    channelId: 'default',
  };
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data },
    trigger,
  });
}

function nextOccurrences(startAt, frequency, endAt) {
  const occurrences = [];
  let date = new Date(startAt);
  const monthlyDay = date.getDate();
  const until = endAt ? new Date(endAt) : null;
  const horizon = Date.now() + MAX_QUEUED_OCCURRENCES * DAY_MS * 8;

  for (let count = 0; count < MAX_QUEUED_OCCURRENCES && date.getTime() <= horizon; count += 1) {
    if (date.getTime() > Date.now() && (!until || date <= until)) occurrences.push(new Date(date));
    if (frequency === 'Daily') {
      date.setDate(date.getDate() + 1);
    } else if (frequency === 'Weekly') {
      date.setDate(date.getDate() + 7);
    } else {
      const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1, date.getHours(), date.getMinutes());
      nextMonth.setDate(Math.min(monthlyDay, new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate()));
      date = nextMonth;
    }
    if (until && date > until) break;
  }
  return occurrences;
}

export async function scheduleReminderNotifications(reminder, permissionAlreadyGranted = false, requestIfNeeded = true) {
  if (!reminder.enabled || Platform.OS === 'web') return [];
  const allowed = permissionAlreadyGranted || (requestIfNeeded
    ? await requestNotificationPermission()
    : await getNotificationPermission());
  if (!allowed) return [];

  const occurrences = reminder.frequency === 'Once'
    ? [new Date(reminder.scheduledAt)].filter((date) => date.getTime() > Date.now())
    : nextOccurrences(reminder.scheduledAt, reminder.frequency, reminder.endAt);
  if (!occurrences.length) throw new Error('No future reminder occurrence is available to schedule.');
  const identifiers = [];
  try {
    for (const date of occurrences) {
      const identifier = await scheduleLocalNotification({
        title: reminder.title,
        body: reminder.description || reminder.title,
        date,
        data: {
          reminderId: reminder.id,
          patientId: reminder.patientId,
          category: reminder.category,
          appointmentId: reminder.appointmentId || null,
        },
      });
      if (identifier) identifiers.push(identifier);
    }
    return identifiers;
  } catch (error) {
    await cancelReminders(identifiers);
    throw error;
  }
}

export async function scheduleAppointmentReminders(patientId, doctorName, startDate, appointmentId, reminderId, requestIfNeeded = true) {
  if (Platform.OS === 'web') return [];
  const allowed = requestIfNeeded ? await requestNotificationPermission() : await getNotificationPermission();
  if (!allowed) return [];
  const identifiers = [];
  for (const hours of [24, 1]) {
    const date = new Date(startDate.getTime() - hours * 60 * 60 * 1000);
    if (date <= new Date()) continue;
    const identifier = await scheduleLocalNotification({
      title: 'Upcoming doctor appointment',
      body: `Appointment with ${doctorName} on ${startDate.toLocaleString()}. Starts in ${hours === 24 ? '24 hours' : '1 hour'}.`,
      date,
      data: { category: 'Doctor Appointment', appointmentId, reminderId, patientId },
    });
    if (identifier) identifiers.push(identifier);
  }
  return identifiers;
}

export async function cancelReminders(identifiers = []) {
  for (const identifier of identifiers) {
    if (identifier) await Notifications.cancelScheduledNotificationAsync(identifier);
  }
}

export async function reconcileScheduledNotifications(patientReminders) {
  if (Platform.OS === 'web') return [];
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const allowedIds = new Set(patientReminders.flatMap((reminder) => reminder.notificationIds || []));
  const staleIds = scheduled
    .filter((item) => item.content.data?.reminderId && !allowedIds.has(item.identifier))
    .map((item) => item.identifier);
  await cancelReminders(staleIds);
  return scheduled.filter((item) => !staleIds.includes(item.identifier));
}

export function notifyBookingConfirmed(doctorName, when) {
  if (Platform.OS === 'web') return Promise.resolve(null);
  return getNotificationPermission().then((allowed) => {
    if (!allowed) return null;
    return Notifications.scheduleNotificationAsync({
      content: { title: 'Appointment confirmed', body: `${doctorName} - ${when}` },
      trigger: null,
    });
  });
}

export async function sendPromoDemo() {
  if (Platform.OS === 'web') return null;
  const allowed = await requestNotificationPermission();
  if (!allowed) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title: 'MediConnect demo alert', body: 'This is a test notification, not a medical offer.' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: 'default',
    },
  });
}
