import React, { useState } from 'react';
import { Save, Ambulance, Bed } from 'lucide-react';

export default function UpdateCard({ hospital, onUpdate }) {
  const [beds, setBeds] = useState(hospital.bedsAvailable);

  const handleSave = () => {
    onUpdate(hospital.id, parseInt(beds));
  };

  return (
    <div className="p-5 rounded-xl bg-white border border-surface-200 hover:border-brand-300 hover:shadow-soft transition-all flex flex-col sm:flex-row items-center justify-between gap-4 group">
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <h4 className="font-bold text-surface-900 text-lg">{hospital.name}</h4>
          {hospital.isEmergencyReady ? (
             <span className="px-2.5 py-1 rounded-md text-[10px] uppercase font-bold bg-green-100 text-green-700 shadow-sm border border-green-200">Ready for Intake</span>
          ) : (
             <span className="px-2.5 py-1 rounded-md text-[10px] uppercase font-bold bg-red-100 text-red-700 shadow-sm border border-red-200">At Capacity</span>
          )}
        </div>
        <p className="text-xs text-surface-500 font-medium flex items-center gap-3">
          <span className="bg-surface-100 px-2 py-1 rounded-md text-surface-700 border border-surface-200">{hospital.type}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-surface-300"></span>
          <span className="text-surface-600 font-semibold">{hospital.traumaLevel}</span>
        </p>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="text-center px-5 border-r border-surface-200 hidden md:block">
          <p className="text-[10px] text-surface-400 font-bold uppercase tracking-wider mb-1 flex items-center justify-center"><Ambulance size={14} className="mr-1.5 text-surface-500"/> Fleet</p>
          <p className="font-extrabold text-surface-800 text-xl">{hospital.ambulances}</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="w-20">
            <p className="text-[10px] text-surface-400 font-bold uppercase tracking-wider mb-1 flex items-center justify-center"><Bed size={14} className="mr-1.5 text-surface-500"/> Beds</p>
            <input 
              type="number" 
              value={beds} 
              onChange={e => setBeds(e.target.value)}
              className="w-full bg-surface-50 border border-surface-300 rounded-lg px-2 py-2 text-center text-base font-bold text-brand-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all shadow-inner" 
            />
          </div>
          <button 
            onClick={handleSave} 
            className="mt-5 p-2.5 rounded-xl bg-surface-100 text-surface-500 hover:bg-brand-500 hover:text-white hover:shadow-orange-glow transition-all transform hover:scale-105 border border-surface-200 hover:border-transparent"
            title="Save Updates"
          >
            <Save size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
