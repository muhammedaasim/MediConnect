import * as SQLite from 'expo-sqlite';

let dbPromise = null;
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
  const db = await getDb();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS doctors_cache (
      id TEXT PRIMARY KEY, name TEXT, specialization TEXT, hospital TEXT,
      location TEXT, fee INTEGER, json TEXT
    );
    CREATE TABLE IF NOT EXISTS health_tips (
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT, category TEXT
    );
  `);
  const rows = await db.getAllAsync('SELECT COUNT(*) AS c FROM health_tips');
  if (rows[0].c === 0) {
    for (const t of TIPS) {
      await db.runAsync('INSERT INTO health_tips (title, body, category) VALUES (?, ?, ?)', t);
    }
  }
}

// Offline cache: keep a copy of the doctor list from Firestore
export async function cacheDoctors(doctors) {
  const db = await getDb();
  await db.runAsync('DELETE FROM doctors_cache');
  for (const d of doctors) {
    await db.runAsync(
      'INSERT INTO doctors_cache (id, name, specialization, hospital, location, fee, json) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [d.id, d.name, d.specialization, d.hospital, d.location, d.fee, JSON.stringify(d)]
    );
  }
}

export async function getCachedDoctors() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT json FROM doctors_cache ORDER BY name');
  return rows.map((r) => JSON.parse(r.json));
}

export async function getTips() {
  const db = await getDb();
  return db.getAllAsync('SELECT * FROM health_tips ORDER BY id');
}
