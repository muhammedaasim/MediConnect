import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'MediConnect',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// Immediate confirmation alert
export function notifyBookingConfirmed(doctorName, when) {
  return Notifications.scheduleNotificationAsync({
    content: { title: 'Appointment confirmed', body: `${doctorName} - ${when}` },
    trigger: null,
  });
}

// Reminder 1 hour before the consultation. Returns the notification id (or null).
export async function scheduleReminder(doctorName, startDate) {
  const fireAt = new Date(startDate.getTime() - 60 * 60 * 1000);
  if (fireAt <= new Date()) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title: 'Upcoming consultation', body: `Your visit with ${doctorName} starts in 1 hour.` },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fireAt },
  });
}

export async function cancelReminder(id) {
  if (id) await Notifications.cancelScheduledNotificationAsync(id);
}

// Demo for the class: seasonal promotion alert 5 seconds from now
export function sendPromoDemo() {
  return Notifications.scheduleNotificationAsync({
    content: { title: 'Vaccination drive', body: 'Free flu vaccines this weekend at partner clinics.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
  });
}
