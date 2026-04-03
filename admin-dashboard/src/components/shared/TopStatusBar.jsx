import React, { useState, useEffect } from 'react';
import { Activity, Clock, ShieldCheck } from 'lucide-react';

export default function TopStatusBar() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute top-0 left-0 right-0 h-10 bg-white/70 backdrop-blur-md border-b border-surface-200 z-40 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-xs font-extrabold text-surface-600 uppercase tracking-widest">System Online</span>
        </div>
        <div className="flex items-center gap-2 text-surface-500 border-l border-surface-200 pl-6">
          <Activity size={14} className="text-brand-500" />
          <span className="text-xs font-bold text-surface-700">14 Active Incidents</span>
        </div>
        <div className="flex items-center gap-2 text-surface-500 border-l border-surface-200 pl-6">
          <ShieldCheck size={14} className="text-blue-500" />
          <span className="text-xs font-bold text-surface-700">All Nodes Connected</span>
        </div>
      </div>
      
      <div className="flex items-center gap-2 text-surface-400">
        <Clock size={14} />
        <span className="text-xs font-bold font-mono tracking-tight text-surface-500">
          Sync: {time.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}
        </span>
      </div>
    </div>
  );
}
