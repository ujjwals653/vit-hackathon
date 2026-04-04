import React, { useState, useEffect } from 'react';
import { Activity, Clock, ShieldCheck, PlayCircle, User } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { useAuth } from '../../context/AuthContext';

export default function TopStatusBar() {
  const [time, setTime] = useState(new Date());
  const { isDemoMode, setIsDemoMode } = useDemo();
  const { user } = useAuth();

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
      
      <div className="flex items-center gap-4">
        {/* User Identity Display */}
        {user && (
          <div className="flex items-center gap-2 px-3 py-1 bg-surface-100 rounded-full border border-surface-200">
            <User size={14} className="text-surface-500" />
            <span className="text-xs font-bold text-surface-700">
              {user.user_metadata?.full_name || user.email?.split('@')[0] || 'Operator'}
            </span>
          </div>
        )}

        {/* Demo Mode Toggle */}
        <div className="flex items-center gap-2 px-3 py-1 bg-surface-100 rounded-full border border-surface-200">
          <PlayCircle size={14} className={isDemoMode ? "text-brand-500" : "text-surface-400"} />
          <span className="text-xs font-bold text-surface-600">Demo Mode</span>
          <button 
            onClick={() => setIsDemoMode(!isDemoMode)}
            className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${isDemoMode ? 'bg-brand-500' : 'bg-surface-300'}`}
          >
            <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${isDemoMode ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
          </button>
        </div>

        <div className="flex flex-col items-end text-surface-400">
          <div className="flex items-center gap-2">
            <Clock size={12} />
            <span className="text-xs font-bold font-mono tracking-tight text-surface-500">
              {time.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
