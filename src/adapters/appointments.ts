import { BaseAdapter } from './base';
import { Appointment, IDataAdapter } from '../types';

interface ExamAppointment {
  exam_order_id: string;
  patient_id: string;
  patient_name?: string;
  bed_number?: string;
  department?: string;
  exam_type: string;
  exam_time: string;
  exam_location: string;
  status: string;
  booked_at: string;
}

export class AppointmentsAdapter extends BaseAdapter<Appointment> implements IDataAdapter<Appointment> {
  async load(): Promise<Appointment[]> {
    if (this.mockMode) {
      const appointments = await this.loadJsonFile<ExamAppointment>('../../data/sample_appointments.json');
      return this.transform(appointments);
    }
    console.log('[AppointmentsAdapter] Mock模式：使用模拟数据');
    return [];
  }

  transform(data: ExamAppointment[]): Appointment[] {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    return data
      .filter(appt => {
        const examTime = new Date(appt.exam_time);
        const isToday = examTime.toDateString() === now.toDateString();
        const isWithinOneHour = examTime >= now && examTime <= oneHourLater;
        const isPendingOrConfirmed = appt.status === 'pending' || appt.status === 'confirmed';
        return isToday && isWithinOneHour && isPendingOrConfirmed;
      })
      .map(appt => ({
        id: appt.exam_order_id,
        patientId: appt.patient_id,
        patientName: appt.patient_name || '',
        bedNumber: appt.bed_number || '',
        examType: appt.exam_type,
        examTime: appt.exam_time,
        location: appt.exam_location,
        status: appt.status
      }));
  }

  async fetch(department?: string, shiftType?: string): Promise<Appointment[]> {
    const appointments = await this.load();
    return appointments;
  }
}