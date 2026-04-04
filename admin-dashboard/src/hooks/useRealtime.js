import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { supabase } from '../lib/supabase';
import { fetchApi } from '../lib/api';

const MAX_ALERTS = 50;

const AlertsRealtimeContext = createContext(null);

function severityRank(sev) {
  const m = { critical: 0, high: 1, medium: 2, low: 3 };
  return m[String(sev || '').toLowerCase()] ?? 9;
}

function sortAlerts(list) {
  return [...list].sort((a, b) => {
    const d = severityRank(a.severity) - severityRank(b.severity);
    if (d !== 0) return d;
    return new Date(b.created_at) - new Date(a.created_at);
  });
}

export function AlertsRealtimeProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const [toastQueue, setToastQueue] = useState([]);
  const [resolvedTodayCount, setResolvedTodayCount] = useState(0);

  const mergeAlert = useCallback((row) => {
    setAlerts((prev) => {
      const map = new Map(prev.map((a) => [a.id, a]));
      map.set(row.id, { ...map.get(row.id), ...row });
      return sortAlerts([...map.values()]).slice(0, MAX_ALERTS);
    });
  }, []);

  const pushToast = useCallback((row) => {
    setToastQueue((q) => {
      const key = `${row.id}-${Date.now()}`;
      const next = [{ row, key }, ...q.filter((t) => t.row.id !== row.id)];
      return next.slice(0, 3);
    });
  }, []);

  const refreshResolvedToday = useCallback(async () => {
    // Note: since our FastAPI currently lacks a specific resolved-today count endpoint,
    // we use a quick hack to just fetch all active=false today. Ideally add to alerts.py
    // Let's implement it quickly on the client via FastAPI get without pagination.
    // However, since we don't have that endpoint yet, we'll keep supabase for this specific aggregate
    // or ignore it. For now, we'll leave it as supabase directly or wrap in try/catch to not crash.
    try {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const { count } = await supabase
        .from('alerts')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', false)
        .gte('created_at', start.toISOString());
      if (count !== null) setResolvedTodayCount(count);
    } catch(e){}
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchApi('/alerts');
        if (cancelled) return;
        setAlerts(sortAlerts(data || []));
      } catch (err) {
        console.error("Failed to fetch initial alerts", err);
      }
    }

    load();

    const channel = supabase
      .channel('resqnet-alerts')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => {
          const row = payload.new;
          mergeAlert(row);
          pushToast(row);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'alerts' },
        (payload) => {
          mergeAlert(payload.new);
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [mergeAlert, pushToast]);

  useEffect(() => {
    refreshResolvedToday();
  }, [refreshResolvedToday]);

  const activeCount = useMemo(
    () => alerts.filter((a) => a.is_active !== false).length,
    [alerts]
  );

  const dismissAlert = useCallback(
    async (id) => {
      try {
        const data = await fetchApi(`/alerts/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ is_active: false })
        });
        if (data && data.length) mergeAlert(data[0]);
      } catch (e) {
        console.error(e);
      }
    },
    [mergeAlert]
  );

  const resolveAlert = useCallback(
    async (id) => {
      try {
        const data = await fetchApi(`/alerts/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ is_active: false })
        });
        if (data && data.length) {
           mergeAlert(data[0]);
           refreshResolvedToday();
        }
      } catch (e) {
        console.error(e);
      }
    },
    [mergeAlert, refreshResolvedToday]
  );

  const acknowledgeAlert = useCallback(
    async (id) => {
      try {
        const data = await fetchApi(`/alerts/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ is_active: false })
        });
        if (data && data.length) mergeAlert(data[0]);
      } catch (e) {
        console.error(e);
      }
    },
    [mergeAlert]
  );

  const removeToast = useCallback((toastKey) => {
    setToastQueue((q) => q.filter((t) => t.key !== toastKey));
  }, []);

  const value = useMemo(
    () => ({
      alerts,
      activeCount,
      resolvedTodayCount,
      dismissAlert,
      resolveAlert,
      acknowledgeAlert,
      toastQueue,
      removeToast,
      refreshResolvedToday,
    }),
    [
      alerts,
      activeCount,
      resolvedTodayCount,
      dismissAlert,
      resolveAlert,
      acknowledgeAlert,
      toastQueue,
      removeToast,
      refreshResolvedToday,
    ]
  );

  return React.createElement(
    AlertsRealtimeContext.Provider,
    { value },
    children
  );
}

export function useRealtime() {
  const ctx = useContext(AlertsRealtimeContext);
  if (!ctx) {
    throw new Error('useRealtime must be used within AlertsRealtimeProvider');
  }
  const {
    alerts,
    activeCount,
    dismissAlert,
    resolveAlert,
    acknowledgeAlert,
    toastQueue,
    removeToast,
    resolvedTodayCount,
  } = ctx;
  return {
    alerts,
    activeCount,
    dismissAlert,
    resolveAlert,
    acknowledgeAlert,
    toastQueue,
    removeToast,
    resolvedTodayCount,
  };
}
