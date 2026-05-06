import { Order, Appointment, Billing, HandoffItem, Priority } from '../types';
import { calculatePriority } from './prioritizer';
import { getCache } from '../db';

export class DataAggregator {
  async getItems(department?: string, shiftType?: string): Promise<HandoffItem[]> {
    const { OrdersAdapter } = await import('../adapters/orders');
    const { AppointmentsAdapter } = await import('../adapters/appointments');
    const { BillingAdapter } = await import('../adapters/billing');

    const ordersAdapter = new OrdersAdapter(true);
    const appointmentsAdapter = new AppointmentsAdapter(true);
    const billingAdapter = new BillingAdapter(true);

    const [orders, appointments, billing] = await Promise.all([
      ordersAdapter.fetch(department, shiftType),
      appointmentsAdapter.fetch(department, shiftType),
      billingAdapter.fetch(department, shiftType)
    ]);

    return this.buildHandoffItems(orders, appointments, billing);
  }

  buildHandoffItems(
    orders: Order[],
    appointments: Appointment[],
    billing: Billing[]
  ): HandoffItem[] {
    const items: HandoffItem[] = [];
    const now = new Date();

    // Process orders - generate reminders for active orders
    for (const order of orders) {
      const orderTime = new Date(order.orderedAt);
      const minutesSinceOrdered = Math.floor((now.getTime() - orderTime.getTime()) / 60000);

      items.push({
        id: `order-${order.id}`,
        patientId: order.patientId,
        patientName: order.patientName || '',
        bedNumber: order.bedNumber || '',
        category: 'orders',
        content: `[${order.orderType}] ${order.content} | 开具医生: ${order.orderedBy}`,
        priority: calculatePriority({ category: 'orders' }),
        time: order.orderedAt,
        isRead: false
      });
    }

    // Process appointments - remind 30 minutes before
    for (const appt of appointments) {
      const examTime = new Date(appt.examTime);
      const minutesUntilExam = Math.floor((examTime.getTime() - now.getTime()) / 60000);

      items.push({
        id: `appt-${appt.id}`,
        patientId: appt.patientId,
        patientName: appt.patientName || '',
        bedNumber: appt.bedNumber || '',
        category: 'appointments',
        content: `[${appt.examType}] 地点: ${appt.location} | 时间: ${appt.examTime}`,
        priority: calculatePriority({ category: 'appointments', minutesUntilExam }),
        time: appt.examTime,
        isRead: false
      });
    }

    // Process billing - unpaid bills
    for (const bill of billing) {
      items.push({
        id: `bill-${bill.id}`,
        patientId: bill.patientId,
        patientName: bill.patientName || '',
        bedNumber: bill.bedNumber || '',
        category: 'billing',
        content: `[欠费 ¥${bill.amount.toFixed(2)}] ${bill.type}`,
        priority: calculatePriority({ category: 'billing', amount: bill.amount }),
        time: bill.createdAt,
        isRead: false
      });
    }

    // Sort by priority (HIGH first) then by time
    const priorityOrder: Record<Priority, number> = {
      [Priority.HIGH]: 0,
      [Priority.MEDIUM]: 1,
      [Priority.LOW]: 2
    };

    items.sort((a, b) => {
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(a.time).getTime() - new Date(b.time).getTime();
    });

    // Save to cache
    const cache = getCache();
    cache.clearHandoffItems();
    for (const item of items) {
      cache.addHandoffItem(item);
    }

    return items;
  }

  getStats(items: HandoffItem[]): {
    total: number;
    orders: number;
    appointments: number;
    billing: number;
    highPriority: number;
  } {
    return {
      total: items.length,
      orders: items.filter(i => i.category === 'orders').length,
      appointments: items.filter(i => i.category === 'appointments').length,
      billing: items.filter(i => i.category === 'billing').length,
      highPriority: items.filter(i => i.priority === Priority.HIGH).length
    };
  }
}