// Mumbai zones with approximate coordinates for demo
export const MUMBAI_ZONES = [
  { id: 'zone-1', name: 'South Mumbai', lat: 18.9220, lng: 72.8347, risk: 'high', incidents: 4 },
  { id: 'zone-2', name: 'Dharavi', lat: 19.0400, lng: 72.8550, risk: 'critical', incidents: 7 },
  { id: 'zone-3', name: 'Bandra', lat: 19.0596, lng: 72.8295, risk: 'moderate', incidents: 2 },
  { id: 'zone-4', name: 'Andheri', lat: 19.1136, lng: 72.8697, risk: 'low', incidents: 1 },
  { id: 'zone-5', name: 'Borivali', lat: 19.2307, lng: 72.8567, risk: 'moderate', incidents: 3 },
];

export const RISK_COLORS = {
  low: '#22c55e',
  moderate: '#f59e0b',
  high: '#ef4444',
  critical: '#7c3aed',
};

export function getRiskColor(level) {
  return RISK_COLORS[level] || RISK_COLORS.low;
}

export function getIncidentIcon(type) {
  const icons = {
    flood: '🌊',
    fire: '🔥',
    heatwave: '🌡️',
    power_outage: '⚡',
    building_collapse: '🏚️',
    air_quality: '💨',
  };
  return icons[type] || '⚠️';
}

export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
