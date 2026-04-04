import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getQueuedReports, setQueuedReports } from '../lib/reportsQueue';
import { fetchApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';

function payloadFromQueued(item) {
  return {
    type: item.type || item.incident_type || 'hazard', // fallback for legacy
    description: item.description,
    latitude: item.latitude || item.lat,
    longitude: item.longitude || item.lng,
    photo_url: item.photo_url || null,
    offline_synced: true,
  };
}

export function useOnlineReportsFlush() {
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState(null);
  const { user } = useAuth();

  const flush = useCallback(async () => {
    if (!navigator.onLine) return;
    const queue = getQueuedReports();
    if (!queue.length) return;

    setSyncing(true);
    setMessage('Syncing offline reports...');

    let remaining = [];
    const payloads = queue.map(payloadFromQueued);
    const userId = user?.id;
    if (!userId) {
      // Don't flush if no user
      return;
    }
    
    try {
      await fetchApi(`/incidents/sync-offline?user_id=${userId}`, {
        method: 'POST',
        body: JSON.stringify(payloads)
      });
      // Success, clear queue
      setQueuedReports([]);
    } catch(error) {
      console.error(error);
      remaining = queue; // Keep all if batch fails
    }

    setQueuedReports(remaining);
    setSyncing(false);
    setMessage(null);

    if (remaining.length) {
      setMessage(`${remaining.length} report(s) still queued (sync error).`);
      setTimeout(() => setMessage(null), 5000);
    }
  }, [user]);

  useEffect(() => {
    const run = () => {
      // void flush(); // Disabled per user request
    };
    window.addEventListener('online', run);
    // run(); // Disabled per user request
    return () => window.removeEventListener('online', run);
  }, [flush]);

  return { syncing, message, flush };
}
