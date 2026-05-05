import React, { useState } from 'react';
import { 
  Trophy, 
  MapPin, 
  Calendar, 
  Plus,
  Trash2,
  Edit2,
  X,
  Upload,
  Save,
  ChevronRight
} from 'lucide-react';
import { useAcademy } from './SportsAcademyContext';
import { formatDate, cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { AcademyEvent } from './types';

export function EventsAndTournaments() {
  const { events, currentUser, addOrUpdateEvent, deleteEvent } = useAcademy();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Partial<AcademyEvent> | null>(null);

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'coach';

  const handleOpenModal = (event?: AcademyEvent) => {
    if (!canManage) return;
    setEditingEvent(event || {
      name: '',
      sport: '',
      date: new Date().toISOString().split('T')[0],
      venue: '',
      description: '',
      image: '',
      participants: []
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingEvent(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEvent) {
      addOrUpdateEvent(editingEvent);
      setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h2 className="text-3xl font-display text-slate-900 tracking-tight">Championships & Events</h2>
          <p className="text-slate-500 text-sm mt-1">Stay updated with upcoming tournaments and academy matches.</p>
        </div>
        
        {canManage && (
          <button 
            onClick={() => handleOpenModal()}
            className="w-full md:w-auto px-6 py-2.5 bg-slate-900 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg"
          >
            <Plus size={18} /> Host New Event
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence>
          {events.map((event) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={event.id || (event as any)._id}
              className="group bg-white rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col h-full"
            >
              {/* Event Image */}
              <div className="relative h-56 w-full overflow-hidden">
                {event.image ? (
                  <img 
                    src={event.image} 
                    alt={event.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                    <Trophy size={64} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 bg-academy-green/90 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest rounded-lg">
                      {event.sport}
                    </span>
                  </div>
                  <h3 className="text-xl font-display text-white">{event.name}</h3>
                </div>
                
                {canManage && (
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenModal(event)}
                      className="p-2 bg-white/90 backdrop-blur-md hover:bg-white text-slate-900 rounded-xl transition-all"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => deleteEvent(event.id || (event as any)._id)}
                      className="p-2 bg-rose-500/90 backdrop-blur-md hover:bg-rose-500 text-white rounded-xl transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Event Content */}
              <div className="p-8 flex-1 flex flex-col">
                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 p-1.5 bg-slate-50 rounded-lg text-slate-400">
                      <Calendar size={14} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">When</p>
                      <p className="text-sm text-slate-600 font-medium">{formatDate(event.date)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-1 p-1.5 bg-slate-50 rounded-lg text-slate-400">
                      <MapPin size={14} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Where</p>
                      <p className="text-sm text-slate-600 font-medium line-clamp-1">{event.venue}</p>
                    </div>
                  </div>
                </div>

                <p className="text-slate-500 text-sm leading-relaxed mb-8 line-clamp-3">
                  {event.description}
                </p>

                <div className="mt-auto flex items-center justify-between pt-6 border-t border-slate-50">
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                        {String.fromCharCode(64+i)}
                      </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover:bg-slate-100 transition-colors">
                      +12
                    </div>
                  </div>
                  <button className="flex items-center gap-2 text-xs font-bold text-slate-900 group-hover:gap-3 transition-all">
                    Register Now <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {events.length === 0 && (
        <div className="py-20 text-center bg-white rounded-[40px] border border-dashed border-slate-200">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy size={40} className="text-slate-200" />
          </div>
          <h3 className="text-xl font-display text-slate-900 mb-2">No championships yet</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto mb-8">
            Start a tournament and bring glory to the academy!
          </p>
          {canManage && (
            <button 
              onClick={() => handleOpenModal()}
              className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold flex items-center gap-2 mx-auto hover:scale-105 transition-transform"
            >
              <Plus size={20} /> Create First Event
            </button>
          )}
        </div>
      )}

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
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 z-10 transition-colors"
              >
                <X size={24} />
              </button>

              <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-6 max-h-[85vh] overflow-y-auto">
                <div className="mb-2">
                  <h3 className="text-2xl font-display">{editingEvent?.id || (editingEvent as any)._id ? 'Edit Event' : 'New Event'}</h3>
                  <p className="text-slate-500 text-sm">Design your upcoming tournament or showcase.</p>
                </div>

                <div className="relative group/img">
                  <div className="h-48 w-full bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-100 flex items-center justify-center overflow-hidden">
                    {editingEvent?.image ? (
                      <img src={editingEvent.image} className="w-full h-full object-cover" alt="Preview" />
                    ) : (
                      <div className="text-center">
                        <Upload size={32} className="text-slate-200 mx-auto mb-2" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upload Cover Image</p>
                      </div>
                    )}
                  </div>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Event Name</label>
                    <input 
                      type="text" required
                      value={editingEvent?.name}
                      onChange={(e) => setEditingEvent({...editingEvent, name: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Sport</label>
                    <input 
                      type="text" required
                      value={editingEvent?.sport}
                      onChange={(e) => setEditingEvent({...editingEvent, sport: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Date</label>
                    <input 
                      type="date" required
                      value={editingEvent?.date}
                      onChange={(e) => setEditingEvent({...editingEvent, date: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Venue</label>
                    <input 
                      type="text" required
                      value={editingEvent?.venue}
                      onChange={(e) => setEditingEvent({...editingEvent, venue: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-1 focus:ring-academy-green outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Description</label>
                    <textarea 
                      required rows={4}
                      value={editingEvent?.description}
                      onChange={(e) => setEditingEvent({...editingEvent, description: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm outline-none focus:ring-1 focus:ring-academy-green"
                    />
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-slate-950 text-white rounded-3xl font-bold text-base flex items-center justify-center gap-2 mt-4 hover:bg-slate-900 transition-all shadow-xl shadow-slate-900/10"
                >
                  <Save size={20} /> {editingEvent?.id || (editingEvent as any)._id ? 'Save Changes' : 'Launch Event'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
