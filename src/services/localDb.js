import * as SQLite from 'expo-sqlite';

let dbPromise = null;
let initPromise = null;
const getDb = () => {
  if (!dbPromise) dbPromise = SQLite.openDatabaseAsync('mediconnect.db');
  return dbPromise;
};

const TIPS = [
  ['Stay hydrated', 'Drink 2-3 litres of water daily, especially in hot weather.', 'Wellness'],
  ['Dengue prevention', 'Remove standing water around your home every week.', 'Awareness'],
  ['Annual check-up', 'Adults over 35 should have a full health check-up each year.', 'Prevention'],
  ['Sleep well', 'Aim for 7-8 hours of sleep to support heart and mental health.', 'Wellness'],
  ['Vaccination', 'Keep your vaccination record up to date, including seasonal flu.', 'Prevention'],
];

export async function initLocalDb() {
  if (!initPromise) {
    initPromise = (async () => {
      const db = await getDb();
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS doctors_cache (
          id TEXT PRIMARY KEY, name TEXT, specialization TEXT, hospital TEXT,
          location TEXT, fee INTEGER, json TEXT
        );
        CREATE TABLE IF NOT EXISTS health_tips (
          id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT, category TEXT
        );
        CREATE TABLE IF NOT EXISTS scheduled_reminders (
          id TEXT PRIMARY KEY, patientId TEXT NOT NULL, title TEXT NOT NULL,
          description TEXT NOT NULL, category TEXT NOT NULL, scheduledAt INTEGER NOT NULL,
          frequency TEXT NOT NULL, notificationIds TEXT NOT NULL, appointmentId TEXT,
          enabled INTEGER NOT NULL, status TEXT NOT NULL, medicationName TEXT, doctorName TEXT,
          endAt INTEGER, createdAt INTEGER NOT NULL, updatedAt INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS reminders_patient_idx ON scheduled_reminders(patientId);
        CREATE TABLE IF NOT EXISTS notification_history (
          id TEXT PRIMARY KEY, patientId TEXT NOT NULL, title TEXT NOT NULL,
          body TEXT NOT NULL, category TEXT NOT NULL, receivedAt INTEGER NOT NULL,
          read INTEGER NOT NULL, data TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS notification_history_patient_idx ON notification_history(patientId);
      `);
      const rows = await db.getAllAsync('SELECT COUNT(*) AS c FROM health_tips');
      if (rows[0].c === 0) {
        for (const t of TIPS) {
          await db.runAsync('INSERT INTO health_tips (title, body, category) VALUES (?, ?, ?)', t);
        }
      }
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }
  return initPromise;
}

// Offline cache: keep a copy of the doctor list from Firestore
export async function cacheDoctors(doctors) {
  await initLocalDb();
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM doctors_cache');
    for (const d of doctors) {
      await db.runAsync(
        'INSERT INTO doctors_cache (id, name, specialization, hospital, location, fee, json) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [d.id, d.name, d.specialization, d.hospital, d.location, d.fee, JSON.stringify(d)]
      );
    }
  });
}

export async function getCachedDoctors() {
  await initLocalDb();
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT json FROM doctors_cache ORDER BY name');
  return rows.map((r) => JSON.parse(r.json));
}

export async function clearTemporaryCache() {
  await initLocalDb();
  const db = await getDb();
  await db.runAsync('DELETE FROM doctors_cache');
}

export async function getTips() {
  await initLocalDb();
  const db = await getDb();
  return db.getAllAsync('SELECT * FROM health_tips ORDER BY id');
}

function mapReminder(row) {
  return {
    ...row,
    notificationIds: JSON.parse(row.notificationIds || '[]'),
    enabled: Boolean(row.enabled),
    scheduledAt: Number(row.scheduledAt),
    endAt: row.endAt == null ? null : Number(row.endAt),
    createdAt: Number(row.createdAt),
    updatedAt: Number(row.updatedAt),
  };
}

export async function getReminderRecords(patientId) {
  await initLocalDb();
  const db = await getDb();
  const rows = await db.getAllAsync(
    'SELECT * FROM scheduled_reminders WHERE patientId = ? ORDER BY scheduledAt',
    [patientId]
  );
  return rows.map(mapReminder);
}

export async function getReminderRecord(patientId, id) {
  await initLocalDb();
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT * FROM scheduled_reminders WHERE patientId = ? AND id = ?',
    [patientId, id]
  );
  return row ? mapReminder(row) : null;
}

export async function saveReminderRecord(reminder) {
  await initLocalDb();
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO scheduled_reminders
      (id, patientId, title, description, category, scheduledAt, frequency,
       notificationIds, appointmentId, enabled, status, medicationName, doctorName, endAt, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      reminder.id, reminder.patientId, reminder.title, reminder.description || '',
      reminder.category, reminder.scheduledAt, reminder.frequency,
      JSON.stringify(reminder.notificationIds || []), reminder.appointmentId || null,
      reminder.enabled ? 1 : 0, reminder.status, reminder.medicationName || null,
      reminder.doctorName || null, reminder.endAt || null, reminder.createdAt, reminder.updatedAt,
    ]
  );
}

export async function removeReminderRecord(patientId, id) {
  await initLocalDb();
  const db = await getDb();
  await db.runAsync('DELETE FROM scheduled_reminders WHERE patientId = ? AND id = ?', [patientId, id]);
}

export async function saveNotificationHistory(item) {
  await initLocalDb();
  const db = await getDb();
  await db.runAsync(
    `INSERT OR IGNORE INTO notification_history
      (id, patientId, title, body, category, receivedAt, read, data)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id, item.patientId, item.title || 'MediConnect notification', item.body || '',
      item.category || 'General', item.receivedAt || Date.now(), item.read ? 1 : 0,
      JSON.stringify(item.data || {}),
    ]
  );
}

export async function getNotificationHistory(patientId) {
  await initLocalDb();
  const db = await getDb();
  const rows = await db.getAllAsync(
    'SELECT * FROM notification_history WHERE patientId = ? ORDER BY receivedAt DESC',
    [patientId]
  );
  return rows.map((row) => ({
    ...row,
    receivedAt: Number(row.receivedAt),
    read: Boolean(row.read),
    data: JSON.parse(row.data || '{}'),
  }));
}

export async function markNotificationRead(patientId, id) {
  await initLocalDb();
  const db = await getDb();
  await db.runAsync('UPDATE notification_history SET read = 1 WHERE patientId = ? AND id = ?', [patientId, id]);
}

export async function deleteNotificationHistory(patientId) {
  await initLocalDb();
  const db = await getDb();
  await db.runAsync('DELETE FROM notification_history WHERE patientId = ?', [patientId]);
}
