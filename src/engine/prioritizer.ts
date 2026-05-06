import { Priority } from '../types';

export function calculatePriority(params: {
  category: 'orders' | 'appointments' | 'billing';
  amount?: number;
  minutesUntilExam?: number;
}): Priority {
  const { category, amount, minutesUntilExam } = params;

  // Billing: >500 is HIGH
  if (category === 'billing' && amount !== undefined) {
    return amount > 500 ? Priority.HIGH : Priority.MEDIUM;
  }

  // Appointment: within 30 minutes is HIGH
  if (category === 'appointments' && minutesUntilExam !== undefined) {
    return minutesUntilExam <= 30 ? Priority.HIGH : Priority.MEDIUM;
  }

  // Orders default to MEDIUM
  return Priority.MEDIUM;
}

export function getPriorityColor(priority: Priority): string {
  switch (priority) {
    case Priority.HIGH:
      return '#e74c3c';
    case Priority.MEDIUM:
      return '#f39c12';
    case Priority.LOW:
      return '#3498db';
    default:
      return '#95a5a6';
  }
}

export function getPriorityLabel(priority: Priority): string {
  switch (priority) {
    case Priority.HIGH:
      return '高';
    case Priority.MEDIUM:
      return '中';
    case Priority.LOW:
      return '低';
    default:
      return '未知';
  }
}