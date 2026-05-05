export type UserRole = 'admin' | 'coach';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  role: 'student';
  age: number;
  gender: 'male' | 'female' | 'other';
  parentPhone: string;
  address: string;
  sports: string[]; // Array of Sport IDs
  feeStatus: 'paid' | 'pending';
  createdAt: string;
}

export interface Sport {
  id: string;
  name: string;
  coach: string;
  schedule: string;
  fee: number;
  icon: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  sportId: string;
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent';
  markedBy: string; // Coach ID
}

export interface FeePayment {
  id: string;
  studentId: string;
  amount: number;
  month: string; // e.g., "May 2024"
  paymentMode: 'UPI' | 'Cash' | 'Card';
  paymentDate: string;
}

export interface AcademyEvent {
  id: string;
  name: string;
  sport: string;
  date: string;
  venue: string;
  description?: string;
  image?: string;
  participants: {
    studentId: string;
    achievement: string; // "Winner", "Runner", "Participant"
    certificateId?: string;
  }[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  priority: 'low' | 'medium' | 'high';
}
