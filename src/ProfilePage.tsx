import React from 'react';
import { 
  UserCircle, 
  MapPin, 
  Phone, 
  Mail, 
  Settings, 
  Shield, 
  LogOut,
  ChevronRight
} from 'lucide-react';
import { useAcademy } from './SportsAcademyContext';
import { StatusPill } from './components/UI';
import { formatDate } from './lib/utils';

export function ProfilePage() {
  const { currentUser } = useAcademy();

  if (!currentUser) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="flex flex-col items-center relative z-10 text-center">
            <div className="w-24 h-24 rounded-[32px] bg-slate-900 flex items-center justify-center text-white font-display text-4xl font-bold mb-6 border-4 border-slate-50 shadow-xl shadow-slate-200">
               {currentUser.name.charAt(0)}
            </div>
            <h3 className="text-3xl mb-2">{currentUser.name}</h3>
            <div className="flex items-center gap-2 mb-8">
               <StatusPill status={currentUser.role} type="role" />
               <span className="text-xs text-slate-400 font-medium">Member since {formatDate(currentUser.createdAt)}</span>
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4 text-left border border-slate-100">
                  <div className="p-2.5 bg-white rounded-xl text-slate-400 shadow-sm">
                    <Mail size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Email</p>
                    <p className="text-sm font-medium">{currentUser.email}</p>
                  </div>
               </div>
               <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4 text-left border border-slate-100">
                  <div className="p-2.5 bg-white rounded-xl text-slate-400 shadow-sm">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Contact</p>
                    <p className="text-sm font-medium">98765 43210</p>
                  </div>
               </div>
            </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-academy-green/5 -mr-32 -mt-32 rounded-full blur-3xl"></div>
      </div>

      <div className="bg-white rounded-[40px] overflow-hidden border border-slate-100 shadow-sm">
         <div className="divide-y divide-slate-50">
            <button className="w-full px-8 py-5 flex items-center justify-between hover:bg-slate-50 transition-all text-left">
               <div className="flex items-center gap-4 text-slate-700">
                  <Settings size={20} className="text-slate-400" />
                  <span className="text-sm font-bold uppercase tracking-widest">Account Settings</span>
               </div>
               <ChevronRight size={18} className="text-slate-200" />
            </button>
            <button className="w-full px-8 py-5 flex items-center justify-between hover:bg-slate-50 transition-all text-left">
               <div className="flex items-center gap-4 text-slate-700">
                  <Shield size={20} className="text-slate-400" />
                  <span className="text-sm font-bold uppercase tracking-widest">Privacy & Security</span>
               </div>
               <ChevronRight size={18} className="text-slate-200" />
            </button>
            <button className="w-full px-8 py-5 flex items-center justify-between hover:bg-red-50 transition-all text-left group">
               <div className="flex items-center gap-4 text-red-500">
                  <LogOut size={20} className="text-red-400 group-hover:rotate-12 transition-transform" />
                  <span className="text-sm font-bold uppercase tracking-widest">Sign Out</span>
               </div>
            </button>
         </div>
      </div>
    </div>
  );
}
