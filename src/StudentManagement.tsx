import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Phone, 
  Mail, 
  Trash2, 
  Edit2,
  X,
  Save
} from 'lucide-react';
import { useAcademy } from './SportsAcademyContext';
import { StatusPill } from './components/UI';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Student } from './types';

export function StudentManagement() {
  const { students, sports, attendance, payments, currentUser, addOrUpdateStudent, deleteStudent, studentFilter, setStudentFilter } = useAcademy();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Partial<Student> | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);

  const filteredStudents = students.filter(s => {
    const name = s.name || 'Unnamed Athlete';
    const matchesSearch = name.toLowerCase().includes((search || '').toLowerCase());
    const matchesSport = studentFilter === 'all' || (s.sports && s.sports.includes(studentFilter));
    return matchesSearch && matchesSport;
  });

  const handleOpenModal = (student?: Student) => {
    setEditingStudent(student || {
      name: '',
      age: 0,
      gender: 'male',
      parentPhone: '',
      address: '',
      sports: [],
    });
    setIsModalOpen(true);
  };

  const handleViewStudent = (student: Student) => {
    setViewingStudent(student);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) {
      addOrUpdateStudent(editingStudent);
      setIsModalOpen(false);
    }
  };

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'coach';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search by name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none shadow-sm"
            />
          </div>
          <div className="relative w-full md:w-48">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select 
              value={studentFilter || 'all'}
              onChange={(e) => setStudentFilter(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none appearance-none shadow-sm"
            >
              <option value="all">All Sports</option>
              {sports.map(sport => (
                <option key={sport.id || (sport as any)._id} value={sport.id || (sport as any)._id}>
                  {sport.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {canManage && (
          <button 
            onClick={() => handleOpenModal()}
            className="w-full md:w-auto px-6 py-2.5 bg-slate-900 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
          >
            <Plus size={18} /> New Student
          </button>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden relative"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 transition-colors"
              >
                <X size={24} />
              </button>

              <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-6 max-h-[85vh] overflow-y-auto">
                <div className="mb-2">
                  <h3 className="text-2xl font-display">{editingStudent?.id ? 'Edit Student' : 'Register Student'}</h3>
                  <p className="text-slate-500 text-sm">Fill in the athlete's details below.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Full Name</label>
                    <input 
                      type="text" required
                      value={editingStudent?.name}
                      onChange={(e) => setEditingStudent({...editingStudent, name: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Age</label>
                    <input 
                      type="number" required
                      value={editingStudent?.age}
                      onChange={(e) => setEditingStudent({...editingStudent, age: Number(e.target.value)})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Gender</label>
                    <select 
                      value={editingStudent?.gender}
                      onChange={(e) => setEditingStudent({...editingStudent, gender: e.target.value as any})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Parent's Phone</label>
                    <input 
                      type="text" required
                      value={editingStudent?.parentPhone}
                      onChange={(e) => setEditingStudent({...editingStudent, parentPhone: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Fee Status</label>
                    <select 
                      value={editingStudent?.feeStatus}
                      onChange={(e) => setEditingStudent({...editingStudent, feeStatus: e.target.value as any})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                    </select>
                  </div>
                  <div className="space-y-1.5 text-left md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Sports (Multiple Selection)</label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {sports.map(sport => {
                        const sId = sport.id || (sport as any)._id;
                        return (
                        <button
                          key={sId}
                          type="button"
                          onClick={() => {
                            const current = editingStudent?.sports || [];
                            const next = current.includes(sId) 
                              ? current.filter(id => id !== sId)
                              : [...current, sId];
                            setEditingStudent({...editingStudent, sports: next});
                          }}
                          className={cn(
                            "px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all border",
                            editingStudent?.sports?.includes(sId)
                              ? "bg-academy-green border-academy-green text-white"
                              : "bg-slate-50 border-slate-200 text-slate-500"
                          )}
                        >
                          {sport.name}
                        </button>
                      )})}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Address</label>
                    <textarea 
                      required
                      value={editingStudent?.address}
                      onChange={(e) => setEditingStudent({...editingStudent, address: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm min-h-[80px]"
                    />
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-slate-950 text-white rounded-3xl font-bold text-base flex items-center justify-center gap-2 mt-4 hover:bg-slate-900 transition-all shadow-xl shadow-slate-900/10"
                >
                  <Save size={20} /> {editingStudent?.id ? 'Update Student' : 'Complete Registration'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {/* Detail Modal */}
      <AnimatePresence>
        {viewingStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-3xl rounded-[40px] shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col"
            >
              <button 
                onClick={() => setViewingStudent(null)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 transition-colors z-10 bg-white rounded-full shadow-sm"
              >
                <X size={24} />
              </button>

              <div className="overflow-y-auto p-8 md:p-12">
                <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
                  <div className="w-24 h-24 rounded-[32px] bg-slate-900 flex items-center justify-center text-white text-4xl font-display font-bold shadow-xl shadow-slate-900/10">
                    {(viewingStudent.name || 'S').charAt(0)}
                  </div>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-4xl font-display font-bold text-slate-900 leading-tight">
                        {viewingStudent.name}
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <StatusPill status={viewingStudent.feeStatus} type="fee" />
                        <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-widest rounded-full border border-slate-200">
                          {viewingStudent.gender} • {viewingStudent.age} Years
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm text-slate-500">
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-academy-green" />
                        <span>{viewingStudent.parentPhone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Plus size={14} className="text-academy-green" />
                        <span className="truncate">{viewingStudent.address}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Attendance Section */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Attendance History</h4>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md">Last 10 Records</span>
                    </div>
                    <div className="space-y-3">
                      {attendance
                        .filter(a => a.studentId === (viewingStudent.id || (viewingStudent as any)._id))
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .slice(0, 10)
                        .map((a, i) => (
                          <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <div>
                              <p className="text-xs font-bold text-slate-900">{sports.find(s => (s.id === a.sportId || (s as any)._id === a.sportId))?.name || 'Sport'}</p>
                              <p className="text-[10px] text-slate-400 font-medium">{new Date(a.date).toLocaleDateString()}</p>
                            </div>
                            <div className={cn(
                              "px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-tighter",
                              a.status === 'present' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                            )}>
                              {a.status}
                            </div>
                          </div>
                      ))}
                      {attendance.filter(a => a.studentId === (viewingStudent.id || (viewingStudent as any)._id)).length === 0 && (
                        <div className="py-12 text-center border border-dashed border-slate-200 rounded-3xl text-sm text-slate-400">No attendance reports yet.</div>
                      )}
                    </div>
                  </div>

                  {/* Fees Section */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Fee Payments</h4>
                    </div>
                    <div className="space-y-3">
                      {payments
                        .filter(p => p.studentId === (viewingStudent.id || (viewingStudent as any)._id))
                        .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
                        .map((p, i) => (
                          <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <div>
                              <p className="text-xs font-bold text-slate-900">₹{p.amount.toLocaleString()}</p>
                              <p className="text-[10px] text-slate-400 font-medium">{p.month} • {new Date(p.paymentDate).toLocaleDateString()}</p>
                            </div>
                            <div className="px-2.5 py-1 rounded-full bg-slate-900 text-white text-[9px] font-bold uppercase tracking-tighter">
                              PAID
                            </div>
                          </div>
                      ))}
                      {payments.filter(p => p.studentId === (viewingStudent.id || (viewingStudent as any)._id)).length === 0 && (
                        <div className="py-12 text-center border border-dashed border-slate-200 rounded-3xl text-sm text-slate-400">No payment records found.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Student Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredStudents.map((student, idx) => {
            const sKey = student.id || (student as any)._id || `idx-${idx}`;
            return (
            <motion.div 
              key={sKey}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="group bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all relative overflow-hidden"
            >
              {/* Status Indicator */}
              <div className="absolute top-4 right-4 flex gap-2">
                {canManage ? (
                  <button 
                    onClick={() => {
                      const next = student.feeStatus === 'paid' ? 'pending' : 'paid';
                      addOrUpdateStudent({ ...student, feeStatus: next });
                    }}
                    className="transition-transform hover:scale-105 active:scale-95"
                  >
                    <StatusPill status={student.feeStatus} type="fee" />
                  </button>
                ) : (
                  <StatusPill status={student.feeStatus} type="fee" />
                )}
              </div>

              <button 
                onClick={() => handleViewStudent(student)}
                className="flex items-center gap-4 mb-6 text-left w-full hover:bg-slate-50/50 p-2 -m-2 rounded-2xl transition-colors"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center font-display font-bold text-xl text-slate-400 border border-slate-50 group-hover:scale-105 transition-transform">
                  {(student.name || 'S').charAt(0)}
                </div>
                <div>
                  <h4 className="text-lg font-display group-hover:text-academy-green transition-colors">{student.name || 'Unnamed Athlete'}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-50 px-2 rounded-full border border-slate-100">Age: {student.age}</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-50 px-2 rounded-full border border-slate-100">{student.gender}</span>
                  </div>
                </div>
              </button>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-slate-500 hover:text-slate-900 transition-colors">
                  <Phone size={14} className="text-academy-green" />
                  <span className="text-xs font-medium">{student.parentPhone}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500 hover:text-slate-900 transition-colors">
                  <Plus size={14} className="text-academy-green" />
                  <span className="text-xs font-medium truncate">{student.address}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Enrolled Sports</p>
                <div className="flex flex-wrap gap-2">
                  {student.sports && student.sports.map(sportId => {
                    const sport = sports.find(s => s.id === sportId);
                    return (
                      <span key={sportId} className="px-2.5 py-1 bg-slate-50 text-slate-700 text-[10px] font-bold rounded-lg border border-slate-100">
                        {sport?.name || 'Unknown'}
                      </span>
                    );
                  })}
                </div>
              </div>

              {canManage && (
                <div className="mt-6 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleOpenModal(student)}
                    className="flex-1 py-2 rounded-xl bg-slate-50 hover:bg-academy-green/10 text-slate-600 hover:text-academy-green text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                  >
                    <Edit2 size={12} /> Edit Profile
                  </button>
                  <button 
                    onClick={() => {
                      if (window.confirm('Delete this athlete?')) {
                        deleteStudent(student.id || (student as any)._id);
                      }
                    }}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </motion.div>
          );})}
        </AnimatePresence>
      </div>

      {filteredStudents.length === 0 && (
        <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-slate-200">
          <p className="text-slate-400 italic">No students found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
