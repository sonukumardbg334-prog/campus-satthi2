import React, { useState, useEffect } from 'react';
import { AlertTriangle, Megaphone, ShieldAlert, X, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import type { CampusBroadcast } from '../../types';

export const CampusBroadcastBanner: React.FC = () => {
  const { user, institution, role } = useAuth();
  const [broadcasts, setBroadcasts] = useState<CampusBroadcast[]>([]);

  const instId = institution?.id || user?.institution_id || 'inst-1';

  useEffect(() => {
    const update = () => {
      setBroadcasts(campusStore.getCampusBroadcasts(instId, role));
    };
    update();
    return campusStore.subscribe(update);
  }, [instId, role]);

  if (!user) return null;

  const visible = broadcasts.filter((b) => {
    if (b.severity === 'EMERGENCY') {
      return !b.acknowledged_by.includes(user.id);
    }
    return !b.dismissed_by.includes(user.id);
  });

  if (visible.length === 0) return null;

  return (
    <div className="space-y-2 mb-5">
      {visible.slice(0, 2).map((b) => {
        const isEmergency = b.severity === 'EMERGENCY';
        const isUrgent = b.severity === 'URGENT';
        const isAdvisory = b.severity === 'ADVISORY';

        const style = isEmergency
          ? 'bg-rose-600 text-white border-rose-700 shadow-lg'
          : isUrgent
          ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-md'
          : isAdvisory
          ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-100 border-amber-300 dark:border-amber-700'
          : 'bg-blue-50 dark:bg-blue-950/60 text-blue-950 dark:text-blue-100 border-blue-200 dark:border-blue-800';

        const Icon = isEmergency ? ShieldAlert : isUrgent || isAdvisory ? AlertTriangle : Megaphone;

        return (
          <div
            key={b.id}
            role="alert"
            className={`px-4 py-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${style}`}
          >
            <div className="flex items-start gap-2.5 text-xs">
              <Icon className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-extrabold flex flex-wrap items-center gap-2">
                  <span>[{b.severity}] {b.title}</span>
                  {b.target_hostel_block && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/15 font-semibold">
                      {b.target_hostel_block}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 opacity-95">{b.message}</p>
                <span className="text-[10px] opacity-75">
                  From {b.sender_name} • {b.acknowledged_by.length} acknowledged
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!b.acknowledged_by.includes(user.id) && (
                <button
                  type="button"
                  onClick={() => campusStore.acknowledgeBroadcast(b.id, user.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-black/15 hover:bg-black/25 transition"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledge
                </button>
              )}
              {!isEmergency && (
                <button
                  type="button"
                  onClick={() => campusStore.dismissBroadcast(b.id, user.id)}
                  className="p-1 rounded-lg hover:bg-black/15 transition"
                  aria-label="Dismiss broadcast"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
