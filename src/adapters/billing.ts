import { BaseAdapter } from './base';
import { Billing, IDataAdapter } from '../types';

interface HisBilling {
  bill_id: string;
  patient_id: string;
  patient_name?: string;
  bed_number?: string;
  department?: string;
  amount: number;
  bill_type: string;
  status: string;
  created_at: string;
  description?: string;
}

export class BillingAdapter extends BaseAdapter<Billing> implements IDataAdapter<Billing> {
  async load(): Promise<Billing[]> {
    if (this.mockMode) {
      const billings = await this.loadJsonFile<HisBilling>('../../data/sample_billing.json');
      return this.transform(billings);
    }
    console.log('[BillingAdapter] Mock模式：使用模拟数据');
    return [];
  }

  transform(data: HisBilling[]): Billing[] {
    return data
      .filter(bill => bill.status === 'unpaid' && bill.amount > 0)
      .map(bill => ({
        id: bill.bill_id,
        patientId: bill.patient_id,
        patientName: bill.patient_name || '',
        bedNumber: bill.bed_number || '',
        amount: bill.amount,
        type: bill.bill_type,
        status: bill.status,
        createdAt: bill.created_at
      }));
  }

  async fetch(department?: string, shiftType?: string): Promise<Billing[]> {
    const billings = await this.load();
    return billings;
  }
}