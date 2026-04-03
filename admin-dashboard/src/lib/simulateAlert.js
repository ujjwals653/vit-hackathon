import { supabase } from './supabase';

const TYPES = ['flood', 'heatwave', 'infrastructure'];
const SEVERITIES = ['critical', 'high', 'medium'];
const LOCATIONS = [
  'Bandra West, Mumbai',
  'Powai Lake vicinity',
  'Thane Ghodbunder Road',
  'Navi Mumbai Vashi sector',
  'Dharavi industrial zone',
  'BKC commercial district',
];
const MESSAGES = [
  'Sensor spike detected — dispatch field unit.',
  'Water level exceeding safe threshold.',
  'Heat index sustained above operational limits.',
  'Infrastructure strain reported by IoT mesh.',
  'Citizen SOS cluster forming — verify and route.',
  'Backup generator stress on grid segment.',
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Inserts a random alert for live demo / pitch (Supabase Realtime).
 */
export async function simulateRandomAlert() {
  const type = pick(TYPES);
  let severity = pick(SEVERITIES);
  if (type === 'flood' && Math.random() > 0.5) severity = 'critical';

  const lat = 19.05 + (Math.random() - 0.5) * 0.12;
  const lng = 72.85 + (Math.random() - 0.5) * 0.12;

  return supabase.from('alerts').insert({
    type,
    severity,
    location_name: pick(LOCATIONS),
    lat,
    lng,
    message: pick(MESSAGES),
    status: 'active',
  });
}
