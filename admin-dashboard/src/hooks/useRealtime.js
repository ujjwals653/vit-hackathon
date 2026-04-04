import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { supabase } from '../lib/supabase';

const MAX_ALERTS = 50;
const ACTIVE_STATUSES = new Set(['active', 'acknowledged']);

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
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const { count, error } = await supabase
      .from('alerts')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'resolved')
      .gte('updated_at', start.toISOString());
    if (!error && count !== null) setResolvedTodayCount(count);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(MAX_ALERTS);
      if (cancelled || error) return;
      setAlerts(sortAlerts(data || []));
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
    () => alerts.filter((a) => ACTIVE_STATUSES.has(a.status)).length,
    [alerts]
  );

  const dismissAlert = useCallback(
    async (id) => {
      const { data, error } = await supabase
        .from('alerts')
        .update({ status: 'dismissed' })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) mergeAlert(data);
    },
    [mergeAlert]
  );

  const resolveAlert = useCallback(
    async (id) => {
      const { data, error } = await supabase
        .from('alerts')
        .update({ status: 'resolved' })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        mergeAlert(data);
        refreshResolvedToday();
      }
    },
    [mergeAlert, refreshResolvedToday]
  );

  const acknowledgeAlert = useCallback(
    async (id) => {
      const { data, error } = await supabase
        .from('alerts')
        .update({ status: 'acknowledged' })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) mergeAlert(data);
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
