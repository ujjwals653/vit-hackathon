import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getQueuedReports, setQueuedReports } from '../lib/reportsQueue';

function rowFromQueued(item) {
  return {
    user_id: item.user_id,
    type: item.type || item.incident_type, // fallback for legacy queued items
    description: item.description,
    location: item.location || (item.lat != null && item.lng != null ? `POINT(${item.lng} ${item.lat})` : null),
    photo_url: item.photo_url ?? null,
    status: item.status || 'pending',
    offline_synced: true,
  };
}

export function useOnlineReportsFlush() {
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState(null);

  const flush = useCallback(async () => {
    if (!navigator.onLine) return;
    const queue = getQueuedReports();
    if (!queue.length) return;

    setSyncing(true);
    setMessage('Syncing offline reports...');

    const remaining = [];
    for (const item of queue) {
      const row = rowFromQueued(item);
      const { error } = await supabase.from('incidents').insert(row);
      if (error) remaining.push(item);
    }

    setQueuedReports(remaining);
    setSyncing(false);
    setMessage(null);

    if (remaining.length) {
      setMessage(`${remaining.length} report(s) still queued (sync error).`);
      setTimeout(() => setMessage(null), 5000);
    }
  }, []);

  useEffect(() => {
    const run = () => {
      void flush();
    };
    window.addEventListener('online', run);
    run();
    return () => window.removeEventListener('online', run);
  }, [flush]);

  return { syncing, message, flush };
}
