import React from 'react';

export default function EmergencyCard({ title, value, icon: Icon, colorClass, iconBg }) {
  return (
    <div className={`card p-6 flex flex-col relative overflow-hidden group cursor-pointer border-l-4 border-transparent hover:border-brand-500`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`w-12 h-12 rounded-xl ${iconBg || 'bg-brand-50'} text-brand-600 flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform`}>
          <Icon size={24} className="group-hover:text-brand-500 transition-colors" />
        </div>
        <div className="text-right">
          <h3 className="text-surface-500 text-sm font-semibold uppercase tracking-wider mb-1">{title}</h3>
          <p className="text-3xl font-extrabold text-surface-900 tracking-tight">{value}</p>
        </div>
      </div>
      <div className="mt-2 text-sm text-surface-500 font-medium">
        <span className="text-brand-500 font-bold mr-1">+12%</span> from last week
      </div>
    </div>
  );
}
