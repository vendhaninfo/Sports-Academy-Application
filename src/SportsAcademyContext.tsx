import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User, Student, Sport, AttendanceRecord, FeePayment, 
  AcademyEvent, Announcement, UserRole 
} from './types';

interface SportsAcademyContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  students: Student[];
  coaches: User[];
  sports: Sport[];
  attendance: AttendanceRecord[];
  payments: FeePayment[];
  events: AcademyEvent[];
  announcements: Announcement[];
  dbStatus: 'connected' | 'disconnected' | 'loading';
  studentFilter: string;
  setStudentFilter: (sportId: string) => void;
  
  // Actions
  addAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
  addPayment: (payment: Omit<FeePayment, 'id'>) => void;
  addOrUpdateSport: (sport: Partial<Sport>) => void;
  deleteSport: (id: string) => void;
  deleteStudent: (id: string) => void;
  addOrUpdateStudent: (student: Partial<Student>) => void;
  addAnnouncement: (announcement: Omit<Announcement, 'id' | 'publishedAt'>) => void;
  addOrUpdateEvent: (event: Partial<AcademyEvent>) => void;
  deleteEvent: (id: string) => void;
}

const SportsAcademyContext = createContext<SportsAcademyContextType | undefined>(undefined);

// Mock Data
const MOCK_COACHES: User[] = [
  { id: 'c1', name: 'Coach Rajesh', email: 'rajesh@vendhan.com', role: 'coach', createdAt: new Date().toISOString() },
  { id: 'c2', name: 'Coach Anitha', email: 'anitha@vendhan.com', role: 'coach', createdAt: new Date().toISOString() },
];

const MOCK_SPORTS: Sport[] = [
  { id: 's1', name: 'Archery', coach: 'Rajesh', schedule: 'Mon-Fri 4PM', fee: 1500, icon: 'Activity' },
  { id: 's2', name: 'Chess', coach: 'Anitha', schedule: 'Tue-Sat 5PM', fee: 500, icon: 'Activity' },
  { id: 's3', name: 'Badminton', coach: 'Suresh', schedule: 'Mon-Sat 6AM', fee: 2000, icon: 'Activity' },
  { id: 's4', name: 'Roller Skating', coach: 'Vijay', schedule: 'Weekends 7AM', fee: 1200, icon: 'Activity' },
  { id: 's5', name: 'Silambam', coach: 'Murugan', schedule: 'Tue-Thu 5PM', fee: 800, icon: 'Activity' },
  { id: 's6', name: 'Physical Fitness & Athletics', coach: 'Karthik', schedule: 'Daily 6AM', fee: 1000, icon: 'Activity' },
  { id: 's7', name: 'Yoga', coach: 'Lakshmi', schedule: 'Daily 5AM', fee: 600, icon: 'Activity' },
];

const MOCK_STUDENTS: Student[] = [
  { 
    id: 'st1', name: 'Vimal Kumar', role: 'student', createdAt: new Date().toISOString(),
    age: 12, gender: 'male', parentPhone: '9876543210', address: '123, Green Street', sports: ['s1'], feeStatus: 'paid'
  },
  { 
    id: 'st2', name: 'Diya S', role: 'student', createdAt: new Date().toISOString(),
    age: 10, gender: 'female', parentPhone: '9876543211', address: '45, Rose Avenue', sports: ['s1', 's2'], feeStatus: 'pending'
  }
];

export const SportsAcademyProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('vendhan_user');
    return saved ? JSON.parse(saved) : { id: 'admin1', name: 'Admin Vendhan', email: 'admin@vendhan.com', role: 'admin', createdAt: new Date().toISOString() };
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('vendhan_students');
    return saved ? JSON.parse(saved) : [];
  });
  const [sports, setSports] = useState<Sport[]>(() => {
    const saved = localStorage.getItem('vendhan_sports');
    return saved ? JSON.parse(saved) : [];
  });
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('vendhan_attendance');
    return saved ? JSON.parse(saved) : [];
  });
  const [payments, setPayments] = useState<FeePayment[]>(() => {
    const saved = localStorage.getItem('vendhan_payments');
    return saved ? JSON.parse(saved) : [];
  });
  const [events, setEvents] = useState<AcademyEvent[]>(() => {
    const saved = localStorage.getItem('vendhan_events');
    return saved ? JSON.parse(saved) : [];
  });
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    { id: 'a1', title: 'Summer Camp 2024', content: 'Registrations open for the special summer coaching camp!', publishedAt: new Date().toISOString(), priority: 'high' }
  ]);

  const [dbStatus, setDbStatus] = useState<'connected' | 'disconnected' | 'loading'>('loading');
  const [studentFilter, setStudentFilter] = useState('all');

  const fetchData = async () => {
    try {
      const [sRes, aRes, pRes, spRes, eRes, hRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/attendance'),
        fetch('/api/payments'),
        fetch('/api/sports'),
        fetch('/api/events'),
        fetch('/api/health')
      ]);
      
      const health = await hRes.json().catch(() => ({ status: 'error' }));
      const isMock = health.db === 'disconnected';
      setDbStatus(isMock ? 'disconnected' : 'connected');

      const safeJson = async (res: Response) => {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          return res.json();
        }
        return []; 
      };

      const normalize = (data: any[]) => data.map(item => ({ ...item, id: item.id || item._id }));

      if (!isMock) {
        const [sData, aData, pData, spData, eData] = await Promise.all([
          safeJson(sRes).then(normalize), 
          safeJson(aRes).then(normalize), 
          safeJson(pRes).then(normalize), 
          safeJson(spRes).then(normalize), 
          safeJson(eRes).then(normalize)
        ]);

        if (sRes.ok) setStudents(sData);
        if (aRes.ok) setAttendance(aData);
        if (pRes.ok) setPayments(pData);
        if (spRes.ok) setSports(spData);
        if (eRes.ok) setEvents(eData);
      } else {
        // In mock mode, only use mock data if nothing is in localStorage
        const savedStudents = localStorage.getItem('vendhan_students');
        const savedSports = localStorage.getItem('vendhan_sports');
        if (!savedStudents || JSON.parse(savedStudents).length === 0) setStudents(MOCK_STUDENTS);
        if (!savedSports || JSON.parse(savedSports).length === 0) setSports(MOCK_SPORTS);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setDbStatus('disconnected');
    }
  };

  useEffect(() => {
    localStorage.setItem('vendhan_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('vendhan_sports', JSON.stringify(sports));
  }, [sports]);

  useEffect(() => {
    localStorage.setItem('vendhan_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('vendhan_payments', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('vendhan_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    fetchData();
    // Only poll if we have a real connection
    const interval = setInterval(() => {
      // Use ref-like check or functional state to avoid stale closure if needed
      // But dbStatus here is from state, so it's fine
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Simple polling effect
  useEffect(() => {
    const interval = setInterval(() => {
      if (dbStatus === 'connected') fetchData();
    }, 5000);
    return () => clearInterval(interval);
  }, [dbStatus]);

  const addAttendance = async (record: Omit<AttendanceRecord, 'id'>) => {
    if (dbStatus === 'disconnected') {
      setAttendance(prev => {
        const existingIndex = prev.findIndex(a => 
          a.studentId === record.studentId && 
          a.date === record.date && 
          a.sportId === record.sportId
        );
        
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = { ...updated[existingIndex], ...record };
          return updated;
        }
        
        const id = `att_${Date.now()}`;
        return [...prev, { ...record, id } as AttendanceRecord];
      });
      return;
    }
    
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      if (res.ok) fetchData();
      else {
        const errData = await res.json().catch(() => ({}));
        console.error('Failed to mark attendance:', errData);
      }
    } catch (err) { console.error(err); }
  };

  const addPayment = async (payment: Omit<FeePayment, 'id'>) => {
    if (dbStatus === 'disconnected') {
      const id = `pay_${Date.now()}`;
      setPayments(prev => [...prev, { ...payment, id } as FeePayment]);
      setStudents(prev => prev.map(s => s.id === payment.studentId ? { ...s, feeStatus: 'paid' } : s));
      return;
    }

    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payment)
      });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const addOrUpdateSport = async (sport: Partial<Sport>) => {
    if (dbStatus === 'disconnected') {
      const sId = (sport as any).id || (sport as any)._id;
      if (sId) {
        setSports(prev => prev.map(s => s.id === sId ? { ...s, ...sport } as Sport : s));
      } else {
        const id = `s_${Date.now()}`;
        setSports(prev => [...prev, { ...sport, id } as Sport]);
      }
      return;
    }

    const sId = (sport as any).id || (sport as any)._id;
    const isEdit = !!sId;
    const url = isEdit ? `/api/sports/${sId}` : '/api/sports';
    const method = isEdit ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sport)
      });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const deleteSport = async (id: string) => {
    if (dbStatus === 'disconnected') {
      setSports(prev => prev.filter(s => s.id !== id));
      return;
    }

    try {
      const res = await fetch(`/api/sports/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const addOrUpdateStudent = async (student: Partial<Student>) => {
    if (dbStatus === 'disconnected') {
      const sId = (student as any).id || (student as any)._id;
      if (sId) {
        setStudents(prev => prev.map(s => s.id === sId ? { ...s, ...student } as Student : s));
      } else {
        const id = `st_${Date.now()}`;
        const newStudent = { 
          feeStatus: 'pending', 
          sports: [], 
          ...student, 
          id, 
          createdAt: new Date().toISOString() 
        } as Student;
        setStudents(prev => [...prev, newStudent]);
      }
      return;
    }

    const sId = (student as any).id || (student as any)._id;
    const isEdit = !!sId;
    const url = isEdit ? `/api/students/${sId}` : '/api/students';
    const method = isEdit ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(student)
      });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const deleteStudent = async (id: string) => {
    if (dbStatus === 'disconnected') {
      setStudents(prev => prev.filter(s => s.id !== id));
      return;
    }

    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const addOrUpdateEvent = async (event: Partial<AcademyEvent>) => {
    if (dbStatus === 'disconnected') {
      const eId = (event as any).id || (event as any)._id;
      if (eId) {
        setEvents(prev => prev.map(e => e.id === eId ? { ...e, ...event } as AcademyEvent : e));
      } else {
        const id = `e_${Date.now()}`;
        setEvents(prev => [...prev, { ...event, id } as AcademyEvent]);
      }
      return;
    }

    const eId = (event as any).id || (event as any)._id;
    const isEdit = !!eId;
    const url = isEdit ? `/api/events/${eId}` : '/api/events';
    const method = isEdit ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const deleteEvent = async (id: string) => {
    if (dbStatus === 'disconnected') {
      setEvents(prev => prev.filter(e => e.id !== id));
      return;
    }

    try {
      const res = await fetch(`/api/events/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const addAnnouncement = (a: Omit<Announcement, 'id' | 'publishedAt'>) => {
    const id = `ann_${Date.now()}`;
    setAnnouncements(prev => [{ ...a, id, publishedAt: new Date().toISOString() }, ...prev]);
  };

  return (
    <SportsAcademyContext.Provider value={{
      currentUser, setCurrentUser,
      students, coaches: MOCK_COACHES, sports,
      attendance, payments, events, announcements,
      dbStatus, studentFilter, setStudentFilter,
      addAttendance, addPayment, addOrUpdateSport, deleteSport, addAnnouncement,
      addOrUpdateStudent, deleteStudent, addOrUpdateEvent, deleteEvent
    }}>
      {children}
    </SportsAcademyContext.Provider>
  );
};

export const useAcademy = () => {
  const context = useContext(SportsAcademyContext);
  if (!context) throw new Error('useAcademy must be used within a SportsAcademyProvider');
  return context;
};
