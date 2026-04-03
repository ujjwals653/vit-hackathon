import React, { useState, useEffect } from 'react';
import EmergencyCard from '../components/EmergencyCard';
import HospitalTable from '../components/HospitalTable';
import Form from '../components/Form';
import ServiceShortcuts from '../components/ServiceShortcuts';
import Heatmap from '../components/Heatmap';
import { hospitals as initialHospitals } from '../../../shared/hospitals.js'; 
import { getAvailableEmergencyHospitals, getBestHospital, sortHospitals } from '../../../shared/logic.js';
import { Building2, Zap, Truck, Search, Activity, Radar } from 'lucide-react';

export default function Dashboard() {
  const [hospitals, setHospitals] = useState(initialHospitals);
  const [isSyncing, setIsSyncing] = useState(true);

  // Initial load simulation
  useEffect(() => {
    const timer = setTimeout(() => setIsSyncing(false), 1200);
    return () => clearTimeout(timer);
  }, []);
  
  const emergencyReady = getAvailableEmergencyHospitals(hospitals);
  const bestHospital = getBestHospital(hospitals);
  const displayHospitals = sortHospitals(hospitals, 'distance', true);

  const handleUpdate = (newData) => {
    setIsSyncing(true);
    // Simulate real-time network transaction
    setTimeout(() => {
      setHospitals(prev => {
        const existing = prev.find(h => h.name.toLowerCase() === newData.name.toLowerCase());
        if (existing) {
          return prev.map(h => h.id === existing.id ? { 
            ...h, 
            bedsAvailable: newData.bedsAvailable, 
            distance: newData.distance,
            isEmergencyReady: newData.bedsAvailable > 0
          } : h);
        } else {
          return [...prev, {
            id: Date.now(),
            name: newData.name,
            bedsAvailable: newData.bedsAvailable,
            distance: newData.distance,
            status: newData.bedsAvailable > 0 ? 'Operational' : 'At Capacity',
            type: 'Private',
            ambulances: 5,
            traumaLevel: 'Level 2',
            isEmergencyReady: newData.bedsAvailable > 0
          }];
        }
      });
      setIsSyncing(false);
    }, 1500);
  };

  return (
    <div className="animate-fade-in pb-10 relative">
      
      {/* Real-Time Fake Loading Overlay */}
      {isSyncing && (
        <div className="absolute inset-0 z-50 bg-white/60 backdrop-blur-[2px] rounded-3xl flex flex-col items-center justify-center min-h-[500px]">
           <div className="relative mb-6">
              <div className="absolute inset-0 w-20 h-20 rounded-full bg-brand-500/20 animate-ping"></div>
              <div className="w-20 h-20 rounded-full bg-white shadow-soft-lg flex items-center justify-center relative z-10 text-brand-500">
                 <Radar size={40} className="animate-spin" style={{ animationDuration: '3s' }} />
              </div>
           </div>
           <p className="text-xl font-extrabold text-surface-900 tracking-tight">Syncing Live Directory...</p>
           <p className="text-sm text-surface-500 font-bold uppercase tracking-widest mt-2">Computing optimal routing & beds</p>
        </div>
      )}

      {/* Top Header & Search Bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-extrabold text-surface-900 tracking-tight">Dashboard Overview</h2>
          <p className="text-surface-500 font-medium text-sm mt-0.5">Live monitoring and dispatch control</p>
        </div>
        <div className="relative w-full md:w-[400px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
          <input 
            type="text" 
            placeholder="Search hospitals, active units, or alerts..." 
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm shadow-sm"
          />
        </div>
      </header>
      
      {/* Horizontal Service Shortcuts */}
      <ServiceShortcuts />

      {/* City Command Heatmap */}
      <Heatmap />

      {/* Section 1: Quick Emergency Services */}
      <section className="mb-10">
        <h3 className="text-lg font-bold text-surface-900 mb-4 flex items-center gap-2">
          <Zap size={18} className="text-brand-500" /> 
          Quick Emergency Services
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <EmergencyCard 
            title="Total Network Facilities" 
            value={hospitals.length} 
            icon={Building2} 
            iconBg="bg-blue-100" 
          />
          <EmergencyCard 
            title="Intake Ready Centers" 
            value={emergencyReady.length} 
            icon={Zap} 
            iconBg="bg-brand-100" 
          />
          <EmergencyCard 
            title="Active Ambulance Fleet" 
            value={hospitals.reduce((acc, curr) => acc + curr.ambulances, 0)} 
            icon={Truck} 
            iconBg="bg-amber-100" 
          />
        </div>
      </section>

      {/* Section 2: Disaster Updates & Action Center */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-surface-900 flex items-center gap-2">
            <Activity size={18} className="text-red-500" /> 
            Facility Database & Live Fleet
          </h3>
          <span className="flex items-center gap-1.5 text-xs font-bold text-surface-500 uppercase tracking-widest">
            <span className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-400' : 'bg-green-500 animate-pulse'}`}></span> 
            {isSyncing ? 'Syncing...' : 'Live Sync'}
          </span>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Main Table for Updates and Status */}
          <div className="xl:col-span-2 h-[600px]">
            <HospitalTable hospitals={displayHospitals} bestHospitalId={bestHospital?.id} />
          </div>
          {/* Data Override Form pinned to the right */}
          <div className="h-[600px]">
            <Form onUpdateHospital={handleUpdate} />
          </div>
        </div>
      </section>
      
    </div>
  );
}
