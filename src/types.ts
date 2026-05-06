// 数据源类型枚举
export enum DataSourceType {
  HIS_ORDERS = 'HIS_ORDERS',
  EXAM_APPOINTMENT = 'EXAM_APPOINTMENT',
  BILLING = 'BILLING'
}

// 优先级枚举
export enum Priority {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW'
}

// 患者信息
export interface Patient {
  id: string;
  name: string;
  bedNumber: string;
  department: string;
}

// 医嘱
export interface Order {
  id: string;
  patientId: string;
  patientName?: string;
  bedNumber?: string;
  orderType: string;
  content: string;
  status: string;
  orderedAt: string;
  orderedBy: string;
}

// 检查预约
export interface Appointment {
  id: string;
  patientId: string;
  patientName?: string;
  bedNumber?: string;
  examType: string;
  examTime: string;
  location: string;
  status: string;
}

// 计费/欠费
export interface Billing {
  id: string;
  patientId: string;
  patientName?: string;
  bedNumber?: string;
  amount: number;
  type: string;
  status: string;
  createdAt: string;
}

// 交班项目
export interface HandoffItem {
  id: string;
  patientId: string;
  patientName: string;
  bedNumber: string;
  category: 'orders' | 'appointments' | 'billing';
  content: string;
  priority: Priority;
  time: string;
  isRead: boolean;
}

// 班次信息
export interface ShiftInfo {
  shiftType: string;
  startTime: string;
  endTime: string;
  department: string;
}

// 配置接口
export interface Config {
  host: string;
  port: number;
  shiftType: string;
  department: string;
  refreshInterval: number;
  ttsEnabled: boolean;
  mockMode: boolean;
}

// 适配器接口
export interface IDataAdapter<T> {
  load(): Promise<T[]>;
  transform(data: any[]): T[];
  fetch(department: string, shiftType?: string): Promise<T[]>;
}