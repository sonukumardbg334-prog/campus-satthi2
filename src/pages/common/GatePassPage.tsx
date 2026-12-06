import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useLocation } from 'react-router-dom';
import {
  DoorOpen,
  QrCode,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import { StudentGatePassPanel } from '../../components/common/StudentGatePassPanel';
import { ParentGatePassPanel } from '../../components/common/ParentGatePassPanel';
import { QrBadgePreview } from '../../components/common/QrBadgePreview';
import type { GatePassRequest } from '../../types';

export const GatePassPage: React.FC = () => {
  const { user, institution, role } = useAuth();
  const location = useLocation();
  const instId = institution?.id || user?.institution_id || 'inst-1';

  const isScannerRoute = location.pathname.includes('/gate-scanner');
  const [wardenTab, setWardenTab] = useState<'APPROVALS' | 'SCANNER' | 'OUTSIDE'>(
    isScannerRoute ? 'SCANNER' : 'APPROVALS'
  );
  const [passes, setPasses] = useState<GatePassRequest[]>([]);
  const [scanCode, setScanCode] = useState('');
  const [qrViewPass, setQrViewPass] = useState<GatePassRequest | null>(null);

  useEffect(() => {
    setWardenTab(location.pathname.includes('/gate-scanner') ? 'SCANNER' : 'APPROVALS');
  }, [location.pathname]);

  useEffect(() => {
    const update = () => setPasses(campusStore.getGatePasses(instId));
    update();
    return campusStore.subscribe(update);
  }, [instId]);

  const outsidePasses = passes.filter(
    (p) => p.status === 'CHECKED_OUT' || p.gate_status === 'OVERDUE'
  );
  const overduePasses = passes.filter((p) => p.gate_status === 'OVERDUE');
  const pendingWarden = passes.filter((p) => p.status === 'PARENT_APPROVED');

  const handleGateScan = (action: 'CHECK_OUT' | 'CHECK_IN', codeOverride?: string) => {
    const code = (codeOverride || scanCode).trim();
    if (!code || !user) return;
    const res = campusStore.scanGatePassTransition(code, action, user.full_name, instId);
    if (res) {
      toast.success(
        `${res.pass_code} (${res.student_name}) marked ${res.gate_status}${
          res.is_late_return ? ' — LATE RETURN FLAGGED!' : ''
        }`
      );
      if (!codeOverride) setScanCode('');
    } else {
      toast.error(`Cannot ${action} "${code}". Verify pass code and approval status.`);
    }
  };

  if (role === 'student' && user) {
    return (
      <div className="space-y-6">
        <CollegeBackground variant="hero" overlayOpacity="medium">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <DoorOpen className="w-3.5 h-3.5" /> Digital Gate Pass & Outpass
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            Apply for Outpass & View Active QR Pass
          </h1>
          <p className="text-xs text-slate-200">
            Home Visit, Day Outing & Medical passes routed through Parent ➔ Hostel Warden approval.
          </p>
        </CollegeBackground>
        <StudentGatePassPanel user={user} institutionId={instId} />
      </div>
    );
  }

  if (role === 'parent' && user) {
    const links = campusStore.getParentLinks(user.id);
    const activeLink = links[0];
    return (
      <div className="space-y-6">
        <CollegeBackground variant="hero" overlayOpacity="medium">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <DoorOpen className="w-3.5 h-3.5" /> Guardian Gate Pass Approvals
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            Ward Outpass & Home Visit Requests
          </h1>
          <p className="text-xs text-slate-200">
            1-click Approve or Reject your ward's hostel exit requests before Warden sign-off.
          </p>
        </CollegeBackground>
        <ParentGatePassPanel
          institutionId={activeLink?.institution_id || instId}
          studentId={activeLink?.student_id}
          studentName={activeLink?.student.full_name}
          parentName={user.full_name}
        />
      </div>
    );
  }

  // Warden / Admin / Security View
  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" /> Hostel Warden & Security Gate Console
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            Digital Gate Pass Approvals & Security Scanner
          </h1>
          <p className="text-xs text-slate-200">
            Hostel Curfew: 10:00 PM • Enforce return rules, monitor outside students & scan QR passes at the gate.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={wardenTab === 'APPROVALS' ? 'teal' : 'outline'}
            onClick={() => setWardenTab('APPROVALS')}
          >
            Approvals ({pendingWarden.length})
          </Button>
          <Button
            size="sm"
            variant={wardenTab === 'OUTSIDE' ? 'teal' : 'outline'}
            onClick={() => setWardenTab('OUTSIDE')}
          >
            Outside ({outsidePasses.length})
          </Button>
          <Button
            size="sm"
            variant={wardenTab === 'SCANNER' ? 'teal' : 'outline'}
            onClick={() => setWardenTab('SCANNER')}
            leftIcon={<QrCode className="w-3.5 h-3.5" />}
          >
            Security Gate Scanner
          </Button>
        </div>
      </CollegeBackground>

      {/* Overdue Alert Strip */}
      {overduePasses.length > 0 && (
        <div className="p-4 rounded-xl bg-rose-600/15 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-rose-400">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              OVERDUE RETURN ALERT: {overduePasses.length} student(s) have exceeded expected return time!
            </span>
          </div>
          <Button size="sm" variant="danger" onClick={() => setWardenTab('OUTSIDE')}>
            Inspect Overdue
          </Button>
        </div>
      )}

      {/* TAB: SECURITY GATE SCANNER */}
      {wardenTab === 'SCANNER' && (
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <QrCode className="w-4 h-4 text-teal-brand" /> Security Gate Pass Verification & Check-Out / Check-In
            </CardTitle>
            <CardDescription className="text-xs">
              Enter or scan a student's pass code (e.g. GP-KC-2026-102) to log exit or return timestamps.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={scanCode}
                  onChange={(e) => setScanCode(e.target.value)}
                  placeholder="Scan / enter pass code (e.g. GP-KC-2026-102)"
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
                />
              </div>
              <Button size="sm" variant="teal" onClick={() => handleGateScan('CHECK_OUT')}>
                Mark CHECKED_OUT
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleGateScan('CHECK_IN')}>
                Mark CHECKED_IN
              </Button>
            </div>

            <div className="space-y-2">
              {passes
                .filter((p) => p.status === 'WARDEN_APPROVED' || p.status === 'CHECKED_OUT')
                .map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-cyan-500 mr-2">{p.pass_code}</span>
                      <span className="font-bold">{p.student_name}</span> ({p.student_roll}) •{' '}
                      <span className="font-semibold">{p.gate_status}</span>
                    </div>
                    <div className="flex gap-2">
                      {p.status === 'WARDEN_APPROVED' && (
                        <Button size="sm" variant="teal" onClick={() => handleGateScan('CHECK_OUT', p.pass_code)}>
                          Check Out
                        </Button>
                      )}
                      {p.status === 'CHECKED_OUT' && (
                        <Button size="sm" variant="outline" onClick={() => handleGateScan('CHECK_IN', p.pass_code)}>
                          Check In
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB: APPROVALS OR OUTSIDE STUDENTS */}
      {wardenTab !== 'SCANNER' && (
        <div className="space-y-3">
          {(wardenTab === 'OUTSIDE' ? outsidePasses : passes).map((p) => (
            <Card
              key={p.id}
              className={`border ${
                p.gate_status === 'OVERDUE'
                  ? 'border-rose-500 bg-rose-950/20'
                  : 'border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90'
              }`}
            >
              <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-cyan-500">{p.pass_code}</span>
                    <span className="font-bold text-sm">{p.student_name} ({p.student_roll})</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">
                      {p.pass_type}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        p.gate_status === 'OVERDUE'
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-blue-500/15 text-blue-500'
                      }`}
                    >
                      {p.gate_status || p.status}
                    </span>
                  </div>
                  <p className="text-muted">
                    Destination: <strong>{p.destination}</strong> • {p.reason}
                  </p>
                  <p className="text-[11px] text-muted flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Return by: {new Date(p.expected_return_time).toLocaleString()} • Parent: {p.parent_status} • Warden: {p.warden_status}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {p.status === 'PARENT_APPROVED' && user && (
                    <>
                      <Button
                        size="sm"
                        variant="teal"
                        onClick={() => {
                          campusStore.wardenDecideGatePass(p.id, 'APPROVE', user.full_name);
                          toast.success(`Approved ${p.pass_code}`);
                        }}
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          campusStore.wardenDecideGatePass(p.id, 'REJECT', user.full_name);
                          toast.info(`Rejected ${p.pass_code}`);
                        }}
                        leftIcon={<XCircle className="w-3.5 h-3.5" />}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {(p.status === 'WARDEN_APPROVED' || p.status === 'CHECKED_OUT') && (
                    <Button size="sm" variant="outline" onClick={() => setQrViewPass(p)}>
                      QR Pass
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {qrViewPass && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setQrViewPass(null)}>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl text-center space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-bold">{qrViewPass.pass_code}</h3>
            <QrBadgePreview value={qrViewPass.pass_code} size={148} />
            <Button size="sm" variant="outline" onClick={() => setQrViewPass(null)}>Close</Button>
          </div>
        </div>
      )}
    </div>
  );
};
