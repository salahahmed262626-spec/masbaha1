import * as SQLite from 'expo-sqlite';
import { ALL_SCHEMA } from './schema';
import type { Dhikr, Reminder, DailyStat } from '../types';
import { logger } from '../utils/logger';
import { DB_NAME } from '../utils/constants';

let db: SQLite.SQLiteDatabase | null = null;

export async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync(DB_NAME);
  for (const stmt of ALL_SCHEMA) {
    await db.execAsync(stmt);
  }
  logger.info('Database initialized');
  return db;
}

function getDb(): SQLite.SQLiteDatabase {
  if (!db) throw new Error('Database not initialized. Call initDatabase() first.');
  return db;
}

export async function getAllDhikrs(): Promise<Dhikr[]> {
  const rows = await getDb().getAllAsync<Dhikr>('SELECT * FROM dhikrs ORDER BY created_at DESC');
  return rows;
}

export async function getDhikrById(id: number): Promise<Dhikr | null> {
  const row = await getDb().getFirstAsync<Dhikr>('SELECT * FROM dhikrs WHERE id = ?', id);
  return row ?? null;
}

export async function addDhikr(
  text: string,
  total_count?: number,
  target_count?: number | null,
  daily_target?: number | null
): Promise<Dhikr> {
  const result = await getDb().runAsync(
    'INSERT INTO dhikrs (text, total_count, target_count, daily_target) VALUES (?, ?, ?, ?)',
    text,
    total_count ?? 0,
    target_count ?? null,
    daily_target ?? null
  );
  const inserted = await getDb().getFirstAsync<Dhikr>('SELECT * FROM dhikrs WHERE id = ?', result.lastInsertRowId);
  if (!inserted) throw new Error('Failed to insert dhikr');
  logger.info('Dhikr added', { id: inserted.id, text });
  return inserted;
}

export async function updateDhikr(
  id: number,
  text: string,
  target_count?: number | null,
  daily_target?: number | null
): Promise<void> {
  await getDb().runAsync(
    'UPDATE dhikrs SET text = ?, target_count = ?, daily_target = ? WHERE id = ?',
    text,
    target_count ?? null,
    daily_target ?? null,
    id
  );
  logger.info('Dhikr updated', { id });
}

export async function incrementDhikr(id: number): Promise<void> {
  const date = new Date().toISOString().slice(0, 10);
  await getDb().runAsync('UPDATE dhikrs SET total_count = total_count + 1 WHERE id = ?', id);
  const existing = await getDb().getFirstAsync<DailyStat>(
    'SELECT * FROM daily_stats WHERE dhikr_id = ? AND date = ?', id, date
  );
  if (existing) {
    await getDb().runAsync(
      'UPDATE daily_stats SET count = count + 1 WHERE dhikr_id = ? AND date = ?', id, date
    );
  } else {
    await getDb().runAsync(
      'INSERT INTO daily_stats (dhikr_id, date, count) VALUES (?, ?, 1)', id, date
    );
  }
}

export async function deleteDhikr(id: number): Promise<void> {
  await getDb().runAsync('DELETE FROM dhikrs WHERE id = ?', id);
  logger.info('Dhikr deleted', { id });
}

export async function getTodayStats(): Promise<number> {
  const date = new Date().toISOString().slice(0, 10);
  const row = await getDb().getFirstAsync<{ total: number }>(
    'SELECT COALESCE(SUM(count), 0) as total FROM daily_stats WHERE date = ?', date
  );
  return row?.total ?? 0;
}

export async function getGrandTotal(): Promise<number> {
  const row = await getDb().getFirstAsync<{ total: number }>(
    'SELECT COALESCE(SUM(total_count), 0) as total FROM dhikrs'
  );
  return row?.total ?? 0;
}

export async function getAllReminders(): Promise<Reminder[]> {
  return await getDb().getAllAsync<Reminder>('SELECT * FROM reminders ORDER BY hour, minute');
}

export async function addReminder(dhikr_id: number, hour: number, minute: number): Promise<Reminder> {
  const result = await getDb().runAsync(
    'INSERT INTO reminders (dhikr_id, hour, minute) VALUES (?, ?, ?)',
    dhikr_id, hour, minute
  );
  const inserted = await getDb().getFirstAsync<Reminder>(
    'SELECT * FROM reminders WHERE id = ?', result.lastInsertRowId
  );
  if (!inserted) throw new Error('Failed to insert reminder');
  return inserted;
}

export async function toggleReminder(id: number, is_active: boolean): Promise<void> {
  await getDb().runAsync('UPDATE reminders SET is_active = ? WHERE id = ?', is_active ? 1 : 0, id);
}

export async function deleteReminder(id: number): Promise<void> {
  await getDb().runAsync('DELETE FROM reminders WHERE id = ?', id);
}
