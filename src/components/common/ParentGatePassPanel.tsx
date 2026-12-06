import React, { useState, useEffect } from 'react';
import { DoorOpen, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { campusStore } from '../../lib/store';
import type { GatePassRequest } from '../../types';

interface ParentGatePassPanelProps {
  institutionId: string;
  studentId?: string;
  studentName?: string;
  parentName: string;
}

export const ParentGatePassPanel: React.FC<ParentGatePassPanelProps> = ({
  institutionId,
  studentId,
  studentName,
  parentName,
}) => {
  const [passes, setPasses] = useState<GatePassRequest[]>([]);
  const [remarksMap, setRemarksMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const update = () => {
      const all = campusStore.getGatePasses(institutionId);
      const filtered = all.filter(
        (g) =>
          (!studentId && !studentName) ||
          g.student_id === studentId ||
          g.student_name === studentName
      );
      setPasses(filtered);
    };
    update();
    return campusStore.subscribe(update);
  }, [institutionId, studentId, studentName]);

  const handleDecision = (passId: string, decision: 'APPROVE' | 'REJECT') => {
    campusStore.parentReviewGatePass(passId, decision, parentName, remarksMap[passId]);
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <DoorOpen className="w-4 h-4 text-teal-brand" /> Ward Gate Pass & Night-Out Approvals
        </CardTitle>
        <CardDescription className="text-xs">
          Review and approve or decline hostel outing / night-out requests before Warden sign-off.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        {passes.length === 0 ? (
          <p className="text-xs text-muted text-center py-4">No gate pass requests for your ward.</p>
        ) : (
          passes.map((pass) => (
            <div
              key={pass.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
                    {pass.pass_code}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800">
                    {pass.pass_type === 'NIGHT_OUT' ? 'Night-Out' : 'Day Outing'}
                  </span>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  {pass.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="text-xs">
                <p className="font-bold text-slate-900 dark:text-white">
                  {pass.student_name} • Destination: {pass.destination}
                </p>
                <p className="text-muted mt-0.5">{pass.reason}</p>
                <p className="text-[11px] text-muted mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(pass.departure_time).toLocaleString()} ➔{' '}
                  {new Date(pass.expected_return_time).toLocaleString()}
                </p>
              </div>

              {pass.status === 'REQUESTED' && (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Optional parent remarks..."
                    value={remarksMap[pass.id] || ''}
                    onChange={(e) =>
                      setRemarksMap((prev) => ({ ...prev, [pass.id]: e.target.value }))
                    }
                    className="flex-1 text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="teal"
                      onClick={() => handleDecision(pass.id, 'APPROVE')}
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDecision(pass.id, 'REJECT')}
                      leftIcon={<XCircle className="w-3.5 h-3.5" />}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
