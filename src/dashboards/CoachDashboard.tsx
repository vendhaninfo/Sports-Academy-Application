import React from 'react';
import { 
  ClipboardCheck, 
  Users, 
  Cake, 
  ArrowRight,
  Search,
  Calendar,
  CreditCard
} from 'lucide-react';
import { useAcademy } from '../SportsAcademyContext';
import { MetricCard, StatusPill, EmptyState } from '../components/UI';
import { formatDate } from '../lib/utils';

export function CoachDashboard({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { currentUser, students, sports, attendance } = useAcademy();

  // Find sports assigned to this coach
  const coachSports = (sports || []).filter(s => s.coach === currentUser?.name);
  const enrolledStudents = (students || []).filter(s => 
    s.sports && s.sports.some(sportId => coachSports.some(cs => (cs.id || (cs as any)._id) === sportId))
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const todayAttendanceCheck = (attendance || []).filter(a => 
    a.date === todayStr && coachSports.some(cs => (cs.id || (cs as any)._id) === a.sportId)
  );

  const pendingFeesCount = enrolledStudents.filter(s => s.feeStatus === 'pending').length;

  return (
    <div className="space-y-8">
      {/* Quick Action Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Assigned Sports" 
          value={coachSports.length} 
          icon={Calendar} 
        />
        <MetricCard 
          title="Total Students" 
          value={enrolledStudents.length} 
          icon={Users} 
        />
        <MetricCard 
          title="Pending Fees" 
          value={pendingFeesCount} 
          icon={CreditCard}
          trend={pendingFeesCount > 0 ? "Requires Reminder" : "All Clear"}
          trendType={pendingFeesCount > 0 ? "down" : "up"}
          onClick={() => setActiveTab('payments')}
          className="cursor-pointer hover:border-orange-200"
        />
        <div 
          onClick={() => setActiveTab('attendance')}
          className="p-6 bg-slate-950 text-white rounded-3xl flex items-center justify-between group cursor-pointer hover:bg-slate-900 transition-all sm:col-span-2 lg:col-span-1"
        >
          <div>
            <p className="text-academy-green text-xs font-bold uppercase tracking-widest mb-1">Mark Attendance</p>
            <h3 className="text-xl font-display">{todayAttendanceCheck.length}/{enrolledStudents.length} Done</h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center group-hover:bg-academy-green group-hover:text-white transition-all">
            <ClipboardCheck size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Enrolled Students Feed */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl">Your Athletes</h3>
            <button 
              onClick={() => setActiveTab('students')}
              className="text-academy-green text-xs font-bold leading-none hover:underline"
            >
              See All
            </button>
          </div>

          <div className="space-y-4">
            {enrolledStudents.length > 0 ? enrolledStudents.slice(0, 8).map(student => (
              <div key={student.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-400">
                    {(student.name || 'S').charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium">{student.name || 'Unnamed Athlete'}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                      {student.sports ? sports.filter(s => student.sports.includes(s.id || (s as any)._id)).map(s => s.name).join(', ') : 'No sports'}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveTab('students')}
                  className="text-slate-400 hover:text-academy-green p-2 transition-transform hover:translate-x-1"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            )) : (
              <EmptyState 
                title="No students yet" 
                message="Enrollments for your sports will appear here." 
                icon={Users} 
              />
            )}
          </div>
        </div>

        {/* Milestone & Reminders */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <h3 className="text-xl mb-4 flex items-center gap-2">
              <Cake className="text-pink-500" size={20} /> Upcoming Birthdays
            </h3>
            <div className="space-y-4">
              {enrolledStudents.slice(0, 2).map((s, i) => (
                <div key={s.id} className="flex items-center gap-4 p-3 bg-pink-50/30 rounded-2xl border border-pink-100/50">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{s.name || 'Unnamed'}</p>
                    <p className="text-[10px] text-pink-600 font-bold">Turning {s.age + 1} next week!</p>
                  </div>
                  <button className="bg-white text-pink-500 p-2 rounded-xl shadow-sm hover:scale-110 transition-transform">
                    <span className="text-xs">🎁</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50 rounded-3xl p-6 border border-emerald-100 relative overflow-hidden">
            <h4 className="text-emerald-800 font-display text-lg relative z-10">Coach Tip</h4>
            <p className="text-emerald-600 text-sm mt-2 relative z-10 leading-relaxed italic">
              "Regular attendance is the 1st step to victory. Ensure all records are marked before 8 PM tonight."
            </p>
            <Calendar className="absolute -bottom-4 -right-4 text-emerald-100" size={100} strokeWidth={1} />
          </div>
        </div>
      </div>
    </div>
  );
}
