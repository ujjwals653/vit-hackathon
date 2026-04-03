import React from 'react';
import { MapPin, Clock } from 'lucide-react';

export default function DisasterUpdateCard({ title, location, time, type, severity }) {
  // Determine dynamic classes based on severity
  const markerPulseClass = severity === 'critical' ? 'bg-red-400' : severity === 'high' ? 'bg-orange-400' : 'bg-brand-400';
  const markerDotClass = severity === 'critical' ? 'bg-red-600' : severity === 'high' ? 'bg-orange-600' : 'bg-brand-600';
  const badgeClass = severity === 'critical' 
    ? 'bg-red-500 text-white' 
    : severity === 'high' 
      ? 'bg-orange-500 text-white' 
      : 'bg-white text-surface-700 font-bold border border-surface-200';

  return (
    <div className="card overflow-hidden group cursor-pointer border border-surface-200 hover:border-brand-300 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-soft-lg flex flex-col bg-white">
      {/* Map Placeholder */}
      <div className="h-44 w-full bg-surface-100 relative overflow-hidden flex-shrink-0 border-b border-surface-200">
        {/* Generated Map Imagery */}
        <img src="/dashboard_map.png" alt="Static Map Tracking Layout" className="absolute inset-0 w-full h-full object-cover opacity-90 contrast-125 saturate-[0.8]" />

        {/* Animated Ping Marker */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative flex items-center justify-center">
             <div className={`absolute w-14 h-14 rounded-full animate-ping opacity-60 ${markerPulseClass}`}></div>
             <div className={`relative w-4 h-4 rounded-full border-2 border-white shadow-md ${markerDotClass}`}></div>
          </div>
        </div>

        {/* Type Badge */}
        <div className="absolute top-3 right-3">
           <span className={`px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-md shadow-sm ${badgeClass}`}>
             {type}
           </span>
        </div>
      </div>

      {/* Text Details Area */}
      <div className="p-5 flex flex-col flex-1 bg-white relative z-10">
        <h3 className="text-lg font-bold text-surface-900 mb-4 group-hover:text-brand-600 transition-colors leading-tight">
          {title}
        </h3>
        
        <div className="space-y-2.5 mt-auto">
          <p className="text-sm text-surface-600 font-semibold flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-md bg-surface-100 flex items-center justify-center shrink-0 group-hover:bg-brand-50 transition-colors">
               <MapPin size={14} className="text-brand-500" />
            </span>
            <span className="truncate">{location}</span>
          </p>
          <p className="text-sm text-surface-600 font-semibold flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-md bg-surface-100 flex items-center justify-center shrink-0 group-hover:bg-brand-50 transition-colors">
               <Clock size={14} className="text-brand-500" />
            </span>
            <span>{time}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
