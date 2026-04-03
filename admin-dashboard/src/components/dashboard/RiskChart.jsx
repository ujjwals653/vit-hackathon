import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { generateRiskHistory } from '../../lib/simulateData';
import { TrendingUp } from 'lucide-react';

const riskData = generateRiskHistory();

const RISK_COLORS_MAP = {
  low: '#22c55e',
  moderate: '#f59e0b',
  high: '#ef4444',
  critical: '#7c3aed',
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { level, score } = payload[0].payload;
    return (
      <div className="bg-white border border-surface-200 rounded-xl shadow-soft-lg p-3 text-xs">
        <p className="font-bold text-surface-900" style={{ color: RISK_COLORS_MAP[level] }}>
          {level.toUpperCase()}
        </p>
        <p className="text-surface-500">Score: {score}</p>
      </div>
    );
  }
  return null;
};

export default function RiskChart() {
  return (
    <div className="bg-white border border-surface-200 rounded-2xl p-6 shadow-sm h-full">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={18} className="text-brand-500" />
        <h3 className="font-extrabold text-surface-900 text-sm">Risk Score Timeline</h3>
        <span className="ml-auto text-xs font-bold text-surface-400 uppercase tracking-widest">Last 35 min</span>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={riskData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
          <defs>
            <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94a3b8' }} />
          <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="score"
            stroke="#f97316"
            strokeWidth={2.5}
            fill="url(#riskGrad)"
            dot={{ r: 4, fill: '#f97316', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
