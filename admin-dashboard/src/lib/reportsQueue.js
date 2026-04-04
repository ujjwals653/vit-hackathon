const QUEUE_KEY = 'reports_queue';
const USER_KEY = 'resqnet_reporter_id';

export function getReporterUserId() {
  try {
    let id = localStorage.getItem(USER_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(USER_KEY, id);
    }
    return id;
  } catch {
    return `anon-${Date.now()}`;
  }
}

export function getQueuedReports() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueueReport(payload) {
  const q = getQueuedReports();
  q.push({ ...payload, _queuedAt: Date.now() });
  localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
}

export function setQueuedReports(items) {
  if (!items.length) localStorage.removeItem(QUEUE_KEY);
  else localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
}
