import * as SQLite from 'expo-sqlite';
import { Receipt, ReceiptItem } from './schema';

// Open the database once and reuse it
let dbPromise = SQLite.openDatabaseAsync('receipts.db');
let db: SQLite.SQLiteDatabase | null = null;

const getDb = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!db) {
    db = await dbPromise;
  }
  return db;
};

export const initDatabase = async (): Promise<void> => {
  try {
    const database = await getDb();
    await database.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS receipts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vendor TEXT NOT NULL CHECK(length(vendor) > 0),
        amount REAL NOT NULL CHECK(amount > 0),
        date TEXT NOT NULL,
        items TEXT NOT NULL DEFAULT '[]',
        note TEXT,
        createdAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );
      CREATE INDEX IF NOT EXISTS idx_vendor ON receipts(vendor);
      CREATE INDEX IF NOT EXISTS idx_date ON receipts(date);
    `);
    console.log('✅ DB initialized');
  } catch (e) {
    console.error('[DB] Init failed:', e);
    throw e;
  }
};

export const createReceipt = async (receipt: Omit<Receipt, 'id' | 'createdAt'>): Promise<number> => {
  const database = await getDb();
  const result = await database.runAsync(
    `INSERT INTO receipts (vendor, amount, date, items, note) VALUES (?, ?, ?, ?, ?)`,
    [
      receipt.vendor.trim(),
      receipt.amount,
      receipt.date,
      JSON.stringify(receipt.items),
      receipt.note?.trim() || null,
    ]
  );
  return result.lastInsertRowId;
};

export const getAllReceipts = async (search?: string): Promise<Receipt[]> => {
  const database = await getDb();
  const query = search
    ? `SELECT * FROM receipts WHERE vendor LIKE ? OR note LIKE ? ORDER BY date DESC, id DESC`
    : `SELECT * FROM receipts ORDER BY date DESC, id DESC`;
  const params = search ? [`%${search}%`, `%${search}%`] : [];
  const rows = await database.getAllAsync<{
    id: number;
    vendor: string;
    amount: number;
    date: string;
    items: string;
    note: string | null;
    createdAt: string;
  }>(query, params);

  return rows.map(r => ({
    id: r.id,
    vendor: r.vendor,
    amount: r.amount,
    date: r.date,
    items: JSON.parse(r.items || '[]') as ReceiptItem[],
    note: r.note ?? undefined,
    createdAt: r.createdAt,
  }));
};

export const getReceiptById = async (id: number): Promise<Receipt | null> => {
  const database = await getDb();
  const row = await database.getFirstAsync<{
    id: number;
    vendor: string;
    amount: number;
    date: string;
    items: string;
    note: string | null;
    createdAt: string;
  }>('SELECT * FROM receipts WHERE id = ?', [id]);

  if (!row) return null;

  return {
    id: row.id,
    vendor: row.vendor,
    amount: row.amount,
    date: row.date,
    items: JSON.parse(row.items || '[]') as ReceiptItem[],
    note: row.note ?? undefined,
    createdAt: row.createdAt,
  };
};

export const updateReceipt = async (receipt: Receipt): Promise<void> => {
  if (!receipt.id) throw new Error('ID required for update');
  const database = await getDb();
  await database.runAsync(
    `UPDATE receipts SET vendor = ?, amount = ?, date = ?, items = ?, note = ? WHERE id = ?`,
    [
      receipt.vendor.trim(),
      receipt.amount,
      receipt.date,
      JSON.stringify(receipt.items),
      receipt.note?.trim() || null,
      receipt.id,
    ]
  );
};

export const deleteReceipt = async (id: number): Promise<void> => {
  const database = await getDb();
  await database.runAsync(`DELETE FROM receipts WHERE id = ?`, [id]);
};

// Optional: Export a way to close DB if needed
export const closeDatabase = async (): Promise<void> => {
  if (db) {
    await db.closeAsync();
    db = null;
  }
};