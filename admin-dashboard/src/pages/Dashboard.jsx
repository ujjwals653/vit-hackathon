import React, { useState, useEffect, useCallback } from 'react';
import EmergencyCard from '../components/EmergencyCard';
import HospitalTable from '../components/HospitalTable';
import Form from '../components/Form';
import ServiceShortcuts from '../components/ServiceShortcuts';
import CityMap from '../components/map/CityMap';
import RiskChart from '../components/dashboard/RiskChart';
import { hospitals as initialHospitals } from '../../../shared/hospitals.js';
import { getAvailableEmergencyHospitals, getBestHospital, sortHospitals } from '../../../shared/logic.js';
import { generateMockIncidents } from '../lib/simulateData';
import { Building2, Zap, Truck, Search, Activity, Radar, AlertTriangle, Map, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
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
  const [hospitals, setHospitals] = useState(initialHospitals);
  const [isSyncing, setIsSyncing] = useState(true);
  const [verifiedCommunityIncidents, setVerifiedCommunityIncidents] = useState([]);

  // Real data state vs Demo data
  const baseIncidents = isDemoMode ? generateMockIncidents(12) : incidents;
  const displayIncidents = [...baseIncidents, ...verifiedCommunityIncidents];
  const displayAlerts = isDemoMode ? generateMockIncidents(8) : alerts; // using incidents as fake alerts

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [pickedLocation, setPickedLocation] = useState(null);
  const [mapPickMode, setMapPickMode] = useState(false);

  const clearPickedLocation = useCallback(() => setPickedLocation(null), []);

  // Initial load simulation & Verified Reports fetch
  useEffect(() => {
    const timer = setTimeout(() => setIsSyncing(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchVerified = async () => {
      const { data } = await supabase.from('reports').select('*').eq('status', 'verified');
      if (data) setVerifiedReports(data);
    };
    fetchVerified();

    const ch = supabase.channel('dashboard-verified-reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => {
        void fetchVerified();
      })
      .subscribe();

    return () => { supabase.removeChannel(ch); };
  }, []);

  const emergencyReady = getAvailableEmergencyHospitals(hospitals);
  const bestHospital = getBestHospital(hospitals);
  const displayHospitals = sortHospitals(hospitals, 'distance', true);

  const handleRiskBump = async () => {
    // 1. We mock getting the first zone for hackathon purposes
    const { data: zones } = await supabase.from('zones').select('id').limit(1);

    if (!zones || zones.length === 0) {
      console.warn("No zones exist yet! Please add a zone first or ignore if just UI testing.");
      // Just making a local mock trigger if no DB is connected
      const mockPayload = {
        title: "Hackathon Mock Alert",
        message: "Manually triggered from Dashboard button (No Supabase DB connected)"
      };
      // Dispatch custom event to App.jsx if needed, or rely on App.jsx failing gracefully
      return;
    }

    const zoneId = zones[0].id;

    // 2. Insert mock high risk snapshot
    const { data: snapshot, error: snapErr } = await supabase.from('risk_snapshots').insert([{
      zone_id: zoneId,
      level: 'high',
      score: 85,
      trigger_reason: 'Admin Manual Override',
      incident_count: 5
    }]).select().single();

    if (snapErr) {
      console.error(snapErr);
      return;
    }

    // 3. Insert mock alert (since we skipped Edge Function for hackathon)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 2); // 2 hours from now

    await supabase.from('alerts').insert([{
      zone_id: zoneId,
      risk_snapshot_id: snapshot.id,
      title: "HIGH RISK WARNING - Admin Override",
      message: "This is a manually triggered emergency alert for demo purposes.",
      severity: "high",
      expires_at: expiresAt.toISOString()
    }]);

    // The realtime subscription in App.jsx will catch this and display the toast
  };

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
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <button
            onClick={handleRiskBump}
            className="w-full sm:w-auto flex items-center gap-2 bg-red-100 text-red-700 border border-red-200 hover:bg-red-200 px-4 py-2.5 rounded-xl font-bold font-sm transition shadow-sm"
          >
            <AlertTriangle size={18} />
            System Hack: Trigger Risk Bump
          </button>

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

      {/* Horizontal Service Shortcuts */}
      <ServiceShortcuts />

      {/* Live Map + Risk Chart */}
      <section className="mb-8">
        <h3 className="text-lg font-bold text-surface-900 mb-4 flex items-center gap-2">
          <Map size={18} className="text-brand-500" />
          Live City Command Map
        </h3>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 h-[420px]">
          <div className="relative h-full min-h-[320px] xl:col-span-2">
            <CityMap
              incidents={[...mockIncidents, ...verifiedReports]}
              pickMode={mapPickMode}
              onPickLocation={(lat, lng) => {
                setPickedLocation({ lat, lng });
                setMapPickMode(false);
              }}
              pickHighlight={pickedLocation}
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
          <div className="h-full">
            <RiskChart />
          </div>
        </div>
      </section>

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
