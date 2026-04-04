import React, { useState, useEffect, useCallback } from 'react';
import CityMap from '../components/map/CityMap';
import StatCard from '../components/dashboard/StatCard';
import AlertFeed from '../components/dashboard/AlertFeed';
import ChartsGroup from '../components/dashboard/ChartsGroup';
import { generateMockIncidents, generateMockSparkline } from '../lib/simulateData';
import { Activity, ShieldAlert, Users, CheckCircle, Search, AlertTriangle, Plus } from 'lucide-react';
import { fetchApi } from '../lib/api';
import IncidentReportModal from '../components/incidents/IncidentReportModal';
import { useDemo } from '../context/DemoContext';
import { MUMBAI_ZONES } from '../lib/geoUtils';

const COMMUNITY_FEED_STORAGE_KEY = 'demo_verified_community_reports';

function loadVerifiedCommunityReports() {
  try {
    const raw = localStorage.getItem(COMMUNITY_FEED_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) || [];
  } catch {
    return [];
  }
}

export default function Dashboard() {
  const { isDemoMode } = useDemo();
  
  // States
  const [incidents, setIncidents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [isSyncing, setIsSyncing] = useState(true);
  const [verifiedCommunityIncidents, setVerifiedCommunityIncidents] = useState([]);
  
  // Real data state vs Demo data
  const baseIncidents = isDemoMode ? generateMockIncidents(12) : incidents;
  const displayIncidents = [...baseIncidents, ...verifiedCommunityIncidents];
  const displayAlerts = isDemoMode ? generateMockIncidents(8) : alerts; // using incidents as fake alerts
  
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [pickedLocation, setPickedLocation] = useState(null);
  const [mapPickMode, setMapPickMode] = useState(false);
  const [flyToPoint, setFlyToPoint] = useState(null);

  const clearPickedLocation = useCallback(() => setPickedLocation(null), []);

  const handleAlertClick = useCallback((alert) => {
    // Try direct coordinates first (demo/mock incidents have these)
    const lat = alert.latitude ?? alert.location?.coordinates?.[1];
    const lng = alert.longitude ?? alert.location?.coordinates?.[0];
    if (lat != null && lng != null) {
      setFlyToPoint({ lat, lng, zoom: 15 });
      return;
    }
    // Fall back to zone lookup by zone_id or zone name
    const zoneName = alert.zone || alert.zones?.name || alert.location_name;
    const zone = MUMBAI_ZONES.find(
      (z) => z.id === alert.zone_id || z.name === zoneName
    );
    if (zone) setFlyToPoint({ lat: zone.lat, lng: zone.lng, zoom: 14 });
  }, []);

  // Fetch real data from FastAPI
  const fetchData = async () => {
    setIsSyncing(true);
    try {
      if (!isDemoMode) {
        const incidentData = await fetchApi('/incidents');
        const alertData = await fetchApi('/alerts');
        if (incidentData) setIncidents(incidentData);
        if (alertData) setAlerts(alertData);
      }
    } catch (e) {
      console.error('API Error:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchData();
    setVerifiedCommunityIncidents(loadVerifiedCommunityReports());

    const handleStorage = () => {
      setVerifiedCommunityIncidents(loadVerifiedCommunityReports());
    };
    const handleCustomEvent = () => {
      setVerifiedCommunityIncidents(loadVerifiedCommunityReports());
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('community-report-verified', handleCustomEvent);

    // 30-second polling fallback
    const interval = setInterval(fetchData, 30000);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('community-report-verified', handleCustomEvent);
      clearInterval(interval);
    };
  }, [isDemoMode]);

  // Sparkline Memo
  const sparklines = React.useMemo(() => ({
    active: generateMockSparkline(10),
    zones: generateMockSparkline(10),
    reports: generateMockSparkline(10),
    resolved: generateMockSparkline(10),
  }), [isDemoMode]);

  return (
    <div className="animate-fade-in pb-10 relative">
      {/* Top Header & Search Bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-extrabold text-surface-900 tracking-tight">System Overview</h2>
          <p className="text-surface-500 font-medium text-sm mt-0.5">Live monitoring and dispatch control</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
            <input 
              type="text" 
              placeholder="Search active units..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm shadow-sm"
            />
          </div>
        </div>
      </header>

      {/* Row 1: KPI Cards (4 Across) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Active Incidents" 
          value={displayIncidents.length} 
          subtitle="Real-time count"
          icon={Activity}
          color="#ef4444"
          sparklineData={sparklines.active}
        />
        <StatCard 
          title="Risk Zones" 
          value={Math.max(1, Math.floor(displayIncidents.length / 3))} 
          subtitle="Detected critical areas"
          icon={ShieldAlert}
          color="#f97316"
          sparklineData={sparklines.zones}
        />
        <StatCard 
          title="Community Reports" 
          value={displayIncidents.length * 4 + 12} 
          subtitle="Last 24 hours"
          icon={Users}
          color="#06b6d4"
          sparklineData={sparklines.reports}
        />
        <StatCard 
          title="Incidents Resolved" 
          value={84} 
          subtitle="Today"
          icon={CheckCircle}
          color="#22c55e"
          sparklineData={sparklines.resolved}
        />
      </div>

      {/* Row 2: Map (60%) + Alert Feed (40%) */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 mb-8 h-[500px]">
        <div className="xl:col-span-3 h-full relative min-h-0 rounded-2xl border border-surface-200 overflow-hidden shadow-sm">
          <CityMap
            incidents={displayIncidents}
            pickMode={mapPickMode}
            onPickLocation={(lat, lng) => {
              setPickedLocation({ lat, lng });
              setMapPickMode(false);
            }}
            pickHighlight={pickedLocation}
            flyToPoint={flyToPoint}
          />
          <button
            type="button"
            onClick={() => setReportModalOpen(true)}
            className="absolute bottom-4 right-4 z-[30] flex items-center gap-2 rounded-2xl bg-brand-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-orange-glow transition hover:bg-brand-600 active:scale-[0.98]"
          >
            <Plus size={20} strokeWidth={2.5} />
            + Report Incident
          </button>
        </div>
        <div className="xl:col-span-2 h-full min-h-0">
          <AlertFeed alerts={displayAlerts} onAlertClick={handleAlertClick} />
        </div>
      </div>

      {/* Row 3: Charts row (3 columns) */}
      <ChartsGroup />

      <IncidentReportModal
        open={reportModalOpen}
        onClose={() => {
          setReportModalOpen(false);
          setMapPickMode(false);
          setPickedLocation(null);
        }}
        pickedLocation={pickedLocation}
        onClearPickedLocation={clearPickedLocation}
        mapPickMode={mapPickMode}
        onRequestMapPick={() => setMapPickMode(true)}
      />
    </div>
  );
}
