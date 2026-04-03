import React from 'react';
import { ShieldAlert } from 'lucide-react';
import DisasterUpdateCard from '../components/DisasterUpdateCard';

export default function Alerts() {
  const updates = [
    { id: 1, title: 'Traffic Collision & HAZMAT Scenario', location: 'Western Express Highway, Goregaon', time: 'Just Now', type: 'Traffic Accident', severity: 'critical' },
    { id: 2, title: 'Massive Industrial Fire Reported', location: 'Sakinaka Industrial Belt', time: '12 mins ago', type: 'Fire Hazard', severity: 'high' },
    { id: 3, title: 'Critical Medical Emergency Tracking', location: 'Powai Residential Complex', time: '45 mins ago', type: 'Medical', severity: 'medium' },
    { id: 4, title: 'Building Structural Collapse', location: 'Kala Ghoda Heritage', time: '1 hour ago', type: 'Structural', severity: 'critical' },
    { id: 5, title: 'Active HAZMAT Chemical Spill', location: 'Eastern Freeway, Wadala', time: '2 hours ago', type: 'Hazmat', severity: 'high' },
    { id: 6, title: 'Public Disturbance & Unrest', location: 'CSMT Station Terminus', time: '4 hours ago', type: 'Mass Gathering', severity: 'medium' },
  ];

  return (
    <div className="animate-fade-in pb-12">
      <header className="mb-10 border-b border-surface-200 pb-6">
        <h2 className="text-3xl font-extrabold text-surface-900 mb-2 tracking-tight flex items-center gap-3">
          <div className="p-2 bg-red-50 text-red-500 rounded-xl shadow-inner inline-flex">
            <ShieldAlert size={28} />
          </div>
          Active Incident Alerts
        </h2>
        <p className="text-surface-500 font-medium mt-2">Live monitoring of critical events, localized disasters, and emerging threats. Data sources automatically update.</p>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {updates.map(update => (
          <DisasterUpdateCard 
            key={update.id}
            title={update.title}
            location={update.location}
            time={update.time}
            type={update.type}
            severity={update.severity}
          />
        ))}
      </div>
    </div>
  );
}
