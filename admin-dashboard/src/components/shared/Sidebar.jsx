import React from 'react';
import { useNavigate } from 'react-router-dom';
import NavItem from './NavItem';
import { LayoutDashboard, FileText, BellRing, ShieldAlert, PhoneCall, LogOut, Activity, BrainCircuit } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const navs = [
    { id: 'dashboard', label: 'Live Dashboard', icon: LayoutDashboard, path: '/' },
    { id: 'reports', label: 'Community Feed', icon: FileText, path: '/reports' },
    { id: 'alerts', label: 'Target Alerts', icon: BellRing, path: '/alerts' },
    { id: 'predict', label: 'RiskScan AI', icon: BrainCircuit, path: '/predict' },
    { id: 'advice', label: 'Safety Engine', icon: ShieldAlert, path: '/advice' },
  ];

  return (
    <aside className="w-[280px] bg-white border-r border-surface-200 flex flex-col justify-between shadow-sm z-10 h-full">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-11 h-11 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-orange-glow shrink-0">
            <Activity size={24} />
          </div>
          <h1 className="text-lg font-extrabold tracking-tight text-surface-900 leading-tight">
            ResQ<span className="text-brand-500">Net</span>
          </h1>
        </div>
        
        <nav className="space-y-1.5">
          {navs.map((nav) => (
            <NavItem key={nav.id} nav={nav} />
          ))}
        </nav>
      </div>
      
      <div className="p-6 pt-0 flex flex-col gap-4">
        {/* SOS Action Card */}
        <div className="p-5 rounded-2xl bg-red-50 border border-red-100 flex flex-col items-center text-center shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full blur-xl -mr-10 -mt-10 group-hover:bg-red-500/20 transition-colors"></div>
          
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-3 shadow-inner relative z-10">
             <PhoneCall size={22} className="animate-pulse" />
          </div>
          <p className="text-sm font-extrabold text-red-900 mb-1 relative z-10 tracking-tight">Emergency SOS</p>
          <p className="text-xs text-red-600 font-semibold mb-4 relative z-10 leading-relaxed">Broadcast highest priority alert to all fleet units</p>
          <button className="w-full py-2.5 bg-red-600 hover:bg-red-700 transition-colors text-white text-xs font-bold rounded-xl shadow-sm relative z-10 active:scale-95">
            TRIGGER SOS
          </button>
        </div>

        {/* Logout Button */}
        <button 
          onClick={async () => { await signOut(); navigate('/login'); }}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl border border-surface-200 text-surface-600 hover:bg-surface-50 hover:text-surface-900 font-bold transition-all hover:shadow-sm active:scale-95"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
