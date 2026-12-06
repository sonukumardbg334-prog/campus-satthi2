import React, { useEffect, useState } from 'react';
import { Clock, AlertOctagon, ArrowUpRight } from 'lucide-react';
import { campusStore } from '../../lib/store';
import type { Complaint } from '../../types';

interface SlaCountdownBadgeProps {
  complaint: Complaint;
  showSimulateButton?: boolean;
}

export const SlaCountdownBadge: React.FC<SlaCountdownBadgeProps> = ({
  complaint,
  showSimulateButton = false,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const sla = campusStore.getComplaintSlaStatus(complaint, nowMs);

  const isClosed =
    complaint.status === 'RESOLVED' ||
    complaint.status === 'CANCELLED' ||
    complaint.status === 'REJECTED';

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
          isClosed
            ? 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
            : sla.isBreached
            ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700 animate-pulse'
            : 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800'
        }`}
        title={`SLA Target Due: ${new Date(sla.dueAt).toLocaleString()}`}
      >
        {sla.isBreached ? (
          <AlertOctagon className="w-3 h-3" />
        ) : (
          <Clock className="w-3 h-3" />
        )}
        <span>SLA: {sla.label}</span>
      </span>

      {sla.escalationLevel !== 'WARDEN' && (
        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700">
          <ArrowUpRight className="w-3 h-3" />
          Escalated: {sla.escalationLevel.replace(/_/g, ' ')}
        </span>
      )}

      {showSimulateButton && !isClosed && !sla.isBreached && (
        <button
          type="button"
          onClick={() => campusStore.simulateSlaBreach(complaint.id)}
          className="text-[10px] font-semibold px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
          title="Demo evaluator trigger: simulate SLA breach and auto-escalate"
        >
          Simulate SLA Breach
        </button>
      )}
    </div>
  );
};
