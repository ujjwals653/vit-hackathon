import React, { useState, useEffect, useCallback, useMemo } from 'react';
import StatCard from '../components/dashboard/StatCard';
import AlertFeed from '../components/dashboard/AlertFeed';
import ChartsGroup from '../components/dashboard/ChartsGroup';
import CityMap from '../components/map/CityMap';
import { generateMockIncidents, generateMockSparkline } from '../lib/simulateData';
import { Activity, ShieldAlert, Users, CheckCircle2, Search, Map } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useDemo } from '../context/DemoContext';
import { useRealtime } from '../hooks/useRealtime';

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
  const { alerts } = useRealtime();
  
  const [verifiedReports, setVerifiedReports] = useState([]);
  const [verifiedCommunityIncidents, setVerifiedCommunityIncidents] = useState([]);

  // Mock vs real baseline 
  const baseIncidents = useMemo(() => generateMockIncidents(12), []);
  const displayIncidents = [...baseIncidents, ...verifiedReports, ...verifiedCommunityIncidents];

  useEffect(() => {
    const fetchVerified = async () => {
      const { data } = await supabase.from('reports').select('*').eq('status', 'verified');
      if (data) setVerifiedReports(data);
    };
    void fetchVerified();

    const ch = supabase.channel('dashboard-verified-reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => {
        void fetchVerified();
      })
      .subscribe();

    return () => { supabase.removeChannel(ch); };
  }, []);

  useEffect(() => {
    setVerifiedCommunityIncidents(loadVerifiedCommunityReports());
    const handleStorage = () => setVerifiedCommunityIncidents(loadVerifiedCommunityReports());
    const handleCustomEvent = () => setVerifiedCommunityIncidents(loadVerifiedCommunityReports());
    window.addEventListener('storage', handleStorage);
    window.addEventListener('community-report-verified', handleCustomEvent);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('community-report-verified', handleCustomEvent);
    };
  }, []);

  const sparklines = useMemo(() => ({
    active: generateMockSparkline(10),
    zones: generateMockSparkline(10),
    reports: generateMockSparkline(10),
    resolved: generateMockSparkline(10),
  }), []);

  return (
    <div className="animate-fade-in pb-10">
      {/* Top Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-extrabold text-surface-900 tracking-tight">System Overview</h2>
          <p className="text-surface-500 font-medium text-sm mt-0.5">Live monitoring and dispatch control</p>
        </div>
        <div className="relative w-full md:w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
          <input
            type="text"
            placeholder="Search active units..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm shadow-sm"
          />
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Active Incidents" value={displayIncidents.length} subtitle="Live from sensors" icon={Activity} color="#ef4444" sparklineData={sparklines.active} />
        <StatCard title="Risk Zones" value="1" subtitle="Elevated threat level" icon={ShieldAlert} color="#f97316" sparklineData={sparklines.zones} />
        <StatCard title="Community Reports" value={28 + verifiedReports.length + verifiedCommunityIncidents.length} subtitle="Last 24 hours" icon={Users} color="#0ea5e9" sparklineData={sparklines.reports} />
        <StatCard title="Incidents Resolved" value="84" subtitle="Today" icon={CheckCircle2} color="#22c55e" sparklineData={sparklines.resolved} />
      </div>

      {/* Map & Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="relative h-[420px] xl:col-span-2 shadow-sm rounded-2xl overflow-hidden border border-surface-200">
          <CityMap incidents={displayIncidents} />
        </div>
        <div className="h-[420px] xl:h-auto">
          <AlertFeed alerts={alerts} />
        </div>
      </div>

      {/* Analytics Charts */}
      <ChartsGroup />
    </div>
  );
}
