import React from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

export default function StatCard({ title, value, subtitle, icon: Icon, color, sparklineData }) {
  return (
    <div className="card p-5 flex flex-col justify-between relative overflow-hidden group">
      <div className="flex justify-between items-start mb-2 relative z-10">
        <div>
          <p className="text-surface-500 text-sm font-medium">{title}</p>
          <h3 className="text-3xl font-extrabold text-surface-800 mt-1">{value}</h3>
          {subtitle && <p className="text-xs text-surface-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-xl bg-opacity-10 backdrop-blur-md transition-transform duration-300 group-hover:scale-110`} style={{ backgroundColor: `${color}1A`, color: color }}>
          <Icon size={24} />
        </div>
      </div>
      
      {sparklineData && (
        <div className="h-12 w-full mt-2 -ml-2 -mb-2 relative z-0 min-h-[1px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparklineData}>
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={color} 
                strokeWidth={2} 
                dot={false} 
                isAnimationActive={true}
                animationDuration={800}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
