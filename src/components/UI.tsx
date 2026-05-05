import React from 'react';
import { cn } from '../lib/utils';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendType?: 'up' | 'down' | 'neutral';
  color?: string;
  className?: string;
  onClick?: () => void;
}

export function MetricCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendType = 'neutral',
  color = 'bg-white',
  className,
  onClick
}: MetricCardProps) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "p-5 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group",
        onClick && "cursor-pointer",
        className
      )}
    >
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-2xl font-display font-bold text-slate-900">{value}</h3>
          
          {trend && (
            <p className={cn(
              "text-[10px] font-bold mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full",
              trendType === 'up' ? "text-emerald-600 bg-emerald-50" : 
              trendType === 'down' ? "text-red-600 bg-red-50" : 
              "text-slate-500 bg-slate-50"
            )}>
              {trendType === 'up' ? '↑' : trendType === 'down' ? '↓' : '•'} {trend}
            </p>
          )}
        </div>
        
        <div className={cn(
          "p-3 rounded-2xl transition-transform group-hover:scale-110 group-hover:rotate-3",
          "bg-slate-50 text-slate-600"
        )}>
          <Icon size={24} strokeWidth={2.5} />
        </div>
      </div>
      
      {/* Decorative gradient corner */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-academy-green/5 to-transparent -mr-12 -mt-12 rounded-full"></div>
    </div>
  );
}

export function StatusPill({ 
  status, 
  type = 'default' 
}: { 
  status: string, 
  type?: 'role' | 'fee' | 'leave' | 'default' 
}) {
  const getColors = () => {
    const s = (status || '').toLowerCase();
    
    if (type === 'role') {
      if (s === 'admin') return 'bg-slate-900 text-white border-slate-700';
      if (s === 'coach') return 'bg-blue-600 text-white border-blue-500';
      return 'bg-slate-100 text-slate-600 border-slate-200';
    }
    
    if (type === 'fee') {
      if (s === 'paid') return 'bg-emerald-500 text-white border-emerald-400';
      return 'bg-red-500 text-white border-red-400';
    }
    
    if (type === 'leave') {
      if (s === 'approved') return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      if (s === 'rejected') return 'bg-red-100 text-red-700 border-red-200';
      return 'bg-amber-100 text-amber-700 border-amber-200';
    }
    
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <span className={cn(
      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
      getColors()
    )}>
      {status}
    </span>
  );
}

export function EmptyState({ 
  title, 
  message, 
  icon: Icon 
}: { 
  title: string, 
  message: string, 
  icon: LucideIcon 
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200">
      <div className="p-5 rounded-full bg-slate-50 text-slate-300 mb-4">
        <Icon size={48} strokeWidth={1} />
      </div>
      <h3 className="text-lg font-display text-slate-900">{title}</h3>
      <p className="text-slate-500 text-sm max-w-xs mt-1">{message}</p>
    </div>
  );
}
