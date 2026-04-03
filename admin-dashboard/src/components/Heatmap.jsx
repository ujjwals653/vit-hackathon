import React, { useState } from 'react';
import { Map, Zap, Users, Truck, AlertOctagon, Activity } from 'lucide-react';

export default function Heatmap() {
  const [emergencyMode, setEmergencyMode] = useState(false);

  // Mock geographical zones for Mumbai with baseline and surge loads
  const zones = [
    { id: 1, name: "Andheri East", top: "25%", left: "40%", baseLoad: 45, surgeLoad: 92 },
    { id: 2, name: "Bandra Kurla Complex", top: "45%", left: "45%", baseLoad: 60, surgeLoad: 98 },
    { id: 3, name: "South Mumbai", top: "75%", left: "35%", baseLoad: 35, surgeLoad: 85 },
    { id: 4, name: "Powai Array", top: "35%", left: "60%", baseLoad: 70, surgeLoad: 88 },
    { id: 5, name: "Navi Transit", top: "50%", left: "75%", baseLoad: 45, surgeLoad: 75 },
    { id: 6, name: "Goregaon Hub", top: "15%", left: "45%", baseLoad: 30, surgeLoad: 65 },
  ];

  return (
    <div className="card overflow-hidden bg-white mb-10 w-full animate-fade-in border border-surface-200 shadow-soft-lg">
      <div className="p-6 border-b border-surface-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-surface-900 flex items-center gap-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shadow-inner">
              <Map size={24} />
            </div>
            City Command Center
          </h2>
          <p className="text-sm text-surface-500 font-medium mt-2">Real-time macro view of city-wide emergency demand.</p>
        </div>
        <button 
          onClick={() => setEmergencyMode(!emergencyMode)}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold uppercase tracking-widest text-xs transition-all duration-300 ${
            emergencyMode 
              ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] border border-red-400 animate-pulse' 
              : 'bg-white border border-surface-200 text-surface-700 hover:bg-surface-50 shadow-sm'
          }`}
        >
          <AlertOctagon size={16} />
          {emergencyMode ? 'SYSTEM SURGE ACTIVE' : 'Simulate Surge'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row">
        {/* Heatmap Radar Area */}
        <div className="flex-1 relative h-[450px] bg-slate-50 overflow-hidden group">
          
          {/* Map Layout */}
          <div className="absolute inset-0 z-0">
            <img 
               src="/dashboard_map.png" 
               alt="Map Background" 
               className="absolute inset-0 w-full h-full object-cover opacity-80 contrast-[1.1] grayscale-[0.5]" 
            />
            {/* Soft vignette edge blending into the white dashboard container */}
            <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(255,255,255,1)] pointer-events-none"></div>
          </div>
          
          {/* Ambient Soft Glows */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-300/30 blur-[100px] rounded-full z-0"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-300/30 blur-[100px] rounded-full z-0"></div>

          {/* Render Heatmap Nodes */}
          {zones.map((zone) => {
            const currentLoad = emergencyMode ? zone.surgeLoad : zone.baseLoad;
            
            // Logic to determine color class
            const isHigh = currentLoad >= 80;
            const isMedium = currentLoad >= 50 && currentLoad < 80;
            
            const colorClass = isHigh ? 'bg-red-500 text-red-500' : isMedium ? 'bg-amber-500 text-amber-500' : 'bg-green-500 text-green-500';
            const ringColor = isHigh ? 'border-red-400' : isMedium ? 'border-amber-400' : 'border-green-400';
            const shadowClass = isHigh ? 'shadow-[0_0_30px_rgba(239,68,68,0.7)]' : isMedium ? 'shadow-[0_0_20px_rgba(245,158,11,0.5)]' : 'shadow-[0_0_15px_rgba(34,197,94,0.4)]';

            return (
              <div key={zone.id} className="absolute transition-all duration-[1200ms] ease-in-out" style={{ top: zone.top, left: zone.left }}>
                <div className="relative flex items-center justify-center group/node">
                  
                  {/* Expanding Heat Ring */}
                  <div className={`absolute w-16 h-16 rounded-full opacity-30 animate-ping ${colorClass}`}></div>
                  <div className={`absolute w-12 h-12 rounded-full opacity-40 animate-pulse ${colorClass}`}></div>
                  
                  {/* Core Node Marker */}
                  <div className={`w-4 h-4 rounded-full relative z-10 flex items-center justify-center bg-current ${ringColor} ${shadowClass} transition-colors duration-1000`}>
                  </div>
                  
                  {/* Node Information Card (Light Theme) */}
                  <div className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white/95 backdrop-blur-md text-surface-900 text-[11px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-lg border border-surface-200 shadow-xl opacity-90 group-hover/node:opacity-100 group-hover/node:scale-105 group-hover/node:-translate-y-1 transition-all z-20">
                    <div className="flex items-center gap-2">
                      <span className="text-surface-600 font-extrabold">{zone.name}</span> 
                      <span className={`${isHigh ? 'text-red-500' : isMedium ? 'text-amber-500' : 'text-green-500'} font-black text-xs`}>{currentLoad}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Intelligence Actions Panel */}
        <div className="w-full lg:w-80 bg-surface-50 p-6 border-t lg:border-t-0 lg:border-l border-surface-200 flex flex-col gap-4">
          <h3 className="text-xs font-extrabold text-surface-500 uppercase tracking-widest mb-3 flex items-center gap-2"><Activity size={14}/> Dispatch Actions</h3>
          
          <button className="w-full bg-white border border-surface-200 p-4 rounded-xl flex items-center gap-4 hover:border-orange-300 hover:shadow-soft transition-all text-left group">
             <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center group-hover:-translate-y-1 transition-transform border border-orange-100">
               <Truck size={20} />
             </div>
             <div>
               <p className="font-bold text-surface-900 leading-tight">Ambulance Rerouting</p>
               <p className="text-xs font-medium text-surface-500 mt-0.5">Divert from red grid zones</p>
             </div>
          </button>

          <button className="w-full bg-white border border-surface-200 p-4 rounded-xl flex items-center gap-4 hover:border-blue-300 hover:shadow-soft transition-all text-left group">
             <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:-translate-y-1 transition-transform border border-blue-100">
               <Zap size={20} />
             </div>
             <div>
               <p className="font-bold text-surface-900 leading-tight">Load Balancing</p>
               <p className="text-xs font-medium text-surface-500 mt-0.5">Push surplus cases to BKC</p>
             </div>
          </button>

          <button className="w-full bg-white border border-surface-200 p-4 rounded-xl flex items-center gap-4 hover:border-green-300 hover:shadow-soft transition-all text-left group">
             <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center group-hover:-translate-y-1 transition-transform border border-green-100">
               <Users size={20} />
             </div>
             <div>
               <p className="font-bold text-surface-900 leading-tight">Resource Deployment</p>
               <p className="text-xs font-medium text-surface-500 mt-0.5">Scramble medical NGOs</p>
             </div>
          </button>
        </div>
      </div>
    </div>
  );
}
