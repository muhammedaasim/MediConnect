import { doc, getDoc, updateDoc } from 'firebase/firestore';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { db } from './firebase';
import {
  getNotificationHistory,
  getReminderRecord,
  getReminderRecords,
  markNotificationRead,
  removeReminderRecord,
  saveNotificationHistory,
  saveReminderRecord,
  deleteNotificationHistory,
} from './localDb';
import {
  cancelReminders,
  getNotificationPermission,
  reconcileScheduledNotifications,
  scheduleAppointmentReminders,
  scheduleReminderNotifications,
} from './notifications';

const now = () => Date.now();
const newId = () => `reminder-${now()}-${Math.random().toString(36).slice(2, 10)}`;

function appointmentStart(date, time) {
  const match = String(time || '').match(/^(\d{1,2}):([0-5]\d)(?:\s*(AM|PM))?$/i);
  if (!match) return new Date(NaN);
  let hour = Number(match[1]);
  if (match[3]) {
    if (hour < 1 || hour > 12) return new Date(NaN);
    hour = match[3].toUpperCase() === 'AM'
      ? (hour === 12 ? 0 : hour)
      : (hour === 12 ? 12 : hour + 12);
  } else if (hour > 23) {
    return new Date(NaN);
  }
  const [year, month, day] = String(date).split('-').map(Number);
  return new Date(year, month - 1, day, hour, Number(match[2]), 0, 0);
}

export async function listPatientReminders(patientId) {
  return getReminderRecords(patientId);
}

export async function savePatientReminder(patientId, values, reminderId = null) {
  const previous = reminderId ? await getReminderRecord(patientId, reminderId) : null;
  if (reminderId && !previous) throw new Error('This reminder is no longer available.');
  const timestamp = now();
  const reminder = {
    ...(previous || {}),
    ...values,
    id: reminderId || newId(),
    patientId,
    notificationIds: [],
    status: values.enabled ? 'scheduled' : 'disabled',
    createdAt: previous?.createdAt || timestamp,
    updatedAt: timestamp,
  };

  if (previous?.notificationIds?.length) await cancelReminders(previous.notificationIds);
  try {
    if (reminder.enabled) {
      reminder.notificationIds = await scheduleReminderNotifications(reminder);
      if (!reminder.notificationIds.length) reminder.status = 'permission-denied';
    }
    await saveReminderRecord(reminder);
  } catch (error) {
    await cancelReminders(reminder.notificationIds);
    throw error;
  }
  return reminder;
}

export async function setPatientReminderEnabled(patientId, reminderId, enabled) {
  const reminder = await getReminderRecord(patientId, reminderId);
  if (!reminder) throw new Error('This reminder is no longer available.');
  if (reminder.enabled === enabled && (enabled ? reminder.notificationIds.length : true)) return reminder;
  const updated = {
    ...reminder,
    enabled,
    notificationIds: [],
    status: enabled ? 'scheduled' : 'disabled',
    updatedAt: now(),
  };
  if (enabled) {
    if (reminder.appointmentId) {
      const appointmentSnapshot = await getDoc(doc(db, 'appointments', reminder.appointmentId));
      if (!appointmentSnapshot.exists()
        || appointmentSnapshot.data().userId !== patientId
        || appointmentSnapshot.data().status !== 'confirmed') {
        throw new Error('The appointment is no longer available.');
      }
      const appointment = appointmentSnapshot.data();
      const start = appointmentStart(appointment.date, appointment.time);
      if (Number.isNaN(start.getTime()) || start <= new Date()) {
        throw new Error('This appointment has already started or has an invalid time.');
      }
      updated.notificationIds = await scheduleAppointmentReminders(
        patientId,
        appointment.doctorName,
        start,
        reminder.appointmentId,
        reminder.id
      );
    } else {
      updated.notificationIds = await scheduleReminderNotifications(updated);
    }
    if (!updated.notificationIds.length) {
      const allowed = await getNotificationPermission();
      updated.status = allowed ? 'completed' : 'permission-denied';
      if (allowed) updated.enabled = false;
    }
  } else {
    await cancelReminders(reminder.notificationIds);
  }
  await saveReminderRecord(updated);
  if (reminder.appointmentId) {
    await updateAppointmentReminderId(patientId, reminder.appointmentId, updated.notificationIds[0] || null);
  }
  return updated;
}

export async function cancelPatientReminder(patientId, reminderId) {
  const reminder = await getReminderRecord(patientId, reminderId);
  if (!reminder) throw new Error('This reminder is no longer available.');
  await cancelReminders(reminder.notificationIds);
  const cancelled = {
    ...reminder,
    notificationIds: [],
    enabled: false,
    status: 'cancelled',
    updatedAt: now(),
  };
  await saveReminderRecord(cancelled);
  if (reminder.appointmentId) await updateAppointmentReminderId(patientId, reminder.appointmentId, null);
  return cancelled;
}

export async function deletePatientReminder(patientId, reminderId) {
  const reminder = await getReminderRecord(patientId, reminderId);
  if (!reminder) return;
  await cancelReminders(reminder.notificationIds);
  await removeReminderRecord(patientId, reminderId);
}

export async function syncAppointmentReminders(patientId, appointment, previousReminderId = appointment.reminderId) {
  const records = await getReminderRecords(patientId);
  const previous = records.filter((reminder) => reminder.appointmentId === appointment.id);
  if (previousReminderId) await cancelReminders([previousReminderId]);
  for (const reminder of previous) {
    await cancelReminders(reminder.notificationIds);
    await saveReminderRecord({
      ...reminder,
      enabled: false,
      notificationIds: [],
      status: 'cancelled',
      updatedAt: now(),
    });
  }
  const start = appointmentStart(appointment.date, appointment.time);
  if (appointment.status !== 'confirmed' || Number.isNaN(start.getTime()) || start <= new Date()) return [];
  const reminderId = newId();
  const identifiers = await scheduleAppointmentReminders(patientId, appointment.doctorName, start, appointment.id, reminderId);
  if (!identifiers.length) return [];
  const timestamp = now();
  const record = {
    id: reminderId,
    patientId,
    title: `Appointment with ${appointment.doctorName}`,
    description: `Appointment with ${appointment.doctorName} on ${appointment.date} at ${appointment.time}.`,
    category: 'Doctor Appointment',
    scheduledAt: start.getTime(),
    frequency: 'Once',
    notificationIds: identifiers,
    appointmentId: appointment.id,
    doctorName: appointment.doctorName,
    enabled: true,
    status: 'scheduled',
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  await saveReminderRecord(record);
  return identifiers;
}

async function updateAppointmentReminderId(patientId, appointmentId, identifier) {
  const appointmentRef = doc(db, 'appointments', appointmentId);
  const snapshot = await getDoc(appointmentRef);
  if (snapshot.exists()
    && snapshot.data().userId === patientId
    && snapshot.data().reminderId !== identifier) {
    await updateDoc(appointmentRef, { reminderId: identifier });
  }
}

export async function reconcilePatientReminders(patientId) {
  const reminders = await getReminderRecords(patientId);
  const scheduled = await reconcileScheduledNotifications(reminders);
  const scheduledIds = new Set(scheduled.map((item) => item.identifier));
  for (const reminder of reminders) {
    if (reminder.status === 'cancelled' || !reminder.enabled) continue;
    const stillScheduled = reminder.notificationIds.filter((id) => scheduledIds.has(id));
    if (reminder.appointmentId) {
      const appointmentSnapshot = await getDoc(doc(db, 'appointments', reminder.appointmentId));
      if (!appointmentSnapshot.exists()
        || appointmentSnapshot.data().userId !== patientId
        || appointmentSnapshot.data().status !== 'confirmed') {
        await cancelReminders(stillScheduled);
        await saveReminderRecord({
          ...reminder,
          enabled: false,
          notificationIds: [],
          status: 'cancelled',
          updatedAt: now(),
        });
        if (appointmentSnapshot.exists() && appointmentSnapshot.data().userId === patientId) {
          await updateAppointmentReminderId(patientId, reminder.appointmentId, null);
        }
        continue;
      }
      const appointment = { id: appointmentSnapshot.id, ...appointmentSnapshot.data() };
      const latestStart = appointmentStart(appointment.date, appointment.time);
      if (latestStart.getTime() !== reminder.scheduledAt) {
        await syncAppointmentReminders(patientId, appointment, appointment.reminderId);
        continue;
      }
    }
    if (stillScheduled.length === reminder.notificationIds.length && stillScheduled.length) {
      if (reminder.appointmentId) await updateAppointmentReminderId(patientId, reminder.appointmentId, stillScheduled[0]);
      continue;
    }
    const expired = reminder.frequency === 'Once'
      ? reminder.scheduledAt <= now()
      : Boolean(reminder.endAt && reminder.endAt < now());
    if (expired || (reminder.frequency === 'Once' && reminder.notificationIds.length && !stillScheduled.length)) {
      await cancelReminders(stillScheduled);
      await saveReminderRecord({
        ...reminder,
        notificationIds: [],
        enabled: false,
        status: 'completed',
        updatedAt: now(),
      });
      if (reminder.appointmentId) await updateAppointmentReminderId(patientId, reminder.appointmentId, null);
      continue;
    }
    await cancelReminders(stillScheduled);
    const identifiers = reminder.appointmentId
      ? await scheduleAppointmentReminders(
        patientId,
        reminder.doctorName,
        new Date(reminder.scheduledAt),
        reminder.appointmentId,
        reminder.id,
        false
      )
      : await scheduleReminderNotifications(reminder, false, false);
    const next = {
      ...reminder,
      notificationIds: identifiers,
      updatedAt: now(),
    };
    next.status = next.notificationIds.length ? 'scheduled' : 'permission-denied';
    await saveReminderRecord(next);
    if (reminder.appointmentId) {
      await updateAppointmentReminderId(patientId, reminder.appointmentId, next.notificationIds[0] || null);
    }
  }
}

export async function pausePatientReminders(patientId) {
  const reminders = await getReminderRecords(patientId);
  if (Platform.OS !== 'web') {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.dismissAllNotificationsAsync();
  }
  for (const reminder of reminders) {
    await saveReminderRecord({
      ...reminder,
      notificationIds: [],
      status: reminder.enabled ? 'paused' : reminder.status,
      updatedAt: now(),
    });
  }
}

export { getNotificationHistory, saveNotificationHistory, markNotificationRead, deleteNotificationHistory };
