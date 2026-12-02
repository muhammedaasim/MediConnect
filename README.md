# MediConnect

## Scheduled notifications

Personal reminders and delivered-notification history are stored in the device's SQLite database and partitioned by the signed-in patient ID. They are device-local and are not synchronized to another device. Signing out cancels the current patient's device notifications; signing in reconciles that patient's saved reminders with the device scheduler.

One-time reminders are scheduled for their selected local date and time. Repeating reminders are queued as individual local notifications in a rolling window (up to 30 occurrences per reminder) and refreshed when the app is opened. If the device is not opened again after the queued window expires, later repetitions cannot be scheduled until the app runs again. iOS and Android also impose limits on the total number of pending notifications.

On Android, notification delivery depends on notification permission and the device's notification channel settings. Battery saver, Doze mode, and manufacturer-specific background restrictions can delay or suppress delivery. Expo schedules date-based notifications on a best-effort basis; this feature does not request Android exact-alarm access, so delivery is not guaranteed at an exact minute. Patients can enable notifications from device settings if permission was denied.