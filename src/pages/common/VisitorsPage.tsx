import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import {
  UserCheck,
  UserPlus,
  Search,
  LogIn,
  LogOut,
  CheckCircle2,
  XCircle,
  Clock,
  Car,
  Building2,
  Phone,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PhotoUpload } from '../../components/ui/PhotoUpload';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import type { VisitorLog, VisitorLogStatus } from '../../types';

const STATUS_FILTERS: Array<'ALL' | VisitorLogStatus> = [
  'ALL',
  'CHECKED_IN',
  'PRE_APPROVED',
  'PENDING_APPROVAL',
  'CHECKED_OUT',
  'REJECTED',
];

export const VisitorsPage: React.FC = () => {
  const { user, institution } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';
  const staffName = user?.full_name || 'Campus Security';

  const [visitors, setVisitors] = useState<VisitorLog[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | VisitorLogStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [gateCodeInput, setGateCodeInput] = useState('');

  // Pre-Approve Visitor Modal
  const [preApproveOpen, setPreApproveOpen] = useState(false);
  const [paName, setPaName] = useState('');
  const [paPhone, setPaPhone] = useState('');
  const [paOrg, setPaOrg] = useState('');
  const [paPurpose, setPaPurpose] = useState('');
  const [paDate, setPaDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paHost, setPaHost] = useState(user?.full_name || '');

  // Walk-In Log Modal
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [wiName, setWiName] = useState('');
  const [wiPhone, setWiPhone] = useState('');
  const [wiOrg, setWiOrg] = useState('');
  const [wiPurpose, setWiPurpose] = useState('');
  const [wiHost, setWiHost] = useState('');
  const [wiVehicle, setWiVehicle] = useState('');
  const [wiPhoto, setWiPhoto] = useState('');
  const [wiRequireApproval, setWiRequireApproval] = useState(true);

  useEffect(() => {
    const sync = () => setVisitors(campusStore.getVisitorLogs(instId));
    sync();
    return campusStore.subscribe(sync);
  }, [instId]);

  const kpis = useMemo(() => {
    return {
      active: visitors.filter((v) => v.status === 'CHECKED_IN').length,
      preApproved: visitors.filter((v) => v.status === 'PRE_APPROVED').length,
      pending: visitors.filter((v) => v.status === 'PENDING_APPROVAL').length,
      checkedOut: visitors.filter((v) => v.status === 'CHECKED_OUT').length,
    };
  }, [visitors]);

  const filteredVisitors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visitors.filter((v) => {
      if (statusFilter !== 'ALL' && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.visitor_name.toLowerCase().includes(q) ||
        v.phone.toLowerCase().includes(q) ||
        (v.entry_code || '').toLowerCase().includes(q) ||
        v.badge_code.toLowerCase().includes(q) ||
        v.host_name.toLowerCase().includes(q)
      );
    });
  }, [visitors, statusFilter, searchQuery]);

  const handlePreApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paName.trim() || !paPhone.trim() || !paPurpose.trim() || !paHost.trim()) return;
    const created = campusStore.createVisitorPass({
      institution_id: instId,
      visitor_name: paName,
      phone: paPhone,
      organization: paOrg,
      purpose: paPurpose,
      expected_date: paDate,
      host_name: paHost,
      approved_by: staffName,
    });
    toast.success(`Pre-approved ${created.visitor_name}. 6-Digit Entry Code: ${created.entry_code}`);
    setPreApproveOpen(false);
    setPaName('');
    setPaPhone('');
    setPaOrg('');
    setPaPurpose('');
  };

  const handleLogWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wiName.trim() || !wiPhone.trim() || !wiPurpose.trim() || !wiHost.trim()) return;
    const created = campusStore.logWalkInVisitor({
      institution_id: instId,
      visitor_name: wiName,
      phone: wiPhone,
      organization: wiOrg,
      purpose: wiPurpose,
      host_name: wiHost,
      vehicle_number: wiVehicle,
      photo_url: wiPhoto || undefined,
      checked_in_by: staffName,
      require_host_approval: wiRequireApproval,
    });
    toast.success(
      created.status === 'PENDING_APPROVAL'
        ? `Walk-in logged for ${created.visitor_name}. Awaiting host approval.`
        : `Checked in ${created.visitor_name} (Code: ${created.entry_code}).`
    );
    setWalkInOpen(false);
    setWiName('');
    setWiPhone('');
    setWiOrg('');
    setWiPurpose('');
    setWiHost('');
    setWiVehicle('');
    setWiPhoto('');
  };

  const handleGateCodeCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gateCodeInput.trim()) return;
    const res = campusStore.checkInVisitor(gateCodeInput.trim(), staffName, instId);
    if (res) {
      toast.success(`Verified code ${res.entry_code}: ${res.visitor_name} checked in.`);
      setGateCodeInput('');
    } else {
      toast.error('No matching pre-approved visitor found for that 6-digit code.');
    }
  };

  const statusBadge = (status: VisitorLogStatus) => {
    switch (status) {
      case 'CHECKED_IN':
        return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
      case 'PRE_APPROVED':
        return 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40';
      case 'PENDING_APPROVAL':
        return 'bg-amber-500/20 text-amber-300 border border-amber-500/40';
      case 'REJECTED':
        return 'bg-rose-500/20 text-rose-300 border border-rose-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Digital Visitor & Guest Entry Log</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Campus Visitor Management
          </h1>
          <p className="text-slate-200 text-sm mt-1">
            Issue 6-digit pre-approved guest passes, verify gate check-ins, and manage walk-in host approvals at {institution?.name || 'campus'}.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="border-cyan-400/50 text-cyan-200 hover:bg-cyan-500/20"
            onClick={() => setPreApproveOpen(true)}
          >
            <KeyRound className="w-4 h-4 mr-2" />
            Pre-Approve Visitor
          </Button>
          <Button
            className="bg-cyan-600 hover:bg-cyan-500 text-white"
            onClick={() => setWalkInOpen(true)}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Log Walk-In Visitor
          </Button>
        </div>
      </CollegeBackground>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-slate-900/75 border-slate-800/80 backdrop-blur-md">
            <CardContent className="p-4">
              <p className="text-xs text-slate-400">Active On Campus</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">{kpis.active}</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/75 border-slate-800/80 backdrop-blur-md">
            <CardContent className="p-4">
              <p className="text-xs text-slate-400">Pre-Approved Passes</p>
              <p className="text-2xl font-bold text-cyan-400 mt-1">{kpis.preApproved}</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/75 border-slate-800/80 backdrop-blur-md">
            <CardContent className="p-4">
              <p className="text-xs text-slate-400">Awaiting Host Approval</p>
              <p className="text-2xl font-bold text-amber-400 mt-1">{kpis.pending}</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/75 border-slate-800/80 backdrop-blur-md">
            <CardContent className="p-4">
              <p className="text-xs text-slate-400">Checked Out</p>
              <p className="text-2xl font-bold text-slate-300 mt-1">{kpis.checkedOut}</p>
            </CardContent>
          </Card>
        </div>

        {/* Gate 6-Digit Code Quick Check-In + Search & Filter */}
        <Card className="bg-slate-900/75 border-slate-800/80 backdrop-blur-md">
          <CardContent className="p-4 space-y-4">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
              <form onSubmit={handleGateCodeCheckIn} className="flex items-center gap-2">
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={6}
                    value={gateCodeInput}
                    onChange={(e) => setGateCodeInput(e.target.value)}
                    placeholder="Enter 6-digit code..."
                    className="pl-9 pr-3 py-1.5 rounded-lg text-sm bg-slate-800/90 border border-slate-700 text-white placeholder:text-slate-500 w-48 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white">
                  <LogIn className="w-3.5 h-3.5 mr-1.5" />
                  Gate Check-In
                </Button>
              </form>

              <div className="relative w-full lg:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, or 6-digit code..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg text-sm bg-slate-800/90 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    statusFilter === st
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Visitor Cards */}
        {filteredVisitors.length === 0 ? (
          <Card className="bg-slate-900/75 border-slate-800/80">
            <CardContent className="p-10 text-center text-slate-400">
              No visitor records match your current filter.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredVisitors.map((v) => (
              <Card
                key={v.id}
                className="bg-slate-900/75 border-slate-800/80 backdrop-blur-md flex flex-col justify-between"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusBadge(v.status)}`}>
                      {v.status.replace('_', ' ')}
                    </span>
                    {v.entry_code && (
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                        Code: {v.entry_code}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    {v.photo_url ? (
                      <img
                        src={v.photo_url}
                        alt={v.visitor_name}
                        className="w-11 h-11 rounded-full object-cover border border-slate-700"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400">
                        <UserCheck className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <CardTitle className="text-base text-white">{v.visitor_name}</CardTitle>
                      <CardDescription className="text-xs text-slate-400 flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> {v.organization || 'Guest / Individual'}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 text-xs">
                  <p className="text-slate-300">{v.purpose}</p>

                  <div className="space-y-1 text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{v.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Host: {v.host_name}</span>
                    </div>
                    {v.vehicle_number && (
                      <div className="flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Vehicle: {v.vehicle_number}</span>
                      </div>
                    )}
                    {v.checked_in_at && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        <span>In: {new Date(v.checked_in_at).toLocaleString()}</span>
                      </div>
                    )}
                    {v.checked_out_at && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Out: {new Date(v.checked_out_at).toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-2">
                    {v.status === 'PRE_APPROVED' && (
                      <Button
                        size="sm"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white"
                        onClick={() => {
                          campusStore.checkInVisitor(v.id, staffName, instId);
                          toast.success(`Checked in ${v.visitor_name}`);
                        }}
                      >
                        <LogIn className="w-3.5 h-3.5 mr-1.5" />
                        Check In Visitor
                      </Button>
                    )}

                    {v.status === 'PENDING_APPROVAL' && (
                      <div className="flex gap-2 w-full">
                        <Button
                          size="sm"
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white"
                          onClick={() => {
                            campusStore.approveVisitorEntry(v.id, staffName, 'APPROVE');
                            toast.success(`Approved & checked in ${v.visitor_name}`);
                          }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 border-rose-500/50 text-rose-300 hover:bg-rose-500/10"
                          onClick={() => {
                            campusStore.approveVisitorEntry(v.id, staffName, 'REJECT', 'Host unavailable');
                            toast.info(`Rejected entry for ${v.visitor_name}`);
                          }}
                        >
                          <XCircle className="w-3.5 h-3.5 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}

                    {v.status === 'CHECKED_IN' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                        onClick={() => {
                          campusStore.checkOutVisitor(v.id, staffName);
                          toast.success(`Checked out ${v.visitor_name}`);
                        }}
                      >
                        <LogOut className="w-3.5 h-3.5 mr-1.5" />
                        Check Out (1-Click)
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pre-Approve Modal */}
        <Modal
          isOpen={preApproveOpen}
          onClose={() => setPreApproveOpen(false)}
          title="Pre-Approve Expected Visitor"
          description="Generates a 6-digit gate entry code for fast security check-in."
          maxWidth="lg"
        >
          <form onSubmit={handlePreApprove} className="space-y-3.5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Visitor Name *</label>
                <input
                  type="text"
                  required
                  value={paName}
                  onChange={(e) => setPaName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Phone *</label>
                <input
                  type="text"
                  required
                  value={paPhone}
                  onChange={(e) => setPaPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Organization</label>
                <input
                  type="text"
                  value={paOrg}
                  onChange={(e) => setPaOrg(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Expected Date *</label>
                <input
                  type="date"
                  required
                  value={paDate}
                  onChange={(e) => setPaDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Host Name *</label>
              <input
                type="text"
                required
                value={paHost}
                onChange={(e) => setPaHost(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Purpose of Visit *</label>
              <textarea
                rows={2}
                required
                value={paPurpose}
                onChange={(e) => setPaPurpose(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPreApproveOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white">
                Generate 6-Digit Pass
              </Button>
            </div>
          </form>
        </Modal>

        {/* Walk-In Visitor Modal */}
        <Modal
          isOpen={walkInOpen}
          onClose={() => setWalkInOpen(false)}
          title="Log Walk-In Visitor"
          description="Capture visitor photo, vehicle number, and host details at the security gate."
          maxWidth="lg"
        >
          <form onSubmit={handleLogWalkIn} className="space-y-3.5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Visitor Name *</label>
                <input
                  type="text"
                  required
                  value={wiName}
                  onChange={(e) => setWiName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Phone *</label>
                <input
                  type="text"
                  required
                  value={wiPhone}
                  onChange={(e) => setWiPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Organization</label>
                <input
                  type="text"
                  value={wiOrg}
                  onChange={(e) => setWiOrg(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Host Name *</label>
                <input
                  type="text"
                  required
                  value={wiHost}
                  onChange={(e) => setWiHost(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Vehicle Number (Optional)</label>
                <input
                  type="text"
                  value={wiVehicle}
                  onChange={(e) => setWiVehicle(e.target.value)}
                  placeholder="PB-02-XX-1234"
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Purpose *</label>
              <textarea
                rows={2}
                required
                value={wiPurpose}
                onChange={(e) => setWiPurpose(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <PhotoUpload
              label="Visitor Photo (Optional)"
              value={wiPhoto}
              onChange={(url) => setWiPhoto(url || '')}
            />

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={wiRequireApproval}
                onChange={(e) => setWiRequireApproval(e.target.checked)}
                className="rounded border-slate-600 bg-slate-800"
              />
              Require host confirmation before check-in (PENDING_APPROVAL)
            </label>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setWalkInOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white">
                {wiRequireApproval ? 'Submit for Host Approval' : 'Check In Now'}
              </Button>
            </div>
          </form>
        </Modal>
    </div>
  );
};
