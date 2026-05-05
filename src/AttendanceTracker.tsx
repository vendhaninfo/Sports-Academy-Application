import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  X,
  Search,
  Users,
  ArrowRight
} from 'lucide-react';
import { useAcademy } from './SportsAcademyContext';
import { formatDate, cn } from './lib/utils';
import { motion } from 'motion/react';

export function AttendanceTracker() {
  const { students, sports, attendance, addAttendance, currentUser } = useAcademy();
  const [selectedSport, setSelectedSport] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [search, setSearch] = useState('');

  // Auto-select first sport when sports load
  React.useEffect(() => {
    if (sports.length > 0 && !selectedSport) {
      setSelectedSport(sports[0].id || (sports[0] as any)._id);
    }
  }, [sports, selectedSport]);

  // Generate days for the spreadsheet view
  const daysInMonth = new Array(31).fill(0).map((_, i) => {
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i + 1);
    return d.getMonth() === currentMonth.getMonth() ? d : null;
  }).filter(Boolean) as Date[];

  const filteredStudents = students.filter(s => {
    const matchesSport = s.sports && s.sports.includes(selectedSport);
    const matchesSearch = (s.name || '').toLowerCase().includes((search || '').toLowerCase());
    return matchesSport && matchesSearch;
  });

  const getStatus = (studentId: string, date: string) => {
    const record = attendance.find(a => 
      a.studentId === studentId && 
      a.date === date && 
      a.sportId === selectedSport
    );
    return record?.status || null;
  };

  const toggleAttendance = (studentId: string, date: string, currentStatus: string | null) => {
    const nextStatus: 'present' | 'absent' = currentStatus === 'present' ? 'absent' : 'present';

    addAttendance({
      studentId,
      date,
      sportId: selectedSport,
      status: nextStatus,
      markedBy: currentUser?.name || 'System'
    });
  };

  const markAll = (status: 'present' | 'absent') => {
    const todayStr = formatDate(new Date().toISOString());
    filteredStudents.forEach(student => {
      const id = student.id || (student as any)._id;
      addAttendance({
        studentId: id,
        date: todayStr,
        sportId: selectedSport,
        status,
        markedBy: currentUser?.name || 'System'
      });
    });
  };

  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
  const todayStr = formatDate(new Date().toISOString());

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h2 className="text-3xl font-display text-slate-900 tracking-tight">Bulk Attendance</h2>
          <p className="text-slate-500 text-sm mt-1">Mark attendance for all students in one view.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl shadow-sm border border-slate-100">
          <button 
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="px-4 font-bold text-sm min-w-[140px] text-center">
            {monthName}
          </span>
          <button 
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none shadow-sm"
          />
        </div>
        
        <div className="flex flex-wrap gap-2 p-1 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-x-auto no-scrollbar">
          {sports.map(sport => (
            <button
              key={sport.id}
              onClick={() => setSelectedSport(sport.id)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all",
                selectedSport === sport.id 
                  ? "bg-slate-900 text-white" 
                  : "text-slate-500 hover:bg-slate-50"
              )}
            >
              {sport.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex md:hidden gap-2">
        <button 
          onClick={() => markAll('present')}
          className="flex-1 py-3 bg-emerald-500 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-emerald-500/20"
        >
          Mark all Present
        </button>
        <button 
          onClick={() => markAll('absent')}
          className="flex-1 py-3 bg-rose-500 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-rose-500/20"
        >
          Mark all Absent
        </button>
      </div>

      {/* Desktop Spreadsheet View */}
      <div className="hidden md:block bg-white rounded-[32px] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="sticky left-0 z-20 bg-slate-50/80 backdrop-blur-sm p-4 text-left border-b border-r border-slate-100 min-w-[200px]">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                    <Users size={12} /> Student Name
                  </div>
                </th>
                {daysInMonth.map(date => (
                  <th key={date.toISOString()} className="p-4 text-center border-b border-slate-100 min-w-[50px]">
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{date.toLocaleString('default', { weekday: 'short' })}</span>
                      <span className="text-sm font-display text-slate-900">{date.getDate()}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id || (student as any)._id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 p-4 border-b border-r border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                        {(student.name || 'S').charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{student.name || 'Unnamed'}</p>
                        <p className="text-[10px] text-slate-400">{student.gender.toUpperCase()} • {student.age} YRS</p>
                      </div>
                    </div>
                  </td>
                  {daysInMonth.map(date => {
                    const dateStr = formatDate(date.toISOString());
                    const status = getStatus(student.id || (student as any)._id, dateStr);
                    return (
                      <td key={date.toISOString()} className="p-0 border-b border-slate-100">
                        <button
                          onClick={() => toggleAttendance(student.id || (student as any)._id, dateStr, status)}
                          className={cn(
                            "w-full h-[60px] flex items-center justify-center transition-all",
                            status === 'present' && "bg-emerald-50/50 text-emerald-600",
                            status === 'absent' && "bg-rose-50/50 text-rose-600",
                            !status && "hover:bg-slate-50 text-slate-200"
                          )}
                        >
                          {status === 'present' ? <Check size={20} strokeWidth={3} /> : status === 'absent' ? <X size={20} strokeWidth={3} /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile List View */}
      <div className="md:hidden space-y-4">
        {filteredStudents.map((student) => {
          const sId = student.id || (student as any)._id;
          const status = getStatus(sId, todayStr);
          
          return (
            <button 
              key={sId} 
              onClick={() => toggleAttendance(sId, todayStr, status)}
              className={cn(
                "w-full p-4 rounded-3xl border transition-all text-left flex items-center justify-between group",
                status === 'present' ? "bg-emerald-50 border-emerald-100 shadow-emerald-100/20 shadow-lg" : 
                status === 'absent' ? "bg-rose-50 border-rose-100 shadow-rose-100/20 shadow-lg" : 
                "bg-white border-slate-100 shadow-sm"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center font-display font-bold transition-colors shadow-sm",
                  status === 'present' ? "bg-emerald-500 text-white" : 
                  status === 'absent' ? "bg-rose-500 text-white" : 
                  "bg-slate-100 text-slate-400"
                )}>
                  {status === 'present' ? <Check size={24} /> : status === 'absent' ? <X size={24} /> : (student.name || 'S').charAt(0)}
                </div>
                <div>
                  <p className={cn(
                    "font-bold transition-colors",
                    status === 'present' ? "text-emerald-900" :
                    status === 'absent' ? "text-rose-900" :
                    "text-slate-900"
                  )}>{student.name || 'Unnamed'}</p>
                  <p className={cn(
                    "text-[10px] font-bold uppercase tracking-widest leading-none mt-1",
                    status === 'present' ? "text-emerald-500/70" :
                    status === 'absent' ? "text-rose-500/70" :
                    "text-slate-400"
                  )}>
                    {status || 'Not Marked'} • {student.gender}
                  </p>
                </div>
              </div>
              
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center transition-all",
                status === 'present' ? "bg-emerald-100 text-emerald-600 scale-110" : 
                status === 'absent' ? "bg-rose-100 text-rose-600 scale-110" : 
                "bg-slate-50 text-slate-300"
              )}>
                <ArrowRight size={16} className={cn("transition-transform", status && "rotate-90")} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
