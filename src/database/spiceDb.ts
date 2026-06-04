import * as SQLite from 'expo-sqlite';
import { Spice, SpiceInput } from '../types/Spice';

const DB_NAME = 'spicetracker.db';

let db: SQLite.SQLiteDatabase | null = null;

export async function initDatabase(): Promise<void> {
  try {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    
    // Create table with type column
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS spices (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'spice',
        barcode TEXT,
        datePurchased INTEGER NOT NULL,
        dateUpdated INTEGER NOT NULL,
        amountPercent INTEGER NOT NULL,
        lastRefillDate INTEGER,
        depletionHistory TEXT NOT NULL DEFAULT '[]'
      );
    `);
  } catch (e) {
    console.log('Database init error:', e);
    // Continue anyway - might work
  }
}

export async function getAllSpices(): Promise<Spice[]> {
  if (!db) await initDatabase();
  
  try {
    const result = await db!.getAllAsync<{
      id: string;
      name: string;
      type: string | null;
      barcode: string | null;
      datePurchased: number;
      dateUpdated: number;
      amountPercent: number;
      lastRefillDate: number | null;
      depletionHistory: string;
    }>('SELECT * FROM spices ORDER BY name');
  
    return result.map((row) => ({
      ...row,
      type: (row.type || 'spice') as 'spice' | 'sauce',
      depletionHistory: JSON.parse(row.depletionHistory || '[]'),
    }));
  } catch (e) {
    // If query fails (e.g., column doesn't exist), return empty array
    console.log('Database query error:', e);
    return [];
  }
}

export async function getSpiceById(id: string): Promise<Spice | null> {
  if (!db) await initDatabase();
  
  const result = await db!.getFirstAsync<{
    id: string;
    name: string;
    type: string;
    barcode: string | null;
    datePurchased: number;
    dateUpdated: number;
    amountPercent: number;
    lastRefillDate: number | null;
    depletionHistory: string;
  }>('SELECT * FROM spices WHERE id = ?', [id]);
  
  if (!result) return null;
  
  return {
    ...result,
    type: result.type as 'spice' | 'sauce',
    depletionHistory: JSON.parse(result.depletionHistory),
  };
}

export async function getSpiceByBarcode(barcode: string): Promise<Spice | null> {
  if (!db) await initDatabase();
  
  const result = await db!.getFirstAsync<{
    id: string;
    name: string;
    type: string;
    barcode: string | null;
    datePurchased: number;
    dateUpdated: number;
    amountPercent: number;
    lastRefillDate: number | null;
    depletionHistory: string;
  }>('SELECT * FROM spices WHERE barcode = ?', [barcode]);
  
  if (!result) return null;
  
  return {
    ...result,
    type: result.type as 'spice' | 'sauce',
    depletionHistory: JSON.parse(result.depletionHistory),
  };
}

export async function addSpice(spice: Spice): Promise<void> {
  if (!db) await initDatabase();
  
  await db!.runAsync(
    `INSERT INTO spices (id, name, type, barcode, datePurchased, dateUpdated, amountPercent, lastRefillDate, depletionHistory)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      spice.id,
      spice.name,
      spice.type,
      spice.barcode,
      spice.datePurchased,
      spice.dateUpdated,
      spice.amountPercent,
      spice.lastRefillDate,
      JSON.stringify(spice.depletionHistory),
    ]
  );
}

export async function updateSpice(spice: Spice): Promise<void> {
  if (!db) await initDatabase();
  
  await db!.runAsync(
    `UPDATE spices SET
      name = ?,
      type = ?,
      barcode = ?,
      datePurchased = ?,
      dateUpdated = ?,
      amountPercent = ?,
      lastRefillDate = ?,
      depletionHistory = ?
     WHERE id = ?`,
    [
      spice.name,
      spice.type,
      spice.barcode,
      spice.datePurchased,
      spice.dateUpdated,
      spice.amountPercent,
      spice.lastRefillDate,
      JSON.stringify(spice.depletionHistory),
      spice.id,
    ]
  );
}

export async function deleteSpice(id: string): Promise<void> {
  if (!db) await initDatabase();
  
  await db!.runAsync('DELETE FROM spices WHERE id = ?', [id]);
}

export async function refillSpice(id: string): Promise<Spice | null> {
  const spice = await getSpiceById(id);
  if (!spice) return null;
  
  const now = Date.now();
  let newDepletionHistory = [...spice.depletionHistory];
  
  if (spice.lastRefillDate && spice.amountPercent < 100) {
    const daysSinceRefill = Math.floor(
      (now - spice.lastRefillDate) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceRefill > 0) {
      newDepletionHistory.push(daysSinceRefill);
      if (newDepletionHistory.length > 20) {
        newDepletionHistory = newDepletionHistory.slice(-20);
      }
    }
  }
  
  const updatedSpice: Spice = {
    ...spice,
    amountPercent: 100,
    lastRefillDate: now,
    dateUpdated: now,
    depletionHistory: newDepletionHistory,
  };
  
  await updateSpice(updatedSpice);
  return updatedSpice;
}
