import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  ClipboardCheck, 
  Calendar, 
  CreditCard, 
  UserCircle, 
  LogOut,
  Bell,
  Menu,
  X,
  Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAcademy } from './SportsAcademyContext';
import { cn } from './lib/utils';
import { UserRole } from './types';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard, roles: ['admin', 'coach'] },
  { id: 'students', label: 'Enrollment', icon: Users, roles: ['admin', 'coach'] },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['admin', 'coach'] },
  { id: 'sports', label: 'Sports Details', icon: Trophy, roles: ['admin', 'coach'] },
  { id: 'payments', label: 'Fees Details', icon: CreditCard, roles: ['admin', 'coach'] },
  { id: 'events', label: 'Championships', icon: Calendar, roles: ['admin', 'coach'] },
  { id: 'profile', label: 'Profile', icon: UserCircle, roles: ['admin', 'coach'] },
];

export function ResponsiveLayout({ 
  children, 
  activeTab, 
  setActiveTab 
}: { 
  children: React.ReactNode; 
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) {
  const { currentUser, setCurrentUser, dbStatus } = useAcademy();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const filteredNavItems = NAV_ITEMS.filter(item => 
    currentUser && item.roles.includes(currentUser.role)
  );

  const handleRoleChange = (role: UserRole) => {
    // Demo tool to quickly switch roles
    const nameMap: Record<UserRole, string> = {
      admin: 'Admin Vendhan',
      coach: 'Coach Rajesh'
    };
    const idMap: Record<UserRole, string> = {
      admin: 'admin1',
      coach: 'c1'
    };
    
    setCurrentUser({
      id: idMap[role],
      name: nameMap[role],
      email: `${role}@vendhan.com`,
      role: role,
      createdAt: new Date().toISOString()
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row pb-20 md:pb-0">
      {/* Role Switcher (Demo Only) */}
      <div className="fixed top-4 right-4 z-50 flex gap-2">
        {(['admin', 'coach'] as UserRole[]).map(role => (
          <button
            key={role}
            onClick={() => handleRoleChange(role)}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-semibold shadow-sm transition-all",
              currentUser?.role === role 
                ? "bg-academy-green text-white" 
                : "bg-white text-slate-600 hover:bg-slate-100"
            )}
          >
            {role.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-950 text-white h-screen sticky top-0 border-r border-slate-800">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-academy-green rounded-lg flex items-center justify-center font-display font-bold text-xl">
              V
            </div>
            <h1 className="text-xl tracking-tight leading-tight">
              Vendhan <span className="text-academy-green block text-xs uppercase font-bold tracking-widest -mt-1 font-sans">Sports Academy</span>
            </h1>
          </div>
        </div>

        <nav className="flex-1 px-4 mt-4 space-y-1">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-medium",
                activeTab === item.id
                  ? "bg-academy-green text-white shadow-lg shadow-academy-green/20"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon size={20} className={cn(
                "transition-transform group-hover:scale-110",
                activeTab === item.id ? "text-white" : "text-slate-500"
              )} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="bg-white/5 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-white/10 uppercase font-bold text-sm">
              {currentUser?.name.charAt(0)}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{currentUser?.name}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{currentUser?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Header (Always Visible) */}
        <header className="flex items-center justify-between mb-8 md:mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-display">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Welcome back, {currentUser?.name}!
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className={cn(
              "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
              dbStatus === 'connected' ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600"
            )}>
              <div className={cn("w-1.5 h-1.5 rounded-full", dbStatus === 'connected' ? "bg-emerald-500" : "bg-orange-500")} />
              {dbStatus === 'connected' ? 'Live Cloud' : 'Local Preview'}
            </div>
            
            <button className="p-2.5 rounded-full bg-white border border-slate-200 hover:border-academy-green transition-all relative">
              <Bell size={20} className="text-slate-600" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Nav (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-3 flex justify-around items-center z-40 bento-shadow">
        {filteredNavItems.slice(0, 5).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all",
              activeTab === item.id
                ? "text-academy-green"
                : "text-slate-400"
            )}
          >
            <item.icon size={22} />
            <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
