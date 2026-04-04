export const generateMockIncidents = () => {
  const types = ['fire', 'flood', 'medical', 'structural', 'hazard'];
  return Array.from({ length: 15 }).map((_, i) => ({
    id: `mock-${i}`,
    type: types[Math.floor(Math.random() * types.length)],
    description: `Simulated ${types[Math.floor(Math.random() * types.length)]} incident reported in zone.`,
    severity: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'][Math.floor(Math.random() * 4)],
    status: Math.random() > 0.8 ? 'resolved' : 'active',
    latitude: 19.076 + (Math.random() - 0.5) * 0.1,
    longitude: 72.8777 + (Math.random() - 0.5) * 0.1,
    created_at: new Date(Date.now() - Math.random() * 86400000).toISOString(),
  }));
};

export const generateMockSparkline = (points = 10) => {
  let value = 50;
  return Array.from({ length: points }).map((_, i) => {
    value = value + (Math.random() - 0.5) * 20;
    value = Math.max(0, Math.min(100, value));
    return { name: `T-${10-i}`, value };
  });
};

export const MOCK_CHART_DATA = {
  incidentTypes: [
    { name: 'Fire', value: 400, color: '#ef4444' },
    { name: 'Flood', value: 300, color: '#06b6d4' },
    { name: 'Medical', value: 300, color: '#22c55e' },
    { name: 'Hazard', value: 200, color: '#f97316' },
  ],
  trendData: Array.from({ length: 7 }).map((_, i) => ({
    name: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    incidents: Math.floor(Math.random() * 50) + 10,
  })),
  riskDistribution: [
    { name: 'Andheri', level: 85 },
    { name: 'Bandra', level: 45 },
    { name: 'Colaba', level: 65 },
    { name: 'Kurla', level: 90 },
    { name: 'Dadar', level: 55 },
  ]
};
