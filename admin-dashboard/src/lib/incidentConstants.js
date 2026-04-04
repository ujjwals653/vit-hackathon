export const INCIDENT_TYPES = [
  { id: 'flood', label: 'Flood / Waterlogging', emoji: '🌊' },
  { id: 'fire', label: 'Fire', emoji: '🔥' },
  { id: 'power_outage', label: 'Power Outage', emoji: '🔌' },
  { id: 'building_collapse', label: 'Building Collapse', emoji: '🏢' },
  { id: 'heatwave', label: 'Heatwave', emoji: '☀️' },
  { id: 'air_quality', label: 'Air Quality Hazard', emoji: '🌫️' },
  { id: 'other', label: 'Other', emoji: '🆘' },
];

export const SEVERITY_LEVELS = ['low', 'moderate', 'high', 'critical'];

export const SEVERITY_LABELS = {
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
  critical: 'Critical',
};

export function incidentTypeMeta(id) {
  return INCIDENT_TYPES.find((t) => t.id === id) || INCIDENT_TYPES[INCIDENT_TYPES.length - 1];
}

export function reportTimeAgo(iso) {
  if (!iso) return '—';
  const sec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (sec < 60) return `${sec}s ago`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
