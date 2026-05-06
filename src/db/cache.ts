import Database from 'better-sqlite3';
import path from 'path';
import { createSchema, DB_PATH } from './schema';
import { Order, Appointment, Billing, HandoffItem, Priority } from '../types';

export class Cache {
  private db: Database.Database;

  constructor(dbPath: string = DB_PATH) {
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    createSchema(this.db);
  }

  init(): void {
    // Schema already created in constructor
  }

  saveOrders(orders: Order[]): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO cached_orders
      (id, patient_id, patient_name, bed_number, order_type, content, status, ordered_at, ordered_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = this.db.transaction((orders: Order[]) => {
      for (const order of orders) {
        stmt.run(
          order.id,
          order.patientId,
          order.patientName || null,
          order.bedNumber || null,
          order.orderType,
          order.content,
          order.status,
          order.orderedAt,
          order.orderedBy
        );
      }
    });

    insertMany(orders);
  }

  saveAppointments(appointments: Appointment[]): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO cached_appointments
      (id, patient_id, patient_name, bed_number, exam_type, exam_time, location, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = this.db.transaction((appointments: Appointment[]) => {
      for (const appt of appointments) {
        stmt.run(
          appt.id,
          appt.patientId,
          appt.patientName || null,
          appt.bedNumber || null,
          appt.examType,
          appt.examTime,
          appt.location,
          appt.status
        );
      }
    });

    insertMany(appointments);
  }

  saveBilling(billings: Billing[]): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO cached_billing
      (id, patient_id, patient_name, bed_number, amount, type, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = this.db.transaction((billings: Billing[]) => {
      for (const bill of billings) {
        stmt.run(
          bill.id,
          bill.patientId,
          bill.patientName || null,
          bill.bedNumber || null,
          bill.amount,
          bill.type,
          bill.status,
          bill.createdAt
        );
      }
    });

    insertMany(billings);
  }

  getUnreadItems(department?: string): HandoffItem[] {
    let sql = `SELECT * FROM handoff_items WHERE is_read = 0`;
    const params: any[] = [];

    if (department) {
      // We store department in patient_name for simplicity in mock mode
      // In real mode, this would be a proper join
      sql += ` AND patient_name LIKE ?`;
      params.push(`%${department}%`);
    }

    sql += ` ORDER BY priority DESC, time ASC`;

    const stmt = this.db.prepare(sql);
    const rows = params.length > 0 ? stmt.all(...params) : stmt.all();

    return rows.map((row: any) => ({
      id: row.id,
      patientId: row.patient_id,
      patientName: row.patient_name,
      bedNumber: row.bed_number,
      category: row.category,
      content: row.content,
      priority: row.priority as Priority,
      time: row.time,
      isRead: row.is_read === 1
    }));
  }

  markAsRead(itemId: string): void {
    const stmt = this.db.prepare(`UPDATE handoff_items SET is_read = 1 WHERE id = ?`);
    stmt.run(itemId);
  }

  getShiftHistory(department?: string, limit: number = 10): any[] {
    let sql = `SELECT * FROM shift_history`;
    const params: any[] = [];

    if (department) {
      sql += ` WHERE department = ?`;
      params.push(department);
    }

    sql += ` ORDER BY created_at DESC LIMIT ?`;
    params.push(limit);

    const stmt = this.db.prepare(sql);
    return params.length > 0 ? stmt.all(...params) : stmt.all(limit);
  }

  addHandoffItem(item: HandoffItem): void {
    const stmt = this.db.prepare(`
      INSERT INTO handoff_items
      (id, patient_id, patient_name, bed_number, category, content, priority, time, is_read)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      item.id,
      item.patientId,
      item.patientName,
      item.bedNumber,
      item.category,
      item.content,
      item.priority,
      item.time,
      item.isRead ? 1 : 0
    );
  }

  addShiftHistory(shiftType: string, startTime: string, endTime: string, department: string, itemCount: number): void {
    const stmt = this.db.prepare(`
      INSERT INTO shift_history (shift_type, start_time, end_time, department, item_count)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(shiftType, startTime, endTime, department, itemCount);
  }

  clearHandoffItems(): void {
    this.db.exec(`DELETE FROM handoff_items`);
  }

  close(): void {
    this.db.close();
  }
}

// Singleton instance
let cacheInstance: Cache | null = null;

export function getCache(): Cache {
  if (!cacheInstance) {
    cacheInstance = new Cache();
  }
  return cacheInstance;
}

export function initCache(): Cache {
  const cache = getCache();
  cache.init();
  return cache;
}