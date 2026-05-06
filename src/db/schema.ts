import Database from 'better-sqlite3';
import path from 'path';

export const DB_PATH = path.join(__dirname, '../../data/cache.db');

export function createSchema(db: Database.Database): void {
  // 医嘱缓存表
  db.exec(`
    CREATE TABLE IF NOT EXISTS cached_orders (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      patient_name TEXT,
      bed_number TEXT,
      order_type TEXT,
      content TEXT,
      status TEXT,
      ordered_at TEXT,
      ordered_by TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 检查预约缓存表
  db.exec(`
    CREATE TABLE IF NOT EXISTS cached_appointments (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      patient_name TEXT,
      bed_number TEXT,
      exam_type TEXT,
      exam_time TEXT,
      location TEXT,
      status TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 计费欠费缓存表
  db.exec(`
    CREATE TABLE IF NOT EXISTS cached_billing (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      patient_name TEXT,
      bed_number TEXT,
      amount REAL,
      type TEXT,
      status TEXT,
      created_at TEXT,
      created_at_ts TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 交班项目表
  db.exec(`
    CREATE TABLE IF NOT EXISTS handoff_items (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      bed_number TEXT NOT NULL,
      category TEXT NOT NULL,
      content TEXT NOT NULL,
      priority TEXT NOT NULL,
      time TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 班次历史表
  db.exec(`
    CREATE TABLE IF NOT EXISTS shift_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shift_type TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      department TEXT NOT NULL,
      item_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 索引
  db.exec(`CREATE INDEX IF NOT EXISTS idx_orders_patient ON cached_orders(patient_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_appointments_patient ON cached_appointments(patient_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_billing_patient ON cached_billing(patient_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_handoff_read ON handoff_items(is_read)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_shift_dept ON shift_history(department)`);
}