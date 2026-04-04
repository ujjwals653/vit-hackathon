import React from 'react';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, 
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  BarChart, Bar
} from 'recharts';
import { useDemo } from '../../context/DemoContext';
import { MOCK_CHART_DATA } from '../../lib/simulateData';

export default function ChartsGroup() {
  const { isDemoMode } = useDemo();
  
  // Real data parsing would go here, currently mimicking with demo or placeholder
  const incidentData = isDemoMode ? MOCK_CHART_DATA.incidentTypes : MOCK_CHART_DATA.incidentTypes;
  const trendData = isDemoMode ? MOCK_CHART_DATA.trendData : MOCK_CHART_DATA.trendData;
  const riskData = isDemoMode ? MOCK_CHART_DATA.riskDistribution : MOCK_CHART_DATA.riskDistribution;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-surface-200 shadow-lg rounded-xl">
          <p className="font-bold text-surface-800 text-sm mb-1">{label || payload[0].name}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 text-xs text-surface-600">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
              <span className="capitalize">{entry.name}:</span>
              <span className="font-bold">{entry.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
      {/* Donut Chart - Incident Types */}
      <div className="card p-5 bg-white rounded-2xl border border-surface-200 shadow-sm relative">
        <h4 className="text-sm font-bold text-surface-600 mb-4">Incident Distribution</h4>
        <div className="relative w-full h-64 min-h-[1px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={incidentData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {incidentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Area Chart - Trend */}
      <div className="card p-5 bg-white rounded-2xl border border-surface-200 shadow-sm relative">
        <h4 className="text-sm font-bold text-surface-600 mb-4">Weekly Incident Trend</h4>
        <div className="relative w-full h-64 min-h-[1px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIncidents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="incidents" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorIncidents)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar Chart - Risk Distribution */}
      <div className="card p-5 bg-white rounded-2xl border border-surface-200 shadow-sm relative">
        <h4 className="text-sm font-bold text-surface-600 mb-4">Critical Risk Zones</h4>
        <div className="relative w-full h-64 min-h-[1px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={riskData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
              <Bar dataKey="level" fill="#ef4444" radius={[4, 4, 0, 0]} name="Risk Level" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
