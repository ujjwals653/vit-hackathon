import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function NavItem({ nav }) {
  const location = useLocation();
  const isActive = location.pathname === nav.path;

  return (
    <Link 
      to={nav.path}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
        isActive 
          ? 'bg-brand-50 shadow-sm text-brand-600 font-extrabold' 
          : 'text-surface-500 hover:bg-surface-50 hover:text-surface-900 font-semibold'
      }`}
    >
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-500 rounded-r-full shadow-orange-glow"></div>
      )}
      <nav.icon 
        size={20} 
        className={`transition-colors ${isActive ? 'text-brand-500' : 'text-surface-400 group-hover:text-surface-600'}`} 
      />
      <span className="text-sm tracking-tight">{nav.label}</span>
    </Link>
  );
}
