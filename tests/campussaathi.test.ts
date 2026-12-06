import { describe, it, expect, beforeEach } from 'vitest';
import {
  signJwtToken,
  authorizeRoles as serverAuthorizeRoles,
} from '../server/middleware/auth';
import {
  executePostSessionsRoute,
  clearRegisteredSessions,
  type TeachingSessionRecord,
} from '../server/routes/sessions';
import { executeDashboardRoute } from '../server/routes/dashboards';
import {
  authenticateUser,
  createHttpAuthMiddleware,
  authorizeRoles,
  requireAuthorizedRoles,
  createHttpRoleMiddleware,
} from '../src/lib/authMiddleware';
import {
  campusStore,
  parseVoiceComplaint,
  suggestComplaintMetadata,
  verifyResolutionImage,
} from '../src/lib/store';
import { DEMO_USERS } from '../src/lib/mockData';
import { INDIA_STATES_AND_UTS, getDistrictsByState } from '../src/data/indiaGeography';
import { NATIONAL_INSTITUTIONS_DIRECTORY } from '../src/data/indiaInstitutions';

describe('CampusSaathi Core Platform Engine Tests', () => {
  beforeEach(() => {
    campusStore.resetToDemo();
  });

  describe('1. Smart Category & Priority Classifier', () => {
    it('correctly classifies fire/spark electrical issues as URGENT', () => {
      const res = suggestComplaintMetadata(
        'Ceiling fan sparking',
        'Loud buzzing noise and visible smoke coming from fan motor in Room 204'
      );
      expect(res.suggestedPriority).toBe('URGENT');
      expect(res.suggestedCategory).toBe('Fan or lighting');
    });

    it('correctly classifies plumbing and water leak issues', () => {
      const res = suggestComplaintMetadata(
        'Water tap dripping',
        'Overhead pipe valve leak in 2nd floor washroom'
      );
      expect(res.suggestedCategory).toBe('Water supply');
      expect(res.suggestedPriority).toBe('MEDIUM');
    });

    it('correctly identifies campus network and Wi-Fi outages', () => {
      const res = suggestComplaintMetadata(
        'Hostel Wi-Fi down',
        'Router is not connecting to eduroam network'
      );
      expect(res.suggestedCategory).toBe('Internet and Wi-Fi');
    });

    it('correctly identifies dining and mess issues', () => {
      const res = suggestComplaintMetadata(
        'Cold lunch',
        'Chapatis and dal were served cold today in dining hall'
      );
      expect(res.suggestedCategory).toBe('Mess food quality');
    });
  });

  describe('2. End-to-End Complaint Lifecycle', () => {
    it('submits a new grievance with reference number and SUBMITTED status', () => {
      const complaint = campusStore.submitComplaint({
        institution_id: 'inst-1',
        student: DEMO_USERS.student,
        category: 'Electrical',
        title: 'Damaged power outlet',
        description: 'Broken socket switch near study table 3',
        building: 'Kalpana Chawla Girls Hostel',
        block: 'Block A',
        floor: '2nd Floor',
        room_number: 'A-204',
        suggested_priority: 'HIGH',
      });

      expect(complaint.id).toBeDefined();
      expect(complaint.reference_no).toMatch(/^CS-2026-\d{4}$/);
      expect(complaint.status).toBe('SUBMITTED');
      expect(complaint.status_history.length).toBeGreaterThanOrEqual(1);
    });

    it('allows warden to assign technician and advances status to ASSIGNED', () => {
      const cmp = campusStore.getComplaints()[0];
      campusStore.assignComplaint(
        cmp.id,
        'usr-maintenance',
        'Ramesh Kumar',
        'URGENT',
        'Replace broken capacitor immediately',
        'Col. Balwinder Singh'
      );

      const updated = campusStore.getComplaintById(cmp.id);
      expect(updated?.status).toBe('ASSIGNED');
      expect(updated?.assigned_to_staff_id).toBe('usr-maintenance');
      expect(updated?.official_priority).toBe('URGENT');
    });

    it('allows technician to update progress and upload resolution photo', () => {
      const cmp = campusStore.getComplaints()[0];

      // Step A: In Progress
      campusStore.updateWorkOrder(
        cmp.id,
        'IN_PROGRESS',
        'Parts fetched, work started',
        undefined,
        'Ramesh Kumar'
      );
      let current = campusStore.getComplaintById(cmp.id);
      expect(current?.status).toBe('IN_PROGRESS');

      // Step B: Submit for Verification with Photo Proof
      const mockResolutionPhoto = 'data:image/png;base64,mockRepairProof123';
      campusStore.updateWorkOrder(
        cmp.id,
        'AWAITING_VERIFICATION',
        'Capacitor replaced and tested at full speed',
        mockResolutionPhoto,
        'Ramesh Kumar'
      );

      current = campusStore.getComplaintById(cmp.id);
      expect(current?.status).toBe('AWAITING_VERIFICATION');
      expect(current?.resolution_photo_url).toBe(mockResolutionPhoto);
    });

    it('allows warden to verify resolution proof and mark as RESOLVED', () => {
      const cmp = campusStore.getComplaints()[0];
      campusStore.verifyResolution(
        cmp.id,
        'RESOLVE',
        'Col. Balwinder Singh',
        'Visual proof inspected and verified on site'
      );

      const updated = campusStore.getComplaintById(cmp.id);
      expect(updated?.status).toBe('RESOLVED');
      expect(updated?.verified_warden_name).toBe('Col. Balwinder Singh');
      expect(updated?.resolved_at).toBeDefined();
    });

    it('allows warden to reopen complaint if resolution is inadequate', () => {
      const cmp = campusStore.getComplaints()[0];
      campusStore.verifyResolution(
        cmp.id,
        'REOPEN',
        'Col. Balwinder Singh',
        'Fan still wobbling; balance blades'
      );

      const updated = campusStore.getComplaintById(cmp.id);
      expect(updated?.status).toBe('REOPENED');
    });
  });

  describe('3. Duplicate Grievance Clustering', () => {
    it('detects duplicate complaints when matching category and building', () => {
      const dupe = campusStore.checkForDuplicates({
        institution_id: 'inst-1',
        category: 'Fan or lighting',
        building: 'Kalpana Chawla Girls Hostel',
        floor: '2nd Floor',
      });

      expect(dupe).toBeDefined();
      expect(dupe?.reference_no).toBe('CS-2026-1001');
    });
  });

  describe('4. Parent-Student Linking Security Workflow', () => {
    it('creates a parent link request in PENDING state', () => {
      const req = campusStore.submitParentLinkRequest({
        parent: DEMO_USERS.parent,
        institution_id: 'inst-1',
        student_enrollment_no: 'KCET/2023/BTECH/099',
        student_name: 'Simran Sharma',
        verification_pin: '7732',
        relationship_type: 'FATHER',
      });

      expect(req.status).toBe('PENDING');
      expect(req.verification_pin).toBe('7732');
    });

    it('requires admin approval before parent can access student records', () => {
      const pendingReq = campusStore.getParentRequests().find((r) => r.status === 'PENDING');
      expect(pendingReq).toBeDefined();

      if (pendingReq) {
        campusStore.approveParentLinkRequest(pendingReq.id, 'Prof. Gurpreet Singh');
        const approvedReq = campusStore.getParentRequests().find((r) => r.id === pendingReq.id);
        expect(approvedReq?.status).toBe('APPROVED');
      }
    });
  });

  describe('5. Multi-Tenant Isolation', () => {
    it('isolates complaints by institution_id', () => {
      const khalsaComplaints = campusStore.getComplaints('inst-1');
      const otherComplaints = campusStore.getComplaints('inst-2');

      expect(khalsaComplaints.length).toBeGreaterThan(0);
      expect(otherComplaints.every((c) => c.institution_id === 'inst-2')).toBe(true);
    });
  });

  describe('6. Attendance Percentage Formula', () => {
    it('calculates correct attendance percentage', () => {
      const totalSessions = 20;
      const presentSessions = 17;
      const percentage = (presentSessions / totalSessions) * 100;
      expect(percentage).toBe(85.0);
    });
  });

  describe('7. Dynamic College Theme & Branding Engine', () => {
    it('allows authorized institution admin to update college branding & theme', () => {
      const targetInst = campusStore.getInstitutions()[0];
      const newBg = 'https://images.unsplash.com/photo-campus-test';
      const newTagline = 'Innovate • Empower • Excel';

      const ok = campusStore.updateInstitutionBranding(
        targetInst.id,
        {
          background_images: [newBg],
          hero_tagline: newTagline,
          theme_config: {
            primary_color: '#0A1128',
            secondary_color: '#3B82F6',
            accent_color: '#10B981',
            custom_tagline: newTagline,
          },
        },
        'Prof. Gurpreet Singh',
        'institution_admin'
      );

      expect(ok).toBe(true);
      const updated = campusStore.getInstitutions().find((i) => i.id === targetInst.id);
      expect(updated?.background_images?.[0]).toBe(newBg);
      expect(updated?.hero_tagline).toBe(newTagline);
      expect(updated?.theme_config?.primary_color).toBe('#0A1128');
    });

    it('rejects branding update attempts from unauthorized student roles', () => {
      const targetInst = campusStore.getInstitutions()[0];
      const ok = campusStore.updateInstitutionBranding(
        targetInst.id,
        { hero_tagline: 'Unauthorized override attempt' },
        'Amanpreet Kaur',
        'student'
      );

      expect(ok).toBe(false);
    });

    it('registers new institution with pending approval and custom visual branding', () => {
      const newInst = campusStore.registerInstitution({
        name: 'Punjab Technical University',
        code: 'PTU',
        type: 'State Technical University',
        official_email: 'registrar@ptu.ac.in',
        state: 'Punjab',
        city: 'Kapurthala',
        campus_count: 3,
        background_images: ['https://images.unsplash.com/photo-ptu-campus'],
        logo_url: 'data:image/png;base64,mockPtuLogo',
        hero_tagline: 'Technical Leadership for North India',
      });

      expect(newInst.id).toBeDefined();
      expect(newInst.status).toBe('PENDING_APPROVAL');
      expect(newInst.background_images?.[0]).toBe('https://images.unsplash.com/photo-ptu-campus');
      expect(newInst.logo_url).toBe('data:image/png;base64,mockPtuLogo');
    });
  });

  describe('8. Role-Based Registration & College Verification Codes (Parts 10, 11, 12)', () => {
    it('validates official campus verification code successfully', () => {
      const res = campusStore.validateRoleInvitation('inst-1', 'teacher', 'KC-FAC-2026');
      expect(res.valid).toBe(true);
      expect(res.invitation?.code).toBe('KC-FAC-2026');
    });

    it('rejects verification code from a different institution (cross-tenant restriction)', () => {
      // KC code attempted for LPU
      const res = campusStore.validateRoleInvitation('inst-2', 'teacher', 'KC-FAC-2026');
      expect(res.valid).toBe(false);
      expect(res.message).toContain('belongs to a different institution');
    });

    it('rejects verification code intended for a different role (privilege escalation prevention)', () => {
      // Admin code attempted for student role
      const res = campusStore.validateRoleInvitation('inst-1', 'student', 'KC-ADM-2026');
      expect(res.valid).toBe(false);
      expect(res.message).toContain('authorized for institution admin');
    });

    it('successfully registers user with verified role and increments code usage', () => {
      const initialUsage = campusStore.getRoleInvitations('inst-1').find((i) => i.code === 'KC-WAR-2026')?.usage_count || 0;

      const reg = campusStore.registerUserWithRole({
        role: 'warden',
        full_name: 'Dr. Paramjit Kaur',
        email: 'paramjit.warden@khalsa.edu.in',
        institution_id: 'inst-1',
        verification_code: 'KC-WAR-2026',
        hostel_assignment: 'Kalpana Chawla Girls Hostel',
        employee_id: 'WDN-GIRLS-01',
      });

      expect(reg.success).toBe(true);
      expect(reg.user?.role).toBe('warden');
      expect(reg.user?.institution_name).toContain('Khalsa College');

      const updatedUsage = campusStore.getRoleInvitations('inst-1').find((i) => i.code === 'KC-WAR-2026')?.usage_count;
      expect(updatedUsage).toBe(initialUsage + 1);
    });

    it('blocks public self-registration for Platform Super Admin accounts', () => {
      const reg = campusStore.registerUserWithRole({
        role: 'platform_admin',
        full_name: 'Malicious Attacker',
        email: 'hacker@platform.com',
        institution_id: 'inst-1',
      });

      expect(reg.success).toBe(false);
      expect(reg.message).toContain('cannot be self-registered publicly');
    });
  });

  describe('9. Nationwide India Geography & Higher-Ed Directory (Parts 22, 23)', () => {
    it('contains all 28 Indian States and 8 Union Territories', () => {
      const states = INDIA_STATES_AND_UTS.filter((item) => item.type === 'State');
      const uts = INDIA_STATES_AND_UTS.filter((item) => item.type === 'Union Territory');

      expect(states.length).toBe(28);
      expect(uts.length).toBe(8);
      expect(INDIA_STATES_AND_UTS.length).toBe(36);
    });

    it('provides valid districts for major education states (Punjab, Delhi, Karnataka, Maharashtra)', () => {
      const punjabDistricts = getDistrictsByState('Punjab');
      expect(punjabDistricts).toContain('Amritsar');
      expect(punjabDistricts).toContain('Ludhiana');

      const delhiDistricts = getDistrictsByState('Delhi (NCT)');
      expect(delhiDistricts).toContain('New Delhi');
      expect(delhiDistricts).toContain('Dwarka');

      const karnatakaDistricts = getDistrictsByState('Karnataka');
      expect(karnatakaDistricts).toContain('Bengaluru Urban');
      expect(karnatakaDistricts).toContain('Mysuru');

      const fallback = getDistrictsByState('Unknown State');
      expect(fallback).toEqual(['Main Campus']);
    });

    it('provides national institutions directory with accredited central/state/autonomous institutions', () => {
      expect(NATIONAL_INSTITUTIONS_DIRECTORY.length).toBeGreaterThan(15);

      const kcet = NATIONAL_INSTITUTIONS_DIRECTORY.find((i) => i.shortCode === 'KCET');
      expect(kcet).toBeDefined();
      expect(kcet?.state).toBe('Punjab');
      expect(kcet?.district).toBe('Amritsar');

      const iitd = NATIONAL_INSTITUTIONS_DIRECTORY.find((i) => i.shortCode === 'IITD');
      expect(iitd).toBeDefined();
      expect(iitd?.category).toBe('IIT/NIT/IIIT');

      const lpu = NATIONAL_INSTITUTIONS_DIRECTORY.find((i) => i.shortCode === 'LPU');
      expect(lpu).toBeDefined();
      expect(lpu?.category).toBe('Private University');
    });
  });

  describe('10. Application Tenant Verification ON/OFF Toggle & Authorization Engine', () => {
    it('allows Platform Super Admin to toggle verification ON, setting status to APPROVED', () => {
      // inst-4 is initialized as PENDING_APPROVAL with verification_enabled: false
      const initialInst = campusStore.getInstitutions().find((i) => i.id === 'inst-4');
      expect(initialInst?.verification_enabled).toBe(false);
      expect(initialInst?.status).toBe('PENDING_APPROVAL');

      // Superadmin turns ON verification
      const res = campusStore.toggleInstitutionVerification(
        'inst-4',
        true,
        'platform_admin',
        'Dr. Jaspreet Singh'
      );

      expect(res.success).toBe(true);
      expect(res.message).toContain('verification enabled (ON)');

      const updatedInst = campusStore.getInstitutions().find((i) => i.id === 'inst-4');
      expect(updatedInst?.verification_enabled).toBe(true);
      expect(updatedInst?.status).toBe('APPROVED');

      // Audit log must be recorded
      const logs = campusStore.getAuditLogs();
      const audit = logs.find((l) => l.action === 'TOGGLE_TENANT_VERIFICATION' && l.details.includes('ON'));
      expect(audit).toBeDefined();
      expect(audit?.actor_role).toBe('platform_admin');
    });

    it('allows Platform Super Admin to toggle verification OFF, setting status to PENDING_APPROVAL', () => {
      // inst-1 is initialized with verification_enabled: true
      const initialInst = campusStore.getInstitutions().find((i) => i.id === 'inst-1');
      expect(initialInst?.verification_enabled).toBe(true);
      expect(initialInst?.status).toBe('APPROVED');

      // Superadmin turns OFF verification
      const res = campusStore.toggleInstitutionVerification(
        'inst-1',
        false,
        'platform_admin',
        'Dr. Jaspreet Singh'
      );

      expect(res.success).toBe(true);
      expect(res.message).toContain('verification disabled (OFF)');

      const updatedInst = campusStore.getInstitutions().find((i) => i.id === 'inst-1');
      expect(updatedInst?.verification_enabled).toBe(false);
      expect(updatedInst?.status).toBe('PENDING_APPROVAL');

      // Audit log must be recorded
      const logs = campusStore.getAuditLogs();
      const audit = logs.find((l) => l.action === 'TOGGLE_TENANT_VERIFICATION' && l.details.includes('OFF'));
      expect(audit).toBeDefined();
      expect(audit?.actor_role).toBe('platform_admin');
    });

    it('strictly denies non-superadmin roles and generates a security alert audit log', () => {
      const unauthorizedRoles = ['student', 'warden', 'institution_admin', 'teacher', 'parent'] as const;

      for (const role of unauthorizedRoles) {
        const res = campusStore.toggleInstitutionVerification(
          'inst-1',
          false,
          role,
          `Malicious ${role}`
        );

        expect(res.success).toBe(false);
        expect(res.message).toContain('Unauthorized');

        // Target institution state must remain untouched
        const inst = campusStore.getInstitutions().find((i) => i.id === 'inst-1');
        expect(inst?.verification_enabled).toBe(true);
      }

      // Security alerts must be logged
      const securityAlerts = campusStore.getAuditLogs().filter((l) => l.action === 'SECURITY_ALERT');
      expect(securityAlerts.length).toBeGreaterThanOrEqual(unauthorizedRoles.length);
    });

    it('returns an error when attempting to toggle a nonexistent institution', () => {
      const res = campusStore.toggleInstitutionVerification(
        'non-existent-inst-id',
        true,
        'platform_admin',
        'Dr. Jaspreet Singh'
      );

      expect(res.success).toBe(false);
      expect(res.message).toContain('not found');
    });

    it('defaults new institution registrations to verification_enabled: false', () => {
      const newInst = campusStore.registerInstitution({
        name: 'New Technical Institute',
        code: 'NTI',
        type: 'Engineering College',
        official_email: 'admin@nti.edu.in',
        state: 'Punjab',
        city: 'Jalandhar',
        campus_count: 1,
      });

      expect(newInst.verification_enabled).toBe(false);
      expect(newInst.status).toBe('PENDING_APPROVAL');
    });
  });

  describe('11. Theme Preference Engine & Mode Persistence', () => {
    it('supports Light, Dark, and System Default theme modes and handles persistence cleanly', () => {
      const THEME_STORAGE_KEY = 'campussaathi_theme_preference';
      const validThemes = ['light', 'dark', 'system'] as const;

      // Mock storage for environments without native localStorage
      const mockStorage: Record<string, string> = {};
      const storage = {
        getItem: (k: string) => mockStorage[k] || null,
        setItem: (k: string, v: string) => { mockStorage[k] = v; },
      };

      validThemes.forEach((theme) => {
        storage.setItem(THEME_STORAGE_KEY, theme);
        expect(storage.getItem(THEME_STORAGE_KEY)).toBe(theme);
      });
    });
  });

  describe('12. 15-Day & Monthly Attendance Submission & Approval Workflow', () => {
    it('allows faculty to configure 15-day and monthly submission policy', () => {
      const cfg = campusStore.updateAttendanceConfig('inst-1', {
        frequency: '15_DAY',
        approval_required: true,
        current_period_name: 'Cycle 1 (1st - 15th Nov 2026)',
        period_start_date: '2026-11-01',
        period_end_date: '2026-11-15',
        submission_deadline: '2026-11-18',
      });

      expect(cfg.frequency).toBe('15_DAY');
      expect(cfg.approval_required).toBe(true);
      expect(cfg.current_period_name).toBe('Cycle 1 (1st - 15th Nov 2026)');
    });

    it('submits a 15-day attendance report for administrative review', () => {
      const subm = campusStore.submitAttendanceReport({
        institution_id: 'inst-1',
        period_name: 'Cycle 1 (1st - 15th Nov 2026)',
        frequency: '15_DAY',
        subject_name: 'Artificial Intelligence & Neural Nets',
        course_name: 'B.Tech Computer Science & Engineering',
        semester: 6,
        section: 'Section A',
        teacher_id: 'usr-teacher-1',
        teacher_name: 'Dr. Neha Verma',
        total_conducted: 12,
        total_records: 84,
        present_count: 76,
        absent_count: 5,
        late_count: 3,
        excused_count: 0,
        average_attendance_pct: 92.2,
        records_count: 84,
      });

      expect(subm.id).toBeDefined();
      expect(subm.status).toBe('PENDING_APPROVAL');
      expect(subm.records_count).toBe(84);
    });

    it('allows college administrator to approve or reject attendance submissions with feedback', () => {
      const pending = campusStore.getAttendanceSubmissions('inst-1').find((s) => s.status === 'PENDING_APPROVAL');
      expect(pending).toBeDefined();

      if (pending) {
        const approved = campusStore.reviewAttendanceSubmission(
          pending.id,
          'APPROVE',
          'Prof. Gurpreet Singh (College Admin)'
        );
        expect(approved).toBe(true);

        const updated = campusStore.getAttendanceSubmissions('inst-1').find((s) => s.id === pending.id);
        expect(updated?.status).toBe('APPROVED');
        expect(updated?.reviewed_by).toContain('Prof. Gurpreet Singh');
      }
    });
  });

  describe('13. Excel & CSV Attendance Import Parser & Row-Level Validation', () => {
    it('successfully validates and parses valid CSV attendance rows', () => {
      const validCsv = `Roll Number,Student Name,Date,Status
22CS104,Amanpreet Kaur,2026-10-30,Present
22CS105,Simran Sharma,2026-10-30,Present
22CS107,Harpreet Singh,2026-10-30,Late`;

      const result = campusStore.validateAndParseAttendanceCSV(
        validCsv,
        'inst-1',
        'B.Tech Computer Science & Engineering',
        6,
        'Cybersecurity & Cryptography'
      );

      expect(result.summary.errorCount).toBe(0);
      expect(result.validRecords.length).toBe(3);
      expect(result.validRecords[0].status).toBe('PRESENT');
      expect(result.validRecords[2].status).toBe('LATE');
    });

    it('rejects unknown roll numbers not enrolled in the course/semester', () => {
      const invalidCsv = `Roll Number,Student Name,Date,Status
99CS999,Unknown Student,2026-10-30,Present`;

      const result = campusStore.validateAndParseAttendanceCSV(
        invalidCsv,
        'inst-1',
        'B.Tech Computer Science & Engineering',
        6,
        'Cybersecurity & Cryptography'
      );

      expect(result.summary.errorCount).toBe(1);
      expect(result.errors[0].error).toContain('not enrolled');
      expect(result.validRecords.length).toBe(0);
    });

    it('rejects invalid dates and invalid attendance statuses with helpful messages', () => {
      const badDataCsv = `Roll Number,Student Name,Date,Status
22CS104,Amanpreet Kaur,invalid-date-format,Present
22CS105,Simran Sharma,2026-10-30,UNKNOWN_STATUS`;

      const result = campusStore.validateAndParseAttendanceCSV(
        badDataCsv,
        'inst-1',
        'B.Tech Computer Science & Engineering',
        6,
        'Cybersecurity & Cryptography'
      );

      expect(result.summary.errorCount).toBe(2);
      expect(result.errors.some((e) => e.error.includes('date'))).toBe(true);
      expect(result.errors.some((e) => e.error.includes('status'))).toBe(true);
    });

    it('detects duplicate student attendance entries within the upload file', () => {
      const dupeCsv = `Roll Number,Student Name,Date,Status
22CS104,Amanpreet Kaur,2026-10-30,Present
22CS104,Amanpreet Kaur,2026-10-30,Absent`;

      const result = campusStore.validateAndParseAttendanceCSV(
        dupeCsv,
        'inst-1',
        'B.Tech Computer Science & Engineering',
        6,
        'Cybersecurity & Cryptography'
      );

      expect(result.summary.errorCount).toBe(1);
      expect(result.errors[0].error).toContain('Duplicate entry');
    });
  });

  describe('14. Accurate Attendance Calculator & Formula Integrity', () => {
    it('calculates attendance percentage accurately and handles zero sessions without division by zero', () => {
      // 1. Existing student with recorded classes
      const calc = campusStore.calculateStudentAttendance('22CS104', 'inst-1');
      expect(calc.conductedSessions).toBeGreaterThan(0);
      expect(calc.overallPercentage).toBeTypeOf('number');
      expect(calc.subjectWise.length).toBeGreaterThanOrEqual(1);

      // 2. Student with 0 recorded sessions returns null / NOT_STARTED without NaN
      const zeroCalc = campusStore.calculateStudentAttendance('22CS110', 'inst-1', 'Non-Existent Subject');
      expect(zeroCalc.conductedSessions).toBe(0);
      expect(zeroCalc.overallPercentage).toBeNull();
    });

    it('identifies attendance shortages when percentage falls below statutory 75%', () => {
      const calc = campusStore.calculateStudentAttendance('22CS104', 'inst-1');
      const daa = calc.subjectWise.find((s) => s.subjectName.includes('Algorithms'));
      if (daa && daa.percentage !== null) {
        expect(daa.status).toBe('SHORTAGE');
      }
    });
  });

  describe('15. Controlled Attendance Correction Workflow', () => {
    it('creates an attendance correction request and preserves original record', () => {
      const req = campusStore.requestAttendanceCorrection({
        institution_id: 'inst-1',
        attendance_record_id: 'att-5',
        student_id: 'stu-101',
        student_name: 'Amanpreet Kaur',
        roll_no: '22CS104',
        subject_name: 'Design & Analysis of Algorithms',
        session_date: '2026-10-26',
        original_status: 'ABSENT',
        proposed_status: 'EXCUSED',
        reason: 'Medical certificate submitted for fever',
        requested_by_name: 'Dr. S. K. Mahajan',
        requested_by_role: 'teacher',
      });

      expect(req.id).toBeDefined();
      expect(req.status).toBe('PENDING');

      // Review and approve
      const approved = campusStore.reviewAttendanceCorrection(
        req.id,
        'APPROVE',
        'Prof. Gurpreet Singh (College Admin)',
        'Medical certificate verified with campus dispensary'
      );
      expect(approved).toBe(true);

      const updated = campusStore.getAttendanceCorrections('inst-1').find((c) => c.id === req.id);
      expect(updated?.status).toBe('APPROVED');
    });
  });

  describe('16. Assignment Creation, Submission & Grading Lifecycle', () => {
    it('allows teacher to publish assignment, student to submit, and teacher to grade with feedback', () => {
      // 1. Teacher creates assignment
      const asg = campusStore.createAssignment({
        institution_id: 'inst-1',
        course_name: 'B.Tech Computer Science & Engineering',
        semester: 6,
        section: 'Section A',
        subject_name: 'Distributed Cloud Systems',
        title: 'MapReduce Cluster Benchmark Analysis',
        description: 'Run WordCount on 50GB corpus and graph execution times against worker node counts.',
        due_date: '2026-11-20T23:59:00Z',
        max_marks: 40,
        created_by_name: 'Prof. Ankit Saxena',
      });

      expect(asg.id).toBeDefined();

      // 2. Student submits assignment
      const subm = campusStore.submitAssignment({
        assignment_id: asg.id,
        institution_id: 'inst-1',
        student_id: 'stu-101',
        student_name: 'Amanpreet Kaur',
        student_roll: '22CS104',
        submission_text: 'Benchmarked with 2, 4, 8, and 16 worker nodes. Linear speedup verified up to 8 nodes.',
        attachment_name: 'mapreduce_benchmark_report.pdf',
      });

      expect(subm.status).toBe('SUBMITTED');

      // 3. Teacher evaluates and grades submission
      const graded = campusStore.gradeAssignmentSubmission(
        subm.id,
        38,
        'Excellent scaling graphs and analysis of network I/O bottlenecks.',
        'Prof. Ankit Saxena'
      );

      expect(graded).toBe(true);
      const updatedSubm = campusStore.getAssignmentSubmissions(asg.id).find((s) => s.id === subm.id);
      expect(updatedSubm?.status).toBe('GRADED');
      expect(updatedSubm?.marks).toBe(38);
    });
  });

  describe('17. Examinations & Results Publication Gating', () => {
    it('creates examinations and restricts student results visibility until officially published', () => {
      const exam = campusStore.createExamination({
        institution_id: 'inst-1',
        name: 'Unit Assessment 2 - Spring 2026',
        academic_year: 'Academic Year 2025-2026',
        course_name: 'B.Tech Computer Science & Engineering',
        semester: 6,
        subject_name: 'Artificial Intelligence & Neural Nets',
        exam_date: '2026-11-12',
        start_time: '10:00 AM',
        end_time: '11:30 AM',
        venue: 'Room 201',
        max_marks: 30,
        status: 'SCHEDULED',
      });

      expect(exam.id).toBeDefined();

      // Record result (draft, not published)
      const res = campusStore.recordExamResult({
        institution_id: 'inst-1',
        exam_id: exam.id,
        exam_name: exam.name,
        student_id: 'stu-101',
        student_name: 'Amanpreet Kaur',
        student_roll: '22CS104',
        subject_name: exam.subject_name,
        marks_obtained: 28,
        max_marks: 30,
        is_published: false,
      });

      expect(res.grade).toBe('O');

      // Student view MUST NOT see unpublished results
      const studentResultsBefore = campusStore.getExamResults('inst-1', exam.id, '22CS104', true);
      expect(studentResultsBefore.length).toBe(0);

      // Admin publishes results
      campusStore.publishExamResults(exam.id);

      // Student view CAN now see published results
      const studentResultsAfter = campusStore.getExamResults('inst-1', exam.id, '22CS104', true);
      expect(studentResultsAfter.length).toBe(1);
      expect(studentResultsAfter[0].marks_obtained).toBe(28);
    });
  });

  describe('18. Multi-College Tenant Data Isolation', () => {
    it('strictly isolates course, subject, and student records between colleges', () => {
      const inst1Courses = campusStore.getCourses('inst-1');
      const inst2Courses = campusStore.getCourses('inst-2');

      // Courses belonging to inst-1 must have inst-1 as institution_id
      expect(inst1Courses.every((c) => c.institution_id === 'inst-1')).toBe(true);
      expect(inst2Courses.every((c) => c.institution_id === 'inst-2')).toBe(true);

      // Student roster of inst-1 must not leak into inst-2
      const inst1Students = campusStore.getStudents('inst-1');
      const inst2Students = campusStore.getStudents('inst-2');
      expect(inst1Students.some((s) => s.roll_no === '22CS104')).toBe(true);
      expect(inst2Students.some((s) => s.roll_no === '22CS104')).toBe(false);
    });
  });

  describe('19. Support Helpdesk, Bug Reporting & Feedback Engine', () => {
    it('successfully submits a support ticket with CS-SUP format ID and initial Open status', () => {
      const res = campusStore.submitSupportTicket({
        name: 'Harpreet Singh',
        email: 'harpreet@kcet.edu.in',
        phone: '9876543210',
        category: 'General Inquiries',
        subject: 'Inquiry regarding 15-day attendance cycle',
        description: 'Need clarification on how attendance locks operate for lab practicals.',
      });

      expect(res.success).toBe(true);
      expect(res.id).toMatch(/^CS-SUP-\d{4}-\d{4}$/);
      expect(res.ticket?.status).toBe('Open');

      // Verify ticket can be retrieved
      const found = campusStore.getSupportTicketById(res.id!);
      expect(found).toBeDefined();
      expect(found?.email).toBe('harpreet@kcet.edu.in');
    });

    it('blocks spam submissions using honeypot detection', () => {
      const spamRes = campusStore.submitSupportTicket({
        name: 'Bot Spammer',
        email: 'spam@bot.net',
        category: 'General Inquiries',
        subject: 'SEO Services Promo',
        description: 'Buy cheap backlink services today!',
        honeypot: 'filled_by_bot',
      });

      expect(spamRes.success).toBe(false);
      expect(spamRes.error).toContain('Spam submission detected');
    });

    it('validates mandatory fields and attachment size limit (max 5MB)', () => {
      const invalidEmail = campusStore.submitSupportTicket({
        name: 'Test User',
        email: 'not-an-email',
        category: 'General Inquiries',
        subject: 'Valid Subject',
        description: 'Detailed description with sufficient characters.',
      });
      expect(invalidEmail.success).toBe(false);

      const oversizedFile = campusStore.submitSupportTicket({
        name: 'Test User',
        email: 'valid@college.edu',
        category: 'General Inquiries',
        subject: 'Valid Subject',
        description: 'Detailed description with sufficient characters.',
        attachment_size_mb: 8.5,
      });
      expect(oversizedFile.success).toBe(false);
      expect(oversizedFile.error).toContain('5 MB');
    });

    it('allows updating support ticket status and adding admin notes', () => {
      const res = campusStore.submitSupportTicket({
        name: 'Simran Kaur',
        email: 'simran@college.edu',
        category: 'Attendance Issues',
        subject: 'Attendance discrepancy in Mathematics',
        description: 'Attendance was marked absent on Oct 24 due to sports event duty.',
      });

      const updated = campusStore.updateSupportTicketStatus(
        res.id!,
        'Resolved',
        'Verified with Sports Director and marked present in system.'
      );
      expect(updated).toBe(true);

      const ticket = campusStore.getSupportTicketById(res.id!);
      expect(ticket?.status).toBe('Resolved');
      expect(ticket?.admin_notes).toContain('Sports Director');
    });

    it('submits feedback with CS-FDB format ID and captures ratings', () => {
      const res = campusStore.submitFeedback({
        user_name: 'Jasleen Kaur',
        user_email: 'jasleen@college.edu',
        category: 'User Experience (UI/UX)',
        title: 'Loving the dark mode aesthetics',
        comment: 'The glassmorphic dashboard looks incredible on tablet and desktop.',
        rating: 5,
      });

      expect(res.success).toBe(true);
      expect(res.id).toMatch(/^CS-FDB-\d{4}-\d{4}$/);
      expect(res.feedback?.rating).toBe(5);

      const all = campusStore.getFeedbacks();
      expect(all.some((f) => f.id === res.id)).toBe(true);
    });

    it('submits a bug report with CS-BUG format ID, severity, and environment tracking', () => {
      const res = campusStore.submitBugReport({
        reporter_name: 'Ankit Sharma',
        email: 'ankit@college.edu',
        category: 'Visual / Styling Glitch',
        severity: 'Medium (Partial function blocked)',
        title: 'Dropdown menu clipped in mobile viewport',
        steps_to_reproduce: 'Open menu on iPhone 12 Mini and scroll down',
        actual_behavior: 'Bottom 2 links are cut off by navigation bar',
        expected_behavior: 'Menu should scroll smoothly within viewport',
        browser_info: 'Safari on iOS 17.4 | Screen: 375x812',
      });

      expect(res.success).toBe(true);
      expect(res.id).toMatch(/^CS-BUG-\d{4}-\d{4}$/);
      expect(res.report?.severity).toBe('Medium (Partial function blocked)');
      expect(res.report?.browser_info).toContain('iOS 17.4');
    });
  });

  describe('20. Authentication & Credentials Security Verification', () => {
    it('authenticates demo persona with valid default password', () => {
      const res = campusStore.authenticateUser('amanpreet.cse@khalsa.edu.in', 'password123');
      expect(res.success).toBe(true);
      expect(res.user?.role).toBe('student');
      expect(res.user?.full_name).toBe('Amanpreet Kaur');
    });

    it('rejects demo persona login when incorrect password is provided', () => {
      const res = campusStore.authenticateUser('amanpreet.cse@khalsa.edu.in', 'wrongpass999');
      expect(res.success).toBe(false);
      expect(res.message).toContain('Invalid password');
    });

    it('rejects authentication for non-existent unregistered emails', () => {
      const res = campusStore.authenticateUser('nonexistent.ghost@nowhere.in', 'somepassword');
      expect(res.success).toBe(false);
      expect(res.message).toContain('No account found');
    });

    it('registers a new student with password and verifies login authentication', () => {
      const reg = campusStore.registerUserWithRole({
        role: 'student',
        full_name: 'Simranjeet Singh',
        email: 'simranjeet.bca@khalsa.edu.in',
        password: 'SecurePassword@2026',
        institution_id: 'inst-1',
        roll_no: 'KC-BCA-2026-99',
        semester: 2,
        course_name: 'Bachelor of Computer Applications',
      });

      expect(reg.success).toBe(true);

      // Successful auth with registered password
      const authSuccess = campusStore.authenticateUser('simranjeet.bca@khalsa.edu.in', 'SecurePassword@2026');
      expect(authSuccess.success).toBe(true);
      expect(authSuccess.user?.full_name).toBe('Simranjeet Singh');

      // Failed auth with wrong password
      const authFail = campusStore.authenticateUser('simranjeet.bca@khalsa.edu.in', 'WrongPassword123');
      expect(authFail.success).toBe(false);
      expect(authFail.message).toContain('Incorrect password');
    });
  });

  describe('12. Section 1: AI & Smart Automation', () => {
    it('flags predictive maintenance hotspots when 3+ similar issues occur in same location & category', () => {
      for (let i = 1; i <= 3; i++) {
        campusStore.submitComplaint({
          institution_id: 'inst-1',
          student: DEMO_USERS.student,
          category: 'Water supply',
          title: `Pipe leak incident #${i}`,
          description: 'Recurring overhead water pipe leakage near washroom',
          building: 'Shaheed Bhagat Singh Boys Hostel',
          block: 'Block C',
          floor: '3rd Floor',
          room_number: `C-30${i}`,
          suggested_priority: 'HIGH',
        });
      }

      const inst1Alerts = campusStore.getPredictiveMaintenanceAlerts('inst-1', 30, 3);
      const inst2Alerts = campusStore.getPredictiveMaintenanceAlerts('inst-2', 30, 3);

      const hotspot = inst1Alerts.find(
        (a) =>
          a.building === 'Shaheed Bhagat Singh Boys Hostel' &&
          a.block === 'Block C' &&
          a.floor === '3rd Floor' &&
          a.category === 'Water supply'
      );

      expect(hotspot).toBeDefined();
      expect(hotspot?.incident_count).toBeGreaterThanOrEqual(3);
      expect(hotspot?.severity).toBe('HIGH');
      expect(inst2Alerts.some((a) => a.building === 'Shaheed Bhagat Singh Boys Hostel')).toBe(false);
    });

    it('parses multilingual voice transcripts (English, Hindi, Punjabi) to auto-fill complaint fields', () => {
      const en = parseVoiceComplaint(
        'Ceiling fan sparking in Kalpana Chawla Girls Hostel Block A 2nd floor Room A-204 urgent',
        'en-IN'
      );
      expect(en.suggestedCategory).toBe('Fan or lighting');
      expect(en.suggestedPriority).toBe('URGENT');
      expect(en.suggestedBuilding).toBe('Kalpana Chawla Girls Hostel');
      expect(en.suggestedBlock).toBe('Block A');
      expect(en.suggestedFloor).toBe('2nd Floor');
      expect(en.suggestedRoomNumber).toBe('A-204');

      const hi = parseVoiceComplaint(
        'ब्लॉक B के 2nd floor कमरा B-201 में पानी का नल लीक हो रहा है',
        'hi-IN'
      );
      expect(hi.suggestedCategory).toBe('Water supply');
      expect(hi.suggestedBlock).toBe('Block B');
      expect(hi.suggestedFloor).toBe('2nd Floor');
      expect(hi.suggestedRoomNumber).toBe('B-201');

      const pa = parseVoiceComplaint(
        'ਬਲਾਕ A ਕਮਰਾ A-108 ਵਿੱਚ ਪੱਖਾ ਖਰਾਬ ਹੈ ਤੁਰੰਤ ਦੇਖੋ',
        'pa-IN'
      );
      expect(pa.suggestedCategory).toBe('Fan or lighting');
      expect(pa.suggestedPriority).toBe('URGENT');
      expect(pa.suggestedBlock).toBe('Block A');
      expect(pa.suggestedRoomNumber).toBe('A-108');
    });

    it('verifies before/after resolution images with deterministic offline heuristic', async () => {
      const resolved = await verifyResolutionImage({
        problemPhotoUrl: 'data:image/png;base64,before123',
        resolutionPhotoUrl: 'data:image/png;base64,after456',
        category: 'Fan or lighting',
        title: 'Broken ceiling fan',
        resolutionNotes: 'Replaced capacitor and tested fan at full speed',
      });
      expect(resolved.status).toBe('Likely Resolved');
      expect(resolved.confidence).toBeGreaterThanOrEqual(80);
      expect(resolved.mode).toBe('heuristic');

      const mismatch = await verifyResolutionImage({
        problemPhotoUrl: 'data:image/png;base64,samephoto',
        resolutionPhotoUrl: 'data:image/png;base64,samephoto',
        category: 'Electrical',
      });
      expect(mismatch.status).toBe('Mismatch Detected');

      const missing = await verifyResolutionImage({
        problemPhotoUrl: 'data:image/png;base64,before123',
        resolutionPhotoUrl: undefined,
      });
      expect(missing.status).toBe('Needs Manual Check');
    });
  });

  describe('13. Section 2: Hostel & Campus Operations', () => {
    it('resolves QR location tags and isolates them by institution_id', () => {
      const kcTag = campusStore.resolveQrLocationByCode('CS-QR-KC-A204', 'inst-1');
      expect(kcTag).toBeDefined();
      expect(kcTag?.building).toBe('Kalpana Chawla Girls Hostel');
      expect(kcTag?.block).toBe('Block A');
      expect(kcTag?.floor).toBe('2nd Floor');
      expect(kcTag?.room_or_zone).toBe('A-204');
      expect(kcTag?.suggested_category).toBe('Fan or lighting');

      // Cross-tenant isolation: LPU tag must not resolve under inst-1
      const crossTenant = campusStore.resolveQrLocationByCode('CS-QR-LPU-BH4', 'inst-1');
      expect(crossTenant).toBeUndefined();

      const created = campusStore.createQrLocation({
        institution_id: 'inst-1',
        building: 'Central Library',
        block: 'North Wing',
        floor: '1st Floor',
        room_or_zone: 'Reading Hall 1',
        asset_type: 'COMMON_AREA',
        suggested_category: 'Library',
      });
      expect(created.code).toContain('CS-QR-1');
      expect(campusStore.resolveQrLocationByCode(created.code, 'inst-1')?.room_or_zone).toBe('Reading Hall 1');
    });

    it('executes full Gate Pass approval chain: REQUESTED -> PARENT_APPROVED -> WARDEN_APPROVED -> CHECKED_OUT -> CHECKED_IN', () => {
      const req = campusStore.requestGatePass({
        institution_id: 'inst-1',
        student_id: 'usr-student',
        student_name: 'Amanpreet Kaur',
        student_roll: '22CS104',
        hostel_block: 'Block A',
        room_number: 'A-204',
        pass_type: 'NIGHT_OUT',
        destination: 'Chandigarh',
        reason: 'Tech Fest',
        departure_time: '2026-12-05T08:00:00Z',
        expected_return_time: '2099-12-06T20:00:00Z',
      });
      expect(req.status).toBe('REQUESTED');

      const parentApproved = campusStore.parentReviewGatePass(req.id, 'APPROVE', 'Harpreet Singh', 'Safe travels');
      expect(parentApproved?.status).toBe('PARENT_APPROVED');

      const wardenApproved = campusStore.wardenReviewGatePass(req.id, 'APPROVE', 'Col. Balwinder Singh', 'Approved');
      expect(wardenApproved?.status).toBe('WARDEN_APPROVED');

      const checkedOut = campusStore.securityScanGatePass(req.pass_code, 'CHECK_OUT', 'Gate Guard 1', 'inst-1');
      expect(checkedOut?.status).toBe('CHECKED_OUT');
      expect(checkedOut?.checked_out_at).toBeDefined();

      const checkedIn = campusStore.securityScanGatePass(req.pass_code, 'CHECK_IN', 'Gate Guard 2', 'inst-1');
      expect(checkedIn?.status).toBe('CHECKED_IN');
      expect(checkedIn?.checked_in_at).toBeDefined();
      expect(checkedIn?.is_late_return).toBe(false);
    });

    it('links hostel room inventory asset issues to maintenance complaints and tracks visitor logs', () => {
      const rooms = campusStore.getHostelRooms('inst-1');
      expect(rooms.length).toBeGreaterThan(0);

      const targetRoom = rooms[0];
      const targetAsset = targetRoom.assets[0];
      const res = campusStore.reportRoomAssetIssue(targetRoom.id, targetAsset.id, DEMO_USERS.warden);
      expect(res.complaint).toBeDefined();
      expect(res.room?.assets[0].condition).toBe('NEEDS_REPAIR');
      expect(res.room?.assets[0].linked_complaint_id).toBe(res.complaint?.id);

      const visitor = campusStore.registerVisitor({
        institution_id: 'inst-1',
        visitor_name: 'Rajinder Pal',
        phone: '+91 98765 00001',
        id_type: 'Aadhaar',
        id_last4: '1122',
        purpose: 'Parent visit',
        host_name: 'Amanpreet Kaur',
        checked_in_by: 'Gate Security',
      });
      expect(visitor.status).toBe('CHECKED_IN');
      expect(visitor.badge_code).toMatch(/^VIS-2026-\d+$/);

      const checkedOutVisitor = campusStore.checkoutVisitor(visitor.id, 'Gate Security');
      expect(checkedOutVisitor?.status).toBe('CHECKED_OUT');
      expect(checkedOutVisitor?.checked_out_at).toBeDefined();
    });
  });

  describe('14. Admin Student Management (Add, Edit, Delete, PIN & Hostel Sync)', () => {
    it('auto-generates Parent Link PIN and prevents duplicate Roll Number or Email per institution', () => {
      const enrolled = campusStore.addStudent({
        institution_id: 'inst-1',
        user_id: 'usr-new-1',
        full_name: 'Manpreet Singh',
        email: 'manpreet.22cs199@khalsa.ac.in',
        enrollment_no: 'KCET/2023/BTECH/199',
        roll_no: '22CS199',
        current_semester: 6,
        batch_year: 2023,
        department_name: 'Computer Science & Engineering',
        course_name: 'B.Tech Computer Science & Engineering',
        is_hostel_resident: true,
        hostel_block: 'Block B',
        room_number: 'B-112',
      });

      expect(enrolled.parent_link_pin).toMatch(/^\d{6}$/);

      // Duplicate roll number in same institution must throw
      expect(() =>
        campusStore.addStudent({
          institution_id: 'inst-1',
          user_id: 'usr-new-2',
          full_name: 'Duplicate Roll',
          email: 'other@khalsa.ac.in',
          enrollment_no: 'KCET/2023/BTECH/200',
          roll_no: '22cs199',
          current_semester: 6,
          batch_year: 2023,
          department_name: 'Computer Science & Engineering',
          course_name: 'B.Tech Computer Science & Engineering',
        })
      ).toThrow(/Duplicate Roll Number/);

      // Duplicate email in same institution must throw
      expect(() =>
        campusStore.addStudent({
          institution_id: 'inst-1',
          user_id: 'usr-new-3',
          full_name: 'Duplicate Email',
          email: 'MANPREET.22CS199@KHALSA.AC.IN',
          enrollment_no: 'KCET/2023/BTECH/201',
          roll_no: '22CS201',
          current_semester: 6,
          batch_year: 2023,
          department_name: 'Computer Science & Engineering',
          course_name: 'B.Tech Computer Science & Engineering',
        })
      ).toThrow(/Duplicate Email/);

      // Same roll number in a different institution (inst-2) is allowed
      const lpuStudent = campusStore.addStudent({
        institution_id: 'inst-2',
        user_id: 'usr-lpu-199',
        full_name: 'LPU Student',
        email: 'student199@lpu.in',
        enrollment_no: 'LPU/2023/199',
        roll_no: '22CS199',
        current_semester: 4,
        batch_year: 2024,
        department_name: 'Computer Science & Engineering',
        course_name: 'B.Tech CSE',
      });
      expect(lpuStudent.institution_id).toBe('inst-2');
    });

    it('releases assigned hostel bed, unlinks pending parent requests, and logs audit entry on deleteStudent', () => {
      const enrolled = campusStore.addStudent({
        institution_id: 'inst-1',
        user_id: 'usr-del-1',
        full_name: 'Navjot Kaur',
        email: 'navjot.del@khalsa.ac.in',
        enrollment_no: 'KCET/2023/BTECH/250',
        roll_no: '22CS250',
        current_semester: 6,
        batch_year: 2023,
        department_name: 'Computer Science & Engineering',
        course_name: 'B.Tech Computer Science & Engineering',
        is_hostel_resident: true,
        hostel_block: 'Block B',
        room_number: 'B-112',
      });

      const roomBefore = campusStore.getHostelRooms('inst-1').find((r) => r.room_number === 'B-112');
      expect(roomBefore?.assigned_students.some((s) => s.roll_no === '22CS250')).toBe(true);
      const bedsBefore = roomBefore?.occupied_beds || 0;

      // Create a pending parent link request & active gate pass for this student
      campusStore.submitParentLinkRequest({
        parent: DEMO_USERS.parent,
        institution_id: 'inst-1',
        student_enrollment_no: 'KCET/2023/BTECH/250',
        student_name: 'Navjot Kaur',
        verification_pin: enrolled.parent_link_pin || '123456',
        relationship_type: 'MOTHER',
      });

      const gp = campusStore.requestGatePass({
        institution_id: 'inst-1',
        student_id: enrolled.id,
        student_name: 'Navjot Kaur',
        student_roll: '22CS250',
        hostel_block: 'Block B',
        room_number: 'B-112',
        pass_type: 'DAY_OUTING',
        destination: 'Amritsar',
        reason: 'Shopping',
        departure_time: '2026-12-05T10:00:00Z',
        expected_return_time: '2026-12-05T18:00:00Z',
      });
      expect(campusStore.getGatePasses('inst-1').some((g) => g.id === gp.id)).toBe(true);

      const deleted = campusStore.deleteStudent(enrolled.id, 'Prof. Gurpreet Singh');
      expect(deleted).toBe(true);

      expect(campusStore.getGatePasses('inst-1').some((g) => g.id === gp.id)).toBe(false);

      const roomAfter = campusStore.getHostelRooms('inst-1').find((r) => r.room_number === 'B-112');
      expect(roomAfter?.assigned_students.some((s) => s.roll_no === '22CS250')).toBe(false);
      expect(roomAfter?.occupied_beds).toBe(bedsBefore - 1);

      const pendingLeft = campusStore
        .getParentRequests()
        .filter((r) => r.student_enrollment_no === 'KCET/2023/BTECH/250' && r.status === 'PENDING');
      expect(pendingLeft.length).toBe(0);

      const logs = campusStore.getAuditLogs().filter((l) => l.institution_id === 'inst-1');
      expect(logs.some((l) => l.action === 'DELETE_STUDENT' && l.details.includes('22CS250'))).toBe(true);
    });
  });

  describe('15. Section 3: Communication & Engagement', () => {
    it('auto-escalates overdue complaints on SLA breach and logs audit + external alert', () => {
      const cmp = campusStore.submitComplaint({
        institution_id: 'inst-1',
        student: DEMO_USERS.student,
        category: 'Electrical',
        title: 'Urgent breaker trip',
        description: 'Main breaker tripping repeatedly',
        building: 'Kalpana Chawla Girls Hostel',
        suggested_priority: 'URGENT',
      });

      expect(cmp.escalation_level).toBe('WARDEN');

      // Simulate SLA breach -> escalates WARDEN -> CHIEF_WARDEN
      const breached = campusStore.simulateSlaBreach(cmp.id);
      expect(breached?.escalation_level).toBe('CHIEF_WARDEN');

      // Second overdue check -> escalates CHIEF_WARDEN -> INSTITUTION_ADMIN
      campusStore.checkAndEscalateOverdueComplaints('inst-1');
      const updated = campusStore.getComplaintById(cmp.id);
      expect(updated?.escalation_level).toBe('INSTITUTION_ADMIN');

      const slaLogs = campusStore
        .getAuditLogs()
        .filter((l) => l.action === 'SLA_ESCALATION' && l.details.includes(cmp.reference_no));
      expect(slaLogs.length).toBeGreaterThanOrEqual(1);
    });

    it('tracks idempotent notice read-receipts per user and isolates by institution_id', () => {
      const notice = campusStore.publishCampusNotice({
        institution_id: 'inst-1',
        title: 'Hostel Inspection Notice',
        content: 'Fire safety drill tomorrow at 10 AM.',
        author_name: 'Col. Balwinder Singh',
        author_role: 'warden',
        target_audience: 'HOSTEL_RESIDENTS',
        priority: 'HOSTEL',
        target_recipient_count: 100,
      });

      expect(notice.read_receipts.length).toBe(0);

      campusStore.markNoticeAsRead(notice.id, DEMO_USERS.student);
      // Marking read again by the same user must remain idempotent
      const afterRepeat = campusStore.markNoticeAsRead(notice.id, DEMO_USERS.student);
      expect(afterRepeat?.read_receipts.length).toBe(1);

      campusStore.markNoticeAsRead(notice.id, DEMO_USERS.warden);
      const afterSecondUser = campusStore.getCampusNotices('inst-1').find((n) => n.id === notice.id);
      expect(afterSecondUser?.read_receipts.length).toBe(2);
    });

    it('handles Lost & Found claim workflow: OPEN -> CLAIM_PENDING -> VERIFIED_HANDOVER and rejection back to OPEN', () => {
      const item = campusStore.postLostFoundItem({
        institution_id: 'inst-1',
        kind: 'FOUND',
        title: 'Black Wireless Earbuds Case',
        category: 'Electronics',
        description: 'Found in CSE Lab 2',
        last_seen_zone: 'Academic Block • Lab 2',
        occurred_at: '2026-12-04T10:00:00Z',
        verification_question: 'What color silicone cover is on it?',
        posted_by: DEMO_USERS.teacher,
      });
      expect(item.status).toBe('OPEN');

      const claimed = campusStore.submitLostFoundClaim(item.id, DEMO_USERS.student, 'Dark green cover');
      expect(claimed?.status).toBe('CLAIM_PENDING');

      const rejected = campusStore.reviewLostFoundClaim(item.id, 'REJECT_CLAIM', 'Col. Balwinder Singh');
      expect(rejected?.status).toBe('OPEN');

      campusStore.submitLostFoundClaim(item.id, DEMO_USERS.student, 'Navy blue cover with scratch');
      const handedOver = campusStore.reviewLostFoundClaim(item.id, 'VERIFY_HANDOVER', 'Col. Balwinder Singh');
      expect(handedOver?.status).toBe('VERIFIED_HANDOVER');
      expect(handedOver?.verified_by_name).toBe('Col. Balwinder Singh');
    });
  });

  describe('16. Section 4: Student Daily Utility & Engagement (Meal Skip & Campus Events)', () => {
    it('enforces 4-hour meal skip cutoff, calculates rebates, and computes Mess Manager expected headcount', () => {
      // Cutoff enforcement: 1 hour before LUNCH (13:00 -> 12:00) must reject when bypassCutoff is false
      const oneHourBeforeMs = Date.parse('2026-12-06T12:00:00');
      expect(() =>
        campusStore.skipMeal({
          institution_id: 'inst-1',
          student_id: 'usr-student',
          student_name: 'Amanpreet Kaur',
          student_roll: '22CS104',
          meal_date: '2026-12-06',
          meal_type: 'LUNCH',
          bypassCutoff: false,
          nowMs: oneHourBeforeMs,
        })
      ).toThrow(/4 hours/);

      // 6 hours before LUNCH (07:00) succeeds with ₹75 rebate
      const sixHoursBeforeMs = Date.parse('2026-12-06T07:00:00');
      const skip = campusStore.skipMeal({
        institution_id: 'inst-1',
        student_id: 'usr-student',
        student_name: 'Amanpreet Kaur',
        student_roll: '22CS104',
        meal_date: '2026-12-06',
        meal_type: 'LUNCH',
        bypassCutoff: false,
        nowMs: sixHoursBeforeMs,
      });
      expect(skip.rebate_amount).toBe(75);

      const summary = campusStore.getMessHeadcountSummary('inst-1', '2026-12-06');
      expect(summary.byMeal.LUNCH.skipped).toBe(1);
      expect(summary.byMeal.LUNCH.expected).toBe(Math.max(0, summary.totalHostelResidents - 1));
      expect(summary.totalRebateInr).toBe(75);
      expect(summary.estimatedWasteSavedKg).toBe(0.5); // 0.45 rounded to 1 decimal
    });

    it('enforces event seat capacity and issues E-Certificate upon QR check-in', () => {
      const evt = campusStore.createCampusEvent({
        institution_id: 'inst-1',
        title: 'Cloud Native Micro-Workshop',
        club_name: 'DSC Khalsa',
        category: 'Workshop',
        description: 'Hands-on Kubernetes lab',
        event_date: '2026-12-20T10:00:00Z',
        venue: 'Lab 101',
        capacity: 1,
        registration_deadline: '2026-12-19T23:59:00Z',
        organizer_name: 'Prof. Gurpreet Singh',
      });

      const reg1 = campusStore.registerForEvent(evt.id, DEMO_USERS.student, '22CS104');
      expect(reg1.status).toBe('REGISTERED');
      expect(reg1.qr_pass_code).toContain('22CS104');

      // Second student exceeds capacity=1
      expect(() =>
        campusStore.registerForEvent(evt.id, DEMO_USERS.warden, 'WAR-01')
      ).toThrow(/capacity/);

      const checkedIn = campusStore.checkInEventParticipant(reg1.qr_pass_code, 'inst-1');
      expect(checkedIn?.status).toBe('CHECKED_IN');
      expect(checkedIn?.certificate_id).toMatch(/^CERT-INST-1-\d+$/);
    });
  });

  describe('17. Section 5: Communication & Notifications (Preferences, Outbox & Broadcasts)', () => {
    it('enforces notification preference filtering and formats WhatsApp/Telegram outbox dispatches', async () => {
      // Amanpreet (usr-student) has SLA_ESCALATION disabled in DEMO_NOTIFICATION_PREFS
      const skipped = await campusStore.dispatchExternalAlert({
        institutionId: 'inst-1',
        recipientUserId: 'usr-student',
        recipientName: 'Amanpreet Kaur',
        eventType: 'SLA_ESCALATION',
        messageText: '[CampusSaathi] Should be filtered out',
      });
      expect(skipped.length).toBe(0);

      // GATE_PASS_APPROVAL is enabled on both WhatsApp & Telegram
      const sent = await campusStore.dispatchExternalAlert({
        institutionId: 'inst-1',
        recipientUserId: 'usr-student',
        recipientName: 'Amanpreet Kaur',
        eventType: 'GATE_PASS_APPROVAL',
        messageText: '[CampusSaathi] Gate Pass GP-2026-101 approved!',
      });
      expect(sent.length).toBe(2);
      expect(sent.map((l) => l.channel)).toEqual(expect.arrayContaining(['WHATSAPP', 'TELEGRAM']));
      expect(sent[0].delivery_mode).toBe('DEMO_OUTBOX');
    });

    it('isolates campus broadcasts by institution_id and target_roles with acknowledge/dismiss tracking', () => {
      const bc = campusStore.publishCampusBroadcast({
        institution_id: 'inst-1',
        title: 'Fire Drill in Block A',
        message: 'Assemble at Main Lawn at 4 PM.',
        severity: 'EMERGENCY',
        target_roles: ['student', 'warden'],
        target_hostel_block: 'Block A',
        sender_name: 'Col. Balwinder Singh',
        sender_role: 'warden',
      });

      // Visible to student & warden in inst-1
      expect(campusStore.getCampusBroadcasts('inst-1', 'student').some((b) => b.id === bc.id)).toBe(true);
      expect(campusStore.getCampusBroadcasts('inst-1', 'warden').some((b) => b.id === bc.id)).toBe(true);
      // Not targeted to mess_manager
      expect(campusStore.getCampusBroadcasts('inst-1', 'mess_manager').some((b) => b.id === bc.id)).toBe(false);
      // Isolated from inst-2
      expect(campusStore.getCampusBroadcasts('inst-2', 'student').some((b) => b.id === bc.id)).toBe(false);

      const acked = campusStore.acknowledgeBroadcast(bc.id, 'usr-student');
      expect(acked?.acknowledged_by).toContain('usr-student');
    });
  });

  describe('18. Section 6: PWA Offline Queue, SLA Analytics, Compliance & Biometric Sync', () => {
    it('queues offline actions and replays them automatically upon syncOfflineQueue', () => {
      campusStore.setSimulatedOffline(true);
      expect(campusStore.isOfflineMode()).toBe(true);

      const initialComplaints = campusStore.getComplaints('inst-1').length;
      const queued = campusStore.queueOfflineAction(
        'SUBMIT_COMPLAINT',
        'inst-1',
        'Offline Corridor Light Issue',
        {
          student: DEMO_USERS.student,
          category: 'Fan or lighting',
          title: 'Corridor Tube Light Dead',
          description: 'Recorded offline near Block A stairs',
          building: 'Kalpana Chawla Girls Hostel',
          suggested_priority: 'MEDIUM',
        }
      );

      expect(queued.status).toBe('QUEUED');
      expect(campusStore.getOfflineQueue('inst-1').length).toBe(1);

      campusStore.setSimulatedOffline(false);
      const syncRes = campusStore.syncOfflineQueue('inst-1');
      expect(syncRes.syncedCount).toBe(1);
      expect(syncRes.remainingCount).toBe(0);
      expect(campusStore.getComplaints('inst-1').length).toBe(initialComplaints + 1);
      expect(campusStore.getOfflineQueue('inst-1')[0].status).toBe('SYNCED');
    });

    it('calculates technician SLA metrics, category breakdown, and generates compliance exports', () => {
      const cmp = campusStore.getComplaints('inst-1')[0];
      campusStore.assignComplaint(
        cmp.id,
        'usr-maintenance',
        'Ramesh Kumar',
        'HIGH',
        'Inspect immediately',
        'Col. Balwinder Singh'
      );
      campusStore.verifyResolution(cmp.id, 'RESOLVE', 'Col. Balwinder Singh', 'Verified');

      const metrics = campusStore.getTechnicianMetrics('inst-1');
      const ramesh = metrics.find((m) => m.staff_name === 'Ramesh Kumar');
      expect(ramesh).toBeDefined();
      expect(ramesh?.resolved_count).toBeGreaterThanOrEqual(1);
      expect(ramesh?.first_pass_approval_rate).toBeGreaterThanOrEqual(0);

      const breakdown = campusStore.getSlaCategoryBreakdown('inst-1');
      expect(breakdown.length).toBeGreaterThan(0);

      const exportRes = campusStore.generateComplianceExport(
        'inst-1',
        'GRIEVANCE_SLA',
        'Prof. Gurpreet Singh',
        'CSV'
      );
      expect(exportRes.meta.record_count).toBeGreaterThan(0);
      expect(exportRes.content).toContain('Reference,Category,Priority');
    });

    it('validates biometric CSV rows (invalid status, unknown roll, duplicates) and merges valid punches', () => {
      const csv = [
        'student_roll_no,date,session_label,status',
        '22CS104,2026-12-09,Morning Biometric Lab,PRESENT',
        '22CS104,2026-12-09,Morning Biometric Lab,PRESENT', // duplicate in file
        'UNKNOWN-999,2026-12-09,Morning Biometric Lab,PRESENT', // unknown roll
        '22CS105,2026-12-09,Morning Biometric Lab,INVALID_STAT', // invalid status
      ].join('\n');

      const parsed = campusStore.parseBiometricCsv('inst-1', csv);
      expect(parsed.length).toBe(4);
      expect(parsed[0].valid).toBe(true);
      expect(parsed[1].valid).toBe(false);
      expect(parsed[1].is_duplicate).toBe(true);
      expect(parsed[2].valid).toBe(false);
      expect(parsed[3].valid).toBe(false);

      const beforeAtt = campusStore.getAttendance().length;
      const result = campusStore.commitBiometricImport('inst-1', parsed, 'Prof. Gurpreet Singh');
      expect(result.importedCount).toBe(1);
      expect(result.skippedCount).toBe(3);
      expect(campusStore.getAttendance().length).toBe(beforeAtt + 1);
    });
  });

  describe('19. Admin Faculty / Teacher Management (Add, Delete & Duplicate Validation)', () => {
    it('prevents duplicate employee_id or email per institution and allows same employee_id across institutions', () => {
      const added = campusStore.addTeacher({
        institution_id: 'inst-1',
        user_id: 'usr-tch-new',
        full_name: 'Dr. Jaswinder Kaur',
        employee_id: 'KCET-FAC-901',
        email: 'jaswinder.cse@khalsa.edu.in',
        phone: '+91 98155 00901',
        department: 'Computer Science & Engineering',
        designation: 'Associate Professor',
        assigned_subjects: ['Cloud Computing'],
        assigned_classes: [],
      });

      expect(added.id).toBeDefined();
      expect(campusStore.getTeachers('inst-1').some((t) => t.employee_id === 'KCET-FAC-901')).toBe(true);

      // Duplicate employee_id in same institution must throw
      expect(() =>
        campusStore.addTeacher({
          institution_id: 'inst-1',
          user_id: 'usr-tch-dup1',
          full_name: 'Dup Emp',
          employee_id: 'kcet-fac-901',
          email: 'other.fac@khalsa.edu.in',
          department: 'Computer Science & Engineering',
          designation: 'Assistant Professor',
          assigned_subjects: [],
          assigned_classes: [],
        })
      ).toThrow(/Duplicate Employee ID/);

      // Duplicate email in same institution must throw
      expect(() =>
        campusStore.addTeacher({
          institution_id: 'inst-1',
          user_id: 'usr-tch-dup2',
          full_name: 'Dup Email',
          employee_id: 'KCET-FAC-902',
          email: 'JASWINDER.CSE@KHALSA.EDU.IN',
          department: 'Computer Science & Engineering',
          designation: 'Assistant Professor',
          assigned_subjects: [],
          assigned_classes: [],
        })
      ).toThrow(/Duplicate Email/);

      // Same employee_id in inst-2 is allowed
      const lpuFac = campusStore.addTeacher({
        institution_id: 'inst-2',
        user_id: 'usr-lpu-fac',
        full_name: 'LPU Faculty',
        employee_id: 'KCET-FAC-901',
        email: 'fac901@lpu.co.in',
        department: 'Computer Science & Engineering',
        designation: 'Professor',
        assigned_subjects: [],
        assigned_classes: [],
      });
      expect(lpuFac.institution_id).toBe('inst-2');
    });

    it('deletes teacher safely, unassigns subjects, and logs audit entry', () => {
      const added = campusStore.addTeacher({
        institution_id: 'inst-1',
        user_id: 'usr-tch-del',
        full_name: 'Prof. Harmanpreet Singh',
        employee_id: 'KCET-FAC-950',
        email: 'harman.del@khalsa.edu.in',
        department: 'Computer Science & Engineering',
        designation: 'Assistant Professor',
        assigned_subjects: ['Data Structures'],
        assigned_classes: [],
      });

      const deleted = campusStore.deleteTeacher(added.id, 'inst-1', 'Prof. Gurpreet Singh');
      expect(deleted).toBe(true);
      expect(campusStore.getTeachers('inst-1').some((t) => t.id === added.id)).toBe(false);

      const logs = campusStore.getAuditLogs().filter((l) => l.institution_id === 'inst-1');
      expect(logs.some((l) => l.action === 'DELETE_TEACHER' && l.details.includes('KCET-FAC-950'))).toBe(true);
    });
  });

  describe('20. Fees Payment Gateway, Academic Calendar & Placement Portal', () => {
    it('calculates overdue late fees, processes payment, and issues digital receipt', () => {
      const demand = campusStore.createFeeDemand({
        institution_id: 'inst-1',
        student_id: 'usr-student',
        student_name: 'Amanpreet Kaur',
        student_roll: '22CS104',
        category: 'HOSTEL',
        title: 'Test Overdue Hostel Fee',
        amount: 10000,
        due_date: '2026-11-30',
        late_fee_per_day: 50,
      });

      const fiveDaysLateMs = Date.parse('2026-12-05T12:00:00');
      const lateFee = campusStore.calculateLateFee(demand, fiveDaysLateMs);
      expect(lateFee).toBe(250);

      const paid = campusStore.payFeeDemand(demand.id, 'UPI', fiveDaysLateMs);
      expect(paid?.status).toBe('PAID');
      expect(paid?.paid_amount).toBe(10250);
      expect(paid?.receipt_no).toMatch(/^RCPT-INST-1-\d+$/);
    });

    it('supports adding, editing, and deleting academic calendar events', () => {
      const ev = campusStore.addCalendarEvent({
        institution_id: 'inst-1',
        title: 'Mid-Sem Practical Viva',
        event_type: 'EXAM',
        start_date: '2026-12-16',
        end_date: '2026-12-16',
        description: 'CSE Lab Viva',
      });

      const updated = campusStore.updateCalendarEvent(ev.id, { title: 'Mid-Sem Final Viva' });
      expect(updated?.title).toBe('Mid-Sem Final Viva');

      const deleted = campusStore.deleteCalendarEvent(ev.id);
      expect(deleted).toBe(true);
      expect(campusStore.getCalendarEvents('inst-1').some((c) => c.id === ev.id)).toBe(false);
    });

    it('enforces CGPA eligibility and updates placement application statuses', () => {
      const highBarDrive = campusStore.createPlacementDrive({
        institution_id: 'inst-1',
        company_name: 'Quant Lab',
        role_title: 'Research Engineer',
        drive_type: 'FULL_TIME',
        ctc_package: '40 LPA',
        location: 'Mumbai',
        min_cgpa: 9.5,
        eligible_departments: ['Computer Science & AI'],
        deadline: '2026-12-30',
        description: 'Quant systems role',
        posted_by: 'TPO',
      });

      // Student with 9.12 CGPA cannot apply to min_cgpa 9.5 drive
      expect(() =>
        campusStore.applyToPlacementDrive(highBarDrive.id, DEMO_USERS.student, '22CS104', 9.12)
      ).toThrow(/Ineligible/);

      const openDrive = campusStore.createPlacementDrive({
        institution_id: 'inst-1',
        company_name: 'CloudScale',
        role_title: 'Backend SDE',
        drive_type: 'FULL_TIME',
        ctc_package: '16 LPA',
        location: 'Bengaluru',
        min_cgpa: 8.0,
        eligible_departments: ['Computer Science & AI'],
        deadline: '2026-12-30',
        description: 'Go & Kubernetes role',
        posted_by: 'TPO',
      });

      const app = campusStore.applyToPlacementDrive(openDrive.id, DEMO_USERS.student, '22CS104', 9.12);
      expect(app.status).toBe('APPLIED');

      const shortlisted = campusStore.updatePlacementApplicationStatus(app.id, 'SHORTLISTED');
      expect(shortlisted?.status).toBe('SHORTLISTED');
    });
  });

  describe('21. Smart Canteen Management Module', () => {
    it('places a canteen order, generates a CS-XXX token, and transitions through KDS statuses', () => {
      const items = campusStore.getCanteenItems('inst-1').filter((i) => i.is_available);
      expect(items.length).toBeGreaterThanOrEqual(2);

      const order = campusStore.placeCanteenOrder(
        'usr-student',
        'inst-1',
        [
          { itemId: items[0].id, quantity: 2 },
          { itemId: items[1].id, quantity: 1 },
        ],
        'Extra spicy',
        'Amanpreet Kaur'
      );

      expect(order.token_number).toMatch(/^CS-\d{3,}$/);
      expect(order.status).toBe('PLACED');
      expect(order.payment_status).toBe('PAID');
      expect(order.total_amount).toBe(items[0].price * 2 + items[1].price);

      const prep = campusStore.updateCanteenOrderStatus(order.id, 'PREPARING');
      expect(prep?.status).toBe('PREPARING');

      const ready = campusStore.updateCanteenOrderStatus(order.id, 'READY');
      expect(ready?.status).toBe('READY');
      const notifs = campusStore.getNotifications('usr-student');
      expect(notifs.some((n) => n.title.includes(order.token_number))).toBe(true);

      const completed = campusStore.updateCanteenOrderStatus(order.id, 'COMPLETED');
      expect(completed?.status).toBe('COMPLETED');
    });

    it('isolates canteen items and orders strictly by institution_id and enforces stock availability', () => {
      const inst1Items = campusStore.getCanteenItems('inst-1');
      const inst2Items = campusStore.getCanteenItems('inst-2');

      expect(inst1Items.every((i) => i.institution_id === 'inst-1')).toBe(true);
      expect(inst2Items.every((i) => i.institution_id === 'inst-2')).toBe(true);
      expect(inst1Items.some((i) => i.id === inst2Items[0]?.id)).toBe(false);

      const inst1Orders = campusStore.getCanteenOrders('inst-1');
      const inst2Orders = campusStore.getCanteenOrders('inst-2');
      expect(inst1Orders.every((o) => o.institution_id === 'inst-1')).toBe(true);
      expect(inst2Orders.every((o) => o.institution_id === 'inst-2')).toBe(true);

      // Toggle an available item to Sold Out and verify order rejection
      const firstAvail = inst1Items.find((i) => i.is_available)!;
      campusStore.toggleCanteenItemAvailability(firstAvail.id);
      expect(() =>
        campusStore.placeCanteenOrder('usr-student', 'inst-1', [{ itemId: firstAvail.id, quantity: 1 }])
      ).toThrow(/Sold Out/);
    });
  });

  describe('22. Digital Gate Pass & Outpass Overdue Flagging', () => {
    it('supports HOME_VISIT / MEDICAL passes and auto-flags CHECKED_OUT passes past expected_return_time as OVERDUE', () => {
      const pass = campusStore.requestGatePass({
        institution_id: 'inst-1',
        student_id: 'usr-student',
        student_name: 'Amanpreet Kaur',
        student_roll: '22CS104',
        hostel_block: 'Block A',
        room_number: 'A-204',
        pass_type: 'HOME_VISIT',
        destination: 'Patiala (Home)',
        reason: 'Family function',
        departure_time: '2099-12-06T09:00:00Z',
        expected_return_time: '2099-12-06T18:00:00Z',
      });

      campusStore.parentDecideGatePass(pass.id, 'APPROVE', 'S. Harjit Singh', 'Approved');
      const wardenApp = campusStore.wardenDecideGatePass(pass.id, 'APPROVE', 'Col. Balwinder Singh');
      expect(wardenApp?.gate_status).toBe('ACTIVE');

      const out = campusStore.scanGatePassTransition(pass.pass_code, 'CHECK_OUT', 'Gate Guard', 'inst-1');
      expect(out?.gate_status).toBe('CHECKED_OUT');

      // Querying at 21:00Z (past 18:00Z expected_return_time) auto-flags as OVERDUE
      const lateNowMs = Date.parse('2099-12-06T21:00:00Z');
      const enriched = campusStore.getGatePasses('inst-1', lateNowMs).find((g) => g.id === pass.id);
      expect(enriched?.gate_status).toBe('OVERDUE');
    });
  });

  describe('23. Smart Campus Lost & Found Match Engine & Claims', () => {
    it('creates lost/found reports with tags and detects cross-kind keyword + category matches scoped by institution_id', () => {
      const student = Object.values(DEMO_USERS)[0];
      const lostItem = campusStore.createLostFoundReport({
        institution_id: 'inst-1',
        kind: 'LOST',
        title: 'Silver MacBook Pro Charger 67W',
        category: 'Electronics',
        description: 'Left near Central Library 2nd floor reading table with a green cable tie.',
        tags: ['macbook', 'charger', 'usb-c'],
        last_seen_zone: 'Central Library - 2nd Floor',
        occurred_at: '2026-11-06T10:00:00.000Z',
        verification_question: 'What color is the cable tie?',
        posted_by: student,
      });

      const foundItemSameInst = campusStore.createLostFoundReport({
        institution_id: 'inst-1',
        kind: 'FOUND',
        title: 'Found Apple MacBook Charger',
        category: 'Electronics',
        description: 'Found a 67W usb-c charger at Central Library.',
        tags: ['macbook', 'charger'],
        last_seen_zone: 'Central Library Desk',
        occurred_at: '2026-11-06T11:30:00.000Z',
        verification_question: 'Describe any mark or tie on the cable.',
        posted_by: student,
      });

      const foundItemOtherInst = campusStore.createLostFoundReport({
        institution_id: 'inst-2',
        kind: 'FOUND',
        title: 'Apple MacBook Charger 67W',
        category: 'Electronics',
        description: 'Found MacBook usb-c charger.',
        tags: ['macbook', 'charger'],
        last_seen_zone: 'Main Block',
        occurred_at: '2026-11-06T11:30:00.000Z',
        verification_question: 'Serial last 4 digits?',
        posted_by: { ...student, institution_id: 'inst-2' },
      });

      expect(lostItem.tags).toEqual(['macbook', 'charger', 'usb-c']);

      const matches = campusStore.findLostFoundMatches(lostItem, 'inst-1');
      expect(matches.some((m) => m.id === foundItemSameInst.id)).toBe(true);
      expect(matches.some((m) => m.id === foundItemOtherInst.id)).toBe(false);
    });

    it('supports submitting ownership claims and resolving them as APPROVED or REJECTED', () => {
      const student = Object.values(DEMO_USERS)[0];
      const foundCard = campusStore.createLostFoundReport({
        institution_id: 'inst-1',
        kind: 'FOUND',
        title: 'Student Smart ID Card',
        category: 'ID & Cards',
        description: 'Found near main canteen counter.',
        tags: ['id-card', 'canteen'],
        last_seen_zone: 'Main Canteen',
        occurred_at: '2026-11-06T12:00:00.000Z',
        verification_question: 'What is the last 4 digits of your roll number?',
        posted_by: student,
      });

      const claim1 = campusStore.submitItemClaim(foundCard.id, student, 'Last 4 digits are 9999');
      expect(claim1?.status).toBe('PENDING');

      const rejectedItem = campusStore.resolveItemClaim(foundCard.id, 'REJECTED', 'Hostel Warden');
      expect(rejectedItem?.status).toBe('OPEN');
      const rejectedClaims = campusStore.getLostFoundClaims('inst-1').filter((c) => c.item_id === foundCard.id);
      expect(rejectedClaims[0]?.status).toBe('REJECTED');

      const claim2 = campusStore.submitItemClaim(foundCard.id, student, 'Last 4 digits are 2041');
      expect(claim2?.status).toBe('PENDING');

      const approvedItem = campusStore.resolveItemClaim(foundCard.id, 'APPROVED', 'Hostel Warden');
      expect(approvedItem?.status).toBe('VERIFIED_HANDOVER');
      const latestClaim = campusStore.getLostFoundClaims('inst-1').find((c) => c.id === claim2?.id);
      expect(latestClaim?.status).toBe('APPROVED');
    });
  });

  describe('24. Training & Placement (T&P) Cell & Drive Tracker', () => {
    it('enforces CGPA, branch, backlog, and OPEN/CLOSED eligibility rules and tracks pipeline stages', () => {
      const student = Object.values(DEMO_USERS)[0];
      const drive = campusStore.createPlacementDrive({
        institution_id: 'inst-1',
        company_name: 'Stripe India',
        role_title: 'Backend Engineer',
        drive_type: 'FULL_TIME',
        ctc_package: '24.0 LPA',
        ctc_lpa: 24.0,
        location: 'Bengaluru',
        min_cgpa: 8.0,
        max_backlogs: 0,
        eligible_departments: ['Computer Science & Engineering'],
        drive_date: '2026-12-29',
        deadline: '2026-12-25',
        status: 'OPEN',
        description: 'Distributed payments infrastructure.',
        posted_by: 'TPO Admin',
      });

      // Ineligible due to backlog > 0
      expect(() =>
        campusStore.applyToPlacementDrive(drive.id, student, '22CS104', 9.0, {
          department: 'Computer Science & Engineering',
          backlogs: 1,
        })
      ).toThrow(/Ineligible/);

      // Ineligible due to branch mismatch
      expect(() =>
        campusStore.applyToPlacementDrive(drive.id, student, '22ME101', 9.0, {
          department: 'Mechanical Engineering',
          backlogs: 0,
        })
      ).toThrow(/Ineligible/);

      // Eligible application with resume_url & note
      const app = campusStore.applyToPlacementDrive(drive.id, student, '22CS104', 9.1, {
        resumeUrl: 'https://example.com/resume.pdf',
        note: 'Built distributed payment simulator',
        department: 'Computer Science & Engineering',
        backlogs: 0,
      });
      expect(app.status).toBe('APPLIED');
      expect(app.resume_url).toBe('https://example.com/resume.pdf');

      // Advance pipeline: APPLIED -> APTITUDE -> TECHNICAL -> HR -> SELECTED
      expect(campusStore.updateApplicationStage(app.id, 'APTITUDE')?.status).toBe('APTITUDE');
      expect(campusStore.updateApplicationStage(app.id, 'TECHNICAL')?.status).toBe('TECHNICAL');
      expect(campusStore.updateApplicationStage(app.id, 'HR')?.status).toBe('HR');
      expect(campusStore.updateApplicationStage(app.id, 'SELECTED')?.status).toBe('SELECTED');

      // Admin edits drive to CLOSED -> new eligibility check fails
      const closed = campusStore.updatePlacementDrive(drive.id, { status: 'CLOSED' });
      expect(closed?.status).toBe('CLOSED');
      const checkClosed = campusStore.checkPlacementEligibility(closed!, {
        cgpa: 9.5,
        department: 'Computer Science & Engineering',
        backlogs: 0,
      });
      expect(checkClosed.eligible).toBe(false);
    });
  });

  describe('25. Visitor & Guest Entry Management Module', () => {
    it('creates a 6-digit pre-approved visitor pass, checks in by code, and checks out', () => {
      const pass = campusStore.createVisitorPass({
        institution_id: 'inst-1',
        visitor_name: 'Vikram Malhotra',
        phone: '+91 98123 45678',
        organization: 'TCS Campus Hiring',
        purpose: 'Technical panel interview',
        expected_date: '2026-12-08',
        host_name: 'TPO Cell',
      });

      expect(pass.status).toBe('PRE_APPROVED');
      expect(pass.entry_code).toMatch(/^\d{6}$/);

      const checkedIn = campusStore.checkInVisitor(pass.entry_code!, 'Gate Guard', 'inst-1');
      expect(checkedIn?.status).toBe('CHECKED_IN');

      const checkedOut = campusStore.checkOutVisitor(pass.id, 'Gate Guard');
      expect(checkedOut?.status).toBe('CHECKED_OUT');
      expect(checkedOut?.checked_out_at).toBeTruthy();
    });

    it('supports walk-in visitor host approval and rejection', () => {
      const walkIn = campusStore.logWalkInVisitor({
        institution_id: 'inst-1',
        visitor_name: 'Suresh Raina',
        phone: '+91 99887 76655',
        purpose: 'Equipment calibration',
        host_name: 'Prof. Gurpreet Singh',
        vehicle_number: 'pb-02-xy-1122',
        checked_in_by: 'Gate Guard',
        require_host_approval: true,
      });

      expect(walkIn.status).toBe('PENDING_APPROVAL');
      expect(walkIn.vehicle_number).toBe('PB-02-XY-1122');

      const approved = campusStore.approveVisitorEntry(walkIn.id, 'Prof. Gurpreet Singh', 'APPROVE');
      expect(approved?.status).toBe('CHECKED_IN');

      const walkIn2 = campusStore.logWalkInVisitor({
        institution_id: 'inst-1',
        visitor_name: 'Unscheduled Sales Rep',
        phone: '+91 90000 11111',
        purpose: 'Cold visit',
        host_name: 'Admin Office',
        checked_in_by: 'Gate Guard',
        require_host_approval: true,
      });
      const rejected = campusStore.approveVisitorEntry(walkIn2.id, 'Admin Office', 'REJECT', 'No prior appointment');
      expect(rejected?.status).toBe('REJECTED');
      expect(rejected?.rejection_reason).toBe('No prior appointment');
    });
  });

  describe('26. Campus Clubs, Events & Hackathons Hub', () => {
    it('creates Cultural/Sports/Hackathon events, generates ticket_code, and frees capacity on cancelEventRegistration', () => {
      const student1 = Object.values(DEMO_USERS)[0];
      const student2 = Object.values(DEMO_USERS)[1] || { ...student1, id: 'usr-student-2', full_name: 'Riya Sharma' };

      const evt = campusStore.createCampusEvent({
        institution_id: 'inst-1',
        title: 'Bhangra & Cultural Night',
        club_name: 'Rhythm & Heritage Guild',
        category: 'Cultural',
        description: 'Annual cultural showcase.',
        event_date: '2026-12-20T18:00:00Z',
        venue: 'Main Auditorium',
        capacity: 1,
        registration_deadline: '2026-12-19T23:59:00Z',
        organizer_name: 'Cultural Secretary',
      });

      const reg1 = campusStore.registerForEvent(evt.id, student1, '22CS104');
      expect(reg1.status).toBe('REGISTERED');
      expect(reg1.ticket_code).toBeTruthy();

      // Capacity = 1, so student2 is blocked while reg1 is active
      expect(() => campusStore.registerForEvent(evt.id, student2, '22CS105')).toThrow(/capacity/);

      // Cancel reg1 -> frees capacity -> student2 can register
      const cancelled = campusStore.cancelEventRegistration(evt.id, student1.id);
      expect(cancelled?.status).toBe('CANCELLED');

      const reg2 = campusStore.registerForEvent(evt.id, student2, '22CS105');
      expect(reg2.status).toBe('REGISTERED');
    });
  });

  describe('27. Lab & Sports/Facility Slot Booking Module', () => {
    it('creates resources, prevents double-booking clashes, and frees slot on cancellation', () => {
      const student1 = Object.values(DEMO_USERS)[0];
      const student2 = Object.values(DEMO_USERS)[1] || { ...student1, id: 'usr-student-2', full_name: 'Riya Sharma' };

      const lab = campusStore.createCampusResource({
        institution_id: 'inst-1',
        name: 'VLSI & Embedded Lab',
        resource_type: 'LAB',
        location: 'ECE Block - 3rd Floor',
        capacity_or_qty: 30,
      });

      const booking = campusStore.bookResourceSlot({
        institution_id: 'inst-1',
        resource_id: lab.id,
        booked_by: student1.id,
        booked_by_name: student1.full_name,
        booking_date: '2026-12-15',
        time_slot: '14:00-15:00',
        purpose: 'FPGA Synthesis Project',
      });
      expect(booking.status).toBe('CONFIRMED');

      // Double booking same resource + date + slot must throw
      expect(() =>
        campusStore.bookResourceSlot({
          institution_id: 'inst-1',
          resource_id: lab.id,
          booked_by: student2.id,
          booked_by_name: student2.full_name,
          booking_date: '2026-12-15',
          time_slot: '14:00-15:00',
          purpose: 'Conflicting session',
        })
      ).toThrow(/already booked/);

      // Cancel -> frees slot so another user can book it
      const cancelled = campusStore.cancelResourceBooking(booking.id);
      expect(cancelled?.status).toBe('CANCELLED');

      const rebooked = campusStore.bookResourceSlot({
        institution_id: 'inst-1',
        resource_id: lab.id,
        booked_by: student2.id,
        booked_by_name: student2.full_name,
        booking_date: '2026-12-15',
        time_slot: '14:00-15:00',
        purpose: 'Rebooked slot after cancellation',
      });
      expect(rebooked.status).toBe('CONFIRMED');
    });
  });

  describe('28. Fees & Collection Student Ledger & Balance Updates', () => {
    it('aggregates all-student fee ledger and dynamically updates balances on partial & full payments', () => {
      const demand = campusStore.createFeeDemand({
        institution_id: 'inst-1',
        student_id: 'usr-student',
        student_name: 'Amanpreet Kaur',
        student_roll: '22CS104',
        category: 'TUITION',
        title: 'Sem 7 Tuition Fee',
        amount: 20000,
        due_date: '2099-12-31',
      });

      const partial = campusStore.recordFeePayment(demand.id, 8000, 'UPI');
      expect(partial?.status).toBe('PENDING');
      expect(partial?.paid_amount).toBe(8000);

      const ledgerAfterPartial = campusStore.getStudentFeeLedger('inst-1');
      const amanpreet = ledgerAfterPartial.find((r) => r.student_roll === '22CS104');
      expect(amanpreet).toBeDefined();
      expect(amanpreet!.totalPaid).toBeGreaterThanOrEqual(8000);
      expect(amanpreet!.balanceDue).toBeGreaterThan(0);

      const full = campusStore.recordFeePayment(demand.id, 12000, 'CARD');
      expect(full?.status).toBe('PAID');
      expect(full?.receipt_no).toBeTruthy();
    });
  });

  describe('29. Role-Based Authorization Middleware', () => {
    it('permits users with allowed roles and blocks unauthenticated, inactive, wrong-role, or cross-tenant users', () => {
      const adminGuard = authorizeRoles(['institution_admin', 'platform_admin']);
      const adminUser = { id: 'u1', role: 'institution_admin' as const, is_active: true, institution_id: 'inst-1' };
      const studentUser = { id: 'u2', role: 'student' as const, is_active: true, institution_id: 'inst-1' };
      const inactiveAdmin = { id: 'u3', role: 'institution_admin' as const, is_active: false, institution_id: 'inst-1' };

      expect(adminGuard(null).status).toBe(401);
      expect(adminGuard(inactiveAdmin).status).toBe(403);
      expect(adminGuard(studentUser).status).toBe(403);
      expect(adminGuard(adminUser, 'inst-2').status).toBe(403);
      expect(adminGuard(adminUser, 'inst-1')).toEqual({ authorized: true, status: 200 });

      const requireAdmin = requireAuthorizedRoles(['institution_admin']);
      expect(() => requireAdmin(studentUser)).toThrow(/Forbidden/);
      expect(() => requireAdmin(adminUser, 'inst-1')).not.toThrow();

      let nextCalled = false;
      let statusSent = 0;
      const mw = createHttpRoleMiddleware(['warden', 'institution_admin']);
      mw(
        { user: adminUser, params: { institutionId: 'inst-1' } },
        { status: (code) => ({ json: () => { statusSent = code; } }) },
        () => { nextCalled = true; }
      );
      expect(nextCalled).toBe(true);
      expect(statusSent).toBe(0);
    });

    it('runs upstream authentication middleware to verify identity and populate req.user before role authorization', async () => {
      const sampleAdmin = Object.values(DEMO_USERS).find((u) => u.role === 'institution_admin')!;
      const sampleStudent = Object.values(DEMO_USERS).find((u) => u.role === 'student')!;

      expect(authenticateUser({ user: null }).status).toBe(401);
      expect(authenticateUser({ user: null, isLoadingAuth: true }).loading).toBe(true);
      expect(authenticateUser({ user: sampleAdmin }).authenticated).toBe(true);

      const authMw = createHttpAuthMiddleware((token) =>
        token === 'valid-admin-token' ? sampleAdmin : token === 'valid-student-token' ? sampleStudent : null
      );
      const roleMw = createHttpRoleMiddleware(['institution_admin']);

      // Missing token -> 401 before role check
      let code = 0;
      await authMw(
        { headers: {} },
        { status: (c) => ({ json: () => { code = c; } }) },
        () => {}
      );
      expect(code).toBe(401);

      // Valid admin token -> populates req.user -> downstream roleMw calls next()
      const req: { headers: { authorization: string }; user?: typeof sampleAdmin | null } = {
        headers: { authorization: 'Bearer valid-admin-token' },
      };
      let authorized = false;
      await authMw(
        req,
        { status: (c) => ({ json: () => { code = c; } }) },
        () => {
          expect(req.user?.id).toBe(sampleAdmin.id);
          roleMw(
            req,
            { status: (c) => ({ json: () => { code = c; } }) },
            () => { authorized = true; }
          );
        }
      );
      expect(authorized).toBe(true);
    });
  });

  describe('30. Session Registration Backend Route (verifyToken -> authorizeRoles -> POST /api/sessions)', () => {
    it('returns 401 for missing, invalid, or expired JWT tokens', async () => {
      clearRegisteredSessions();

      const invoke = async (headers: Record<string, string | undefined>, body: Record<string, unknown> = {}) => {
        let statusCode = 0;
        let payload: unknown = null;
        const res = {
          status(code: number) {
            statusCode = code;
            return this;
          },
          json(data: unknown) {
            payload = data;
          },
        };
        await executePostSessionsRoute({ headers, body }, res);
        return { statusCode, payload };
      };

      // Missing token
      expect((await invoke({})).statusCode).toBe(401);
      // Malformed/invalid signature
      expect((await invoke({ authorization: 'Bearer invalid.jwt.sig' })).statusCode).toBe(401);
      // Expired token
      const expiredToken = signJwtToken({ id: 'usr-teacher', role: 'teacher', institution_id: 'inst-1' }, -60);
      expect((await invoke({ authorization: `Bearer ${expiredToken}` })).statusCode).toBe(401);
    });

    it('returns 403 for non-teacher roles and extracts teacher_id from req.user.id ignoring req.body.teacherId', async () => {
      clearRegisteredSessions();

      const invoke = async (token: string, body: Record<string, unknown>) => {
        let statusCode = 0;
        let payload: unknown = null;
        const res = {
          status(code: number) {
            statusCode = code;
            return this;
          },
          json(data: unknown) {
            payload = data;
          },
        };
        await executePostSessionsRoute({ headers: { authorization: `Bearer ${token}` }, body }, res);
        return { statusCode, payload };
      };

      // Student JWT -> 403 Forbidden
      const studentToken = signJwtToken({ id: 'usr-student', role: 'student', institution_id: 'inst-1' });
      const studentRes = await invoke(studentToken, { title: 'OS Lecture', subject_code: 'CS301' });
      expect(studentRes.statusCode).toBe(403);

      // Teacher JWT with spoofed teacherId in req.body -> 201 Created with teacher_id === req.user.id
      const teacherToken = signJwtToken({ id: 'usr-teacher-42', role: 'teacher', institution_id: 'inst-1' });
      const teacherRes = await invoke(teacherToken, {
        teacherId: 'spoofed-teacher-999',
        title: 'Distributed Systems Lecture',
        subject_code: 'CS401',
        section: 'CSE-A',
      });
      expect(teacherRes.statusCode).toBe(201);
      const created = (teacherRes.payload as { session: TeachingSessionRecord }).session;
      expect(created.teacher_id).toBe('usr-teacher-42');
      expect(created.teacher_id).not.toBe('spoofed-teacher-999');
    });
  });

  describe('31. Express Dashboard Routes RBAC (authorizeRoles(...allowedRoles))', () => {
    it('enforces 401 when req.user is missing, 403 when role is disallowed, and 200 when role is permitted', async () => {
      // Direct authorizeRoles check without upstream auth -> 401
      let directStatus = 0;
      const adminOnly = serverAuthorizeRoles('institution_admin', 'platform_admin');
      await adminOnly(
        {},
        {
          status(code: number) {
            directStatus = code;
            return this;
          },
          json() {},
        },
        () => {}
      );
      expect(directStatus).toBe(401);

      const invokeDashboard = async (path: string, token?: string) => {
        let statusCode = 0;
        let payload: unknown = null;
        const res = {
          status(code: number) {
            statusCode = code;
            return this;
          },
          json(data: unknown) {
            payload = data;
          },
        };
        await executeDashboardRoute(
          path,
          { headers: token ? { authorization: `Bearer ${token}` } : {} },
          res
        );
        return { statusCode, payload };
      };

      const studentToken = signJwtToken({ id: 'usr-student', role: 'student', institution_id: 'inst-1' });
      const teacherToken = signJwtToken({ id: 'usr-teacher', role: 'teacher', institution_id: 'inst-1' });
      const adminToken = signJwtToken({ id: 'usr-admin', role: 'institution_admin', institution_id: 'inst-1' });

      // Unauthenticated -> 401
      expect((await invokeDashboard('/api/dashboard/admin')).statusCode).toBe(401);

      // Student accessing admin or teacher dashboard -> 403
      expect((await invokeDashboard('/api/dashboard/admin', studentToken)).statusCode).toBe(403);
      expect((await invokeDashboard('/api/dashboard/teacher', studentToken)).statusCode).toBe(403);

      // Permitted roles -> 200
      expect((await invokeDashboard('/api/dashboard/student', studentToken)).statusCode).toBe(200);
      expect((await invokeDashboard('/api/dashboard/teacher', teacherToken)).statusCode).toBe(200);
      expect((await invokeDashboard('/api/dashboard/admin', adminToken)).statusCode).toBe(200);
    });
  });
});

