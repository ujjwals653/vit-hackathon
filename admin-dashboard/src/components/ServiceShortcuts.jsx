import React from 'react';
import { Shield, Ambulance, Waves, AlertTriangle, Flame, MountainSnow } from 'lucide-react';

export default function ServiceShortcuts() {
  const services = [
    { label: 'Police', icon: Shield, color: 'bg-blue-100 text-blue-600 hover:bg-blue-500 hover:text-white', shadow: 'hover:shadow-blue-500/30' },
    { label: 'Ambulance', icon: Ambulance, color: 'bg-green-100 text-green-600 hover:bg-green-500 hover:text-white', shadow: 'hover:shadow-green-500/30' },
    { label: 'Tsunami', icon: Waves, color: 'bg-cyan-100 text-cyan-600 hover:bg-cyan-500 hover:text-white', shadow: 'hover:shadow-cyan-500/30' },
    { label: 'Emergency', icon: AlertTriangle, color: 'bg-red-100 text-red-600 hover:bg-red-500 hover:text-white', shadow: 'hover:shadow-red-500/30' },
    { label: 'Fire', icon: Flame, color: 'bg-orange-100 text-orange-600 hover:bg-orange-500 hover:text-white', shadow: 'hover:shadow-orange-500/30' },
    { label: 'Earthquake', icon: MountainSnow, color: 'bg-amber-100 text-amber-700 hover:bg-amber-500 hover:text-white', shadow: 'hover:shadow-amber-500/30' },
  ];

  return (
    <div className="w-full overflow-x-auto pb-4 custom-scrollbar mb-8">
      <div className="flex gap-8 min-w-max px-2 py-4">
        {services.map((svc, index) => {
          const Icon = svc.icon;
          return (
            <div key={index} className="flex flex-col items-center gap-3 group cursor-pointer w-[88px]">
              <div className={`w-[72px] h-[72px] rounded-full flex items-center justify-center transition-all duration-300 transform group-hover:-translate-y-2 group-hover:shadow-[0_10px_20px_-10px_rgba(0,0,0,0.5)] ${svc.color} ${svc.shadow}`}>
                <Icon size={32} />
              </div>
              <span className="text-sm font-extrabold text-surface-600 group-hover:text-surface-900 transition-colors tracking-tight">{svc.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
