import { MUMBAI_ZONES } from './geoUtils';

const INCIDENT_TYPES = ['flood', 'fire', 'heatwave', 'power_outage', 'building_collapse', 'air_quality'];
const DESCRIPTIONS = [
  'Water levels rising rapidly near residential area.',
  'Structure fire reported, evacuation in progress.',
  'Temperatures exceeding 42°C, heatstroke risk elevated.',
  'Grid failure affecting 3 blocks, backup power deployed.',
  'Partial collapse detected, search and rescue mobilized.',
  'AQI exceeds 350, hazardous breathing conditions.',
];

export function generateMockIncidents(count = 10) {
  return Array.from({ length: count }, (_, i) => {
    const zone = MUMBAI_ZONES[Math.floor(Math.random() * MUMBAI_ZONES.length)];
    const type = INCIDENT_TYPES[Math.floor(Math.random() * INCIDENT_TYPES.length)];
    return {
      id: `mock-${i}`,
      type,
      description: DESCRIPTIONS[INCIDENT_TYPES.indexOf(type)],
      zone_id: zone.id,
      zone_name: zone.name,
      latitude: zone.lat + (Math.random() - 0.5) * 0.03,
      longitude: zone.lng + (Math.random() - 0.5) * 0.03,
      status: ['pending', 'verified', 'resolved'][Math.floor(Math.random() * 3)],
      offline_synced: false,
      created_at: new Date(Date.now() - Math.random() * 3600000).toISOString(),
    };
  });
}

export function generateRiskHistory() {
  const levels = ['low', 'moderate', 'moderate', 'high', 'high', 'critical', 'high', 'moderate'];
  return levels.map((level, i) => ({
    time: `${i * 5}m ago`,
    score: { low: 1.2, moderate: 3.5, high: 6.8, critical: 9.2 }[level],
    level,
  }));
}
