import React, { useCallback, useEffect } from 'react';

function severityEmoji(severity) {
  const s = String(severity || '').toLowerCase();
  if (s === 'critical') return '🔴';
  if (s === 'high') return '🟠';
  return '🟡';
}

const TOAST_MS = 8000;

export default function AlertToast({
  alert,
  toastKey,
  onExpire,
  onAcknowledge,
  onDismissToast,
}) {
  const handleExpire = useCallback(() => {
    onExpire(toastKey);
  }, [onExpire, toastKey]);

  useEffect(() => {
    const t = setTimeout(handleExpire, TOAST_MS);
    return () => clearTimeout(t);
  }, [handleExpire, toastKey]);

  return (
    <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-soft-lg animate-toast-in">
      <div className="absolute left-0 right-0 top-0 h-1 bg-surface-200">
        <div
          className="h-full origin-left bg-brand-500 animate-toast-progress"
          key={toastKey}
        />
      </div>
      <div className="flex gap-3 p-4 pt-5">
        <span className="text-2xl leading-none" aria-hidden>
          {severityEmoji(alert.severity)}
        </span>
        <div className="min-w-0 flex-1 text-left">
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand-600">
            {alert.type || 'Alert'}
          </p>
          <p className="mt-0.5 truncate text-sm font-bold text-surface-900">
            {alert.location_name || 'Unknown location'}
          </p>
          {alert.message ? (
            <p className="mt-1 line-clamp-2 text-xs font-medium text-surface-600">
              {alert.message}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex gap-2 border-t border-surface-200 px-4 py-3">
        <button
          type="button"
          onClick={() => {
            onAcknowledge(alert.id);
            onDismissToast(toastKey);
          }}
          className="btn-primary flex-1 py-2 text-xs font-bold"
        >
          Acknowledge
        </button>
        <button
          type="button"
          onClick={() => onDismissToast(toastKey)}
          className="btn-secondary flex-1 py-2 text-xs font-bold"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
