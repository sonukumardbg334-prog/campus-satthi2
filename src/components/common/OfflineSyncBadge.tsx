import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, CloudUpload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { OfflineQueuedAction } from '../../types';

export const OfflineSyncBadge: React.FC = () => {
  const { user, institution } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';

  const [isOffline, setIsOffline] = useState(() => campusStore.isOfflineMode());
  const [queue, setQueue] = useState<OfflineQueuedAction[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      setIsOffline(campusStore.isOfflineMode());
      setQueue(campusStore.getOfflineQueue(instId));
    };
    const handleOnline = () => {
      campusStore.setSimulatedOffline(false);
      campusStore.syncOfflineQueue(instId);
      update();
    };
    const handleOffline = () => update();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    update();
    const unsub = campusStore.subscribe(update);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsub();
    };
  }, [instId]);

  const pendingCount = queue.filter((q) => q.status === 'QUEUED').length;

  const handleToggleOffline = () => {
    const next = !isOffline;
    campusStore.setSimulatedOffline(next);
    if (!next) {
      campusStore.syncOfflineQueue(instId);
    }
  };

  const handleQueueSample = () => {
    if (!user) return;
    campusStore.setSimulatedOffline(true);
    campusStore.queueOfflineAction(
      'SUBMIT_COMPLAINT',
      instId,
      'Offline Grievance: Corridor light flickering (Block A)',
      {
        student: user,
        category: 'Fan or lighting',
        title: 'Corridor light flickering (Queued Offline)',
        description: 'Submitted while offline in hostel corridor',
        building: 'Kalpana Chawla Girls Hostel',
        suggested_priority: 'MEDIUM',
      }
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
          isOffline
            ? 'bg-amber-500/15 text-amber-300 border-amber-400/40'
            : pendingCount > 0
            ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
            : 'bg-white/10 text-emerald-300 border-white/15 hover:bg-white/15'
        }`}
        title="PWA Offline Status & Sync Queue"
      >
        {isOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
        <span className="hidden sm:inline">{isOffline ? 'Offline' : 'Online'}</span>
        {pendingCount > 0 && (
          <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[10px]">
            {pendingCount}
          </span>
        )}
      </button>

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="PWA Offline Sync Queue"
        description="Actions recorded while offline are stored in localStorage and replayed automatically once reconnected."
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              <span className="font-bold block">
                Connection State: {isOffline ? 'Simulated / Device Offline' : 'Online & Synced'}
              </span>
              <span className="text-[11px] text-muted">
                {pendingCount} pending action(s) in queue
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={handleToggleOffline}>
                {isOffline ? 'Go Back Online & Sync' : 'Simulate Offline Mode'}
              </Button>
              <Button size="sm" variant="outline" onClick={handleQueueSample}>
                Queue Sample Action
              </Button>
              <Button
                size="sm"
                variant="teal"
                disabled={pendingCount === 0}
                onClick={() => campusStore.syncOfflineQueue(instId)}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Sync Now
              </Button>
            </div>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {queue.length === 0 ? (
              <p className="text-xs text-muted text-center py-6">
                No offline queued actions yet. Click "Simulate Offline Mode" or "Queue Sample Action" to test.
              </p>
            ) : (
              queue.map((q) => (
                <div
                  key={q.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <CloudUpload className="w-4 h-4 text-teal-brand shrink-0" />
                    <div>
                      <p className="font-semibold">{q.summary}</p>
                      <span className="text-[10px] text-muted font-mono">{q.action_type}</span>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      q.status === 'SYNCED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : q.status === 'FAILED'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {q.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};
