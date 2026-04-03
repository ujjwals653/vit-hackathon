import React from 'react';

export default function NavItem({ nav, isActive, onClick }) {
  const Icon = nav.icon;
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 font-semibold ${
        isActive 
          ? 'bg-brand-500 text-white shadow-soft shadow-brand-500/30' 
          : 'text-surface-500 hover:bg-surface-100 hover:text-surface-800'
      }`}
    >
      <Icon size={20} className={isActive ? "text-white" : "text-surface-400"} />
      {nav.label}
    </button>
  );
}
