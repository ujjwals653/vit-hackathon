import React from 'react';
import { AlertCircle, AlertTriangle, Info, Bell, ShieldCheck } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { generateMockIncidents } from '../../lib/simulateData';

const getSeverityIcon = (severity) => {
  switch (severity?.toUpperCase()) {
    case 'CRITICAL': return <AlertCircle className="text-red-500" size={18} />;
    case 'HIGH': return <AlertTriangle className="text-orange-500" size={18} />;
    case 'MEDIUM': return <Info className="text-brand-500" size={18} />;
    default: return <Info className="text-blue-500" size={18} />;
  }
};

const getSeverityColor = (severity) => {
  switch (severity?.toUpperCase()) {
    case 'CRITICAL': return 'bg-red-50 border-red-100';
    case 'HIGH': return 'bg-orange-50 border-orange-100';
    case 'MEDIUM': return 'bg-brand-50 border-brand-100';
    default: return 'bg-blue-50 border-blue-100';
  }
};

export default function AlertFeed({ alerts = [], onAlertClick }) {
  const { isDemoMode } = useDemo();
  
  // Use demo data if active and no real alerts, or fake it entirely for layout purposes
  const displayAlerts = isDemoMode && alerts.length === 0 ? generateMockIncidents().slice(0, 8) : alerts;

  return (
    <div className="card flex flex-col h-full bg-white rounded-2xl border border-surface-200 shadow-sm overflow-hidden text-surface-900">
      <div className="p-4 border-b border-surface-200 flex items-center justify-between bg-surface-50">
        <h3 className="font-bold text-surface-800 flex items-center gap-2">
          <Bell size={18} className="text-brand-500" />
          Live Alert Feed
        </h3>
        <span className="text-xs font-semibold bg-surface-200 text-surface-600 px-2 py-1 rounded-full">
          {displayAlerts.length} Updates
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {displayAlerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-surface-400 p-8 text-center">
            <ShieldCheck size={48} className="mb-4 opacity-50" />
            <p className="font-medium">All clear</p>
            <p className="text-sm">No recent alerts or incidents reported.</p>
          </div>
        ) : (
          displayAlerts.map((alert, idx) => (
             <div 
              key={alert.id || idx}
              onClick={() => onAlertClick?.(alert)}
              className={`p-3 rounded-xl border flex gap-3 items-start transition-all hover:shadow-md hover:border-brand-300 animate-slide-in cursor-pointer active:scale-[0.98]`}
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className={`p-2 rounded-lg ${getSeverityColor(alert.severity)} shrink-0`}>
                {getSeverityIcon(alert.severity)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-surface-800 text-sm capitalize">{alert.type?.replace('_', ' ')}</span>
                  <span className="text-[10px] font-bold text-surface-400 uppercase tracking-wider">
                    {new Date(alert.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
                <p className="text-xs text-surface-600 mt-1 leading-snug">{alert.description || alert.message || 'Incident reported.'}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
