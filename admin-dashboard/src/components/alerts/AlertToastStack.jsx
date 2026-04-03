import React, { useCallback } from 'react';
import { useRealtime } from '../../hooks/useRealtime';
import AlertToast from './AlertToast';

export default function AlertToastStack() {
  const { toastQueue, removeToast, acknowledgeAlert } = useRealtime();

  const onExpire = useCallback(
    (key) => {
      removeToast(key);
    },
    [removeToast]
  );

  const onAcknowledge = useCallback(
    async (id) => {
      await acknowledgeAlert(id);
    },
    [acknowledgeAlert]
  );

  if (!toastQueue?.length) return null;

  return (
    <div className="pointer-events-none fixed right-6 top-14 z-50 flex w-full max-w-sm flex-col gap-3">
      {toastQueue.map(({ row, key }) => (
        <div key={key} className="pointer-events-auto">
          <AlertToast
            alert={row}
            toastKey={key}
            onExpire={onExpire}
            onAcknowledge={onAcknowledge}
            onDismissToast={removeToast}
          />
        </div>
      ))}
    </div>
  );
}
