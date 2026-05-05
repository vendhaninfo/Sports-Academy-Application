import React, { useState } from 'react';
import { 
  CreditCard, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock,
  Plus,
  ArrowUpRight,
  TrendingUp,
  Download,
  Users
} from 'lucide-react';
import { useAcademy } from './SportsAcademyContext';
import { formatDate, cn } from './lib/utils';
import { MetricCard } from './components/UI';
import { motion, AnimatePresence } from 'motion/react';

export function PaymentSystem() {
  const { students, payments, sports, addPayment, addOrUpdateStudent, currentUser } = useAcademy();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'paid'>('all');

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'coach';

  const stats = {
    totalRevenue: payments.reduce((sum, p) => sum + p.amount, 0),
    paidCount: students.filter(s => s.feeStatus === 'paid').length,
    pendingCount: students.filter(s => s.feeStatus === 'pending').length,
    recoveryRate: Math.round((students.filter(s => s.feeStatus === 'paid').length / (students.length || 1)) * 100)
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = (s.name || '').toLowerCase().includes((search || '').toLowerCase());
    const matchesTab = activeTab === 'all' ? true : s.feeStatus === activeTab;
    return matchesSearch && matchesTab;
  });

  const handleRecordPayment = (studentId: string) => {
    const amount = prompt('Enter payment amount:');
    if (!amount || isNaN(Number(amount))) return;
    
    addPayment({
      studentId,
      amount: Number(amount),
      month: new Date().toLocaleString('default', { month: 'long' }),
      paymentMode: 'cash',
      paymentDate: new Date().toISOString()
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h2 className="text-3xl font-display text-slate-900 tracking-tight">Fee Management</h2>
          <p className="text-slate-500 text-sm mt-1">Track collections, dues, and academy revenue.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-lg hover:shadow-slate-900/20 transition-all">
          <Download size={18} /> Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} icon={TrendingUp} trend="+12%" />
        <MetricCard title="Paid Members" value={stats.paidCount} icon={CheckCircle2} />
        <MetricCard title="Pending Dues" value={stats.pendingCount} icon={Clock} trend="-5%" />
        <MetricCard title="Collection Rate" value={`${stats.recoveryRate}%`} icon={ArrowUpRight} />
      </div>

      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[240px] relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none shadow-sm"
          />
        </div>

        <div className="flex gap-1 p-1 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-x-auto no-scrollbar">
          {(['all', 'paid', 'pending'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                activeTab === tab 
                  ? "bg-slate-900 text-white" 
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-[40px] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Student Info</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sport</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Fee</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredStudents.map(student => {
                const id = student.id || (student as any)._id;
                const studentPayments = payments.filter(p => p.studentId === id);
                const lastPayment = studentPayments[studentPayments.length - 1];

                return (
                  <tr key={id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-400">
                          {(student.name || 'S').charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{student.name || 'Unnamed'}</p>
                          <p className="text-xs text-slate-400">{student.parentPhone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-lg uppercase tracking-wider">
                        {student.sports && student.sports.length > 0 
                          ? (sports.find(s => (s.id === student.sports![0] || (s as any)._id === student.sports![0]))?.name || student.sports[0])
                          : 'Unassigned'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      {lastPayment ? (
                        <div className="text-left">
                          <p className="text-sm font-bold text-slate-900">₹{lastPayment.amount.toLocaleString()}</p>
                          <p className="text-[10px] text-slate-400">{formatDate(lastPayment.paymentDate)}</p>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-400 font-bold italic tracking-tighter">No Payment</p>
                      )}
                    </td>
                    <td className="px-8 py-6">
                      <button 
                        disabled={!canManage}
                        onClick={() => {
                          const next = student.feeStatus === 'paid' ? 'pending' : 'paid';
                          addOrUpdateStudent({ ...student, feeStatus: next });
                        }}
                        className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
                          student.feeStatus === 'paid' ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100" : "bg-orange-50 text-orange-600 hover:bg-orange-100",
                          !canManage && "cursor-default"
                        )}
                      >
                        {student.feeStatus === 'paid' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        {student.feeStatus}
                      </button>
                    </td>
                    <td className="px-8 py-6 text-right">
                      {canManage && student.feeStatus === 'pending' && (
                        <button 
                          onClick={() => handleRecordPayment(id)}
                          className="px-4 py-2 bg-slate-900 hover:bg-academy-green text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all"
                        >
                          Record Payment
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredStudents.length === 0 && (
            <div className="p-20 text-center text-slate-400 italic font-medium">No student records match your filters.</div>
          )}
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {filteredStudents.map(student => {
          const id = student.id || (student as any)._id;
          const studentPayments = payments.filter(p => p.studentId === id);
          const lastPayment = studentPayments[studentPayments.length - 1];

          return (
            <div key={id} className="bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-950 flex items-center justify-center text-white text-lg font-bold font-display">
                    {(student.name || 'S').charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 truncate max-w-[140px]">{student.name || 'Unnamed'}</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{student.parentPhone}</p>
                  </div>
                </div>
                <button 
                  disabled={!canManage}
                  onClick={() => {
                    const next = student.feeStatus === 'paid' ? 'pending' : 'paid';
                    addOrUpdateStudent({ ...student, feeStatus: next });
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all",
                    student.feeStatus === 'paid' ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600"
                  )}
                >
                  {student.feeStatus}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-y border-slate-50 mb-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Sport</p>
                  <p className="text-xs font-medium text-slate-700">
                    {student.sports && student.sports.length > 0 
                      ? (sports.find(s => (s.id === student.sports![0] || (s as any)._id === student.sports![0]))?.name || student.sports[0])
                      : 'Unassigned'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Last Paid</p>
                  <p className="text-xs font-bold text-slate-900">
                    {lastPayment ? `₹${lastPayment.amount.toLocaleString()}` : '--'}
                  </p>
                </div>
              </div>

              {canManage && student.feeStatus === 'pending' && (
                <button 
                  onClick={() => handleRecordPayment(id)}
                  className="w-full py-4 bg-slate-950 text-white rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-slate-950/20"
                >
                  <CreditCard size={14} /> Record Payment
                </button>
              )}
            </div>
          );
        })}
        {filteredStudents.length === 0 && (
          <div className="p-10 text-center text-slate-400 italic text-sm">No records found.</div>
        )}
      </div>
    </div>
  );
}
