import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  ArrowRight,
  Plus
} from 'lucide-react';
import { useAcademy } from '../SportsAcademyContext';
import { MetricCard, StatusPill } from '../components/UI';
import { formatDate } from '../lib/utils';

export function AdminDashboard({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { students, coaches, payments } = useAcademy();

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
  const paidStudentsCount = (students || []).filter(s => s.feeStatus === 'paid').length;

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Total Students" 
          value={(students || []).length} 
          icon={Users} 
          trend="+4 this week" 
          trendType="up"
        />
        <MetricCard 
          title="Avg. Attendance" 
          value="92%" 
          icon={TrendingUp} 
          trend="Strong" 
          trendType="up"
        />
        <MetricCard 
          title="Pending Fees" 
          value={(students || []).filter(s => s.feeStatus === 'pending').length} 
          icon={DollarSign} 
          trend="Requires action"
          trendType="down"
          onClick={() => setActiveTab('payments')}
          className="cursor-pointer hover:border-red-200 transition-colors"
        />
        <MetricCard 
          title="Active Coaches" 
          value={(coaches || []).length} 
          icon={Calendar} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Payments */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl">Financial Activity</h3>
            <button 
              onClick={() => setActiveTab('payments')}
              className="text-academy-green text-sm font-bold flex items-center gap-1 hover:underline"
            >
              Full Record <ArrowRight size={14} />
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50 text-[10px] items-center text-slate-400 uppercase tracking-widest font-bold">
                  <th className="pb-3 px-2">Student</th>
                  <th className="pb-3 px-2">Amount</th>
                  <th className="pb-3 px-2">Date</th>
                  <th className="pb-3 px-2">Month</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {(payments || []).length > 0 ? (payments || []).slice(0, 5).map(pay => (
                  <tr key={pay.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-2 font-medium">
                      {(students || []).find(s => s.id === pay.studentId)?.name || 'Unknown'}
                    </td>
                    <td className="py-4 px-2">₹{pay.amount.toLocaleString()}</td>
                    <td className="py-4 px-2 text-slate-500">{formatDate(pay.paymentDate)}</td>
                    <td className="py-4 px-2 tracking-tight">{pay.month}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">No recent payments</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Center */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="bg-slate-950 rounded-3xl p-6 text-white overflow-hidden relative group">
            <h4 className="text-sm font-bold text-academy-green uppercase tracking-widest mb-4">Fee Collection</h4>
            <div className="flex items-end justify-between relative z-10">
              <div>
                <p className="text-4xl font-display font-bold">{Math.round((paidStudentsCount / (students || []).length) * 100) || 0}%</p>
                <p className="text-xs text-slate-400">Total collection status</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold">₹{(totalRevenue / 1000).toFixed(1)}k</p>
                <p className="text-[10px] text-slate-500">Collected</p>
              </div>
            </div>
            <div className="mt-4 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-academy-green"
                initial={{ width: 0 }}
                animate={{ width: `${(paidStudentsCount / (students || []).length) * 100 || 0}%` }}
              />
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-academy-green/5 -mr-16 -mt-16 rounded-full blur-2xl"></div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm transition-all hover:shadow-md">
            <h3 className="text-lg mb-4">Quick Links</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setActiveTab('students')}
                className="p-3 bg-slate-50 rounded-2xl text-center hover:bg-slate-100 transition-all group"
              >
                <Plus className="mx-auto mb-1 text-slate-400 group-hover:text-academy-green" size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">New Student</span>
              </button>
              <button 
                onClick={() => setActiveTab('sports')}
                className="p-3 bg-slate-50 rounded-2xl text-center hover:bg-slate-100 transition-all group"
              >
                <Plus className="mx-auto mb-1 text-slate-400 group-hover:text-academy-green" size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">New Sport</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
