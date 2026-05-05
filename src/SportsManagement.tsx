import React, { useState } from 'react';
import { 
  Trophy, 
  MapPin, 
  Calendar, 
  Users, 
  Trash2,
  Edit2,
  Plus,
  X,
  Target,
  IndianRupee,
  Activity
} from 'lucide-react';
import { useAcademy } from './SportsAcademyContext';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Sport } from './types';

export function SportsManagement({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { sports, addOrUpdateSport, deleteSport, currentUser, setStudentFilter } = useAcademy();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSport, setEditingSport] = useState<Partial<Sport> | null>(null);

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'coach';

  const handleOpenModal = (sport?: Sport) => {
    if (!canManage) return;
    setEditingSport(sport || {
      name: '',
      coach: '',
      schedule: '',
      fee: 0,
      icon: 'Activity'
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSport) {
      addOrUpdateSport(editingSport);
      setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h2 className="text-3xl font-display text-slate-900 tracking-tight">Sports Programs</h2>
          <p className="text-slate-500 text-sm mt-1">Manage and track all sports activities in the academy.</p>
        </div>
        
        {canManage && (
          <button 
            onClick={() => handleOpenModal()}
            className="w-full md:w-auto px-6 py-2.5 bg-slate-900 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg"
          >
            <Plus size={18} /> Add New Sport
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {sports.map((sport) => {
            const id = sport.id || (sport as any)._id;
            return (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={id}
              className="group bg-white rounded-[40px] border border-slate-100 p-8 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-slate-200 transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                  <Activity size={28} />
                </div>
                {canManage && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleOpenModal(sport)}
                      className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => deleteSport(id)}
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              <h3 className="text-2xl font-display text-slate-900 mb-4">{sport.name}</h3>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 text-slate-500 bg-slate-50/50 p-3 rounded-2xl">
                  <Target size={16} className="text-slate-400" />
                  <div className="text-xs">
                    <p className="font-bold uppercase tracking-widest text-[9px]">Head Coach</p>
                    <p className="font-medium">{sport.coach}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Calendar size={14} className="text-slate-400" />
                    <span className="text-xs font-medium">{sport.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <IndianRupee size={14} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-900">₹{sport.fee}/mo</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => {
                  setStudentFilter(id);
                  setActiveTab('students');
                }}
                className="w-full py-4 bg-slate-50 text-slate-900 rounded-2xl text-[10px] font-bold uppercase tracking-widest group-hover:bg-slate-900 group-hover:text-white transition-all"
              >
                View Enrolled Students
              </button>
            </motion.div>
          )})}
        </AnimatePresence>
      </div>

      {sports.length === 0 && (
        <div className="py-20 text-center bg-white rounded-[40px] border border-dashed border-slate-200">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy size={40} className="text-slate-200" />
          </div>
          <h3 className="text-xl font-display text-slate-900 mb-2">No sports listed</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto mb-8">
            Create your first sports program and start enrolling students.
          </p>
          {canManage && (
            <button 
              onClick={() => handleOpenModal()}
              className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold flex items-center gap-2 mx-auto"
            >
              <Plus size={20} /> Create Sport
            </button>
          )}
        </div>
      )}

      {/* Modal Code remains similar to Events Modal logic */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden relative"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 z-10 transition-colors"
              >
                <X size={24} />
              </button>

              <form onSubmit={handleSubmit} className="p-10 space-y-6">
                <div className="mb-2">
                  <h3 className="text-2xl font-display">{editingSport?.id ? 'Edit Sport' : 'New Sport'}</h3>
                  <p className="text-slate-500 text-sm">Define the schedule and coaching for this sport.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Sport Name</label>
                    <input 
                      type="text" required
                      value={editingSport?.name}
                      onChange={(e) => setEditingSport({...editingSport, name: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Head Coach</label>
                    <input 
                      type="text" required
                      value={editingSport?.coach}
                      onChange={(e) => setEditingSport({...editingSport, coach: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Schedule</label>
                      <input 
                        type="text" required placeholder="Mon-Fri, 4-6 PM"
                        value={editingSport?.schedule}
                        onChange={(e) => setEditingSport({...editingSport, schedule: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Monthly Fee (₹)</label>
                      <input 
                        type="number" required
                        value={editingSport?.fee}
                        onChange={(e) => setEditingSport({...editingSport, fee: Number(e.target.value)})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm"
                      />
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-slate-950 text-white rounded-3xl font-bold text-base flex items-center justify-center gap-2 mt-4 hover:bg-slate-900 transition-all shadow-xl shadow-slate-900/10"
                >
                  <Plus size={20} /> {editingSport?.id ? 'Update Sport' : 'Save Sport'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
