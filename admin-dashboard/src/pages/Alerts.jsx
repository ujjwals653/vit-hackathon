import React, { useCallback, useMemo, useState } from 'react';
import {
  ShieldAlert,
  AlertOctagon,
  Droplets,
  Sun,
  Building2,
  CheckCircle2,
  XCircle,
  Eye,
  FlaskConical,
} from 'lucide-react';
import { useRealtime } from '../hooks/useRealtime';
import { simulateRandomAlert } from '../lib/simulateAlert';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'critical', label: 'Critical' },
  { id: 'flood', label: 'Flood' },
  { id: 'heatwave', label: 'Heatwave' },
  { id: 'infrastructure', label: 'Infrastructure' },
];

const ACTIVE = new Set(['active', 'acknowledged']);

function timeAgo(iso) {
  if (!iso) return '—';
  const sec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (sec < 5) return 'Just now';
  if (sec < 60) return `${sec}s ago`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function TypeIcon({ type }) {
  const t = String(type || '').toLowerCase();
  const cls = 'h-4 w-4 shrink-0';
  if (t === 'flood') return <Droplets className={`${cls} text-blue-500`} />;
  if (t === 'heatwave') return <Sun className={`${cls} text-amber-500`} />;
  if (t === 'infrastructure')
    return <Building2 className={`${cls} text-surface-600`} />;
  return <AlertOctagon className={`${cls} text-red-500`} />;
}

function StatusBadge({ status }) {
  const s = String(status || '').toLowerCase();
  const map = {
    active: 'bg-red-50 text-red-700 border-red-100',
    acknowledged: 'bg-brand-50 text-brand-700 border-brand-100',
    resolved: 'bg-surface-100 text-surface-600 border-surface-200',
    dismissed: 'bg-surface-50 text-surface-500 border-surface-200',
  };
  const cls = map[s] || 'bg-surface-100 text-surface-600 border-surface-200';
  return (
    <span
      className={`inline-flex rounded-lg border px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide ${cls}`}
    >
      {s || 'unknown'}
    </span>
  );
}

export default function Alerts() {
  const {
    alerts,
    activeCount,
    resolvedTodayCount,
    dismissAlert,
    resolveAlert,
    acknowledgeAlert,
  } = useRealtime();

  const [filter, setFilter] = useState('all');
  const [simBusy, setSimBusy] = useState(false);
  const [simError, setSimError] = useState(null);

  const criticalOpen = useMemo(
    () =>
      alerts.filter(
        (a) =>
          ACTIVE.has(a.status) &&
          String(a.severity).toLowerCase() === 'critical'
      ).length,
    [alerts]
  );

  const feedRows = useMemo(() => {
    let rows = alerts.filter((a) => ACTIVE.has(a.status));
    if (filter === 'critical') {
      rows = rows.filter((a) => String(a.severity).toLowerCase() === 'critical');
    } else if (filter !== 'all') {
      rows = rows.filter((a) => String(a.type).toLowerCase() === filter);
    }
    return [...rows].sort((a, b) => {
      const sa = { critical: 0, high: 1, medium: 2, low: 3 }[
        String(a.severity).toLowerCase()
      ] ?? 9;
      const sb = { critical: 0, high: 1, medium: 2, low: 3 }[
        String(b.severity).toLowerCase()
      ] ?? 9;
      if (sa !== sb) return sa - sb;
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }, [alerts, filter]);

  const onSimulate = useCallback(async () => {
    setSimError(null);
    setSimBusy(true);
    try {
      const { error } = await simulateRandomAlert();
      if (error) setSimError(error.message || String(error));
    } finally {
      setSimBusy(false);
    }
  }, []);

  return (
    <div className="animate-fade-in pb-12">
      <header className="mb-8 border-b border-surface-200 pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="mb-2 flex items-center gap-3 text-3xl font-extrabold tracking-tight text-surface-900">
              <div className="inline-flex rounded-xl bg-red-50 p-2 text-red-500 shadow-inner">
                <ShieldAlert size={28} />
              </div>
              Live alert center
            </h2>
            <p className="font-medium text-surface-500">
              Supabase Realtime feed — sorted by severity, then time. Acknowledge,
              resolve, or dismiss from the table or toasts.
            </p>
          </div>
          <button
            type="button"
            onClick={onSimulate}
            disabled={simBusy}
            className="btn-primary shrink-0 gap-2 py-3 text-sm"
            title="Insert a random row into alerts (demo)"
          >
            <FlaskConical size={18} />
            {simBusy ? 'Sending…' : 'Simulate Alert'}
          </button>
        </div>
        {simError ? (
          <p className="mt-3 text-sm font-semibold text-red-600">
            {simError} — check{' '}
            <code className="rounded bg-surface-200 px-1">VITE_SUPABASE_*</code>{' '}
            and run <code className="rounded bg-surface-200 px-1">supabase/alerts.sql</code>.
          </p>
        ) : null}
      </header>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card flex flex-col justify-center p-5">
          <p className="text-xs font-extrabold uppercase tracking-widest text-surface-500">
            Total active
          </p>
          <p className="mt-1 text-3xl font-extrabold text-surface-900">
            {activeCount}
          </p>
        </div>
        <div className="card flex flex-col justify-center p-5">
          <p className="text-xs font-extrabold uppercase tracking-widest text-surface-500">
            Critical
          </p>
          <p className="mt-1 text-3xl font-extrabold text-red-600">
            {criticalOpen}
          </p>
        </div>
        <div className="card flex flex-col justify-center p-5">
          <p className="text-xs font-extrabold uppercase tracking-widest text-surface-500">
            Resolved today
          </p>
          <p className="mt-1 text-3xl font-extrabold text-surface-900">
            {resolvedTodayCount}
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wide transition-all ${
              filter === f.id
                ? 'bg-brand-500 text-white shadow-orange-glow'
                : 'border border-surface-200 bg-white text-surface-600 hover:bg-surface-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-surface-200 bg-surface-100/80">
                <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Type
                </th>
                <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Location
                </th>
                <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Message
                </th>
                <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Time
                </th>
                <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {feedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center font-medium text-surface-500"
                  >
                    No active alerts for this filter. Use{' '}
                    <span className="font-extrabold text-brand-600">
                      Simulate Alert
                    </span>{' '}
                    to demo realtime.
                  </td>
                </tr>
              ) : (
                feedRows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-surface-100 transition-colors hover:bg-surface-50/80"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <TypeIcon type={row.type} />
                        <span className="font-bold capitalize text-surface-800">
                          {row.type}
                        </span>
                      </div>
                    </td>
                    <td className="max-w-[200px] px-4 py-3 font-semibold text-surface-800">
                      <span className="line-clamp-2">{row.location_name}</span>
                    </td>
                    <td className="max-w-[260px] px-4 py-3 text-surface-600">
                      <span className="line-clamp-2">{row.message}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-bold text-surface-500">
                      {timeAgo(row.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(row.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-surface-200 bg-white px-2 py-1.5 text-[11px] font-bold text-surface-700 hover:bg-surface-50"
                          title="Acknowledge"
                        >
                          <Eye size={14} />
                          Ack
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveAlert(row.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-green-200 bg-green-50 px-2 py-1.5 text-[11px] font-bold text-green-800 hover:bg-green-100"
                          title="Resolve"
                        >
                          <CheckCircle2 size={14} />
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => dismissAlert(row.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-surface-200 bg-white px-2 py-1.5 text-[11px] font-bold text-surface-600 hover:bg-surface-50"
                          title="Dismiss"
                        >
                          <XCircle size={14} />
                          Dismiss
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
