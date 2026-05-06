import { BaseAdapter } from './base';
import { Order, IDataAdapter } from '../types';

interface HisOrder {
  his_order_id: string;
  patient_id: string;
  patient_name?: string;
  bed_number?: string;
  department?: string;
  order_type: string;
  order_text: string;
  order_status: string;
  ordered_at: string;
  ordered_by: string;
}

export class OrdersAdapter extends BaseAdapter<Order> implements IDataAdapter<Order> {
  async load(): Promise<Order[]> {
    if (this.mockMode) {
      const orders = await this.loadJsonFile<HisOrder>('../../data/sample_orders.json');
      return this.transform(orders);
    }
    // In real mode, would connect to HIS REST API
    console.log('[OrdersAdapter] Mock模式：使用模拟数据');
    return [];
  }

  transform(data: HisOrder[]): Order[] {
    return data
      .filter(order => order.order_status === 'active')
      .map(order => ({
        id: order.his_order_id,
        patientId: order.patient_id,
        patientName: order.patient_name || '',
        bedNumber: order.bed_number || '',
        orderType: order.order_type,
        content: order.order_text,
        status: order.order_status,
        orderedAt: order.ordered_at,
        orderedBy: order.ordered_by
      }));
  }

  async fetch(department?: string, shiftType?: string): Promise<Order[]> {
    const orders = await this.load();
    if (department) {
      return orders.filter(order => {
        // Mock data doesn't have department field, so we return all
        return true;
      });
    }
    return orders;
  }
}