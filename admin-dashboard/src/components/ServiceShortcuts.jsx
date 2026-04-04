import React from 'react';
import { Waves, Flame, ZapOff, Building2, Sun, Wind } from 'lucide-react';

export default function ServiceShortcuts() {
  const services = [
    { label: 'Flood / Waterlogging', icon: Waves, color: 'bg-cyan-100 text-cyan-600 hover:bg-cyan-500 hover:text-white', shadow: 'hover:shadow-cyan-500/30' },
    { label: 'Fire', icon: Flame, color: 'bg-orange-100 text-orange-600 hover:bg-orange-500 hover:text-white', shadow: 'hover:shadow-orange-500/30' },
    { label: 'Power Outage', icon: ZapOff, color: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-500 hover:text-white', shadow: 'hover:shadow-yellow-500/30' },
    { label: 'Building Collapse', icon: Building2, color: 'bg-stone-100 text-stone-600 hover:bg-stone-500 hover:text-white', shadow: 'hover:shadow-stone-500/30' },
    { label: 'Heatwave', icon: Sun, color: 'bg-red-100 text-red-600 hover:bg-red-500 hover:text-white', shadow: 'hover:shadow-red-500/30' },
    { label: 'Air Quality Hazard', icon: Wind, color: 'bg-zinc-100 text-zinc-600 hover:bg-zinc-500 hover:text-white', shadow: 'hover:shadow-zinc-500/30' },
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
              <span className="text-sm font-extrabold text-surface-600 group-hover:text-surface-900 transition-colors tracking-tight text-center">{svc.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
