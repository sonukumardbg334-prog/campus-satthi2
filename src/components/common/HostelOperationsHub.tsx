import React, { useState, useEffect } from 'react';
import {
  DoorOpen,
  BedDouble,
  UserCheck,
  QrCode,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Wrench,
  LogOut,
  Plus,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { QrLocationManagerModal } from './QrLocationManagerModal';
import { QrBadgePreview } from './QrBadgePreview';
import { campusStore } from '../../lib/store';
import type {
  GatePassRequest,
  HostelRoom,
  RoomAssetCondition,
  UserProfile,
  VisitorLog,
} from '../../types';

interface HostelOperationsHubProps {
  institutionId: string;
  currentUser: UserProfile;
}

export const HostelOperationsHub: React.FC<HostelOperationsHubProps> = ({
  institutionId,
  currentUser,
}) => {
  const [subTab, setSubTab] = useState<'GATE_PASS' | 'ROOMS' | 'VISITORS'>('GATE_PASS');
  const [qrManagerOpen, setQrManagerOpen] = useState(false);

  const [gatePasses, setGatePasses] = useState<GatePassRequest[]>([]);
  const [rooms, setRooms] = useState<HostelRoom[]>([]);
  const [visitors, setVisitors] = useState<VisitorLog[]>([]);

  // Security Gate Lookup
  const [scanCode, setScanCode] = useState('');
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);

  // Visitor Registration Modal
  const [visitorModalOpen, setVisitorModalOpen] = useState(false);
  const [visitorFilter, setVisitorFilter] = useState<'ALL' | 'CHECKED_IN' | 'CHECKED_OUT'>('ALL');
  const [vName, setVName] = useState('');
  const [vPhone, setVPhone] = useState('');
  const [vIdType, setVIdType] = useState<VisitorLog['id_type']>('Aadhaar');
  const [vIdLast4, setVIdLast4] = useState('');
  const [vPurpose, setVPurpose] = useState('');
  const [vHost, setVHost] = useState('');
  const [vVehicle, setVVehicle] = useState('');
  const [issuedBadge, setIssuedBadge] = useState<VisitorLog | null>(null);

  useEffect(() => {
    const update = () => {
      setGatePasses(campusStore.getGatePasses(institutionId));
      setRooms(campusStore.getHostelRooms(institutionId));
      setVisitors(campusStore.getVisitorLogs(institutionId));
    };
    update();
    return campusStore.subscribe(update);
  }, [institutionId]);

  const outOfCampusCount = gatePasses.filter((g) => g.status === 'CHECKED_OUT').length;
  const activeVisitorsCount = visitors.filter((v) => v.status === 'CHECKED_IN').length;

  const handleSecurityScan = (action: 'CHECK_OUT' | 'CHECK_IN', codeOverride?: string) => {
    const code = (codeOverride || scanCode).trim();
    if (!code) return;
    const updated = campusStore.securityScanGatePass(
      code,
      action,
      currentUser.full_name,
      institutionId
    );
    if (updated) {
      setScanFeedback(
        `${updated.pass_code} (${updated.student_name}) marked ${updated.status.replace(/_/g, ' ')}${
          updated.is_late_return ? ' — LATE RETURN FLAGGED!' : ''
        }`
      );
      if (!codeOverride) setScanCode('');
    } else {
      setScanFeedback(
        `Unable to ${action === 'CHECK_OUT' ? 'Check-Out' : 'Check-In'} "${code}". Verify pass code and current status.`
      );
    }
  };

  const handleRegisterVisitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vName.trim() || !vPhone.trim() || !vPurpose.trim() || !vHost.trim()) return;
    const created = campusStore.registerVisitor({
      institution_id: institutionId,
      visitor_name: vName,
      phone: vPhone,
      id_type: vIdType,
      id_last4: vIdLast4,
      purpose: vPurpose,
      host_name: vHost,
      vehicle_number: vVehicle,
      valid_hours: 4,
      checked_in_by: currentUser.full_name,
    });
    setVisitorModalOpen(false);
    setIssuedBadge(created);
    setVName('');
    setVPhone('');
    setVIdLast4('');
    setVPurpose('');
    setVHost('');
    setVVehicle('');
  };

  const filteredVisitors = visitors.filter((v) =>
    visitorFilter === 'ALL' ? true : v.status === visitorFilter
  );

  return (
    <Card className="shadow-sm border-slate-200 dark:border-slate-700">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-brand" /> Hostel & Campus Operations Hub
            </CardTitle>
            <CardDescription className="text-xs">
              Gate Passes & Security Verification • Room Allocation & Asset Inventory • Visitor Log & QR Labels
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/50">
              Out of Campus: {outOfCampusCount}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300 border border-teal-200 dark:border-teal-700/50">
              Active Visitors: {activeVisitorsCount}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setQrManagerOpen(true)}
              leftIcon={<QrCode className="w-3.5 h-3.5 text-teal-brand" />}
            >
              QR Labels
            </Button>
          </div>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex flex-wrap gap-2 pt-3">
          {[
            { id: 'GATE_PASS', label: 'Gate Passes & Security', icon: DoorOpen },
            { id: 'ROOMS', label: 'Room & Asset Registry', icon: BedDouble },
            { id: 'VISITORS', label: 'Visitor Entry Log', icon: UserCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? 'bg-teal-brand text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* TAB 1: GATE PASSES & SECURITY VERIFICATION */}
        {subTab === 'GATE_PASS' && (
          <div className="space-y-4">
            {/* Security Quick Pass Code Lookup */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-teal-brand" /> Security Gate Pass Lookup (QR / Pass Code)
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={scanCode}
                  onChange={(e) => setScanCode(e.target.value)}
                  placeholder="Enter or scan pass code (e.g. GP-KC-2026-102)"
                  className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                />
                <Button
                  size="sm"
                  variant="teal"
                  onClick={() => handleSecurityScan('CHECK_OUT')}
                  disabled={!scanCode.trim()}
                >
                  Mark Check-Out
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleSecurityScan('CHECK_IN')}
                  disabled={!scanCode.trim()}
                >
                  Mark Check-In
                </Button>
              </div>
              {scanFeedback && (
                <p className="text-xs font-medium text-teal-800 dark:text-teal-300">{scanFeedback}</p>
              )}
            </div>

            {/* Gate Pass Queue */}
            <div className="space-y-2.5">
              {gatePasses.length === 0 ? (
                <p className="text-xs text-muted text-center py-4">No gate pass requests for this campus.</p>
              ) : (
                gatePasses.map((pass) => (
                  <div
                    key={pass.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white/80 dark:bg-slate-900/50"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
                          {pass.pass_code}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {pass.student_name} ({pass.student_roll})
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                          {pass.status.replace(/_/g, ' ')}
                        </span>
                        {pass.is_late_return && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-600 text-white font-bold">
                            LATE RETURN
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300">
                        {pass.pass_type === 'NIGHT_OUT' ? 'Night-Out' : 'Day Outing'} ➔{' '}
                        <strong>{pass.destination}</strong> • {pass.reason}
                      </p>
                      <div className="flex flex-wrap gap-3 text-[11px] text-muted">
                        <span>Attendance: {pass.attendance_flag || '85%+'}</span>
                        <span>Discipline: {pass.disciplinary_flag || 'Clear'}</span>
                        {pass.parent_approved_by && <span>Parent: {pass.parent_approved_by}</span>}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {pass.status === 'PARENT_APPROVED' && (
                        <>
                          <Button
                            size="sm"
                            variant="teal"
                            onClick={() =>
                              campusStore.wardenReviewGatePass(pass.id, 'APPROVE', currentUser.full_name)
                            }
                            leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                          >
                            Warden Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() =>
                              campusStore.wardenReviewGatePass(pass.id, 'REJECT', currentUser.full_name)
                            }
                            leftIcon={<XCircle className="w-3.5 h-3.5" />}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      {pass.status === 'WARDEN_APPROVED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSecurityScan('CHECK_OUT', pass.pass_code)}
                        >
                          Gate Check-Out
                        </Button>
                      )}
                      {pass.status === 'CHECKED_OUT' && (
                        <Button
                          size="sm"
                          variant="teal"
                          onClick={() => handleSecurityScan('CHECK_IN', pass.pass_code)}
                        >
                          Gate Check-In
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ROOM ALLOCATION & ASSET INVENTORY */}
        {subTab === 'ROOMS' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {room.hostel_name} • Room {room.room_number}
                    </h4>
                    <p className="text-[11px] text-muted">
                      {room.block} • {room.floor}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300">
                    {room.occupied_beds} / {room.capacity} Beds Occupied
                  </span>
                </div>

                {/* Assigned Students */}
                <div className="flex flex-wrap gap-1.5">
                  {room.assigned_students.map((s) => (
                    <span
                      key={s.student_id}
                      className="text-[11px] px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    >
                      {s.full_name} ({s.roll_no})
                    </span>
                  ))}
                  {room.capacity - room.occupied_beds > 0 && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      +{room.capacity - room.occupied_beds} Vacant Bed
                    </span>
                  )}
                </div>

                {/* Room Asset Inventory */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                    Room Asset Inventory
                  </span>
                  {room.assets.map((asset) => (
                    <div
                      key={asset.id}
                      className="flex items-center justify-between gap-2 text-xs py-1"
                    >
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {asset.name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label={`Condition for ${asset.name}`}
                          value={asset.condition}
                          onChange={(e) =>
                            campusStore.updateRoomAssetCondition(
                              room.id,
                              asset.id,
                              e.target.value as RoomAssetCondition
                            )
                          }
                          className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                            asset.condition === 'GOOD'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : asset.condition === 'NEEDS_REPAIR'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          <option value="GOOD">GOOD</option>
                          <option value="NEEDS_REPAIR">NEEDS REPAIR</option>
                          <option value="DAMAGED">DAMAGED</option>
                        </select>

                        {asset.condition !== 'GOOD' && !asset.linked_complaint_id && (
                          <button
                            type="button"
                            onClick={() =>
                              campusStore.reportRoomAssetIssue(room.id, asset.id, currentUser)
                            }
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-teal-brand text-white hover:opacity-90"
                            title="Create linked maintenance work order"
                          >
                            <Wrench className="w-3 h-3" /> Work Order
                          </button>
                        )}
                        {asset.linked_complaint_id && (
                          <span className="text-[10px] font-mono text-teal-700 dark:text-teal-300">
                            Ticket Linked
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: VISITOR ENTRY MANAGEMENT */}
        {subTab === 'VISITORS' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {(['ALL', 'CHECKED_IN', 'CHECKED_OUT'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setVisitorFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      visitorFilter === f
                        ? 'bg-primary text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-muted'
                    }`}
                  >
                    {f === 'ALL' ? 'All Visitors' : f === 'CHECKED_IN' ? 'On Campus Now' : 'Checked Out'}
                  </button>
                ))}
              </div>
              <Button
                size="sm"
                variant="teal"
                onClick={() => setVisitorModalOpen(true)}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Register Visitor
              </Button>
            </div>

            <div className="space-y-2.5">
              {filteredVisitors.map((v) => (
                <div
                  key={v.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
                        {v.badge_code}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {v.visitor_name}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          v.status === 'CHECKED_IN'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {v.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      Purpose: {v.purpose} • Host: <strong>{v.host_name}</strong>
                    </p>
                    <p className="text-[11px] text-muted">
                      {v.phone} • {v.id_type}
                      {v.id_last4 ? ` (••${v.id_last4})` : ''}
                      {v.vehicle_number ? ` • Vehicle: ${v.vehicle_number}` : ''} • In:{' '}
                      {new Date(v.checked_in_at).toLocaleTimeString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button size="sm" variant="outline" onClick={() => setIssuedBadge(v)}>
                      Badge
                    </Button>
                    {v.status === 'CHECKED_IN' && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => campusStore.checkoutVisitor(v.id, currentUser.full_name)}
                        leftIcon={<LogOut className="w-3.5 h-3.5" />}
                      >
                        Check Out
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      {/* Register Visitor Modal */}
      <Modal
        isOpen={visitorModalOpen}
        onClose={() => setVisitorModalOpen(false)}
        title="Register Campus / Hostel Visitor"
        description="Issue a time-bound digital visitor badge and log campus entry."
        maxWidth="lg"
      >
        <form onSubmit={handleRegisterVisitor} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Visitor Full Name" value={vName} onChange={(e) => setVName(e.target.value)} required />
            <Input label="Phone Number" value={vPhone} onChange={(e) => setVPhone(e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="ID Type"
              value={vIdType}
              onChange={(e) => setVIdType(e.target.value as VisitorLog['id_type'])}
            >
              <option value="Aadhaar">Aadhaar</option>
              <option value="Driving License">Driving License</option>
              <option value="PAN">PAN</option>
              <option value="College/Corp ID">College/Corp ID</option>
              <option value="Passport">Passport</option>
            </Select>
            <Input label="ID Last 4 Digits" value={vIdLast4} onChange={(e) => setVIdLast4(e.target.value)} />
            <Input label="Vehicle No. (Optional)" value={vVehicle} onChange={(e) => setVVehicle(e.target.value)} />
          </div>
          <Input
            label="Host Student / Staff Name"
            placeholder="e.g. Amanpreet Kaur (Room A-204)"
            value={vHost}
            onChange={(e) => setVHost(e.target.value)}
            required
          />
          <Input
            label="Purpose of Visit"
            placeholder="e.g. Parent visit / Vendor AMC inspection"
            value={vPurpose}
            onChange={(e) => setVPurpose(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setVisitorModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Issue Visitor Pass
            </Button>
          </div>
        </form>
      </Modal>

      {/* Digital Visitor Badge Modal */}
      <Modal
        isOpen={Boolean(issuedBadge)}
        onClose={() => setIssuedBadge(null)}
        title={`Digital Visitor Pass: ${issuedBadge?.badge_code}`}
        description="Time-bound campus entry badge"
        maxWidth="sm"
      >
        {issuedBadge && (
          <div className="flex flex-col items-center text-center space-y-3 py-2">
            <QrBadgePreview value={issuedBadge.badge_code} size={136} />
            <div className="text-xs space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">{issuedBadge.visitor_name}</p>
              <p className="text-muted">Host: {issuedBadge.host_name}</p>
              <p className="text-[11px] text-teal-700 dark:text-teal-300">
                Valid until: {new Date(issuedBadge.valid_until).toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* QR Location Tag Generator */}
      <QrLocationManagerModal
        isOpen={qrManagerOpen}
        onClose={() => setQrManagerOpen(false)}
        institutionId={institutionId}
      />
    </Card>
  );
};
