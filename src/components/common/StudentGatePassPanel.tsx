import React, { useState, useEffect } from 'react';
import { QrCode, DoorOpen, Clock, CheckCircle2, XCircle, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { QrBadgePreview } from './QrBadgePreview';
import { campusStore } from '../../lib/store';
import type { GatePassRequest, GatePassType, UserProfile } from '../../types';

interface StudentGatePassPanelProps {
  user: UserProfile;
  institutionId: string;
}

export const StudentGatePassPanel: React.FC<StudentGatePassPanelProps> = ({
  user,
  institutionId,
}) => {
  const [passes, setPasses] = useState<GatePassRequest[]>([]);
  const [applyOpen, setApplyOpen] = useState(false);
  const [qrPass, setQrPass] = useState<GatePassRequest | null>(null);

  const [passType, setPassType] = useState<GatePassType>('DAY_OUTING');
  const [destination, setDestination] = useState('');
  const [reason, setReason] = useState('');
  const [departureTime, setDepartureTime] = useState('2026-12-05T10:00');
  const [expectedReturnTime, setExpectedReturnTime] = useState('2026-12-05T19:00');

  useEffect(() => {
    const update = () => {
      const all = campusStore.getGatePasses(institutionId);
      setPasses(
        all.filter((g) => g.student_id === user.id || g.student_name === user.full_name)
      );
    };
    update();
    return campusStore.subscribe(update);
  }, [institutionId, user.id, user.full_name]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim() || !reason.trim()) return;
    campusStore.requestGatePass({
      institution_id: institutionId,
      student_id: user.id,
      student_name: user.full_name,
      student_roll: '22CS104',
      hostel_block: 'Block A',
      room_number: 'A-204',
      pass_type: passType,
      destination,
      reason,
      departure_time: new Date(departureTime).toISOString(),
      expected_return_time: new Date(expectedReturnTime).toISOString(),
    });
    setApplyOpen(false);
    setDestination('');
    setReason('');
  };

  const statusPill = (status: GatePassRequest['status']) => {
    switch (status) {
      case 'WARDEN_APPROVED':
      case 'CHECKED_OUT':
      case 'CHECKED_IN':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
      case 'REJECTED':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300';
      case 'PARENT_APPROVED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300';
      default:
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3 flex flex-row items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <DoorOpen className="w-4 h-4 text-teal-brand" /> Hostel Gate Pass & Night-Out Leave
          </CardTitle>
          <CardDescription className="text-xs">
            Apply for Day Outing or Night-Out Leave (Parent ➔ Warden approval) and access your QR Gate Pass.
          </CardDescription>
        </div>
        <Button
          size="sm"
          variant="teal"
          onClick={() => setApplyOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Apply Gate Pass
        </Button>
      </CardHeader>

      <CardContent className="space-y-3">
        {passes.length === 0 ? (
          <p className="text-xs text-muted py-4 text-center">No gate pass requests submitted yet.</p>
        ) : (
          passes.map((pass) => (
            <div
              key={pass.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
                    {pass.pass_code}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-semibold">
                    {pass.pass_type === 'NIGHT_OUT' ? 'Night-Out' : 'Day Outing'}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${statusPill(pass.status)}`}>
                    {pass.status.replace(/_/g, ' ')}
                  </span>
                  {pass.is_late_return && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-600 text-white font-bold">
                      LATE RETURN
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {pass.destination}
                </p>
                <p className="text-[11px] text-muted flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Out: {new Date(pass.departure_time).toLocaleString()} • Return:{' '}
                  {new Date(pass.expected_return_time).toLocaleString()}
                </p>
              </div>

              {(pass.status === 'WARDEN_APPROVED' || pass.status === 'CHECKED_OUT') && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setQrPass(pass)}
                  leftIcon={<QrCode className="w-3.5 h-3.5 text-teal-brand" />}
                >
                  View QR Pass
                </Button>
              )}
              {pass.status === 'CHECKED_IN' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" /> Returned
                </span>
              )}
              {pass.status === 'REJECTED' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                  <XCircle className="w-4 h-4" /> Declined
                </span>
              )}
            </div>
          ))
        )}
      </CardContent>

      {/* Apply Gate Pass Modal */}
      <Modal
        isOpen={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Apply for Hostel Gate Pass"
        description="Requests route to your linked Parent/Guardian first, then to the Hostel Warden."
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Pass Type"
            value={passType}
            onChange={(e) => setPassType(e.target.value as GatePassType)}
          >
            <option value="DAY_OUTING">Day Outing (Same-Day Return)</option>
            <option value="HOME_VISIT">Home Visit (Outstation)</option>
            <option value="MEDICAL">Medical Leave / Hospital Visit</option>
            <option value="NIGHT_OUT">Night-Out Leave (Overnight)</option>
          </Select>

          <Input
            label="Destination"
            placeholder="e.g. Chandigarh / City Center / Home"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            required
          />

          <Textarea
            label="Reason for Leave"
            placeholder="Briefly state the purpose of outing or leave..."
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Departure Date & Time"
              type="datetime-local"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              required
            />
            <Input
              label="Expected Return Date & Time"
              type="datetime-local"
              value={expectedReturnTime}
              onChange={(e) => setExpectedReturnTime(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setApplyOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Submit Gate Pass Request
            </Button>
          </div>
        </form>
      </Modal>

      {/* Digital QR Gate Pass Modal */}
      <Modal
        isOpen={Boolean(qrPass)}
        onClose={() => setQrPass(null)}
        title={`Digital Gate Pass: ${qrPass?.pass_code}`}
        description="Present this QR pass at the Hostel / Main Campus Gate for security check-out and check-in."
        maxWidth="md"
      >
        {qrPass && (
          <div className="flex flex-col items-center text-center space-y-3 py-2">
            <QrBadgePreview value={qrPass.pass_code} size={156} label={qrPass.pass_code} />
            <div className="text-xs space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">
                {qrPass.student_name} ({qrPass.student_roll})
              </p>
              <p className="text-muted">
                {qrPass.hostel_block} • Room {qrPass.room_number} •{' '}
                {qrPass.pass_type === 'NIGHT_OUT' ? 'Night-Out' : 'Day Outing'}
              </p>
              <p className="text-teal-700 dark:text-teal-300 font-semibold">
                Destination: {qrPass.destination}
              </p>
              <p className="text-[11px] text-muted">
                Warden Approved by: {qrPass.warden_approved_by || 'Hostel Warden'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </Card>
  );
};
