import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Briefcase,
  Building2,
  MapPin,
  CheckCircle2,
  XCircle,
  Plus,
  Award,
  Users,
  Edit3,
  FileText,
  Calendar,
  GraduationCap,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import type {
  PlacementApplication,
  PlacementApplicationStatus,
  PlacementDrive,
  PlacementDriveStatus,
  PlacementDriveType,
} from '../../types';

const PIPELINE_STAGES: PlacementApplicationStatus[] = [
  'APPLIED',
  'APTITUDE',
  'TECHNICAL',
  'HR',
  'SELECTED',
];

const ALL_STAGES: PlacementApplicationStatus[] = [
  'APPLIED',
  'APTITUDE',
  'TECHNICAL',
  'HR',
  'SHORTLISTED',
  'SELECTED',
  'REJECTED',
];

export const PlacementsPage: React.FC = () => {
  const { user, institution, role } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';
  const isTpoOrAdmin =
    role === 'institution_admin' || role === 'platform_admin' || role === 'teacher';

  const matchedStudent = campusStore
    .getStudents(instId)
    .find((s) => s.user_id === user?.id || s.email === user?.email);
  const studentCgpa = 9.12;
  const studentDept =
    user?.department_name || matchedStudent?.department_name || 'Computer Science & Engineering';
  const studentBacklogs = 0;
  const studentRoll = user?.roll_number || matchedStudent?.roll_no || '22CS104';

  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [applications, setApplications] = useState<PlacementApplication[]>([]);

  // Create / Edit Drive Modal
  const [driveModalOpen, setDriveModalOpen] = useState(false);
  const [editingDrive, setEditingDrive] = useState<PlacementDrive | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [driveType, setDriveType] = useState<PlacementDriveType>('FULL_TIME');
  const [ctcPackage, setCtcPackage] = useState('12.0 LPA');
  const [location, setLocation] = useState('Bengaluru');
  const [minCgpa, setMinCgpa] = useState('7.5');
  const [maxBacklogs, setMaxBacklogs] = useState('0');
  const [eligibleBranches, setEligibleBranches] = useState(
    'Computer Science & Engineering, Computer Science & AI'
  );
  const [driveDate, setDriveDate] = useState('2026-12-28');
  const [deadline, setDeadline] = useState('2026-12-24');
  const [driveStatus, setDriveStatus] = useState<PlacementDriveStatus>('OPEN');
  const [description, setDescription] = useState('');

  // Student Apply Modal
  const [applyingDrive, setApplyingDrive] = useState<PlacementDrive | null>(null);
  const [resumeUrl, setResumeUrl] = useState('https://drive.google.com/file/d/campus-resume');
  const [applyNote, setApplyNote] = useState('');

  // Applicants Modal for Admin/TPO
  const [managingDrive, setManagingDrive] = useState<PlacementDrive | null>(null);

  useEffect(() => {
    const update = () => {
      setDrives(campusStore.getPlacementDrives(instId));
      setApplications(campusStore.getPlacementApplications(instId));
    };
    update();
    return campusStore.subscribe(update);
  }, [instId]);

  const openCreateModal = () => {
    setEditingDrive(null);
    setCompanyName('');
    setRoleTitle('');
    setDriveType('FULL_TIME');
    setCtcPackage('12.0 LPA');
    setLocation('Bengaluru');
    setMinCgpa('7.5');
    setMaxBacklogs('0');
    setEligibleBranches('Computer Science & Engineering, Computer Science & AI');
    setDriveDate('2026-12-28');
    setDeadline('2026-12-24');
    setDriveStatus('OPEN');
    setDescription('');
    setDriveModalOpen(true);
  };

  const openEditModal = (drive: PlacementDrive) => {
    setEditingDrive(drive);
    setCompanyName(drive.company_name);
    setRoleTitle(drive.role_title);
    setDriveType(drive.drive_type);
    setCtcPackage(drive.ctc_package);
    setLocation(drive.location);
    setMinCgpa(String(drive.min_cgpa));
    setMaxBacklogs(String(drive.max_backlogs ?? 0));
    setEligibleBranches(drive.eligible_departments.join(', '));
    setDriveDate(drive.drive_date || '');
    setDeadline(drive.deadline);
    setDriveStatus(drive.status || 'OPEN');
    setDescription(drive.description);
    setDriveModalOpen(true);
  };

  const handleSaveDrive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !companyName.trim() || !roleTitle.trim()) return;

    const branches = eligibleBranches
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);
    const parsedLpa = parseFloat(ctcPackage);

    if (editingDrive) {
      campusStore.updatePlacementDrive(editingDrive.id, {
        company_name: companyName,
        role_title: roleTitle,
        drive_type: driveType,
        ctc_package: ctcPackage,
        ctc_lpa: Number.isFinite(parsedLpa) ? parsedLpa : undefined,
        location,
        min_cgpa: Number(minCgpa) || 0,
        max_backlogs: Number(maxBacklogs) || 0,
        eligible_departments: branches.length > 0 ? branches : ['All'],
        drive_date: driveDate || undefined,
        deadline,
        status: driveStatus,
        description,
      });
      toast.success(`Updated placement drive: ${companyName}`);
    } else {
      campusStore.createPlacementDrive({
        institution_id: instId,
        company_name: companyName,
        role_title: roleTitle,
        drive_type: driveType,
        ctc_package: ctcPackage,
        ctc_lpa: Number.isFinite(parsedLpa) ? parsedLpa : undefined,
        location,
        min_cgpa: Number(minCgpa) || 0,
        max_backlogs: Number(maxBacklogs) || 0,
        eligible_departments: branches.length > 0 ? branches : ['All'],
        drive_date: driveDate || undefined,
        deadline,
        status: driveStatus,
        description,
        posted_by: user.full_name,
      });
      toast.success(`Posted placement drive: ${companyName}`);
    }

    setDriveModalOpen(false);
  };

  const handleConfirmApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !applyingDrive) return;
    try {
      campusStore.applyToPlacementDrive(applyingDrive.id, user, studentRoll, studentCgpa, {
        resumeUrl,
        note: applyNote,
        department: studentDept,
        backlogs: studentBacklogs,
      });
      toast.success(`Applied to ${applyingDrive.company_name} (${applyingDrive.role_title})!`);
      setApplyingDrive(null);
      setApplyNote('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to apply.');
    }
  };

  const statusColor = (status: PlacementApplicationStatus) => {
    if (status === 'SELECTED') return 'bg-emerald-500 text-white';
    if (status === 'REJECTED') return 'bg-rose-500/20 text-rose-400 border border-rose-500/40';
    if (status === 'HR' || status === 'TECHNICAL')
      return 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40';
    return 'bg-blue-500/20 text-blue-400 border border-blue-500/40';
  };

  const myApplications = user
    ? applications.filter((a) => a.student_id === user.id)
    : [];

  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <Briefcase className="w-3.5 h-3.5" /> Training & Placement (T&P) Cell
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            {isTpoOrAdmin ? 'Placement Drives & Applicant Pipeline' : 'Campus Drives & Application Tracker'}
          </h1>
          <p className="text-xs text-slate-200">
            {isTpoOrAdmin
              ? 'Create or edit campus drives, review resumes, and advance candidates across interview rounds.'
              : 'Auto-evaluated against your CGPA, branch, and active backlogs with 1-click application tracking.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isTpoOrAdmin && (
            <Button
              size="sm"
              variant="teal"
              onClick={openCreateModal}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Create Drive
            </Button>
          )}
        </div>
      </CollegeBackground>

      {/* Student Profile Eligibility Summary */}
      {!isTpoOrAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Verified CGPA</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{studentCgpa}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Department / Branch</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{studentDept}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Active Backlogs</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{studentBacklogs}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Drives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {drives.map((drive) => {
          const driveApps = applications.filter((a) => a.drive_id === drive.id);
          const myApp = user ? driveApps.find((a) => a.student_id === user.id) : undefined;
          const eligibility = campusStore.checkPlacementEligibility(drive, {
            cgpa: studentCgpa,
            department: studentDept,
            backlogs: studentBacklogs,
          });
          const isOpen = (drive.status || 'OPEN') === 'OPEN';

          return (
            <Card
              key={drive.id}
              className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90 flex flex-col justify-between"
            >
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-cyan-300">
                      {drive.drive_type === 'INTERNSHIP' ? 'INTERNSHIP' : 'FULL-TIME'}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isOpen
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {drive.status || 'OPEN'}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                    {drive.ctc_package}
                  </span>
                </div>
                <CardTitle className="text-base font-bold mt-1 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-cyan-500" />
                  {drive.company_name} — {drive.role_title}
                </CardTitle>
                <CardDescription className="text-xs flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {drive.location}
                  </span>
                  <span>• Deadline: {drive.deadline}</span>
                  {drive.drive_date && (
                    <span className="inline-flex items-center gap-1">
                      • <Calendar className="w-3 h-3" /> Drive: {drive.drive_date}
                    </span>
                  )}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 text-xs">
                <p className="text-slate-600 dark:text-slate-300">{drive.description}</p>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-white/10 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Min CGPA: <strong>{drive.min_cgpa}</strong> • Max Backlogs:{' '}
                      <strong>{drive.max_backlogs ?? 0}</strong>
                    </span>
                    {!isTpoOrAdmin && (
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          eligibility.eligible
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-500'
                        }`}
                      >
                        {eligibility.eligible ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> Not Eligible
                          </>
                        )}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Allowed Branches: {drive.eligible_departments.join(', ')}
                  </p>
                  {!isTpoOrAdmin && !eligibility.eligible && (
                    <p className="text-[11px] text-rose-400 font-medium">
                      Reason: {eligibility.reasons.join(' • ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {!isTpoOrAdmin ? (
                    myApp ? (
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${statusColor(myApp.status)}`}>
                        Stage: {myApp.status}
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="teal"
                        disabled={!eligibility.eligible}
                        onClick={() => setApplyingDrive(drive)}
                      >
                        {eligibility.eligible ? '1-Click Apply Now' : 'Not Eligible'}
                      </Button>
                    )
                  ) : (
                    <div className="flex items-center gap-2 w-full">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setManagingDrive(drive)}
                        leftIcon={<Users className="w-3.5 h-3.5" />}
                      >
                        Applicants ({driveApps.length})
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEditModal(drive)}
                        leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                      >
                        Edit Drive
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Student Personal Application Pipeline Tracker */}
      {!isTpoOrAdmin && myApplications.length > 0 && (
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              My Application Pipeline
            </CardTitle>
            <CardDescription className="text-xs">
              Track your interview round progress across all applied campus drives.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {myApplications.map((app) => {
              const drive = drives.find((d) => d.id === app.drive_id);
              const currentIdx = PIPELINE_STAGES.indexOf(app.status);
              const isRejected = app.status === 'REJECTED';

              return (
                <div
                  key={app.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {drive?.company_name || 'Campus Drive'} — {drive?.role_title || ''}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Applied {new Date(app.applied_at).toLocaleDateString()}
                        {app.note ? ` • Note: "${app.note}"` : ''}
                      </p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </div>

                  {!isRejected && (
                    <div className="grid grid-cols-5 gap-1.5">
                      {PIPELINE_STAGES.map((stage, idx) => {
                        const reached = currentIdx >= idx || (app.status === 'SHORTLISTED' && idx <= 1);
                        return (
                          <div key={stage} className="space-y-1 text-center">
                            <div
                              className={`h-1.5 rounded-full ${
                                reached ? 'bg-cyan-500' : 'bg-slate-700'
                              }`}
                            />
                            <p
                              className={`text-[10px] font-semibold ${
                                reached ? 'text-cyan-400' : 'text-slate-500'
                              }`}
                            >
                              {stage}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* 1-Click Apply Modal (Student) */}
      <Modal
        isOpen={Boolean(applyingDrive)}
        onClose={() => setApplyingDrive(null)}
        title={applyingDrive ? `Apply to ${applyingDrive.company_name}` : 'Apply'}
        description={applyingDrive?.role_title}
      >
        {applyingDrive && (
          <form onSubmit={handleConfirmApply} className="space-y-3.5">
            <div className="p-3 rounded-xl bg-slate-800/70 border border-slate-700 text-xs text-slate-300 space-y-1">
              <p>
                <strong>Applicant:</strong> {user?.full_name} ({studentRoll})
              </p>
              <p>
                <strong>CGPA:</strong> {studentCgpa} • <strong>Branch:</strong> {studentDept}
              </p>
            </div>
            <Input
              label="Resume Link (Google Drive / Portfolio)"
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              required
            />
            <Textarea
              label="Short Note / Cover Note (Optional)"
              rows={2}
              value={applyNote}
              onChange={(e) => setApplyNote(e.target.value)}
              placeholder="Highlight key projects or availability..."
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setApplyingDrive(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="teal">
                Confirm Application
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Create / Edit Placement Drive Modal (Admin / TPO) */}
      <Modal
        isOpen={driveModalOpen}
        onClose={() => setDriveModalOpen(false)}
        title={editingDrive ? `Edit Drive: ${editingDrive.company_name}` : 'Post New Placement / Internship Drive'}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveDrive} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
            <Input label="Role Title" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} required />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Drive Type"
              value={driveType}
              onChange={(e) => setDriveType(e.target.value as PlacementDriveType)}
            >
              <option value="FULL_TIME">Full-Time</option>
              <option value="INTERNSHIP">Internship</option>
            </Select>
            <Input label="CTC / Stipend (LPA)" value={ctcPackage} onChange={(e) => setCtcPackage(e.target.value)} required />
            <Select
              label="Drive Status"
              value={driveStatus}
              onChange={(e) => setDriveStatus(e.target.value as PlacementDriveStatus)}
            >
              <option value="OPEN">OPEN</option>
              <option value="CLOSED">CLOSED</option>
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Min CGPA" type="number" step="0.1" value={minCgpa} onChange={(e) => setMinCgpa(e.target.value)} required />
            <Input label="Max Backlogs" type="number" min="0" value={maxBacklogs} onChange={(e) => setMaxBacklogs(e.target.value)} required />
            <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Drive Date" type="date" value={driveDate} onChange={(e) => setDriveDate(e.target.value)} />
            <Input label="Application Deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
          </div>
          <Input
            label="Allowed Branches (comma-separated)"
            value={eligibleBranches}
            onChange={(e) => setEligibleBranches(e.target.value)}
            required
          />
          <Textarea label="Role Description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setDriveModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="teal">{editingDrive ? 'Save Changes' : 'Publish Drive'}</Button>
          </div>
        </form>
      </Modal>

      {/* Applicant Stage Management Modal (Admin / TPO) */}
      <Modal
        isOpen={Boolean(managingDrive)}
        onClose={() => setManagingDrive(null)}
        title={`Applicants: ${managingDrive?.company_name}`}
        description={managingDrive?.role_title}
        maxWidth="lg"
      >
        {managingDrive && (
          <div className="space-y-3">
            {applications.filter((a) => a.drive_id === managingDrive.id).length === 0 ? (
              <p className="text-xs text-muted text-center py-6">No applications received yet.</p>
            ) : (
              applications
                .filter((a) => a.drive_id === managingDrive.id)
                .map((app) => (
                  <div
                    key={app.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div>
                        <span className="font-bold">{app.student_name}</span>{' '}
                        <span className="font-mono text-muted">({app.student_roll}) • CGPA {app.student_cgpa}</span>
                      </div>
                      {app.resume_url && (
                        <a
                          href={app.resume_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-cyan-400 hover:underline text-[11px]"
                        >
                          <ExternalLink className="w-3 h-3" /> View Resume
                        </a>
                      )}
                      {app.note && <p className="text-[11px] text-slate-400">Note: {app.note}</p>}
                    </div>
                    <select
                      aria-label={`Status for ${app.student_name}`}
                      value={app.status}
                      onChange={(e) => {
                        campusStore.updateApplicationStage(
                          app.id,
                          e.target.value as PlacementApplicationStatus
                        );
                        toast.success(`Updated ${app.student_name} to ${e.target.value}`);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-bold"
                    >
                      {ALL_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>
                  </div>
                ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
