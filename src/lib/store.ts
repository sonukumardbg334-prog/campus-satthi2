import { toast } from 'sonner';
import {
  Institution,
  Complaint,
  ComplaintStatus,
  PriorityLevel,
  PredictiveMaintenanceAlert,
  AttendanceStatus,
  Notification,
  AttendanceRecord,
  AcademicRecord,
  ParentStudentLink,
  ParentLinkRequest,
  MessMenu,
  MessFeedback,
  AuditLog,
  UserProfile,
  UserRole,
  RoleInvitation,
  RoleRegistrationPayload,
  Course,
  Section,
  Subject,
  Teacher,
  Student,
  AttendanceConfig,
  AttendanceSubmission,
  AttendanceCorrectionRequest,
  Assignment,
  AssignmentSubmission,
  StudyMaterial,
  Examination,
  ExamResult,
  AcademicCalendarEvent,
  Announcement,
  TimetableSlot,
  SupportTicket,
  UserFeedback,
  BugReport,
  SupportTicketStatus,
  SupportCategory,
  FeedbackCategory,
  BugCategory,
  BugSeverity,
  QrLocationTag,
  QrAssetType,
  GatePassRequest,
  GatePassType,
  HostelRoom,
  RoomAssetCondition,
  VisitorLog,
  EscalationLevel,
  SlaPolicy,
  AlertEventType,
  NotificationChannelPreference,
  ExternalAlertLog,
  CampusNotice,
  CampusNoticeAudience,
  CampusNoticePriority,
  LostFoundItem,
  LostFoundKind,
  LostFoundClaim,
  MealSkipRecord,
  MealType,
  CampusEvent,
  EventRegistration,
  CampusBroadcast,
  BroadcastSeverity,
  OfflineActionType,
  OfflineQueuedAction,
  TechnicianMetric,
  SlaCategoryBreakdown,
  ComplianceReportMeta,
  BiometricImportRow,
  FeeCategory,
  FeeDemand,
  FeePaymentMethod,
  PlacementDrive,
  PlacementDriveType,
  PlacementApplication,
  PlacementApplicationStatus,
  CanteenCategory,
  CanteenItem,
  CanteenOrder,
  CanteenOrderItem,
  CanteenOrderStatus,
  CampusResource,
  CampusResourceType,
  ResourceBooking,
} from '../types';
import {
  DEMO_INSTITUTIONS,
  DEMO_COMPLAINTS,
  DEMO_NOTIFICATIONS,
  DEMO_ATTENDANCE,
  DEMO_ACADEMICS,
  DEMO_PARENT_LINKS,
  DEMO_PARENT_REQUESTS,
  DEMO_MESS_MENUS,
  DEMO_MESS_FEEDBACK,
  DEMO_AUDIT_LOGS,
  DEMO_STUDENT,
  DEMO_COURSES,
  DEMO_SECTIONS,
  DEMO_SUBJECTS,
  DEMO_STUDENT_ROSTER,
  DEMO_TEACHERS,
  DEMO_ATTENDANCE_CONFIGS,
  DEMO_ATTENDANCE_SUBMISSIONS,
  DEMO_ATTENDANCE_CORRECTIONS,
  DEMO_ASSIGNMENTS,
  DEMO_ASSIGNMENT_SUBMISSIONS,
  DEMO_STUDY_MATERIALS,
  DEMO_EXAMINATIONS,
  DEMO_EXAM_RESULTS,
  DEMO_CALENDAR_EVENTS,
  DEMO_TIMETABLE,
  DEMO_ANNOUNCEMENTS,
  DEMO_SUPPORT_TICKETS,
  DEMO_USER_FEEDBACK,
  DEMO_BUG_REPORTS,
  DEMO_USERS,
  DEMO_QR_LOCATIONS,
  DEMO_GATE_PASSES,
  DEMO_HOSTEL_ROOMS,
  DEMO_VISITOR_LOGS,
  DEMO_SLA_POLICIES,
  DEMO_NOTIFICATION_PREFS,
  DEMO_EXTERNAL_ALERT_LOGS,
  DEMO_CAMPUS_NOTICES,
  DEMO_LOST_FOUND_ITEMS,
  DEMO_MEAL_SKIPS,
  DEMO_CAMPUS_EVENTS,
  DEMO_EVENT_REGISTRATIONS,
  DEMO_CAMPUS_BROADCASTS,
  DEMO_FEE_DEMANDS,
  DEMO_PLACEMENT_DRIVES,
  DEMO_PLACEMENT_APPLICATIONS,
  DEMO_CANTEEN_ITEMS,
  DEMO_CANTEEN_ORDERS,
  DEMO_CAMPUS_RESOURCES,
  DEMO_RESOURCE_BOOKINGS,
} from './mockData';
import { supabase, isLiveSupabaseConfigured } from './supabase';

const STORAGE_KEYS = {
  INSTITUTIONS: 'cs_institutions_v1',
  COMPLAINTS: 'cs_complaints_v1',
  NOTIFICATIONS: 'cs_notifications_v1',
  ATTENDANCE: 'cs_attendance_v1',
  ACADEMICS: 'cs_academics_v1',
  PARENT_LINKS: 'cs_parent_links_v1',
  PARENT_REQUESTS: 'cs_parent_requests_v1',
  MESS_MENUS: 'cs_mess_menus_v1',
  MESS_FEEDBACK: 'cs_mess_feedback_v1',
  AUDIT_LOGS: 'cs_audit_logs_v1',
  INVITATIONS: 'cs_invitations_v1',
  USERS: 'cs_registered_users_v1',
  CREDENTIALS: 'cs_user_credentials_v1',
  COURSES: 'cs_courses_v1',
  SECTIONS: 'cs_sections_v1',
  SUBJECTS: 'cs_subjects_v1',
  STUDENTS: 'cs_students_v1',
  TEACHERS: 'cs_teachers_v1',
  ATTENDANCE_CONFIGS: 'cs_attendance_configs_v1',
  ATTENDANCE_SUBMISSIONS: 'cs_attendance_submissions_v1',
  ATTENDANCE_CORRECTIONS: 'cs_attendance_corrections_v1',
  ASSIGNMENTS: 'cs_assignments_v1',
  ASSIGNMENT_SUBMISSIONS: 'cs_assignment_submissions_v1',
  STUDY_MATERIALS: 'cs_study_materials_v1',
  EXAMINATIONS: 'cs_examinations_v1',
  EXAM_RESULTS: 'cs_exam_results_v1',
  CALENDAR_EVENTS: 'cs_calendar_events_v1',
  ANNOUNCEMENTS: 'cs_announcements_v1',
  TIMETABLES: 'cs_timetables_v1',
  SUPPORT_TICKETS: 'cs_support_tickets_v1',
  USER_FEEDBACK: 'cs_user_feedback_v1',
  BUG_REPORTS: 'cs_bug_reports_v1',
  QR_LOCATIONS: 'cs_qr_locations_v1',
  GATE_PASSES: 'cs_gate_passes_v1',
  HOSTEL_ROOMS: 'cs_hostel_rooms_v1',
  VISITOR_LOGS: 'cs_visitor_logs_v1',
  SLA_POLICIES: 'cs_sla_policies_v1',
  NOTIFICATION_PREFS: 'cs_notification_prefs_v1',
  EXTERNAL_ALERTS: 'cs_external_alerts_v1',
  CAMPUS_NOTICES: 'cs_campus_notices_v1',
  LOST_FOUND: 'cs_lost_found_v1',
  LOST_FOUND_CLAIMS: 'cs_lost_found_claims_v1',
  MEAL_SKIPS: 'cs_meal_skips_v1',
  CAMPUS_EVENTS: 'cs_campus_events_v1',
  EVENT_REGISTRATIONS: 'cs_event_registrations_v1',
  CAMPUS_BROADCASTS: 'cs_campus_broadcasts_v1',
  OFFLINE_QUEUE: 'cs_offline_queue_v1',
  FEE_DEMANDS: 'cs_fee_demands_v1',
  PLACEMENT_DRIVES: 'cs_placement_drives_v1',
  PLACEMENT_APPS: 'cs_placement_apps_v1',
  CANTEEN_ITEMS: 'cs_canteen_items_v1',
  CANTEEN_ORDERS: 'cs_canteen_orders_v1',
  CAMPUS_RESOURCES: 'cs_campus_resources_v1',
  RESOURCE_BOOKINGS: 'cs_resource_bookings_v1',
};

export const DEMO_INVITATIONS: RoleInvitation[] = [
  // Khalsa College of Engineering & Technology
  { id: 'inv-1', institution_id: 'inst-1', code: 'KC-STU-2026', intended_role: 'student', expires_at: '2026-12-31T23:59:59Z', usage_limit: 500, usage_count: 12, is_active: true, created_by: 'Registrar Office' },
  { id: 'inv-2', institution_id: 'inst-1', code: 'KC-FAC-2026', intended_role: 'teacher', department: 'Computer Science', expires_at: '2026-12-31T23:59:59Z', usage_limit: 50, usage_count: 8, is_active: true, created_by: 'Dean Academics' },
  { id: 'inv-3', institution_id: 'inst-1', code: 'KC-WAR-2026', intended_role: 'warden', expires_at: '2026-12-31T23:59:59Z', usage_limit: 10, usage_count: 3, is_active: true, created_by: 'Chief Warden' },
  { id: 'inv-4', institution_id: 'inst-1', code: 'KC-MNT-2026', intended_role: 'maintenance', expires_at: '2026-12-31T23:59:59Z', usage_limit: 20, usage_count: 4, is_active: true, created_by: 'Estate Officer' },
  { id: 'inv-5', institution_id: 'inst-1', code: 'KC-MSS-2026', intended_role: 'mess_manager', expires_at: '2026-12-31T23:59:59Z', usage_limit: 10, usage_count: 2, is_active: true, created_by: 'Hostel Committee' },
  { id: 'inv-6', institution_id: 'inst-1', code: 'KC-ADM-2026', intended_role: 'institution_admin', expires_at: '2026-12-31T23:59:59Z', usage_limit: 5, usage_count: 1, is_active: true, created_by: 'Principal' },

  // Lovely Professional University
  { id: 'inv-7', institution_id: 'inst-2', code: 'LPU-STU-2026', intended_role: 'student', expires_at: '2026-12-31T23:59:59Z', usage_limit: 1000, usage_count: 45, is_active: true, created_by: 'Admissions Cell' },
  { id: 'inv-8', institution_id: 'inst-2', code: 'LPU-FAC-2026', intended_role: 'teacher', expires_at: '2026-12-31T23:59:59Z', usage_limit: 100, usage_count: 15, is_active: true, created_by: 'HR Division' },
  { id: 'inv-9', institution_id: 'inst-2', code: 'LPU-WAR-2026', intended_role: 'warden', expires_at: '2026-12-31T23:59:59Z', usage_limit: 30, usage_count: 6, is_active: true, created_by: 'Residential Services' },

  // Indian Institute of Technology Delhi
  { id: 'inv-10', institution_id: 'inst-3', code: 'IITD-STU-2026', intended_role: 'student', expires_at: '2026-12-31T23:59:59Z', usage_limit: 200, usage_count: 22, is_active: true, created_by: 'Dean of Students' },
  { id: 'inv-11', institution_id: 'inst-3', code: 'IITD-FAC-2026', intended_role: 'teacher', expires_at: '2026-12-31T23:59:59Z', usage_limit: 50, usage_count: 11, is_active: true, created_by: 'Faculty Affairs' },

  // Guru Nanak Dev University
  { id: 'inv-12', institution_id: 'inst-4', code: 'GNDU-STU-2026', intended_role: 'student', expires_at: '2026-12-31T23:59:59Z', usage_limit: 300, usage_count: 18, is_active: true, created_by: 'University Senate' },
];

// Safe LocalStorage helpers
function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    if (typeof localStorage === 'undefined') return defaultValue;
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch (e) {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // safe fallback
  }
}

// AI / Smart Rule-based Category & Priority Classifier
import {
  analyzePredictiveMaintenance,
  askCampusAssistant,
  classifyComplaintText,
  parseVoiceComplaint,
  verifyResolutionImage,
} from './aiAutomation';

export {
  analyzePredictiveMaintenance,
  askCampusAssistant,
  parseVoiceComplaint,
  verifyResolutionImage,
};

export function suggestComplaintMetadata(title: string, description: string): {
  suggestedCategory: string;
  suggestedPriority: PriorityLevel;
  reason: string;
} {
  return classifyComplaintText(title, description);
}

// Global Store State Class
class CampusStore {
  private institutions: Institution[] = loadFromStorage(STORAGE_KEYS.INSTITUTIONS, DEMO_INSTITUTIONS);
  private complaints: Complaint[] = loadFromStorage(STORAGE_KEYS.COMPLAINTS, DEMO_COMPLAINTS);
  private notifications: Notification[] = loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, DEMO_NOTIFICATIONS);
  private attendance: AttendanceRecord[] = loadFromStorage(STORAGE_KEYS.ATTENDANCE, DEMO_ATTENDANCE);
  private academics: AcademicRecord[] = loadFromStorage(STORAGE_KEYS.ACADEMICS, DEMO_ACADEMICS);
  private parentLinks: ParentStudentLink[] = loadFromStorage(STORAGE_KEYS.PARENT_LINKS, DEMO_PARENT_LINKS);
  private parentRequests: ParentLinkRequest[] = loadFromStorage(STORAGE_KEYS.PARENT_REQUESTS, DEMO_PARENT_REQUESTS);
  private messMenus: MessMenu[] = loadFromStorage(STORAGE_KEYS.MESS_MENUS, DEMO_MESS_MENUS);
  private messFeedback: MessFeedback[] = loadFromStorage(STORAGE_KEYS.MESS_FEEDBACK, DEMO_MESS_FEEDBACK);
  private auditLogs: AuditLog[] = loadFromStorage(STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS);
  private invitations: RoleInvitation[] = loadFromStorage(STORAGE_KEYS.INVITATIONS, DEMO_INVITATIONS);
  private registeredUsers: UserProfile[] = loadFromStorage(STORAGE_KEYS.USERS, []);
  private credentials: Record<string, string> = loadFromStorage(STORAGE_KEYS.CREDENTIALS, {});
  private courses: Course[] = loadFromStorage(STORAGE_KEYS.COURSES, DEMO_COURSES);
  private sections: Section[] = loadFromStorage(STORAGE_KEYS.SECTIONS, DEMO_SECTIONS);
  private subjects: Subject[] = loadFromStorage(STORAGE_KEYS.SUBJECTS, DEMO_SUBJECTS);
  private students: Student[] = loadFromStorage(STORAGE_KEYS.STUDENTS, DEMO_STUDENT_ROSTER);
  private teachers: Teacher[] = loadFromStorage(STORAGE_KEYS.TEACHERS, DEMO_TEACHERS);
  private attendanceConfigs: AttendanceConfig[] = loadFromStorage(STORAGE_KEYS.ATTENDANCE_CONFIGS, DEMO_ATTENDANCE_CONFIGS);
  private attendanceSubmissions: AttendanceSubmission[] = loadFromStorage(STORAGE_KEYS.ATTENDANCE_SUBMISSIONS, DEMO_ATTENDANCE_SUBMISSIONS);
  private attendanceCorrections: AttendanceCorrectionRequest[] = loadFromStorage(STORAGE_KEYS.ATTENDANCE_CORRECTIONS, DEMO_ATTENDANCE_CORRECTIONS);
  private assignments: Assignment[] = loadFromStorage(STORAGE_KEYS.ASSIGNMENTS, DEMO_ASSIGNMENTS);
  private assignmentSubmissions: AssignmentSubmission[] = loadFromStorage(STORAGE_KEYS.ASSIGNMENT_SUBMISSIONS, DEMO_ASSIGNMENT_SUBMISSIONS);
  private studyMaterials: StudyMaterial[] = loadFromStorage(STORAGE_KEYS.STUDY_MATERIALS, DEMO_STUDY_MATERIALS);
  private examinations: Examination[] = loadFromStorage(STORAGE_KEYS.EXAMINATIONS, DEMO_EXAMINATIONS);
  private examResults: ExamResult[] = loadFromStorage(STORAGE_KEYS.EXAM_RESULTS, DEMO_EXAM_RESULTS);
  private calendarEvents: AcademicCalendarEvent[] = loadFromStorage(STORAGE_KEYS.CALENDAR_EVENTS, DEMO_CALENDAR_EVENTS);
  private announcements: Announcement[] = loadFromStorage(STORAGE_KEYS.ANNOUNCEMENTS, DEMO_ANNOUNCEMENTS);
  private timetables: TimetableSlot[] = loadFromStorage(STORAGE_KEYS.TIMETABLES, DEMO_TIMETABLE);
  private supportTickets: SupportTicket[] = loadFromStorage(STORAGE_KEYS.SUPPORT_TICKETS, DEMO_SUPPORT_TICKETS);
  private userFeedbacks: UserFeedback[] = loadFromStorage(STORAGE_KEYS.USER_FEEDBACK, DEMO_USER_FEEDBACK);
  private bugReports: BugReport[] = loadFromStorage(STORAGE_KEYS.BUG_REPORTS, DEMO_BUG_REPORTS);
  private qrLocations: QrLocationTag[] = loadFromStorage(STORAGE_KEYS.QR_LOCATIONS, DEMO_QR_LOCATIONS);
  private gatePasses: GatePassRequest[] = loadFromStorage(STORAGE_KEYS.GATE_PASSES, DEMO_GATE_PASSES);
  private hostelRooms: HostelRoom[] = loadFromStorage(STORAGE_KEYS.HOSTEL_ROOMS, DEMO_HOSTEL_ROOMS);
  private visitorLogs: VisitorLog[] = loadFromStorage(STORAGE_KEYS.VISITOR_LOGS, DEMO_VISITOR_LOGS);
  private slaPolicies: SlaPolicy[] = loadFromStorage(STORAGE_KEYS.SLA_POLICIES, DEMO_SLA_POLICIES);
  private notificationPrefs: NotificationChannelPreference[] = loadFromStorage(STORAGE_KEYS.NOTIFICATION_PREFS, DEMO_NOTIFICATION_PREFS);
  private externalAlertLogs: ExternalAlertLog[] = loadFromStorage(STORAGE_KEYS.EXTERNAL_ALERTS, DEMO_EXTERNAL_ALERT_LOGS);
  private campusNotices: CampusNotice[] = loadFromStorage(STORAGE_KEYS.CAMPUS_NOTICES, DEMO_CAMPUS_NOTICES);
  private lostFoundItems: LostFoundItem[] = loadFromStorage(STORAGE_KEYS.LOST_FOUND, DEMO_LOST_FOUND_ITEMS);
  private lostFoundClaims: LostFoundClaim[] = loadFromStorage(STORAGE_KEYS.LOST_FOUND_CLAIMS, []);
  private mealSkips: MealSkipRecord[] = loadFromStorage(STORAGE_KEYS.MEAL_SKIPS, DEMO_MEAL_SKIPS);
  private campusEvents: CampusEvent[] = loadFromStorage(STORAGE_KEYS.CAMPUS_EVENTS, DEMO_CAMPUS_EVENTS);
  private eventRegistrations: EventRegistration[] = loadFromStorage(STORAGE_KEYS.EVENT_REGISTRATIONS, DEMO_EVENT_REGISTRATIONS);
  private campusBroadcasts: CampusBroadcast[] = loadFromStorage(STORAGE_KEYS.CAMPUS_BROADCASTS, DEMO_CAMPUS_BROADCASTS);
  private offlineQueue: OfflineQueuedAction[] = loadFromStorage(STORAGE_KEYS.OFFLINE_QUEUE, []);
  private feeDemands: FeeDemand[] = loadFromStorage(STORAGE_KEYS.FEE_DEMANDS, DEMO_FEE_DEMANDS);
  private placementDrives: PlacementDrive[] = loadFromStorage(STORAGE_KEYS.PLACEMENT_DRIVES, DEMO_PLACEMENT_DRIVES);
  private placementApplications: PlacementApplication[] = loadFromStorage(STORAGE_KEYS.PLACEMENT_APPS, DEMO_PLACEMENT_APPLICATIONS);
  private canteenItems: CanteenItem[] = loadFromStorage(STORAGE_KEYS.CANTEEN_ITEMS, DEMO_CANTEEN_ITEMS);
  private canteenOrders: CanteenOrder[] = loadFromStorage(STORAGE_KEYS.CANTEEN_ORDERS, DEMO_CANTEEN_ORDERS);
  private campusResources: CampusResource[] = loadFromStorage(STORAGE_KEYS.CAMPUS_RESOURCES, DEMO_CAMPUS_RESOURCES);
  private resourceBookings: ResourceBooking[] = loadFromStorage(STORAGE_KEYS.RESOURCE_BOOKINGS, DEMO_RESOURCE_BOOKINGS);
  private simulatedOffline = false;

  private listeners: (() => void)[] = [];

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  // --- INSTITUTIONS ---
  public getInstitutions(): Institution[] {
    return [...this.institutions];
  }

  public registerInstitution(institutionData: Omit<Institution, 'id' | 'status' | 'created_at'>): Institution {
    const newInst: Institution = {
      ...institutionData,
      campus_count: institutionData.campus_count ?? 1,
      id: `inst-${Date.now()}`,
      status: 'PENDING_APPROVAL',
      verification_enabled: false,
      created_at: new Date().toISOString(),
    };
    this.institutions.unshift(newInst);
    saveToStorage(STORAGE_KEYS.INSTITUTIONS, this.institutions);

    // Notify Super Admin
    this.addNotification({
      recipient_user_id: 'usr-superadmin',
      type: 'SYSTEM',
      title: 'New Institution Application',
      message: `${newInst.name} has submitted an affiliation application for review.`,
      related_id: newInst.id,
    });

    this.addAuditLog({
      actor_name: institutionData.official_email,
      actor_role: 'institution_admin',
      action: 'REGISTER_INSTITUTION',
      resource_type: 'Institution',
      details: `Submitted registration for ${newInst.name} (${newInst.city}, ${newInst.state})`,
    });

    this.notify();
    return newInst;
  }

  public updateInstitutionStatus(id: string, status: 'APPROVED' | 'REJECTED' | 'SUSPENDED'): void {
    this.institutions = this.institutions.map((inst) =>
      inst.id === id
        ? {
            ...inst,
            status,
            verification_enabled: status === 'APPROVED',
            updated_at: new Date().toISOString(),
          }
        : inst
    );
    saveToStorage(STORAGE_KEYS.INSTITUTIONS, this.institutions);

    this.addAuditLog({
      actor_name: 'Dr. Rajesh Sharma (Platform Superadmin)',
      actor_role: 'platform_admin',
      action: 'UPDATE_INSTITUTION_STATUS',
      resource_type: 'Institution',
      details: `Updated institution ${id} status to ${status}`,
    });

    this.notify();
  }

  public toggleInstitutionVerification(
    id: string,
    enabled: boolean,
    actorRole: UserRole = 'platform_admin',
    actorName: string = 'Dr. Rajesh Sharma (Platform Superadmin)'
  ): { success: boolean; message: string; institution?: Institution } {
    if (actorRole !== 'platform_admin') {
      console.warn('Unauthorized attempt to toggle tenant verification');
      this.addAuditLog({
        actor_name: actorName,
        actor_role: actorRole,
        action: 'SECURITY_ALERT',
        resource_type: 'Institution',
        details: `Unauthorized attempt by ${actorRole} (${actorName}) to toggle verification on tenant ${id}`,
      });
      return {
        success: false,
        message: 'Unauthorized: Only Platform Super Administrators can toggle tenant verification.',
      };
    }

    const inst = this.institutions.find((i) => i.id === id);
    if (!inst) {
      return { success: false, message: 'Institution tenant not found.' };
    }

    const nextStatus = enabled ? 'APPROVED' : (inst.status === 'APPROVED' ? 'PENDING_APPROVAL' : inst.status);

    let updatedInst: Institution | undefined;
    this.institutions = this.institutions.map((i) => {
      if (i.id === id) {
        updatedInst = {
          ...i,
          verification_enabled: enabled,
          status: nextStatus,
          updated_at: new Date().toISOString(),
        };
        return updatedInst;
      }
      return i;
    });

    saveToStorage(STORAGE_KEYS.INSTITUTIONS, this.institutions);

    this.addAuditLog({
      actor_name: actorName,
      actor_role: 'platform_admin',
      action: 'TOGGLE_TENANT_VERIFICATION',
      resource_type: 'Institution',
      details: `Tenant verification ${enabled ? 'ENABLED (ON)' : 'DISABLED (OFF)'} for ${inst.name} (${inst.code}) by ${actorName}`,
    });

    this.notify();
    return {
      success: true,
      message: `Tenant verification ${enabled ? 'enabled (ON)' : 'disabled (OFF)'} successfully.`,
      institution: updatedInst,
    };
  }

  public updateInstitutionBranding(
    id: string,
    branding: Partial<Omit<Institution, 'id' | 'code' | 'created_at'>>,
    actorName: string = 'Campus Administrator',
    actorRole: UserRole = 'institution_admin'
  ): boolean {
    if (actorRole !== 'institution_admin' && actorRole !== 'platform_admin') {
      console.warn('Unauthorized attempt to update institution branding');
      return false;
    }

    const inst = this.institutions.find((i) => i.id === id);
    if (!inst) return false;

    this.institutions = this.institutions.map((i) =>
      i.id === id
        ? {
            ...i,
            ...branding,
            updated_at: new Date().toISOString(),
          }
        : i
    );
    saveToStorage(STORAGE_KEYS.INSTITUTIONS, this.institutions);

    this.addAuditLog({
      actor_name: actorName,
      actor_role: actorRole,
      action: 'UPDATE_INSTITUTION_BRANDING',
      resource_type: 'Institution',
      details: `Updated branding & campus background for ${inst.name}`,
    });

    this.notify();
    return true;
  }

  // --- COMPLAINTS ---
  public getComplaints(institutionId?: string): Complaint[] {
    if (institutionId) {
      return this.complaints.filter((c) => c.institution_id === institutionId);
    }
    return [...this.complaints];
  }

  public getComplaintById(id: string): Complaint | undefined {
    return this.complaints.find((c) => c.id === id);
  }

  // Duplicate Check logic: category, building, floor within institution
  public checkForDuplicates(complaint: { institution_id: string; category: string; building: string; floor?: string }): Complaint | undefined {
    return this.complaints.find((c) =>
      c.institution_id === complaint.institution_id &&
      c.category.toLowerCase() === complaint.category.toLowerCase() &&
      c.building.toLowerCase() === complaint.building.toLowerCase() &&
      c.status !== 'RESOLVED' &&
      c.status !== 'CANCELLED' &&
      c.status !== 'REJECTED'
    );
  }

  public submitComplaint(data: {
    institution_id: string;
    student: UserProfile;
    category: string;
    title: string;
    description: string;
    building: string;
    block?: string;
    floor?: string;
    room_number?: string;
    suggested_priority: PriorityLevel;
    problem_photo_url?: string;
  }): Complaint {
    const nextSeq = 1000 + this.complaints.length + 1;
    const refNo = `CS-2026-${nextSeq}`;

    // Duplicate check
    const existingDupe = this.checkForDuplicates({
      institution_id: data.institution_id,
      category: data.category,
      building: data.building,
      floor: data.floor,
    });

    const slaPolicy = this.getSlaPolicy(data.institution_id);
    const slaHours = slaPolicy[data.suggested_priority] ?? 24;
    const slaDueAt = new Date(Date.now() + slaHours * 60 * 60 * 1000).toISOString();

    const newComplaint: Complaint = {
      id: `cmp-${Date.now()}-${this.complaints.length + 1}`,
      reference_no: refNo,
      institution_id: data.institution_id,
      campus_name: 'Main Campus',
      student_id: DEMO_STUDENT.id,
      student_name: data.student.full_name,
      student_roll: DEMO_STUDENT.roll_no,
      category: data.category,
      title: data.title,
      description: data.description,
      building: data.building,
      sla_due_at: slaDueAt,
      escalation_level: 'WARDEN',
      block: data.block,
      floor: data.floor,
      room_number: data.room_number,
      suggested_priority: data.suggested_priority,
      official_priority: data.suggested_priority,
      status: 'SUBMITTED',
      problem_photo_url: data.problem_photo_url,
      is_duplicate_of: existingDupe?.reference_no,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status_history: [
        {
          id: `h-${Date.now()}`,
          complaint_id: `cmp-${Date.now()}`,
          new_status: 'SUBMITTED',
          changed_by_name: data.student.full_name,
          comment: 'Grievance submitted by student with problem evidence',
          timestamp: new Date().toISOString(),
        },
      ],
    };

    this.complaints.unshift(newComplaint);
    saveToStorage(STORAGE_KEYS.COMPLAINTS, this.complaints);

    // Notify Warden & Maintenance Staff
    this.addNotification({
      recipient_user_id: 'usr-warden',
      institution_id: data.institution_id,
      type: 'COMPLAINT_UPDATE',
      title: `New Grievance: ${newComplaint.reference_no}`,
      message: `${newComplaint.category} reported at ${newComplaint.building} (${newComplaint.official_priority})`,
      related_id: newComplaint.id,
    });

    this.addAuditLog({
      actor_name: data.student.full_name,
      actor_role: 'student',
      action: 'SUBMIT_COMPLAINT',
      resource_type: 'Complaint',
      details: `Created grievance ${refNo} at ${data.building} [${data.category}]`,
    });

    this.notify();
    return newComplaint;
  }

  // Warden Action: Assign staff
  public assignComplaint(
    complaintId: string,
    staffId: string,
    staffName: string,
    officialPriority: PriorityLevel,
    instructions: string,
    wardenName: string
  ): void {
    const complaint = this.complaints.find((c) => c.id === complaintId);
    if (!complaint) return;

    complaint.assigned_to_staff_id = staffId;
    complaint.assigned_staff_name = staffName;
    complaint.official_priority = officialPriority;
    complaint.status = 'ASSIGNED';
    complaint.updated_at = new Date().toISOString();

    complaint.status_history.push({
      id: `h-${Date.now()}`,
      complaint_id: complaint.id,
      previous_status: 'UNDER_REVIEW',
      new_status: 'ASSIGNED',
      changed_by_name: wardenName,
      comment: `Assigned to ${staffName}. Priority: ${officialPriority}. Instructions: ${instructions}`,
      timestamp: new Date().toISOString(),
    });

    saveToStorage(STORAGE_KEYS.COMPLAINTS, this.complaints);

    // Notify assigned staff
    this.addNotification({
      recipient_user_id: staffId,
      institution_id: complaint.institution_id,
      type: 'ASSIGNMENT',
      title: `Task Assigned: ${complaint.reference_no}`,
      message: `${wardenName} assigned you work order at ${complaint.building} (${complaint.room_number || 'Common area'})`,
      related_id: complaint.id,
    });

    // Notify student
    this.addNotification({
      recipient_user_id: 'usr-student',
      institution_id: complaint.institution_id,
      type: 'COMPLAINT_UPDATE',
      title: `Grievance Assigned: ${complaint.reference_no}`,
      message: `Your complaint is now assigned to ${staffName}.`,
      related_id: complaint.id,
    });

    void this.dispatchExternalAlert({
      institutionId: complaint.institution_id,
      recipientUserId: complaint.student_id,
      recipientName: complaint.student_name,
      eventType: 'COMPLAINT_ASSIGNED',
      messageText: `[CampusSaathi] Grievance ${complaint.reference_no} ("${complaint.title}") assigned to ${staffName} (${officialPriority}).`,
    });

    this.notify();
  }

  // Maintenance Staff Action: Update Work Order / Upload Resolution Proof
  public updateWorkOrder(
    complaintId: string,
    newStatus: 'IN_PROGRESS' | 'AWAITING_VERIFICATION',
    notes: string,
    resolutionPhotoUrl: string | undefined,
    staffName: string
  ): void {
    const complaint = this.complaints.find((c) => c.id === complaintId);
    if (!complaint) return;

    const prevStatus = complaint.status;
    complaint.status = newStatus;
    complaint.updated_at = new Date().toISOString();

    if (resolutionPhotoUrl) {
      complaint.resolution_photo_url = resolutionPhotoUrl;
    }
    if (notes) {
      complaint.resolution_notes = notes;
    }

    complaint.status_history.push({
      id: `h-${Date.now()}`,
      complaint_id: complaint.id,
      previous_status: prevStatus,
      new_status: newStatus,
      changed_by_name: staffName,
      comment: notes,
      resolution_photo_url: resolutionPhotoUrl,
      timestamp: new Date().toISOString(),
    });

    saveToStorage(STORAGE_KEYS.COMPLAINTS, this.complaints);

    if (newStatus === 'AWAITING_VERIFICATION') {
      // Notify Warden to inspect and verify resolution
      this.addNotification({
        recipient_user_id: 'usr-warden',
        institution_id: complaint.institution_id,
        type: 'COMPLAINT_UPDATE',
        title: `Verification Requested: ${complaint.reference_no}`,
        message: `${staffName} has completed work and submitted photo proof for verification.`,
        related_id: complaint.id,
      });

      void this.dispatchExternalAlert({
        institutionId: complaint.institution_id,
        recipientUserId: 'usr-warden',
        recipientName: 'Hostel Warden',
        eventType: 'RESOLUTION_PROOF_READY',
        messageText: `[CampusSaathi] ${staffName} uploaded resolution proof for ${complaint.reference_no}. Ready for Warden verification.`,
      });
    }

    this.notify();
  }

  // Warden Verification: Approve resolution or Reopen
  public verifyResolution(
    complaintId: string,
    decision: 'RESOLVE' | 'REOPEN',
    wardenName: string,
    notes: string
  ): void {
    const complaint = this.complaints.find((c) => c.id === complaintId);
    if (!complaint) return;

    const prev = complaint.status;
    const newStatus: ComplaintStatus = decision === 'RESOLVE' ? 'RESOLVED' : 'REOPENED';
    complaint.status = newStatus;
    complaint.updated_at = new Date().toISOString();

    if (decision === 'RESOLVE') {
      complaint.resolved_at = new Date().toISOString();
      complaint.verified_warden_name = wardenName;
      complaint.verified_by_warden_id = 'usr-warden';
    }

    complaint.status_history.push({
      id: `h-${Date.now()}`,
      complaint_id: complaint.id,
      previous_status: prev,
      new_status: newStatus,
      changed_by_name: wardenName,
      comment: notes || (decision === 'RESOLVE' ? 'Resolution verified and accepted' : 'Rework requested'),
      timestamp: new Date().toISOString(),
    });

    saveToStorage(STORAGE_KEYS.COMPLAINTS, this.complaints);

    // Notify student
    this.addNotification({
      recipient_user_id: 'usr-student',
      institution_id: complaint.institution_id,
      type: 'COMPLAINT_UPDATE',
      title: decision === 'RESOLVE' ? `Issue Resolved: ${complaint.reference_no}` : `Grievance Reopened: ${complaint.reference_no}`,
      message: decision === 'RESOLVE' ? `Warden ${wardenName} has verified and marked your grievance resolved.` : `Issue reopened for further maintenance: ${notes}`,
      related_id: complaint.id,
    });

    void this.dispatchExternalAlert({
      institutionId: complaint.institution_id,
      recipientUserId: complaint.student_id,
      recipientName: complaint.student_name,
      eventType: 'RESOLUTION_PROOF_READY',
      messageText:
        decision === 'RESOLVE'
          ? `[CampusSaathi] Grievance ${complaint.reference_no} verified & marked RESOLVED by ${wardenName}.`
          : `[CampusSaathi] Grievance ${complaint.reference_no} reopened by ${wardenName}: ${notes}`,
    });

    this.notify();
  }

  // Predictive Maintenance Alerts: scans complaint history by institution_id, location & category
  public getPredictiveMaintenanceAlerts(
    institutionId: string,
    windowDays = 30,
    minIncidents = 3
  ): PredictiveMaintenanceAlert[] {
    return analyzePredictiveMaintenance(this.complaints, institutionId, windowDays, minIncidents);
  }

  // --- ATTENDANCE ---
  public getAttendance(): AttendanceRecord[] {
    return [...this.attendance];
  }

  public recordAttendanceBatch(
    records: Omit<AttendanceRecord, 'id'>[]
  ): void {
    const newRecords: AttendanceRecord[] = records.map((r, i) => ({
      ...r,
      id: `att-${Date.now()}-${i}`,
    }));
    this.attendance = [...newRecords, ...this.attendance];
    saveToStorage(STORAGE_KEYS.ATTENDANCE, this.attendance);

    this.addAuditLog({
      actor_name: records[0]?.recorded_by_name || 'Faculty',
      actor_role: 'teacher',
      action: 'RECORD_ATTENDANCE_BATCH',
      resource_type: 'Attendance',
      details: `Logged session attendance for subject: ${records[0]?.subject_name} (${records.length} students)`,
    });

    const absentees = newRecords.filter((r) => r.status === 'ABSENT');
    if (absentees.length > 0 && absentees[0]?.institution_id) {
      const sample = absentees[0];
      this.addNotification({
        recipient_user_id: 'usr-parent',
        institution_id: sample.institution_id,
        type: 'ATTENDANCE_WARNING',
        title: `Absence Alert: ${sample.student_name}`,
        message: `${absentees.length} student(s) marked ABSENT in ${sample.subject_name} (${sample.session_date}).`,
      });
    }

    this.notify();
  }

  // --- ACADEMICS ---
  public getAcademics(): AcademicRecord[] {
    return [...this.academics];
  }

  // --- PARENT PORTAL & LINKING ---
  public getParentLinks(parentId: string): ParentStudentLink[] {
    return this.parentLinks.filter((l) => l.parent_user_id === parentId && l.status === 'APPROVED');
  }

  public getParentRequests(): ParentLinkRequest[] {
    return [...this.parentRequests];
  }

  public submitParentLinkRequest(data: {
    parent: UserProfile;
    institution_id: string;
    student_enrollment_no: string;
    student_name: string;
    verification_pin: string;
    relationship_type: 'FATHER' | 'MOTHER' | 'GUARDIAN';
  }): ParentLinkRequest {
    const newReq: ParentLinkRequest = {
      id: `req-${Date.now()}`,
      parent_user_id: data.parent.id,
      parent_name: data.parent.full_name,
      parent_email: data.parent.email,
      institution_id: data.institution_id,
      student_enrollment_no: data.student_enrollment_no,
      student_name: data.student_name,
      verification_pin: data.verification_pin,
      relationship_type: data.relationship_type,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };

    this.parentRequests.unshift(newReq);
    saveToStorage(STORAGE_KEYS.PARENT_REQUESTS, this.parentRequests);

    // Notify Institution Admin
    this.addNotification({
      recipient_user_id: 'usr-admin',
      institution_id: data.institution_id,
      type: 'LINK_REQUEST',
      title: 'Parent-Student Link Request',
      message: `${data.parent.full_name} requested connection to student ${data.student_name} (${data.student_enrollment_no}).`,
      related_id: newReq.id,
    });

    this.notify();
    return newReq;
  }

  public approveParentLinkRequest(requestId: string, adminName: string): void {
    const req = this.parentRequests.find((r) => r.id === requestId);
    if (!req) return;

    req.status = 'APPROVED';
    saveToStorage(STORAGE_KEYS.PARENT_REQUESTS, this.parentRequests);

    // Create approved link
    const newLink: ParentStudentLink = {
      id: `link-${Date.now()}`,
      parent_user_id: req.parent_user_id,
      student_id: DEMO_STUDENT.id,
      student: DEMO_STUDENT,
      institution_id: req.institution_id,
      relationship_type: req.relationship_type,
      status: 'APPROVED',
      verified_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    this.parentLinks.push(newLink);
    saveToStorage(STORAGE_KEYS.PARENT_LINKS, this.parentLinks);

    // Notify parent
    this.addNotification({
      recipient_user_id: req.parent_user_id,
      institution_id: req.institution_id,
      type: 'SYSTEM',
      title: 'Parent Verification Approved',
      message: `Your linking request for ${req.student_name} has been verified and approved by ${adminName}.`,
    });

    this.notify();
  }

  // --- MESS MANAGEMENT ---
  public getMessMenus(institutionId?: string): MessMenu[] {
    if (institutionId) {
      return this.messMenus.filter((m) => m.institution_id === institutionId);
    }
    return [...this.messMenus];
  }

  public updateMessMenu(id: string, menuItems: string, dietaryNotes?: string): void {
    this.messMenus = this.messMenus.map((m) =>
      m.id === id ? { ...m, menu_items: menuItems, dietary_notes: dietaryNotes } : m
    );
    saveToStorage(STORAGE_KEYS.MESS_MENUS, this.messMenus);
    this.notify();
  }

  public getMessFeedback(): MessFeedback[] {
    return [...this.messFeedback];
  }

  public submitMessFeedback(feedback: Omit<MessFeedback, 'id' | 'created_at'>): void {
    const newFb: MessFeedback = {
      ...feedback,
      id: `fb-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.messFeedback.unshift(newFb);
    saveToStorage(STORAGE_KEYS.MESS_FEEDBACK, this.messFeedback);

    this.addNotification({
      recipient_user_id: 'usr-mess',
      type: 'SYSTEM',
      title: 'New Mess Meal Feedback',
      message: `${feedback.student_name} rated ${feedback.meal_type} with ${feedback.rating} stars [${feedback.category}]`,
      related_id: newFb.id,
    });

    this.notify();
  }

  // --- NOTIFICATIONS ---
  public getNotifications(userId: string): Notification[] {
    return this.notifications.filter((n) => n.recipient_user_id === userId);
  }

  public markNotificationRead(id: string): void {
    this.notifications = this.notifications.map((n) =>
      n.id === id ? { ...n, is_read: true } : n
    );
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    this.notify();
  }

  public markAllNotificationsRead(userId: string): void {
    this.notifications = this.notifications.map((n) =>
      n.recipient_user_id === userId ? { ...n, is_read: true } : n
    );
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    this.notify();
  }

  private addNotification(notif: Omit<Notification, 'id' | 'is_read' | 'created_at'>): void {
    const pref = this.notificationPrefs.find((p) => p.user_id === notif.recipient_user_id);
    if (pref && pref.in_app_enabled === false) {
      return;
    }

    const newN: Notification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    this.notifications.unshift(newN);
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);

    // Real-time In-App Toast (Sonner) & Browser Notification API in browser
    if (typeof window !== 'undefined') {
      try {
        toast.info(newN.title, { description: newN.message });
      } catch {
        // safe fallback in test environments
      }
      if (
        typeof window.Notification !== 'undefined' &&
        window.Notification.permission === 'granted' &&
        pref?.web_push_enabled !== false
      ) {
        try {
          new window.Notification(newN.title, { body: newN.message });
        } catch {
          // safe fallback
        }
      }
    }
  }

  // --- AUDIT LOGS ---
  public getAuditLogs(): AuditLog[] {
    return [...this.auditLogs];
  }

  private addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): void {
    const newLog: AuditLog = {
      ...log,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    this.auditLogs.unshift(newLog);
    saveToStorage(STORAGE_KEYS.AUDIT_LOGS, this.auditLogs);
  }

  // --- ROLE INVITATIONS & VERIFICATION CODES (PART 12) ---
  public getRoleInvitations(institutionId?: string): RoleInvitation[] {
    if (!institutionId) return [...this.invitations];
    return this.invitations.filter((inv) => inv.institution_id === institutionId);
  }

  public validateRoleInvitation(
    institutionId: string,
    role: UserRole,
    code: string
  ): { valid: boolean; message: string; invitation?: RoleInvitation } {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      return { valid: false, message: 'Please provide a valid invitation or verification code.' };
    }

    const invitation = this.invitations.find(
      (inv) => inv.code.trim().toUpperCase() === cleanCode
    );

    if (!invitation) {
      return { valid: false, message: 'Invalid verification code. Please check with your campus administrator.' };
    }

    if (invitation.institution_id !== institutionId) {
      return {
        valid: false,
        message: 'This verification code belongs to a different institution. Cross-campus registration is restricted.',
      };
    }

    if (invitation.intended_role !== role) {
      return {
        valid: false,
        message: `This verification code is authorized for ${invitation.intended_role.replace('_', ' ')} registration, not ${role.replace('_', ' ')}.`,
      };
    }

    if (!invitation.is_active) {
      return { valid: false, message: 'This invitation code has been revoked or deactivated.' };
    }

    if (new Date(invitation.expires_at) < new Date()) {
      return { valid: false, message: 'This invitation code has expired.' };
    }

    if (invitation.usage_count >= invitation.usage_limit) {
      return { valid: false, message: 'This invitation code has reached its maximum usage limit.' };
    }

    return { valid: true, message: 'Code successfully verified.', invitation };
  }

  public registerUserWithRole(
    payload: RoleRegistrationPayload
  ): { success: boolean; message: string; user?: UserProfile } {
    // 1. Guardrail against self-registering Platform Super Admin
    if (payload.role === 'platform_admin') {
      return {
        success: false,
        message: 'Platform Super Admin accounts cannot be self-registered publicly. Provisioning requires root server authorization.',
      };
    }

    const institution = this.institutions.find((i) => i.id === payload.institution_id);
    if (!institution) {
      return { success: false, message: 'Selected institution not found or inactive.' };
    }

    // 2. Roles requiring verification codes (Faculty, Warden, Maintenance, Mess Manager, Institution Admin)
    const requiresCode = ['teacher', 'warden', 'maintenance', 'mess_manager', 'institution_admin'].includes(
      payload.role
    );

    if (requiresCode) {
      if (!payload.verification_code) {
        return {
          success: false,
          message: `An official campus invitation or authorization code is mandatory for ${payload.role.replace('_', ' ')} registration.`,
        };
      }

      const val = this.validateRoleInvitation(payload.institution_id, payload.role, payload.verification_code);
      if (!val.valid) {
        return { success: false, message: val.message };
      }

      // Increment usage count of the invitation code
      if (val.invitation) {
        val.invitation.usage_count += 1;
        saveToStorage(STORAGE_KEYS.INVITATIONS, this.invitations);
      }
    } else if (payload.verification_code && payload.role === 'student') {
      // Optional student verification code check
      const val = this.validateRoleInvitation(payload.institution_id, payload.role, payload.verification_code);
      if (!val.valid) {
        return { success: false, message: val.message };
      }
      if (val.invitation) {
        val.invitation.usage_count += 1;
        saveToStorage(STORAGE_KEYS.INVITATIONS, this.invitations);
      }
    }

    // 3. Create User Profile
    const newUser: UserProfile = {
      id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      email: payload.email.trim().toLowerCase(),
      full_name: payload.full_name.trim(),
      role: payload.role,
      institution_id: payload.institution_id,
      institution_name: institution.name,
      department_name: payload.department || (payload.role === 'student' ? 'Computer Science & Engineering' : undefined),
      is_active: true,
      created_at: new Date().toISOString(),
    };

    this.registeredUsers.unshift(newUser);
    saveToStorage(STORAGE_KEYS.USERS, this.registeredUsers);

    if (payload.password) {
      this.credentials[payload.email.trim().toLowerCase()] = payload.password;
      saveToStorage(STORAGE_KEYS.CREDENTIALS, this.credentials);
    }

    if (isLiveSupabaseConfigured && payload.password) {
      supabase.auth.signUp({
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        options: {
          data: {
            full_name: payload.full_name.trim(),
            role: payload.role,
            institution_id: payload.institution_id,
          },
        },
      }).catch((e) => console.warn('[Supabase Auth Sync] signUp error:', e));
    }

    // 4. Role-specific record creation
    if (payload.role === 'parent' && payload.student_reference) {
      this.submitParentLinkRequest({
        parent: newUser,
        institution_id: payload.institution_id,
        student_enrollment_no: payload.student_reference,
        student_name: 'Enrolled Student',
        verification_pin: payload.verification_code || '9999',
        relationship_type: payload.relationship_type || 'GUARDIAN',
      });
    }

    // 5. Audit Log
    this.addAuditLog({
      institution_id: payload.institution_id,
      actor_name: newUser.full_name,
      actor_role: payload.role,
      action: 'USER_REGISTRATION',
      resource_type: 'AUTH',
      details: `New ${payload.role.replace('_', ' ')} registered for ${institution.name} (${institution.code})`,
    });

    this.notify();

    return {
      success: true,
      message: `Registration successful! You are authorized as ${payload.role.replace('_', ' ')} at ${institution.name}.`,
      user: newUser,
    };
  }

  public getRegisteredUsers(): UserProfile[] {
    return [...this.registeredUsers];
  }

  public getUserByEmail(email: string): UserProfile | undefined {
    const norm = email.trim().toLowerCase();
    const demo = Object.values(DEMO_USERS).find((u) => u.email.toLowerCase() === norm);
    if (demo) return demo;
    return this.registeredUsers.find((u) => u.email.toLowerCase() === norm);
  }

  public getUserRoleByEmail(email: string): UserRole | undefined {
    return this.getUserByEmail(email)?.role;
  }

  public authenticateUser(
    email: string,
    pass: string
  ): { success: boolean; user?: UserProfile; message?: string } {
    const norm = email.trim().toLowerCase();
    const demo = Object.values(DEMO_USERS).find((u) => u.email.toLowerCase() === norm);
    if (demo) {
      if (!pass || pass.trim() !== 'password123') {
        return { success: false, message: 'Invalid password. Demo accounts use password123' };
      }
      return { success: true, user: demo };
    }

    const registered = this.registeredUsers.find((u) => u.email.toLowerCase() === norm);
    if (registered) {
      const storedPass = this.credentials[norm];
      if (storedPass && storedPass !== pass) {
        return { success: false, message: 'Incorrect password for registered account.' };
      }
      return { success: true, user: registered };
    }

    return {
      success: false,
      message: 'No account found for this email. Please register your role first.',
    };
  }

  // ========================================================
  // ACADEMIC STRUCTURE & MANAGEMENT
  // ========================================================

  public getCourses(institutionId?: string): Course[] {
    if (institutionId) {
      return this.courses.filter((c) => c.institution_id === institutionId);
    }
    return [...this.courses];
  }

  public addCourse(data: Omit<Course, 'id'>): Course {
    const newCourse: Course = {
      ...data,
      id: `course-${Date.now()}`,
    };
    this.courses.unshift(newCourse);
    saveToStorage(STORAGE_KEYS.COURSES, this.courses);
    this.addAuditLog({
      institution_id: data.institution_id,
      actor_name: 'College Administrator',
      actor_role: 'institution_admin',
      action: 'ADD_COURSE',
      resource_type: 'Course',
      details: `Created new course curriculum: ${data.name} (${data.code})`,
    });
    this.notify();
    return newCourse;
  }

  public getSections(institutionId?: string, courseName?: string, semester?: number): Section[] {
    let result = this.sections;
    if (institutionId) result = result.filter((s) => s.institution_id === institutionId);
    if (courseName) result = result.filter((s) => s.course_name === courseName);
    if (semester !== undefined) result = result.filter((s) => s.semester === semester);
    return [...result];
  }

  public addSection(data: Omit<Section, 'id'>): Section {
    const newSection: Section = {
      ...data,
      id: `sec-${Date.now()}`,
    };
    this.sections.push(newSection);
    saveToStorage(STORAGE_KEYS.SECTIONS, this.sections);
    this.notify();
    return newSection;
  }

  public getSubjects(institutionId?: string, courseName?: string, semester?: number): Subject[] {
    let list = this.subjects;
    if (institutionId) list = list.filter((s) => s.institution_id === institutionId);
    if (courseName) list = list.filter((s) => s.course_name === courseName);
    if (semester !== undefined) list = list.filter((s) => s.semester === semester);
    return [...list];
  }

  public addSubject(data: Omit<Subject, 'id'>): Subject {
    const newSubject: Subject = {
      ...data,
      id: `sub-${Date.now()}`,
    };
    this.subjects.push(newSubject);
    saveToStorage(STORAGE_KEYS.SUBJECTS, this.subjects);
    this.addAuditLog({
      institution_id: data.institution_id,
      actor_name: 'College Administrator',
      actor_role: 'institution_admin',
      action: 'ADD_SUBJECT',
      resource_type: 'Subject',
      details: `Added subject ${data.name} (${data.code}) to ${data.course_name} Sem ${data.semester}`,
    });
    this.notify();
    return newSubject;
  }

  public assignSubjectTeacher(subjectId: string, teacherId: string, teacherName: string): boolean {
    const sub = this.subjects.find((s) => s.id === subjectId);
    if (!sub) return false;
    sub.teacher_id = teacherId;
    sub.teacher_name = teacherName;
    saveToStorage(STORAGE_KEYS.SUBJECTS, this.subjects);

    // Also update teacher assigned_subjects
    const teacher = this.teachers.find((t) => t.id === teacherId || t.user_id === teacherId);
    if (teacher && !teacher.assigned_subjects.includes(sub.name)) {
      teacher.assigned_subjects.push(sub.name);
      saveToStorage(STORAGE_KEYS.TEACHERS, this.teachers);
    }

    this.notify();
    return true;
  }

  // ========================================================
  // TEACHERS & STUDENTS MANAGEMENT
  // ========================================================

  public getTeachers(institutionId?: string): Teacher[] {
    if (institutionId) {
      return this.teachers.filter((t) => t.institution_id === institutionId);
    }
    return [...this.teachers];
  }

  public addTeacher(data: Omit<Teacher, 'id' | 'joined_date'>): Teacher {
    const cleanEmpId = data.employee_id.trim();
    const cleanEmail = data.email.trim().toLowerCase();

    const dupEmp = this.teachers.find(
      (t) =>
        t.institution_id === data.institution_id &&
        t.employee_id.trim().toLowerCase() === cleanEmpId.toLowerCase()
    );
    if (dupEmp) {
      throw new Error(`Duplicate Employee ID "${cleanEmpId}" already exists in this institution.`);
    }

    if (cleanEmail) {
      const dupEmail = this.teachers.find(
        (t) =>
          t.institution_id === data.institution_id &&
          t.email.trim().toLowerCase() === cleanEmail
      );
      if (dupEmail) {
        throw new Error(`Duplicate Email "${data.email}" is already registered in this institution.`);
      }
    }

    const newTeacher: Teacher = {
      ...data,
      employee_id: cleanEmpId,
      email: data.email.trim(),
      id: `tch-${Date.now()}-${this.teachers.length + 1}`,
      joined_date: new Date().toISOString().split('T')[0],
    };
    this.teachers.unshift(newTeacher);
    saveToStorage(STORAGE_KEYS.TEACHERS, this.teachers);
    this.addAuditLog({
      institution_id: data.institution_id,
      actor_name: 'College Administrator',
      actor_role: 'institution_admin',
      action: 'ADD_TEACHER',
      resource_type: 'Teacher',
      details: `Appointed faculty member: ${newTeacher.full_name} (${newTeacher.employee_id}, ${newTeacher.department})`,
    });
    this.notify();
    return newTeacher;
  }

  public deleteTeacher(
    teacherId: string,
    institutionId?: string,
    actorName = 'College Administrator'
  ): boolean {
    const teacher = this.teachers.find(
      (t) => t.id === teacherId && (!institutionId || t.institution_id === institutionId)
    );
    if (!teacher) return false;

    // Unassign from active subjects if any
    let subjectsChanged = false;
    for (const subj of this.subjects) {
      if (
        subj.institution_id === teacher.institution_id &&
        (subj.teacher_id === teacher.id ||
          subj.teacher_id === teacher.user_id ||
          subj.teacher_name === teacher.full_name)
      ) {
        subj.teacher_id = undefined;
        subj.teacher_name = undefined;
        subjectsChanged = true;
      }
    }
    if (subjectsChanged) {
      saveToStorage(STORAGE_KEYS.SUBJECTS, this.subjects);
    }

    this.teachers = this.teachers.filter((t) => t.id !== teacherId);
    saveToStorage(STORAGE_KEYS.TEACHERS, this.teachers);

    this.addAuditLog({
      institution_id: teacher.institution_id,
      actor_name: actorName,
      actor_role: 'institution_admin',
      action: 'DELETE_TEACHER',
      resource_type: 'Teacher',
      details: `Removed faculty member ${teacher.full_name} (${teacher.employee_id}) and unassigned active subjects.`,
    });

    this.notify();
    return true;
  }

  public updateTeacherAssignments(teacherId: string, assignedSubjects: string[], assignedClasses: string[]): boolean {
    const teacher = this.teachers.find((t) => t.id === teacherId || t.user_id === teacherId);
    if (!teacher) return false;
    teacher.assigned_subjects = assignedSubjects;
    teacher.assigned_classes = assignedClasses;
    saveToStorage(STORAGE_KEYS.TEACHERS, this.teachers);
    this.notify();
    return true;
  }

  public getStudents(institutionId?: string, courseName?: string, semester?: number): Student[] {
    let list = this.students;
    if (institutionId) list = list.filter((s) => s.institution_id === institutionId);
    if (courseName) list = list.filter((s) => s.course_name === courseName);
    if (semester !== undefined) list = list.filter((s) => s.current_semester === semester);
    return list.map((s, idx) => ({
      ...s,
      is_active: s.is_active ?? true,
      is_hostel_resident: s.is_hostel_resident ?? Boolean(s.room_number),
      parent_link_pin:
        s.parent_link_pin ||
        String(100000 + ((s.roll_no.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7 + idx) >>> 0) % 900000)),
    }));
  }

  private generateParentPin(): string {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  private syncStudentRoomAssignment(student: Student, previousRoomNumber?: string): void {
    let changed = false;

    // Remove from previous room if changed or no longer hostel resident
    if (previousRoomNumber && (!student.is_hostel_resident || previousRoomNumber !== student.room_number)) {
      const prevRoom = this.hostelRooms.find(
        (r) =>
          r.institution_id === student.institution_id &&
          r.room_number.toLowerCase() === previousRoomNumber.toLowerCase()
      );
      if (prevRoom) {
        const beforeLen = prevRoom.assigned_students.length;
        prevRoom.assigned_students = prevRoom.assigned_students.filter(
          (a) => a.student_id !== student.id && a.roll_no !== student.roll_no
        );
        if (prevRoom.assigned_students.length !== beforeLen) {
          prevRoom.occupied_beds = Math.max(0, prevRoom.assigned_students.length);
          changed = true;
        }
      }
    }

    // Add to target room if hostel resident
    if (student.is_hostel_resident && student.room_number) {
      const targetRoom = this.hostelRooms.find(
        (r) =>
          r.institution_id === student.institution_id &&
          r.room_number.toLowerCase() === student.room_number!.toLowerCase()
      );
      if (targetRoom) {
        const alreadyIn = targetRoom.assigned_students.some(
          (a) => a.student_id === student.id || a.roll_no === student.roll_no
        );
        if (!alreadyIn) {
          targetRoom.assigned_students.push({
            student_id: student.id,
            full_name: student.full_name,
            roll_no: student.roll_no,
          });
          targetRoom.occupied_beds = targetRoom.assigned_students.length;
          changed = true;
        }
      }
    }

    if (changed) {
      saveToStorage(STORAGE_KEYS.HOSTEL_ROOMS, this.hostelRooms);
    }
  }

  public addStudent(data: Omit<Student, 'id' | 'overall_attendance'>): Student {
    const cleanRoll = data.roll_no.trim();
    const cleanEmail = data.email.trim().toLowerCase();

    const dupRoll = this.students.find(
      (s) =>
        s.institution_id === data.institution_id &&
        s.roll_no.trim().toLowerCase() === cleanRoll.toLowerCase()
    );
    if (dupRoll) {
      throw new Error(`Duplicate Roll Number "${cleanRoll}" already exists in this institution.`);
    }

    if (cleanEmail) {
      const dupEmail = this.students.find(
        (s) =>
          s.institution_id === data.institution_id &&
          s.email.trim().toLowerCase() === cleanEmail
      );
      if (dupEmail) {
        throw new Error(`Duplicate Email "${data.email}" is already registered in this institution.`);
      }
    }

    const isResident = data.is_hostel_resident ?? Boolean(data.room_number);
    const newStudent: Student = {
      ...data,
      roll_no: cleanRoll,
      email: data.email.trim(),
      id: `stu-${Date.now()}-${this.students.length + 1}`,
      is_hostel_resident: isResident,
      hostel_block: isResident ? data.hostel_block : undefined,
      room_number: isResident ? data.room_number : undefined,
      parent_link_pin: data.parent_link_pin || this.generateParentPin(),
      is_active: data.is_active ?? true,
      overall_attendance: 100.0,
    };

    this.students.unshift(newStudent);
    saveToStorage(STORAGE_KEYS.STUDENTS, this.students);
    this.syncStudentRoomAssignment(newStudent);

    this.addAuditLog({
      institution_id: data.institution_id,
      actor_name: 'College Administrator',
      actor_role: 'institution_admin',
      action: 'ENROLL_STUDENT',
      resource_type: 'Student',
      details: `Enrolled student ${newStudent.full_name} (Roll: ${newStudent.roll_no}, Enrollment: ${newStudent.enrollment_no})`,
    });
    this.notify();
    return newStudent;
  }

  public updateStudent(
    studentId: string,
    updates: Partial<Omit<Student, 'id' | 'institution_id'>>
  ): Student | undefined {
    const idx = this.students.findIndex((s) => s.id === studentId);
    if (idx === -1) return undefined;

    const existing = this.students[idx];
    const nextRoll = (updates.roll_no ?? existing.roll_no).trim();
    const nextEmail = (updates.email ?? existing.email).trim().toLowerCase();

    const dupRoll = this.students.find(
      (s) =>
        s.id !== studentId &&
        s.institution_id === existing.institution_id &&
        s.roll_no.trim().toLowerCase() === nextRoll.toLowerCase()
    );
    if (dupRoll) {
      throw new Error(`Duplicate Roll Number "${nextRoll}" already exists in this institution.`);
    }

    if (nextEmail) {
      const dupEmail = this.students.find(
        (s) =>
          s.id !== studentId &&
          s.institution_id === existing.institution_id &&
          s.email.trim().toLowerCase() === nextEmail
      );
      if (dupEmail) {
        throw new Error(`Duplicate Email "${updates.email ?? existing.email}" is already registered.`);
      }
    }

    const prevRoom = existing.room_number;
    const isResident = updates.is_hostel_resident ?? existing.is_hostel_resident ?? Boolean(updates.room_number ?? existing.room_number);
    const updated: Student = {
      ...existing,
      ...updates,
      roll_no: nextRoll,
      email: (updates.email ?? existing.email).trim(),
      is_hostel_resident: isResident,
      hostel_block: isResident ? (updates.hostel_block ?? existing.hostel_block) : undefined,
      room_number: isResident ? (updates.room_number ?? existing.room_number) : undefined,
    };

    this.students[idx] = updated;
    saveToStorage(STORAGE_KEYS.STUDENTS, this.students);
    this.syncStudentRoomAssignment(updated, prevRoom);

    this.addAuditLog({
      institution_id: existing.institution_id,
      actor_name: 'College Administrator',
      actor_role: 'institution_admin',
      action: 'UPDATE_STUDENT',
      resource_type: 'Student',
      details: `Updated student ${updated.full_name} (Roll: ${updated.roll_no}, Sem: ${updated.current_semester})`,
    });
    this.notify();
    return updated;
  }

  public deleteStudent(
    studentId: string,
    actorName = 'College Administrator'
  ): boolean {
    const student = this.students.find((s) => s.id === studentId);
    if (!student) return false;

    // 1. Free up assigned hostel bed (if any)
    let roomsChanged = false;
    for (const room of this.hostelRooms) {
      if (room.institution_id !== student.institution_id) continue;
      const before = room.assigned_students.length;
      room.assigned_students = room.assigned_students.filter(
        (a) => a.student_id !== student.id && a.roll_no !== student.roll_no
      );
      if (room.assigned_students.length !== before) {
        room.occupied_beds = Math.max(0, room.assigned_students.length);
        roomsChanged = true;
      }
    }
    if (roomsChanged) {
      saveToStorage(STORAGE_KEYS.HOSTEL_ROOMS, this.hostelRooms);
    }

    // 2. Unlink pending parent verification requests & active parent links
    const prevReqLen = this.parentRequests.length;
    this.parentRequests = this.parentRequests.filter(
      (r) =>
        !(
          r.institution_id === student.institution_id &&
          r.status === 'PENDING' &&
          (r.student_enrollment_no === student.enrollment_no ||
            r.student_name.toLowerCase() === student.full_name.toLowerCase())
        )
    );
    if (this.parentRequests.length !== prevReqLen) {
      saveToStorage(STORAGE_KEYS.PARENT_REQUESTS, this.parentRequests);
    }

    const prevLinksLen = this.parentLinks.length;
    this.parentLinks = this.parentLinks.filter((l) => l.student_id !== student.id);
    if (this.parentLinks.length !== prevLinksLen) {
      saveToStorage(STORAGE_KEYS.PARENT_LINKS, this.parentLinks);
    }

    // 2b. Remove active/pending gate passes for this student
    const prevGateLen = this.gatePasses.length;
    this.gatePasses = this.gatePasses.filter(
      (g) =>
        !(
          g.institution_id === student.institution_id &&
          (g.student_id === student.id ||
            g.student_id === student.user_id ||
            g.student_roll.toLowerCase() === student.roll_no.toLowerCase())
        )
    );
    if (this.gatePasses.length !== prevGateLen) {
      saveToStorage(STORAGE_KEYS.GATE_PASSES, this.gatePasses);
    }

    // 3. Remove student record
    this.students = this.students.filter((s) => s.id !== studentId);
    saveToStorage(STORAGE_KEYS.STUDENTS, this.students);

    // 4. Audit log
    this.addAuditLog({
      institution_id: student.institution_id,
      actor_name: actorName,
      actor_role: 'institution_admin',
      action: 'DELETE_STUDENT',
      resource_type: 'Student',
      details: `Removed student ${student.full_name} (Roll: ${student.roll_no}) and released hostel/parent links.`,
    });

    this.notify();
    return true;
  }

  public getStudentByRoll(institutionId: string, rollNo: string): Student | undefined {
    return this.students.find(
      (s) => s.institution_id === institutionId && s.roll_no.trim().toUpperCase() === rollNo.trim().toUpperCase()
    );
  }

  // ========================================================
  // ATTENDANCE MANAGEMENT & VALIDATION ENGINE
  // ========================================================

  public getAttendanceConfig(institutionId: string): AttendanceConfig {
    const cfg = this.attendanceConfigs.find((c) => c.institution_id === institutionId);
    if (cfg) return cfg;
    return {
      id: `cfg-${institutionId}`,
      institution_id: institutionId,
      frequency: '15_DAY',
      approval_required: true,
      current_period_name: 'Cycle 2 (16th Oct - 31st Oct 2026)',
      period_start_date: '2026-10-16',
      period_end_date: '2026-10-31',
      submission_deadline: '2026-11-03',
      late_submission_policy: 'Late submission requires Dean clearance',
    };
  }

  public updateAttendanceConfig(institutionId: string, config: Partial<AttendanceConfig>): AttendanceConfig {
    const existing = this.attendanceConfigs.find((c) => c.institution_id === institutionId);
    let updated: AttendanceConfig;
    if (existing) {
      Object.assign(existing, config);
      updated = existing;
    } else {
      updated = {
        id: `cfg-${institutionId}`,
        institution_id: institutionId,
        frequency: config.frequency || '15_DAY',
        approval_required: config.approval_required ?? true,
        current_period_name: config.current_period_name || 'Active Term Cycle',
        period_start_date: config.period_start_date || '2026-10-16',
        period_end_date: config.period_end_date || '2026-10-31',
        submission_deadline: config.submission_deadline || '2026-11-03',
        late_submission_policy: config.late_submission_policy || 'Standard college policy',
      };
      this.attendanceConfigs.push(updated);
    }
    saveToStorage(STORAGE_KEYS.ATTENDANCE_CONFIGS, this.attendanceConfigs);
    this.addAuditLog({
      institution_id: institutionId,
      actor_name: 'College Administrator',
      actor_role: 'institution_admin',
      action: 'UPDATE_ATTENDANCE_CONFIG',
      resource_type: 'AttendanceConfig',
      details: `Updated submission schedule: ${updated.frequency} (${updated.current_period_name})`,
    });
    this.notify();
    return updated;
  }

  public getAttendanceSubmissions(institutionId?: string): AttendanceSubmission[] {
    if (institutionId) {
      return this.attendanceSubmissions.filter((s) => s.institution_id === institutionId);
    }
    return [...this.attendanceSubmissions];
  }

  public submitAttendanceReport(
    report: Omit<AttendanceSubmission, 'id' | 'submission_date' | 'status'>
  ): AttendanceSubmission {
    const config = this.getAttendanceConfig(report.institution_id);
    const initialStatus: 'PENDING_APPROVAL' | 'APPROVED' = config.approval_required ? 'PENDING_APPROVAL' : 'APPROVED';

    const newSubm: AttendanceSubmission = {
      ...report,
      id: `subm-${Date.now()}`,
      status: initialStatus,
      submission_date: new Date().toISOString(),
    };

    this.attendanceSubmissions.unshift(newSubm);
    saveToStorage(STORAGE_KEYS.ATTENDANCE_SUBMISSIONS, this.attendanceSubmissions);

    // Notify College Admin
    this.addNotification({
      recipient_user_id: 'usr-admin',
      institution_id: report.institution_id,
      type: 'SYSTEM',
      title: 'Attendance Report Submitted for Review',
      message: `${report.teacher_name} submitted ${report.frequency} attendance for ${report.subject_name} (${report.period_name})`,
      related_id: newSubm.id,
    });

    this.addAuditLog({
      institution_id: report.institution_id,
      actor_name: report.teacher_name,
      actor_role: 'teacher',
      action: 'SUBMIT_ATTENDANCE_REPORT',
      resource_type: 'AttendanceSubmission',
      details: `Submitted ${report.frequency} report for ${report.subject_name} [${report.total_records} records, Avg: ${report.average_attendance_pct}%]`,
    });

    this.notify();
    return newSubm;
  }

  public reviewAttendanceSubmission(
    submissionId: string,
    decision: 'APPROVE' | 'REJECT',
    reviewedBy: string,
    rejectionReason?: string
  ): boolean {
    const subm = this.attendanceSubmissions.find((s) => s.id === submissionId);
    if (!subm) return false;

    subm.status = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    subm.reviewed_by = reviewedBy;
    subm.reviewed_at = new Date().toISOString();
    if (decision === 'REJECT') {
      subm.rejection_reason = rejectionReason || 'Discrepancy in recorded session counts';
    }

    saveToStorage(STORAGE_KEYS.ATTENDANCE_SUBMISSIONS, this.attendanceSubmissions);

    // Notify Teacher
    this.addNotification({
      recipient_user_id: subm.teacher_id,
      institution_id: subm.institution_id,
      type: 'SYSTEM',
      title: decision === 'APPROVE' ? 'Attendance Report Approved' : 'Attendance Report Rejected',
      message:
        decision === 'APPROVE'
          ? `Your attendance report for ${subm.subject_name} (${subm.period_name}) has been approved by ${reviewedBy}.`
          : `Your attendance report for ${subm.subject_name} was rejected: ${subm.rejection_reason}`,
      related_id: subm.id,
    });

    this.addAuditLog({
      institution_id: subm.institution_id,
      actor_name: reviewedBy,
      actor_role: 'institution_admin',
      action: decision === 'APPROVE' ? 'APPROVE_ATTENDANCE' : 'REJECT_ATTENDANCE',
      resource_type: 'AttendanceSubmission',
      details: `${decision} attendance report ${subm.id} for ${subm.subject_name}`,
    });

    this.notify();
    return true;
  }

  public getAttendanceCorrections(institutionId?: string): AttendanceCorrectionRequest[] {
    if (institutionId) {
      return this.attendanceCorrections.filter((c) => c.institution_id === institutionId);
    }
    return [...this.attendanceCorrections];
  }

  public requestAttendanceCorrection(
    data: Omit<AttendanceCorrectionRequest, 'id' | 'requested_at' | 'status'>
  ): AttendanceCorrectionRequest {
    const newCorr: AttendanceCorrectionRequest = {
      ...data,
      id: `corr-${Date.now()}`,
      status: 'PENDING',
      requested_at: new Date().toISOString(),
    };
    this.attendanceCorrections.unshift(newCorr);
    saveToStorage(STORAGE_KEYS.ATTENDANCE_CORRECTIONS, this.attendanceCorrections);

    // Notify College Admin
    this.addNotification({
      recipient_user_id: 'usr-admin',
      institution_id: data.institution_id,
      type: 'SYSTEM',
      title: 'Attendance Correction Requested',
      message: `${data.requested_by_name} requested attendance correction for ${data.student_name} (${data.roll_no}) in ${data.subject_name}`,
      related_id: newCorr.id,
    });

    this.notify();
    return newCorr;
  }

  public reviewAttendanceCorrection(
    correctionId: string,
    decision: 'APPROVE' | 'REJECT',
    reviewedBy: string,
    notes?: string
  ): boolean {
    const corr = this.attendanceCorrections.find((c) => c.id === correctionId);
    if (!corr) return false;

    corr.status = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    corr.reviewed_by = reviewedBy;
    corr.reviewed_at = new Date().toISOString();
    corr.review_notes = notes;

    if (decision === 'APPROVE') {
      // Update actual attendance record if matching
      const targetRecord = this.attendance.find(
        (a) =>
          a.id === corr.attendance_record_id ||
          (a.roll_no === corr.roll_no && a.session_date === corr.session_date && a.subject_name === corr.subject_name)
      );
      if (targetRecord) {
        targetRecord.status = corr.proposed_status;
        saveToStorage(STORAGE_KEYS.ATTENDANCE, this.attendance);
      }
    }

    saveToStorage(STORAGE_KEYS.ATTENDANCE_CORRECTIONS, this.attendanceCorrections);

    this.addAuditLog({
      institution_id: corr.institution_id,
      actor_name: reviewedBy,
      actor_role: 'institution_admin',
      action: decision === 'APPROVE' ? 'APPROVE_CORRECTION' : 'REJECT_CORRECTION',
      resource_type: 'AttendanceCorrection',
      details: `${decision} correction request for ${corr.student_name} (${corr.original_status} -> ${corr.proposed_status})`,
    });

    this.notify();
    return true;
  }

  /**
   * Complete Excel/CSV Attendance Importer with row-by-row validation (Section 9.2)
   */
  public validateAndParseAttendanceCSV(
    csvText: string,
    institutionId: string,
    courseName: string,
    semester: number,
    subjectName: string
  ): {
    validRecords: Omit<AttendanceRecord, 'id'>[];
    errors: { row: number; rollNo?: string; error: string }[];
    summary: { totalRows: number; validCount: number; errorCount: number };
  } {
    const lines = csvText.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
    const errors: { row: number; rollNo?: string; error: string }[] = [];
    const validRecords: Omit<AttendanceRecord, 'id'>[] = [];

    if (lines.length === 0) {
      return {
        validRecords: [],
        errors: [{ row: 0, error: 'The uploaded file is empty. Please provide attendance data.' }],
        summary: { totalRows: 0, validCount: 0, errorCount: 1 },
      };
    }

    // Inspect header row
    const headerTokens = lines[0].split(',').map((t) => t.trim().toLowerCase().replace(/['"]/g, ''));
    const hasHeader = headerTokens.some((t) => t.includes('roll') || t.includes('status') || t.includes('date'));
    const startIdx = hasHeader ? 1 : 0;

    // Detect column indexes
    let rollCol = 0;
    let nameCol = 1;
    let dateCol = 2;
    let statusCol = 3;

    if (hasHeader) {
      rollCol = headerTokens.findIndex((t) => t.includes('roll') || t.includes('enroll'));
      nameCol = headerTokens.findIndex((t) => t.includes('name'));
      dateCol = headerTokens.findIndex((t) => t.includes('date') || t.includes('session'));
      statusCol = headerTokens.findIndex((t) => t.includes('status') || t.includes('attendance'));

      if (rollCol === -1) rollCol = 0;
      if (nameCol === -1) nameCol = 1;
      if (dateCol === -1) dateCol = 2;
      if (statusCol === -1) statusCol = 3;
    }

    const enrolledStudents = this.getStudents(institutionId, courseName, semester);
    const existingAttendance = this.attendance.filter(
      (a) => a.institution_id === institutionId && a.subject_name.toLowerCase() === subjectName.toLowerCase()
    );

    for (let i = startIdx; i < lines.length; i++) {
      const rowNum = i + 1;
      const rawLine = lines[i].trim();
      if (!rawLine) continue;

      const tokens = rawLine.split(',').map((t) => t.trim().replace(/^["']|["']$/g, ''));
      if (tokens.length < 3) {
        errors.push({
          row: rowNum,
          error: `Insufficient columns in row (${tokens.length} found, minimum 3 required). Expected: Roll Number, Date, Status.`,
        });
        continue;
      }

      const rawRoll = tokens[rollCol]?.trim() || '';
      const rawName = nameCol < tokens.length ? tokens[nameCol]?.trim() : '';
      const rawDate = dateCol < tokens.length ? tokens[dateCol]?.trim() : '';
      const rawStatus = statusCol < tokens.length ? tokens[statusCol]?.trim() : '';

      if (!rawRoll) {
        errors.push({ row: rowNum, error: 'Roll number cannot be empty.' });
        continue;
      }

      // 1. Validate student enrollment
      const studentMatch = enrolledStudents.find(
        (s) => s.roll_no.toLowerCase() === rawRoll.toLowerCase() || s.enrollment_no.toLowerCase() === rawRoll.toLowerCase()
      );

      if (!studentMatch) {
        errors.push({
          row: rowNum,
          rollNo: rawRoll,
          error: `Student with Roll/Enrollment '${rawRoll}' is not enrolled in ${courseName} Semester ${semester}.`,
        });
        continue;
      }

      // 2. Validate session date
      if (!rawDate || isNaN(Date.parse(rawDate))) {
        errors.push({
          row: rowNum,
          rollNo: rawRoll,
          error: `Invalid session date '${rawDate}'. Expected YYYY-MM-DD or standard ISO date format.`,
        });
        continue;
      }

      // 3. Validate status
      const normalizedStatus = rawStatus.toUpperCase();
      let finalStatus: AttendanceStatus | null = null;
      if (['PRESENT', 'P', '1'].includes(normalizedStatus)) finalStatus = 'PRESENT';
      else if (['ABSENT', 'A', '0'].includes(normalizedStatus)) finalStatus = 'ABSENT';
      else if (['LATE', 'L'].includes(normalizedStatus)) finalStatus = 'LATE';
      else if (['EXCUSED', 'E', 'OD', 'DUTY'].includes(normalizedStatus)) finalStatus = 'EXCUSED';

      if (!finalStatus) {
        errors.push({
          row: rowNum,
          rollNo: rawRoll,
          error: `Invalid attendance status '${rawStatus}'. Allowed statuses: Present (P), Absent (A), Late (L), Excused (E).`,
        });
        continue;
      }

      // 4. Duplicate check within file and database
      const alreadyInValid = validRecords.some(
        (vr) => vr.roll_no.toLowerCase() === rawRoll.toLowerCase() && vr.session_date === rawDate
      );
      if (alreadyInValid) {
        errors.push({
          row: rowNum,
          rollNo: rawRoll,
          error: `Duplicate entry in upload file for ${rawRoll} on ${rawDate}.`,
        });
        continue;
      }

      const alreadyInDb = existingAttendance.some(
        (a) => a.roll_no.toLowerCase() === rawRoll.toLowerCase() && a.session_date === rawDate
      );
      if (alreadyInDb) {
        errors.push({
          row: rowNum,
          rollNo: rawRoll,
          error: `Attendance already recorded in database for ${rawRoll} on ${rawDate}. Use Correction Request to modify.`,
        });
        continue;
      }

      validRecords.push({
        institution_id: institutionId,
        student_id: studentMatch.id,
        student_name: studentMatch.full_name || rawName,
        roll_no: studentMatch.roll_no,
        course_name: courseName,
        semester,
        subject_name: subjectName,
        session_date: rawDate,
        status: finalStatus,
        topic: 'Imported batch register session',
        recorded_by_name: 'Verified Excel/CSV Register',
      });
    }

    return {
      validRecords,
      errors,
      summary: {
        totalRows: lines.length - startIdx,
        validCount: validRecords.length,
        errorCount: errors.length,
      },
    };
  }

  /**
   * Accurate Attendance Calculator (Section 9.4)
   * Formula: (Present + (0.5 * Late)) / Countable Classes * 100
   * Avoids average-of-averages and division-by-zero.
   */
  public calculateStudentAttendance(
    studentRoll: string,
    institutionId?: string,
    subjectName?: string
  ): {
    overallPercentage: number | null;
    conductedSessions: number;
    attendedSessions: number;
    absentSessions: number;
    lateSessions: number;
    excusedSessions: number;
    subjectWise: {
      subjectName: string;
      conducted: number;
      attended: number;
      absent: number;
      late: number;
      excused: number;
      percentage: number | null;
      status: 'ELIGIBLE' | 'SHORTAGE' | 'NOT_STARTED';
    }[];
  } {
    let studentRecords = this.attendance.filter(
      (a) => a.roll_no.trim().toUpperCase() === studentRoll.trim().toUpperCase()
    );

    if (institutionId) {
      studentRecords = studentRecords.filter((a) => a.institution_id === institutionId);
    }

    if (subjectName) {
      studentRecords = studentRecords.filter((a) => a.subject_name.toLowerCase() === subjectName.toLowerCase());
    }

    // Group by subject
    const subjectMap = new Map<
      string,
      { conducted: number; present: number; absent: number; late: number; excused: number }
    >();

    studentRecords.forEach((rec) => {
      const sub = rec.subject_name;
      if (!subjectMap.has(sub)) {
        subjectMap.set(sub, { conducted: 0, present: 0, absent: 0, late: 0, excused: 0 });
      }
      const data = subjectMap.get(sub)!;
      data.conducted += 1;
      if (rec.status === 'PRESENT') data.present += 1;
      else if (rec.status === 'ABSENT') data.absent += 1;
      else if (rec.status === 'LATE') data.late += 1;
      else if (rec.status === 'EXCUSED') data.excused += 1;
    });

    // Also include default subjects for student's course so empty subjects show 0 conducted rather than disappearing
    const enrolled = this.students.find(
      (s) => s.roll_no.trim().toUpperCase() === studentRoll.trim().toUpperCase()
    );
    if (enrolled) {
      const courseSubjects = this.getSubjects(enrolled.institution_id, enrolled.course_name, enrolled.current_semester);
      courseSubjects.forEach((cs) => {
        if (!subjectMap.has(cs.name)) {
          subjectMap.set(cs.name, { conducted: 0, present: 0, absent: 0, late: 0, excused: 0 });
        }
      });
    }

    let totalConducted = 0;
    let totalPresent = 0;
    let totalAbsent = 0;
    let totalLate = 0;
    let totalExcused = 0;

    const subjectWise = Array.from(subjectMap.entries()).map(([subName, stats]) => {
      totalConducted += stats.conducted;
      totalPresent += stats.present;
      totalAbsent += stats.absent;
      totalLate += stats.late;
      totalExcused += stats.excused;

      if (stats.conducted === 0) {
        return {
          subjectName: subName,
          conducted: 0,
          attended: 0,
          absent: 0,
          late: 0,
          excused: 0,
          percentage: null,
          status: 'NOT_STARTED' as const,
        };
      }

      // Safe calculation without division by zero
      const pct = Math.round(((stats.present + stats.late * 0.5) / stats.conducted) * 100);
      return {
        subjectName: subName,
        conducted: stats.conducted,
        attended: stats.present,
        absent: stats.absent,
        late: stats.late,
        excused: stats.excused,
        percentage: pct,
        status: (pct < 75 ? 'SHORTAGE' : 'ELIGIBLE') as 'ELIGIBLE' | 'SHORTAGE',
      };
    });

    const overallPercentage =
      totalConducted > 0
        ? Math.round(((totalPresent + totalLate * 0.5) / totalConducted) * 100)
        : null;

    return {
      overallPercentage,
      conductedSessions: totalConducted,
      attendedSessions: totalPresent,
      absentSessions: totalAbsent,
      lateSessions: totalLate,
      excusedSessions: totalExcused,
      subjectWise,
    };
  }

  // ========================================================
  // ASSIGNMENTS & SUBMISSIONS
  // ========================================================

  public getAssignments(institutionId?: string, courseName?: string, semester?: number): Assignment[] {
    let list = this.assignments;
    if (institutionId) list = list.filter((a) => a.institution_id === institutionId);
    if (courseName) list = list.filter((a) => a.course_name === courseName);
    if (semester !== undefined) list = list.filter((a) => a.semester === semester);
    return [...list];
  }

  public createAssignment(data: Omit<Assignment, 'id' | 'created_at'>): Assignment {
    const newAsg: Assignment = {
      ...data,
      id: `asg-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.assignments.unshift(newAsg);
    saveToStorage(STORAGE_KEYS.ASSIGNMENTS, this.assignments);

    // Notify students
    this.addNotification({
      recipient_user_id: 'usr-student',
      institution_id: data.institution_id,
      type: 'ASSIGNMENT',
      title: `New Assignment: ${data.subject_name}`,
      message: `${data.title} posted by ${data.created_by_name}. Due by ${new Date(data.due_date).toLocaleDateString()}.`,
      related_id: newAsg.id,
    });

    this.addAuditLog({
      institution_id: data.institution_id,
      actor_name: data.created_by_name,
      actor_role: 'teacher',
      action: 'CREATE_ASSIGNMENT',
      resource_type: 'Assignment',
      details: `Created assignment '${data.title}' for ${data.course_name} Sem ${data.semester}`,
    });

    this.notify();
    return newAsg;
  }

  public getAssignmentSubmissions(assignmentId?: string, studentId?: string): AssignmentSubmission[] {
    let list = this.assignmentSubmissions;
    if (assignmentId) list = list.filter((s) => s.assignment_id === assignmentId);
    if (studentId) list = list.filter((s) => s.student_id === studentId);
    return [...list];
  }

  public submitAssignment(data: Omit<AssignmentSubmission, 'id' | 'submitted_at' | 'status'>): AssignmentSubmission {
    const existing = this.assignmentSubmissions.find(
      (s) => s.assignment_id === data.assignment_id && s.student_id === data.student_id
    );

    if (existing) {
      existing.submission_text = data.submission_text;
      existing.attachment_name = data.attachment_name;
      existing.submitted_at = new Date().toISOString();
      existing.status = 'SUBMITTED';
      saveToStorage(STORAGE_KEYS.ASSIGNMENT_SUBMISSIONS, this.assignmentSubmissions);
      this.notify();
      return existing;
    }

    const newSubm: AssignmentSubmission = {
      ...data,
      id: `subm-asg-${Date.now()}`,
      status: 'SUBMITTED',
      submitted_at: new Date().toISOString(),
    };
    this.assignmentSubmissions.unshift(newSubm);
    saveToStorage(STORAGE_KEYS.ASSIGNMENT_SUBMISSIONS, this.assignmentSubmissions);
    this.notify();
    return newSubm;
  }

  public gradeAssignmentSubmission(
    submissionId: string,
    marks: number,
    feedback: string,
    gradedBy: string
  ): boolean {
    const subm = this.assignmentSubmissions.find((s) => s.id === submissionId);
    if (!subm) return false;

    subm.marks = marks;
    subm.feedback = feedback;
    subm.graded_by = gradedBy;
    subm.graded_at = new Date().toISOString();
    subm.status = 'GRADED';

    saveToStorage(STORAGE_KEYS.ASSIGNMENT_SUBMISSIONS, this.assignmentSubmissions);

    // Notify student
    this.addNotification({
      recipient_user_id: subm.student_id,
      institution_id: subm.institution_id,
      type: 'ASSIGNMENT',
      title: 'Assignment Graded',
      message: `Your submission has been evaluated by ${gradedBy}: ${marks} marks awarded.`,
      related_id: subm.id,
    });

    this.notify();
    return true;
  }

  // ========================================================
  // STUDY MATERIALS & LECTURE NOTES
  // ========================================================

  public getStudyMaterials(
    institutionId?: string,
    courseName?: string,
    semester?: number,
    subjectName?: string
  ): StudyMaterial[] {
    let list = this.studyMaterials;
    if (institutionId) list = list.filter((m) => m.institution_id === institutionId);
    if (courseName) list = list.filter((m) => m.course_name === courseName);
    if (semester !== undefined) list = list.filter((m) => m.semester === semester);
    if (subjectName) list = list.filter((m) => m.subject_name.toLowerCase() === subjectName.toLowerCase());
    return [...list];
  }

  public uploadStudyMaterial(
    data: Omit<StudyMaterial, 'id' | 'uploaded_at' | 'download_count'>
  ): StudyMaterial {
    const newMat: StudyMaterial = {
      ...data,
      id: `mat-${Date.now()}`,
      uploaded_at: new Date().toISOString(),
      download_count: 0,
    };
    this.studyMaterials.unshift(newMat);
    saveToStorage(STORAGE_KEYS.STUDY_MATERIALS, this.studyMaterials);

    this.addAuditLog({
      institution_id: data.institution_id,
      actor_name: data.uploaded_by_name,
      actor_role: 'teacher',
      action: 'UPLOAD_MATERIAL',
      resource_type: 'StudyMaterial',
      details: `Uploaded ${data.file_type} material: '${data.title}' for ${data.subject_name}`,
    });

    this.notify();
    return newMat;
  }

  public incrementDownloadCount(materialId: string): void {
    const mat = this.studyMaterials.find((m) => m.id === materialId);
    if (mat) {
      mat.download_count += 1;
      saveToStorage(STORAGE_KEYS.STUDY_MATERIALS, this.studyMaterials);
      this.notify();
    }
  }

  // ========================================================
  // NOTICES & ANNOUNCEMENTS
  // ========================================================

  public getAnnouncements(institutionId?: string, audienceFilter?: string): Announcement[] {
    let list = this.announcements;
    if (institutionId) list = list.filter((a) => a.institution_id === institutionId);
    if (audienceFilter && audienceFilter !== 'ALL') {
      list = list.filter((a) => a.audience === 'ALL' || a.audience === audienceFilter);
    }
    return [...list];
  }

  public publishAnnouncement(data: Omit<Announcement, 'id' | 'published_at'>): Announcement {
    const newNotice: Announcement = {
      ...data,
      id: `notice-${Date.now()}`,
      published_at: new Date().toISOString(),
    };
    this.announcements.unshift(newNotice);
    saveToStorage(STORAGE_KEYS.ANNOUNCEMENTS, this.announcements);

    this.addNotification({
      recipient_user_id: 'ALL',
      institution_id: data.institution_id,
      type: 'ANNOUNCEMENT',
      title: `Campus Notice: ${data.title}`,
      message: data.content.substring(0, 120) + (data.content.length > 120 ? '...' : ''),
      related_id: newNotice.id,
    });

    this.addAuditLog({
      institution_id: data.institution_id,
      actor_name: data.author_name,
      actor_role: 'institution_admin',
      action: 'PUBLISH_NOTICE',
      resource_type: 'Announcement',
      details: `Published notice '${data.title}' [Audience: ${data.audience}]`,
    });

    this.notify();
    return newNotice;
  }

  public deleteAnnouncement(id: string): boolean {
    const idx = this.announcements.findIndex((a) => a.id === id);
    if (idx === -1) return false;
    this.announcements.splice(idx, 1);
    saveToStorage(STORAGE_KEYS.ANNOUNCEMENTS, this.announcements);
    this.notify();
    return true;
  }

  // ========================================================
  // TIMETABLE MANAGEMENT
  // ========================================================

  public getTimetables(institutionId?: string, courseName?: string, semester?: number): TimetableSlot[] {
    let list = this.timetables;
    if (institutionId) list = list.filter((t) => t.institution_id === institutionId);
    if (courseName) list = list.filter((t) => t.course_name === courseName);
    if (semester !== undefined) list = list.filter((t) => t.semester === semester);
    return [...list];
  }

  public addTimetableSlot(data: Omit<TimetableSlot, 'id'>): TimetableSlot {
    const newSlot: TimetableSlot = {
      ...data,
      id: `slot-${Date.now()}`,
    };
    this.timetables.push(newSlot);
    saveToStorage(STORAGE_KEYS.TIMETABLES, this.timetables);
    this.notify();
    return newSlot;
  }

  public deleteTimetableSlot(id: string): boolean {
    const idx = this.timetables.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    this.timetables.splice(idx, 1);
    saveToStorage(STORAGE_KEYS.TIMETABLES, this.timetables);
    this.notify();
    return true;
  }

  // ========================================================
  // EXAMINATIONS & RESULTS MANAGEMENT
  // ========================================================

  public getExaminations(institutionId?: string, courseName?: string, semester?: number): Examination[] {
    let list = this.examinations;
    if (institutionId) list = list.filter((e) => e.institution_id === institutionId);
    if (courseName) list = list.filter((e) => e.course_name === courseName);
    if (semester !== undefined) list = list.filter((e) => e.semester === semester);
    return [...list];
  }

  public createExamination(data: Omit<Examination, 'id'>): Examination {
    const newExam: Examination = {
      ...data,
      id: `exam-${Date.now()}`,
    };
    this.examinations.unshift(newExam);
    saveToStorage(STORAGE_KEYS.EXAMINATIONS, this.examinations);
    this.notify();
    return newExam;
  }

  public getExamResults(
    institutionId?: string,
    examId?: string,
    studentRoll?: string,
    isStudentView: boolean = false
  ): ExamResult[] {
    let list = this.examResults;
    if (institutionId) list = list.filter((r) => r.institution_id === institutionId);
    if (examId) list = list.filter((r) => r.exam_id === examId);
    if (studentRoll) {
      list = list.filter((r) => r.student_roll.trim().toUpperCase() === studentRoll.trim().toUpperCase());
    }
    if (isStudentView) {
      // Students only see officially published results!
      list = list.filter((r) => r.is_published === true);
    }
    return [...list];
  }

  public recordExamResult(data: Omit<ExamResult, 'id' | 'percentage' | 'grade'>): ExamResult {
    const pct = Math.round((data.marks_obtained / data.max_marks) * 100);
    let grade = 'F';
    if (pct >= 90) grade = 'O';
    else if (pct >= 80) grade = 'A+';
    else if (pct >= 70) grade = 'A';
    else if (pct >= 60) grade = 'B+';
    else if (pct >= 50) grade = 'B';
    else if (pct >= 40) grade = 'C';

    const newRes: ExamResult = {
      ...data,
      id: `res-${Date.now()}`,
      percentage: pct,
      grade,
    };
    this.examResults.unshift(newRes);
    saveToStorage(STORAGE_KEYS.EXAM_RESULTS, this.examResults);
    this.notify();
    return newRes;
  }

  public publishExamResults(examId: string): boolean {
    const exam = this.examinations.find((e) => e.id === examId);
    if (exam) {
      exam.status = 'RESULTS_PUBLISHED';
      saveToStorage(STORAGE_KEYS.EXAMINATIONS, this.examinations);
    }

    this.examResults = this.examResults.map((r) =>
      r.exam_id === examId
        ? { ...r, is_published: true, published_at: new Date().toISOString() }
        : r
    );
    saveToStorage(STORAGE_KEYS.EXAM_RESULTS, this.examResults);

    // Notify students
    this.addNotification({
      recipient_user_id: 'usr-student',
      institution_id: exam?.institution_id,
      type: 'SYSTEM',
      title: 'Examination Results Published',
      message: `Results for ${exam?.name || 'Examination'} are now available in your Student Academic Portal.`,
      related_id: examId,
    });

    this.notify();
    return true;
  }

  // ========================================================
  // ACADEMIC CALENDAR EVENTS
  // ========================================================

  public getCalendarEvents(institutionId?: string): AcademicCalendarEvent[] {
    if (institutionId) {
      return this.calendarEvents.filter((c) => c.institution_id === institutionId);
    }
    return [...this.calendarEvents];
  }

  public addCalendarEvent(data: Omit<AcademicCalendarEvent, 'id'>): AcademicCalendarEvent {
    const newEvent: AcademicCalendarEvent = {
      ...data,
      id: `cal-${Date.now()}`,
    };
    this.calendarEvents.unshift(newEvent);
    saveToStorage(STORAGE_KEYS.CALENDAR_EVENTS, this.calendarEvents);
    this.notify();
    return newEvent;
  }

  public updateCalendarEvent(
    eventId: string,
    updates: Partial<Omit<AcademicCalendarEvent, 'id' | 'institution_id'>>
  ): AcademicCalendarEvent | undefined {
    const idx = this.calendarEvents.findIndex((c) => c.id === eventId);
    if (idx === -1) return undefined;
    this.calendarEvents[idx] = { ...this.calendarEvents[idx], ...updates };
    saveToStorage(STORAGE_KEYS.CALENDAR_EVENTS, this.calendarEvents);
    this.notify();
    return this.calendarEvents[idx];
  }

  public deleteCalendarEvent(eventId: string): boolean {
    const before = this.calendarEvents.length;
    this.calendarEvents = this.calendarEvents.filter((c) => c.id !== eventId);
    if (this.calendarEvents.length === before) return false;
    saveToStorage(STORAGE_KEYS.CALENDAR_EVENTS, this.calendarEvents);
    this.notify();
    return true;
  }

  // ========================================================
  // REPORT EXPORT GENERATORS (CSV)
  // ========================================================

  public exportAttendanceToCSV(input?: AttendanceRecord[] | string): string {
    const records = Array.isArray(input) ? input : this.getAttendance();
    const headers = ['Record ID', 'Roll No', 'Student Name', 'Subject', 'Date', 'Status', 'Recorded By'];
    const rows = records.map((r) => [
      r.id,
      `"${r.roll_no}"`,
      `"${r.student_name}"`,
      `"${r.subject_name}"`,
      r.session_date,
      r.status,
      `"${r.recorded_by_name}"`,
    ]);
    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }

  public exportStudentsToCSV(input?: Student[] | string): string {
    const students = Array.isArray(input) ? input : this.getStudents(typeof input === 'string' ? input : undefined);
    const headers = ['Student ID', 'Roll No', 'Enrollment No', 'Full Name', 'Course', 'Semester', 'Attendance %'];
    const rows = students.map((s) => [
      s.id,
      `"${s.roll_no}"`,
      `"${s.enrollment_no}"`,
      `"${s.full_name}"`,
      `"${s.course_name}"`,
      s.current_semester,
      `${s.overall_attendance}%`,
    ]);
    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }

  public exportExamResultsToCSV(input?: ExamResult[] | string): string {
    const results = Array.isArray(input)
      ? input
      : typeof input === 'string'
      ? this.getExamResults(input)
      : [];
    const headers = ['Result ID', 'Exam Name', 'Roll No', 'Student Name', 'Subject', 'Marks', 'Max Marks', 'Percentage', 'Grade'];
    const rows = results.map((r) => [
      r.id,
      `"${r.exam_name}"`,
      `"${r.student_roll}"`,
      `"${r.student_name}"`,
      `"${r.subject_name}"`,
      r.marks_obtained,
      r.max_marks,
      `${r.percentage}%`,
      r.grade,
    ]);
    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }

  // --- SUPPORT, FEEDBACK & BUG REPORTING ---

  public submitSupportTicket(ticket: {
    institution_id?: string;
    user_id?: string;
    name?: string;
    full_name?: string;
    email: string;
    phone?: string;
    college_name?: string;
    category: SupportCategory;
    subject: string;
    message?: string;
    description?: string;
    attachment_url?: string;
    attachment_name?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    honeypot?: string;
    attachment_size_mb?: number;
  }): { success: boolean; id?: string; error?: string; ticket?: SupportTicket } {
    if (ticket.honeypot && ticket.honeypot.trim().length > 0) {
      return { success: false, error: 'Spam submission detected and blocked.' };
    }

    const tName = (ticket.full_name || ticket.name || '').trim();
    if (tName.length < 2) {
      return { success: false, error: 'Please enter a valid full name (minimum 2 characters).' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!ticket.email || !emailRegex.test(ticket.email.trim())) {
      return { success: false, error: 'Please provide a valid official or personal email address.' };
    }

    if (!ticket.subject || ticket.subject.trim().length < 4) {
      return { success: false, error: 'Subject is required and must be at least 4 characters.' };
    }

    const tMsg = (ticket.description || ticket.message || '').trim();
    if (tMsg.length < 10) {
      return { success: false, error: 'Please provide a detailed description of your request (at least 10 characters).' };
    }

    if (ticket.attachment_size_mb && ticket.attachment_size_mb > 5) {
      return { success: false, error: 'Attachment file size exceeds the allowed 5 MB maximum limit.' };
    }

    const now = new Date();
    const uniqueNum = Math.floor(1000 + Math.random() * 9000);
    const newId = `CS-SUP-${now.getFullYear()}-${uniqueNum}`;

    const newTicket: SupportTicket = {
      id: newId,
      institution_id: ticket.institution_id || 'inst-1',
      user_id: ticket.user_id,
      name: tName,
      full_name: tName,
      email: ticket.email.trim().toLowerCase(),
      phone: ticket.phone ? ticket.phone.trim() : undefined,
      college_name: ticket.college_name ? ticket.college_name.trim() : undefined,
      category: ticket.category || 'GENERAL',
      subject: ticket.subject.trim(),
      message: tMsg,
      description: tMsg,
      attachment_url: ticket.attachment_url,
      attachment_name: ticket.attachment_name,
      status: 'Open',
      priority: ticket.priority || 'MEDIUM',
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    this.supportTickets.unshift(newTicket);
    saveToStorage(STORAGE_KEYS.SUPPORT_TICKETS, this.supportTickets);
    this.notify();

    if (isLiveSupabaseConfigured) {
      Promise.resolve(
        supabase
          .from('support_tickets')
          .insert({
            id: newId,
            institution_id: newTicket.institution_id || null,
            name: newTicket.name,
            email: newTicket.email,
            phone: newTicket.phone || null,
            college_name: newTicket.college_name || null,
            category: newTicket.category,
            subject: newTicket.subject,
            description: newTicket.description,
            attachment_url: newTicket.attachment_url || null,
            attachment_name: newTicket.attachment_name || null,
            status: newTicket.status,
            priority: newTicket.priority,
          })
      )
        .then(({ error }: any) => {
          if (error) console.warn('[Supabase Sync] support_tickets error:', error.message);
        })
        .catch((e: unknown) => console.warn('[Supabase Sync] support_tickets network error:', e));
    }

    return { success: true, id: newId, ticket: newTicket };
  }

  public getSupportTickets(userEmail?: string, institutionId?: string): SupportTicket[] {
    let list = this.supportTickets;
    if (institutionId) {
      list = list.filter((t) => !t.institution_id || t.institution_id === institutionId);
    }
    if (userEmail) {
      const normalizedEmail = userEmail.trim().toLowerCase();
      list = list.filter((t) => t.email.toLowerCase() === normalizedEmail);
    }
    return [...list];
  }

  public getSupportTicketById(id: string): SupportTicket | undefined {
    return this.supportTickets.find((t) => t.id.toLowerCase() === id.trim().toLowerCase());
  }

  public updateSupportTicketStatus(
    id: string,
    status: SupportTicketStatus,
    adminNotes?: string,
    adminReply?: string,
    repliedBy?: string
  ): boolean {
    const ticket = this.supportTickets.find((t) => t.id.toLowerCase() === id.trim().toLowerCase());
    if (!ticket) return false;

    ticket.status = status;
    ticket.updated_at = new Date().toISOString();
    if (adminNotes !== undefined) ticket.admin_notes = adminNotes;
    if (adminReply !== undefined) ticket.admin_reply = adminReply;
    if (repliedBy !== undefined) ticket.replied_by = repliedBy;

    saveToStorage(STORAGE_KEYS.SUPPORT_TICKETS, this.supportTickets);
    this.notify();
    return true;
  }

  public submitFeedback(feedback: {
    institution_id?: string;
    user_name?: string;
    full_name?: string;
    user_email?: string;
    email?: string;
    role?: string;
    category: FeedbackCategory;
    title?: string;
    feedback?: string;
    comment?: string;
    rating?: number;
    screenshot_url?: string;
    honeypot?: string;
  }): { success: boolean; id?: string; error?: string; feedback?: UserFeedback } {
    if (feedback.honeypot && feedback.honeypot.trim().length > 0) {
      return { success: false, error: 'Spam submission detected and blocked.' };
    }

    const fbName = (feedback.full_name || feedback.user_name || '').trim();
    if (fbName.length < 2) {
      return { success: false, error: 'Please enter your name.' };
    }

    const fbEmail = (feedback.email || feedback.user_email || '').trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!fbEmail || !emailRegex.test(fbEmail)) {
      return { success: false, error: 'Please provide a valid email address.' };
    }

    const fbText = (feedback.comment || feedback.feedback || '').trim();
    if (fbText.length < 5) {
      return { success: false, error: 'Please provide detailed feedback comments.' };
    }

    const fbTitle = (feedback.title || (fbText.substring(0, 30) + '...')).trim();

    const now = new Date();
    const uniqueNum = Math.floor(1000 + Math.random() * 9000);
    const newId = `CS-FDB-${now.getFullYear()}-${uniqueNum}`;

    const newFeedback: UserFeedback = {
      id: newId,
      institution_id: feedback.institution_id || 'inst-1',
      user_name: fbName,
      full_name: fbName,
      user_email: fbEmail.toLowerCase(),
      email: fbEmail.toLowerCase(),
      role: feedback.role || 'student',
      category: feedback.category || 'OTHER',
      title: fbTitle,
      feedback: fbText,
      comment: fbText,
      rating: feedback.rating || 5,
      screenshot_url: feedback.screenshot_url,
      created_at: now.toISOString(),
    };

    this.userFeedbacks.unshift(newFeedback);
    saveToStorage(STORAGE_KEYS.USER_FEEDBACK, this.userFeedbacks);
    this.notify();

    if (isLiveSupabaseConfigured) {
      Promise.resolve(
        supabase
          .from('user_feedback')
          .insert({
            id: newId,
            institution_id: newFeedback.institution_id || null,
            user_name: newFeedback.user_name,
            user_email: newFeedback.user_email,
            role: newFeedback.role || 'student',
            category: newFeedback.category,
            title: newFeedback.title,
            comment: newFeedback.comment,
            rating: newFeedback.rating || 5,
          })
      )
        .then(({ error }: any) => {
          if (error) console.warn('[Supabase Sync] user_feedback error:', error.message);
        })
        .catch((e: unknown) => console.warn('[Supabase Sync] user_feedback network error:', e));
    }

    return { success: true, id: newId, feedback: newFeedback };
  }

  public getFeedbacks(institutionId?: string): UserFeedback[] {
    if (institutionId) {
      return this.userFeedbacks.filter((f) => !f.institution_id || f.institution_id === institutionId);
    }
    return [...this.userFeedbacks];
  }

  public submitBugReport(bug: {
    institution_id?: string;
    reporter_name?: string;
    name?: string;
    reporter_email?: string;
    email?: string;
    title: string;
    category: BugCategory;
    description?: string;
    steps_to_reproduce: string;
    expected_result?: string;
    expected_behavior?: string;
    actual_result?: string;
    actual_behavior?: string;
    severity?: BugSeverity;
    affected_page?: string;
    browser_device_info?: string;
    browser_info?: string;
    attachment_url?: string;
    attachment_name?: string;
    honeypot?: string;
    attachment_size_mb?: number;
  }): { success: boolean; id?: string; error?: string; report?: BugReport } {
    if (bug.honeypot && bug.honeypot.trim().length > 0) {
      return { success: false, error: 'Spam submission detected and blocked.' };
    }

    const rName = (bug.reporter_name || bug.name || '').trim();
    if (rName.length < 2) {
      return { success: false, error: 'Reporter name is required.' };
    }

    const rEmail = (bug.email || bug.reporter_email || '').trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!rEmail || !emailRegex.test(rEmail)) {
      return { success: false, error: 'Valid reporter email is required.' };
    }

    if (!bug.title || bug.title.trim().length < 4) {
      return { success: false, error: 'Bug title is required.' };
    }

    const rActual = (bug.actual_behavior || bug.actual_result || bug.description || '').trim();
    if (rActual.length < 5) {
      return { success: false, error: 'Please describe the bug symptoms in detail.' };
    }

    if (bug.attachment_size_mb && bug.attachment_size_mb > 5) {
      return { success: false, error: 'Screenshot file size exceeds 5 MB limit.' };
    }

    const now = new Date();
    const uniqueNum = Math.floor(1000 + Math.random() * 9000);
    const newId = `CS-BUG-${now.getFullYear()}-${uniqueNum}`;

    const newBug: BugReport = {
      id: newId,
      institution_id: bug.institution_id || 'inst-1',
      reporter_name: rName,
      reporter_email: rEmail.toLowerCase(),
      email: rEmail.toLowerCase(),
      title: bug.title.trim(),
      category: bug.category || 'OTHER',
      description: bug.description ? bug.description.trim() : rActual,
      steps_to_reproduce: bug.steps_to_reproduce ? bug.steps_to_reproduce.trim() : 'N/A',
      expected_result: bug.expected_behavior || bug.expected_result || 'System operates normally without errors',
      expected_behavior: bug.expected_behavior || bug.expected_result || 'System operates normally without errors',
      actual_result: rActual,
      actual_behavior: rActual,
      severity: bug.severity || 'MEDIUM',
      affected_page: bug.affected_page || '/',
      browser_device_info: bug.browser_info || bug.browser_device_info || 'Chrome on Windows',
      browser_info: bug.browser_info || bug.browser_device_info || 'Chrome on Windows',
      attachment_url: bug.attachment_url,
      attachment_name: bug.attachment_name,
      status: 'Open',
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    this.bugReports.unshift(newBug);
    saveToStorage(STORAGE_KEYS.BUG_REPORTS, this.bugReports);
    this.notify();

    if (isLiveSupabaseConfigured) {
      Promise.resolve(
        supabase
          .from('bug_reports')
          .insert({
            id: newId,
            institution_id: newBug.institution_id || null,
            reporter_name: newBug.reporter_name,
            reporter_email: newBug.reporter_email,
            title: newBug.title,
            category: newBug.category,
            severity: newBug.severity,
            steps_to_reproduce: newBug.steps_to_reproduce,
            expected_behavior: newBug.expected_behavior,
            actual_behavior: newBug.actual_behavior,
            browser_info: newBug.browser_info || null,
            attachment_url: newBug.attachment_url || null,
            status: newBug.status,
          })
      )
        .then(({ error }: any) => {
          if (error) console.warn('[Supabase Sync] bug_reports error:', error.message);
        })
        .catch((e: unknown) => console.warn('[Supabase Sync] bug_reports network error:', e));
    }

    return { success: true, id: newId, report: newBug };
  }

  public getBugReports(institutionId?: string): BugReport[] {
    if (institutionId) {
      return this.bugReports.filter((b) => !b.institution_id || b.institution_id === institutionId);
    }
    return [...this.bugReports];
  }

  public updateBugReportStatus(id: string, status: SupportTicketStatus, adminNotes?: string): boolean {
    const bug = this.bugReports.find((b) => b.id.toLowerCase() === id.trim().toLowerCase());
    if (!bug) return false;

    bug.status = status;
    if (adminNotes !== undefined) bug.admin_notes = adminNotes;

    saveToStorage(STORAGE_KEYS.BUG_REPORTS, this.bugReports);
    this.notify();
    return true;
  }

  // ============================================================================
  // SECTION 2: HOSTEL & CAMPUS OPERATIONS
  // ============================================================================

  // --- 1. QR LOCATION TAGS (SCAN-TO-REPORT) ---
  public getQrLocations(institutionId?: string): QrLocationTag[] {
    if (!institutionId) return [...this.qrLocations];
    return this.qrLocations.filter((q) => q.institution_id === institutionId);
  }

  public resolveQrLocationByCode(
    codeOrPayload: string,
    institutionId?: string
  ): QrLocationTag | undefined {
    const trimmed = codeOrPayload.trim();
    if (!trimmed) return undefined;

    let searchCode = trimmed;
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as { code?: string };
        if (parsed.code) searchCode = parsed.code;
      } catch {
        // fallback to raw string match
      }
    }

    return this.qrLocations.find(
      (q) =>
        q.code.toLowerCase() === searchCode.toLowerCase() &&
        (!institutionId || q.institution_id === institutionId)
    );
  }

  public createQrLocation(payload: {
    institution_id: string;
    building: string;
    block: string;
    floor: string;
    room_or_zone: string;
    asset_type: QrAssetType;
    suggested_category: string;
  }): QrLocationTag {
    const cleanZone = payload.room_or_zone.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'ZONE';
    const instCode = payload.institution_id.replace('inst-', '').toUpperCase();
    const code = `CS-QR-${instCode}-${cleanZone}-${String(this.qrLocations.length + 1).padStart(2, '0')}`;
    const newTag: QrLocationTag = {
      id: `qr-${Date.now()}`,
      code,
      institution_id: payload.institution_id,
      building: payload.building.trim(),
      block: payload.block.trim(),
      floor: payload.floor.trim(),
      room_or_zone: payload.room_or_zone.trim(),
      asset_type: payload.asset_type,
      suggested_category: payload.suggested_category,
      label: `${payload.building.trim()} • ${payload.block.trim()} • ${payload.room_or_zone.trim()}`,
      created_at: new Date().toISOString(),
    };
    this.qrLocations = [newTag, ...this.qrLocations];
    saveToStorage(STORAGE_KEYS.QR_LOCATIONS, this.qrLocations);
    this.notify();
    return newTag;
  }

  // --- 2. DIGITAL HOSTEL GATE PASS & NIGHT-OUT WORKFLOW ---
  private enrichGatePass(pass: GatePassRequest, nowMs = Date.now()): GatePassRequest {
    const parent_status =
      pass.parent_status ||
      (pass.status === 'REQUESTED'
        ? 'PENDING'
        : pass.status === 'REJECTED' && !pass.warden_approved_at
        ? 'REJECTED'
        : 'APPROVED');

    const warden_status =
      pass.warden_status ||
      (pass.status === 'WARDEN_APPROVED' || pass.status === 'CHECKED_OUT' || pass.status === 'CHECKED_IN'
        ? 'APPROVED'
        : pass.status === 'REJECTED' && pass.parent_approved_at
        ? 'REJECTED'
        : 'PENDING');

    const expectedMs = Date.parse(pass.expected_return_time);
    const isOverdueNow =
      pass.status === 'CHECKED_OUT' && !Number.isNaN(expectedMs) && nowMs > expectedMs;

    const gate_status = isOverdueNow
      ? 'OVERDUE'
      : pass.gate_status ||
        (pass.status === 'CHECKED_IN'
          ? 'CHECKED_IN'
          : pass.status === 'CHECKED_OUT'
          ? 'CHECKED_OUT'
          : pass.status === 'WARDEN_APPROVED'
          ? 'ACTIVE'
          : 'NOT_ISSUED');

    return {
      ...pass,
      parent_status,
      warden_status,
      gate_status,
    };
  }

  public getGatePasses(institutionId?: string, nowMs = Date.now()): GatePassRequest[] {
    const list = institutionId
      ? this.gatePasses.filter((g) => g.institution_id === institutionId)
      : this.gatePasses;
    return list.map((g) => this.enrichGatePass(g, nowMs));
  }

  public requestGatePass(payload: {
    institution_id: string;
    student_id: string;
    student_name: string;
    student_roll: string;
    hostel_block?: string;
    room_number?: string;
    pass_type: GatePassType;
    destination: string;
    reason: string;
    departure_time: string;
    expected_return_time: string;
  }): GatePassRequest {
    const num = 200 + this.gatePasses.length + 1;
    const now = new Date().toISOString();
    const newPass: GatePassRequest = {
      id: `gp-${Date.now()}`,
      pass_code: `GP-2026-${num}`,
      institution_id: payload.institution_id,
      student_id: payload.student_id,
      student_name: payload.student_name,
      student_roll: payload.student_roll,
      hostel_block: payload.hostel_block,
      room_number: payload.room_number,
      pass_type: payload.pass_type,
      destination: payload.destination.trim(),
      reason: payload.reason.trim(),
      departure_time: payload.departure_time,
      expected_return_time: payload.expected_return_time,
      status: 'REQUESTED',
      attendance_flag: '88% (Eligible)',
      disciplinary_flag: 'Clear',
      created_at: now,
      updated_at: now,
    };

    this.gatePasses = [newPass, ...this.gatePasses];
    saveToStorage(STORAGE_KEYS.GATE_PASSES, this.gatePasses);
    this.addNotification({
      recipient_user_id: 'usr-parent',
      institution_id: payload.institution_id,
      type: 'SYSTEM',
      title: `Gate Pass Request: ${newPass.pass_code}`,
      message: `${payload.student_name} requested ${payload.pass_type === 'NIGHT_OUT' ? 'Night-Out' : 'Day Outing'} pass to ${payload.destination}.`,
      related_id: newPass.id,
    });
    this.notify();
    return newPass;
  }

  public parentReviewGatePass(
    passId: string,
    decision: 'APPROVE' | 'REJECT',
    parentName: string,
    remarks?: string
  ): GatePassRequest | undefined {
    const pass = this.gatePasses.find((g) => g.id === passId);
    if (!pass) return undefined;

    const now = new Date().toISOString();
    pass.status = decision === 'APPROVE' ? 'PARENT_APPROVED' : 'REJECTED';
    pass.parent_status = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    pass.parent_approved_by = parentName;
    pass.parent_approved_at = now;
    pass.parent_remarks = remarks || (decision === 'APPROVE' ? 'Approved by parent/guardian' : 'Rejected by parent/guardian');
    pass.updated_at = now;

    saveToStorage(STORAGE_KEYS.GATE_PASSES, this.gatePasses);
    this.addNotification({
      recipient_user_id: decision === 'APPROVE' ? 'usr-warden' : pass.student_id,
      institution_id: pass.institution_id,
      type: 'SYSTEM',
      title:
        decision === 'APPROVE'
          ? `Parent Approved Gate Pass: ${pass.pass_code}`
          : `Gate Pass Rejected by Parent: ${pass.pass_code}`,
      message:
        decision === 'APPROVE'
          ? `${pass.student_name}'s pass is ready for final Warden approval.`
          : `Parent remarks: ${pass.parent_remarks}`,
      related_id: pass.id,
    });
    this.notify();
    return pass;
  }

  public wardenReviewGatePass(
    passId: string,
    decision: 'APPROVE' | 'REJECT',
    wardenName: string,
    remarks?: string
  ): GatePassRequest | undefined {
    const pass = this.gatePasses.find((g) => g.id === passId);
    if (!pass) return undefined;

    const now = new Date().toISOString();
    pass.status = decision === 'APPROVE' ? 'WARDEN_APPROVED' : 'REJECTED';
    pass.warden_status = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    pass.gate_status = decision === 'APPROVE' ? 'ACTIVE' : 'NOT_ISSUED';
    pass.warden_approved_by = wardenName;
    pass.warden_approved_at = now;
    pass.warden_remarks = remarks || (decision === 'APPROVE' ? 'Approved for campus exit' : 'Rejected by hostel warden');
    pass.updated_at = now;

    saveToStorage(STORAGE_KEYS.GATE_PASSES, this.gatePasses);
    this.addNotification({
      recipient_user_id: pass.student_id,
      institution_id: pass.institution_id,
      type: 'SYSTEM',
      title:
        decision === 'APPROVE'
          ? `Digital Gate Pass Issued: ${pass.pass_code}`
          : `Gate Pass Rejected by Warden: ${pass.pass_code}`,
      message:
        decision === 'APPROVE'
          ? `Show QR pass ${pass.pass_code} at the main gate when exiting.`
          : `Warden remarks: ${pass.warden_remarks}`,
      related_id: pass.id,
    });
    this.notify();
    return pass;
  }

  public securityScanGatePass(
    passCodeOrId: string,
    action: 'CHECK_OUT' | 'CHECK_IN',
    securityStaffName: string,
    institutionId?: string
  ): GatePassRequest | undefined {
    const clean = passCodeOrId.trim().toLowerCase();
    const pass = this.gatePasses.find(
      (g) =>
        (g.id.toLowerCase() === clean || g.pass_code.toLowerCase() === clean) &&
        (!institutionId || g.institution_id === institutionId)
    );
    if (!pass) return undefined;

    const now = new Date().toISOString();
    if (action === 'CHECK_OUT' && pass.status === 'WARDEN_APPROVED') {
      pass.status = 'CHECKED_OUT';
      pass.gate_status = 'CHECKED_OUT';
      pass.checked_out_at = now;
      pass.checked_out_by = securityStaffName;
      pass.updated_at = now;
    } else if (action === 'CHECK_IN' && pass.status === 'CHECKED_OUT') {
      pass.status = 'CHECKED_IN';
      pass.gate_status = 'CHECKED_IN';
      pass.checked_in_at = now;
      pass.checked_in_by = securityStaffName;
      const expectedMs = Date.parse(pass.expected_return_time);
      pass.is_late_return = !Number.isNaN(expectedMs) && Date.now() > expectedMs;
      pass.updated_at = now;
    } else {
      return undefined;
    }

    saveToStorage(STORAGE_KEYS.GATE_PASSES, this.gatePasses);
    this.notify();
    return this.enrichGatePass(pass);
  }

  public parentDecideGatePass(
    passId: string,
    decision: 'APPROVE' | 'REJECT',
    parentName: string,
    remarks?: string
  ): GatePassRequest | undefined {
    return this.parentReviewGatePass(passId, decision, parentName, remarks);
  }

  public wardenDecideGatePass(
    passId: string,
    decision: 'APPROVE' | 'REJECT',
    wardenName: string,
    remarks?: string
  ): GatePassRequest | undefined {
    return this.wardenReviewGatePass(passId, decision, wardenName, remarks);
  }

  public scanGatePassTransition(
    passCodeOrId: string,
    action: 'CHECK_OUT' | 'CHECK_IN',
    securityStaffName: string,
    institutionId?: string
  ): GatePassRequest | undefined {
    return this.securityScanGatePass(passCodeOrId, action, securityStaffName, institutionId);
  }

  // --- 3. HOSTEL ROOM ALLOCATION & INVENTORY TRACKER ---
  public getHostelRooms(institutionId?: string): HostelRoom[] {
    if (!institutionId) return [...this.hostelRooms];
    return this.hostelRooms.filter((r) => r.institution_id === institutionId);
  }

  public updateRoomAssetCondition(
    roomId: string,
    assetId: string,
    condition: RoomAssetCondition,
    linkedComplaintId?: string
  ): HostelRoom | undefined {
    const room = this.hostelRooms.find((r) => r.id === roomId);
    if (!room) return undefined;
    const asset = room.assets.find((a) => a.id === assetId);
    if (!asset) return undefined;

    asset.condition = condition;
    asset.last_inspected_at = new Date().toISOString();
    if (linkedComplaintId) {
      asset.linked_complaint_id = linkedComplaintId;
    }

    saveToStorage(STORAGE_KEYS.HOSTEL_ROOMS, this.hostelRooms);
    this.notify();
    return room;
  }

  public reportRoomAssetIssue(
    roomId: string,
    assetId: string,
    reporter: UserProfile
  ): { room?: HostelRoom; complaint?: Complaint } {
    const room = this.hostelRooms.find((r) => r.id === roomId);
    const asset = room?.assets.find((a) => a.id === assetId);
    if (!room || !asset) return {};

    const meta = suggestComplaintMetadata(`${asset.name} repair in ${room.room_number}`, `Asset ${asset.name} flagged during room inventory inspection`);
    const complaint = this.submitComplaint({
      institution_id: room.institution_id,
      student: reporter,
      category: meta.suggestedCategory,
      title: `${asset.name} repair needed — ${room.room_number}`,
      description: `Hostel room inventory inspection flagged ${asset.name} in ${room.hostel_name} (${room.block}, ${room.floor}, Room ${room.room_number}) for maintenance.`,
      building: room.hostel_name,
      block: room.block,
      floor: room.floor,
      room_number: room.room_number,
      suggested_priority: 'HIGH',
    });

    this.updateRoomAssetCondition(roomId, assetId, 'NEEDS_REPAIR', complaint.id);
    return { room, complaint };
  }

  // --- 4. VISITOR ENTRY MANAGEMENT ---
  public getVisitorLogs(institutionId?: string): VisitorLog[] {
    if (!institutionId) return [...this.visitorLogs];
    return this.visitorLogs.filter((v) => v.institution_id === institutionId);
  }

  private generateVisitorEntryCode(): string {
    return String(100000 + Math.floor(Math.random() * 900000));
  }

  public registerVisitor(payload: {
    institution_id: string;
    visitor_name: string;
    phone: string;
    id_type: VisitorLog['id_type'];
    id_last4?: string;
    purpose: string;
    host_name: string;
    host_role_or_dept?: string;
    vehicle_number?: string;
    valid_hours?: number;
    checked_in_by: string;
  }): VisitorLog {
    const now = new Date();
    const validUntil = new Date(now.getTime() + (payload.valid_hours || 4) * 60 * 60 * 1000).toISOString();
    const badgeCode = `VIS-2026-${String(400 + this.visitorLogs.length + 1)}`;
    const newVisitor: VisitorLog = {
      id: `vis-${Date.now()}`,
      badge_code: badgeCode,
      entry_code: this.generateVisitorEntryCode(),
      institution_id: payload.institution_id,
      visitor_name: payload.visitor_name.trim(),
      phone: payload.phone.trim(),
      id_type: payload.id_type,
      id_last4: payload.id_last4?.trim(),
      purpose: payload.purpose.trim(),
      host_name: payload.host_name.trim(),
      host_role_or_dept: payload.host_role_or_dept?.trim(),
      vehicle_number: payload.vehicle_number?.trim().toUpperCase(),
      valid_until: validUntil,
      status: 'CHECKED_IN',
      checked_in_at: now.toISOString(),
      checked_in_by: payload.checked_in_by,
      created_at: now.toISOString(),
    };

    this.visitorLogs = [newVisitor, ...this.visitorLogs];
    saveToStorage(STORAGE_KEYS.VISITOR_LOGS, this.visitorLogs);
    this.notify();
    return newVisitor;
  }

  public createVisitorPass(payload: {
    institution_id: string;
    visitor_name: string;
    phone: string;
    organization?: string;
    purpose: string;
    expected_date: string;
    host_name: string;
    vehicle_number?: string;
    approved_by?: string;
  }): VisitorLog {
    const now = new Date().toISOString();
    const badgeCode = `VIS-2026-${String(400 + this.visitorLogs.length + 1)}`;
    const entryCode = this.generateVisitorEntryCode();
    const pass: VisitorLog = {
      id: `vis-${Date.now()}-${this.visitorLogs.length + 1}`,
      badge_code: badgeCode,
      entry_code: entryCode,
      institution_id: payload.institution_id,
      visitor_name: payload.visitor_name.trim(),
      phone: payload.phone.trim(),
      organization: payload.organization?.trim() || undefined,
      id_type: 'College/Corp ID',
      purpose: payload.purpose.trim(),
      host_name: payload.host_name.trim(),
      vehicle_number: payload.vehicle_number?.trim().toUpperCase() || undefined,
      expected_date: payload.expected_date,
      valid_until: payload.expected_date ? `${payload.expected_date}T23:59:59Z` : now,
      status: 'PRE_APPROVED',
      checked_in_at: '',
      checked_in_by: 'Pending Gate Scan',
      approved_by: payload.approved_by || payload.host_name.trim(),
      created_at: now,
    };

    this.visitorLogs = [pass, ...this.visitorLogs];
    saveToStorage(STORAGE_KEYS.VISITOR_LOGS, this.visitorLogs);
    this.notify();
    return pass;
  }

  public logWalkInVisitor(payload: {
    institution_id: string;
    visitor_name: string;
    phone: string;
    organization?: string;
    purpose: string;
    host_name: string;
    vehicle_number?: string;
    photo_url?: string;
    checked_in_by: string;
    require_host_approval?: boolean;
  }): VisitorLog {
    const now = new Date();
    const validUntil = new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString();
    const badgeCode = `VIS-2026-${String(400 + this.visitorLogs.length + 1)}`;
    const status: VisitorLog['status'] = payload.require_host_approval
      ? 'PENDING_APPROVAL'
      : 'CHECKED_IN';

    const visitor: VisitorLog = {
      id: `vis-${Date.now()}-${this.visitorLogs.length + 1}`,
      badge_code: badgeCode,
      entry_code: this.generateVisitorEntryCode(),
      institution_id: payload.institution_id,
      visitor_name: payload.visitor_name.trim(),
      phone: payload.phone.trim(),
      organization: payload.organization?.trim() || undefined,
      id_type: 'Aadhaar',
      purpose: payload.purpose.trim(),
      host_name: payload.host_name.trim(),
      vehicle_number: payload.vehicle_number?.trim().toUpperCase() || undefined,
      photo_url: payload.photo_url || undefined,
      valid_until: validUntil,
      status,
      checked_in_at: status === 'CHECKED_IN' ? now.toISOString() : '',
      checked_in_by: payload.checked_in_by,
      created_at: now.toISOString(),
    };

    this.visitorLogs = [visitor, ...this.visitorLogs];
    saveToStorage(STORAGE_KEYS.VISITOR_LOGS, this.visitorLogs);
    this.notify();
    return visitor;
  }

  public approveVisitorEntry(
    visitorId: string,
    approverName: string,
    decision: 'APPROVE' | 'REJECT',
    reason?: string
  ): VisitorLog | undefined {
    const visitor = this.visitorLogs.find((v) => v.id === visitorId);
    if (!visitor) return undefined;
    visitor.approved_by = approverName;
    if (decision === 'APPROVE') {
      visitor.status = 'CHECKED_IN';
      visitor.checked_in_at = visitor.checked_in_at || new Date().toISOString();
    } else {
      visitor.status = 'REJECTED';
      visitor.rejection_reason = reason?.trim() || 'Declined by host';
    }
    saveToStorage(STORAGE_KEYS.VISITOR_LOGS, this.visitorLogs);
    this.notify();
    return visitor;
  }

  public checkInVisitor(
    visitorIdOrCode: string,
    staffName: string,
    institutionId?: string
  ): VisitorLog | undefined {
    const key = visitorIdOrCode.trim();
    const visitor = this.visitorLogs.find(
      (v) =>
        (!institutionId || v.institution_id === institutionId) &&
        (v.id === key || v.entry_code === key || v.badge_code === key)
    );
    if (!visitor) return undefined;
    visitor.status = 'CHECKED_IN';
    visitor.checked_in_at = new Date().toISOString();
    visitor.checked_in_by = staffName;
    saveToStorage(STORAGE_KEYS.VISITOR_LOGS, this.visitorLogs);
    this.notify();
    return visitor;
  }

  public checkoutVisitor(visitorId: string, staffName: string): VisitorLog | undefined {
    const visitor = this.visitorLogs.find((v) => v.id === visitorId);
    if (!visitor) return undefined;
    visitor.status = 'CHECKED_OUT';
    visitor.checked_out_at = new Date().toISOString();
    visitor.checked_out_by = staffName;
    saveToStorage(STORAGE_KEYS.VISITOR_LOGS, this.visitorLogs);
    this.notify();
    return visitor;
  }

  public checkOutVisitor(visitorId: string, staffName: string): VisitorLog | undefined {
    return this.checkoutVisitor(visitorId, staffName);
  }

  // ============================================================================
  // SECTION 3: COMMUNICATION & ENGAGEMENT
  // ============================================================================

  // --- 1. SLA COUNTDOWN & AUTO-ESCALATION ENGINE ---
  public getSlaPolicy(institutionId: string): SlaPolicy {
    return (
      this.slaPolicies.find((p) => p.institution_id === institutionId) || {
        institution_id: institutionId,
        URGENT: 4,
        HIGH: 12,
        MEDIUM: 24,
        LOW: 48,
      }
    );
  }

  public updateSlaPolicy(institutionId: string, updates: Partial<Omit<SlaPolicy, 'institution_id'>>): SlaPolicy {
    const existing = this.getSlaPolicy(institutionId);
    const updated: SlaPolicy = { ...existing, ...updates, institution_id: institutionId };
    const idx = this.slaPolicies.findIndex((p) => p.institution_id === institutionId);
    if (idx >= 0) {
      this.slaPolicies[idx] = updated;
    } else {
      this.slaPolicies.push(updated);
    }
    saveToStorage(STORAGE_KEYS.SLA_POLICIES, this.slaPolicies);
    this.notify();
    return updated;
  }

  public getComplaintSlaStatus(
    complaint: Complaint,
    nowMs = Date.now()
  ): {
    dueAt: string;
    remainingMs: number;
    isBreached: boolean;
    label: string;
    escalationLevel: EscalationLevel;
  } {
    const policy = this.getSlaPolicy(complaint.institution_id);
    const priority = complaint.official_priority || complaint.suggested_priority || 'MEDIUM';
    const targetHours = policy[priority] ?? 24;
    const createdMs = Date.parse(complaint.created_at) || nowMs;
    const dueMs = complaint.sla_due_at ? Date.parse(complaint.sla_due_at) : createdMs + targetHours * 3600 * 1000;
    const remainingMs = dueMs - nowMs;
    const isTerminal =
      complaint.status === 'RESOLVED' ||
      complaint.status === 'CANCELLED' ||
      complaint.status === 'REJECTED';

    const absMs = Math.abs(remainingMs);
    const hrs = Math.floor(absMs / 3600000);
    const mins = Math.floor((absMs % 3600000) / 60000);
    const timeStr = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;

    return {
      dueAt: new Date(dueMs).toISOString(),
      remainingMs,
      isBreached: !isTerminal && remainingMs <= 0,
      label: isTerminal
        ? 'SLA Closed'
        : remainingMs <= 0
        ? `Breached by ${timeStr}`
        : `${timeStr} left`,
      escalationLevel: complaint.escalation_level || 'WARDEN',
    };
  }

  public checkAndEscalateOverdueComplaints(
    institutionId?: string,
    nowMs = Date.now()
  ): Complaint[] {
    const escalated: Complaint[] = [];
    const nextLevelMap: Record<EscalationLevel, EscalationLevel | null> = {
      WARDEN: 'CHIEF_WARDEN',
      CHIEF_WARDEN: 'INSTITUTION_ADMIN',
      INSTITUTION_ADMIN: null,
    };

    for (const cmp of this.complaints) {
      if (institutionId && cmp.institution_id !== institutionId) continue;
      if (cmp.status === 'RESOLVED' || cmp.status === 'CANCELLED' || cmp.status === 'REJECTED') {
        continue;
      }

      const sla = this.getComplaintSlaStatus(cmp, nowMs);
      if (!sla.isBreached) continue;

      const currentLevel = cmp.escalation_level || 'WARDEN';
      const nextLevel = nextLevelMap[currentLevel];
      if (!nextLevel) continue;

      cmp.escalation_level = nextLevel;
      cmp.escalated_at = new Date(nowMs).toISOString();
      cmp.updated_at = cmp.escalated_at;
      cmp.status_history.push({
        id: `h-sla-${Date.now()}-${escalated.length}`,
        complaint_id: cmp.id,
        previous_status: cmp.status,
        new_status: cmp.status,
        changed_by_name: 'SLA Auto-Escalation Engine',
        comment: `SLA breached (${sla.label}). Automatically escalated from ${currentLevel} to ${nextLevel}.`,
        timestamp: cmp.escalated_at,
      });

      this.addAuditLog({
        institution_id: cmp.institution_id,
        actor_name: 'SLA Auto-Escalation Engine',
        actor_role: 'platform_admin',
        action: 'SLA_ESCALATION',
        resource_type: 'Complaint',
        details: `Complaint ${cmp.reference_no} breached SLA and escalated to ${nextLevel}.`,
      });

      this.addNotification({
        recipient_user_id: nextLevel === 'INSTITUTION_ADMIN' ? 'usr-admin' : 'usr-warden',
        institution_id: cmp.institution_id,
        type: 'SYSTEM',
        title: `SLA Breach Escalation: ${cmp.reference_no}`,
        message: `"${cmp.title}" escalated to ${nextLevel.replace(/_/g, ' ')} due to SLA breach.`,
        related_id: cmp.id,
      });

      void this.dispatchExternalAlert({
        institutionId: cmp.institution_id,
        recipientUserId: 'usr-warden',
        recipientName: 'Warden / Admin Escalation Desk',
        eventType: 'SLA_ESCALATION',
        messageText: `[CampusSaathi SLA Alert] ${cmp.reference_no} ("${cmp.title}") breached SLA and escalated to ${nextLevel}.`,
      });

      escalated.push(cmp);
    }

    if (escalated.length > 0) {
      saveToStorage(STORAGE_KEYS.COMPLAINTS, this.complaints);
      this.notify();
    }
    return escalated;
  }

  public simulateSlaBreach(complaintId: string): Complaint | undefined {
    const cmp = this.complaints.find((c) => c.id === complaintId);
    if (!cmp) return undefined;
    cmp.sla_due_at = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
    this.checkAndEscalateOverdueComplaints(cmp.institution_id);
    return cmp;
  }

  // --- 2. WHATSAPP / TELEGRAM ALERT BRIDGE & PREFERENCES ---
  public getNotificationChannelPref(
    userId: string,
    institutionId: string,
    userName = 'Campus User',
    role: UserRole = 'student'
  ): NotificationChannelPreference {
    const existing = this.notificationPrefs.find((p) => p.user_id === userId);
    if (existing) return existing;
    return {
      user_id: userId,
      institution_id: institutionId,
      user_name: userName,
      role,
      whatsapp_phone: '',
      telegram_chat_id: '',
      in_app_enabled: true,
      web_push_enabled: false,
      whatsapp_enabled: false,
      telegram_enabled: false,
      events: {
        COMPLAINT_ASSIGNED: true,
        RESOLUTION_PROOF_READY: true,
        GATE_PASS_APPROVAL: true,
        LOW_ATTENDANCE_WARNING: true,
        SLA_ESCALATION: true,
        EMERGENCY_SOS: true,
      },
      updated_at: new Date().toISOString(),
    };
  }

  public saveNotificationChannelPref(
    pref: NotificationChannelPreference
  ): NotificationChannelPreference {
    const updated: NotificationChannelPreference = {
      ...pref,
      updated_at: new Date().toISOString(),
    };
    const idx = this.notificationPrefs.findIndex((p) => p.user_id === pref.user_id);
    if (idx >= 0) {
      this.notificationPrefs[idx] = updated;
    } else {
      this.notificationPrefs.unshift(updated);
    }
    saveToStorage(STORAGE_KEYS.NOTIFICATION_PREFS, this.notificationPrefs);
    this.notify();
    return updated;
  }

  public getExternalAlertLogs(institutionId?: string): ExternalAlertLog[] {
    if (!institutionId) return [...this.externalAlertLogs];
    return this.externalAlertLogs.filter((l) => l.institution_id === institutionId);
  }

  public async dispatchExternalAlert(input: {
    institutionId: string;
    recipientUserId: string;
    recipientName: string;
    eventType: AlertEventType;
    messageText: string;
  }): Promise<ExternalAlertLog[]> {
    const pref = this.notificationPrefs.find((p) => p.user_id === input.recipientUserId);
    if (pref && pref.events[input.eventType] === false) {
      return [];
    }
    const created: ExternalAlertLog[] = [];

    const whatsappWebhook =
      (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
        ?.VITE_WHATSAPP_WEBHOOK_URL;
    const telegramToken =
      (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
        ?.VITE_TELEGRAM_BOT_TOKEN;

    const channels: Array<{ channel: 'WHATSAPP' | 'TELEGRAM'; dest: string; liveUrl?: string }> = [];
    if (pref?.whatsapp_enabled && pref.whatsapp_phone) {
      channels.push({ channel: 'WHATSAPP', dest: pref.whatsapp_phone, liveUrl: whatsappWebhook });
    }
    if (pref?.telegram_enabled && pref.telegram_chat_id) {
      channels.push({
        channel: 'TELEGRAM',
        dest: pref.telegram_chat_id,
        liveUrl: telegramToken
          ? `https://api.telegram.org/bot${telegramToken}/sendMessage`
          : undefined,
      });
    }

    // In demo mode, if user hasn't configured channels yet, log a preview outbox entry for evaluators
    if (channels.length === 0) {
      channels.push({
        channel: 'WHATSAPP',
        dest: pref?.whatsapp_phone || '+91 98XXX-XXXXX (Demo)',
      });
    }

    for (const ch of channels) {
      let mode: 'LIVE_WEBHOOK' | 'DEMO_OUTBOX' = 'DEMO_OUTBOX';
      if (ch.liveUrl && typeof fetch !== 'undefined') {
        try {
          await fetch(ch.liveUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(
              ch.channel === 'TELEGRAM'
                ? { chat_id: ch.dest, text: input.messageText }
                : { to: ch.dest, message: input.messageText, event: input.eventType }
            ),
          });
          mode = 'LIVE_WEBHOOK';
        } catch {
          mode = 'DEMO_OUTBOX';
        }
      }

      const log: ExternalAlertLog = {
        id: `ext-${Date.now()}-${created.length + 1}`,
        institution_id: input.institutionId,
        recipient_user_id: input.recipientUserId,
        recipient_name: input.recipientName,
        channel: ch.channel,
        destination: ch.dest,
        event_type: input.eventType,
        message_text: input.messageText,
        delivery_mode: mode,
        status: 'SENT',
        created_at: new Date().toISOString(),
      };
      this.externalAlertLogs.unshift(log);
      created.push(log);
    }

    saveToStorage(STORAGE_KEYS.EXTERNAL_ALERTS, this.externalAlertLogs);
    this.notify();
    return created;
  }

  // --- 3. DIGITAL NOTICE BOARD WITH READ-RECEIPTS ---
  public getCampusNotices(
    institutionId: string,
    audienceFilter?: CampusNoticeAudience
  ): CampusNotice[] {
    return this.campusNotices.filter(
      (n) =>
        n.institution_id === institutionId &&
        (!audienceFilter || n.target_audience === 'ALL' || n.target_audience === audienceFilter)
    );
  }

  public publishCampusNotice(payload: {
    institution_id: string;
    title: string;
    content: string;
    author_name: string;
    author_role: UserRole;
    target_audience: CampusNoticeAudience;
    priority: CampusNoticePriority;
    attachment_label?: string;
    attachment_url?: string;
    target_recipient_count?: number;
  }): CampusNotice {
    const newNotice: CampusNotice = {
      id: `not-${Date.now()}-${this.campusNotices.length + 1}`,
      institution_id: payload.institution_id,
      title: payload.title.trim(),
      content: payload.content.trim(),
      author_name: payload.author_name,
      author_role: payload.author_role,
      target_audience: payload.target_audience,
      priority: payload.priority,
      attachment_label: payload.attachment_label?.trim() || undefined,
      attachment_url: payload.attachment_url?.trim() || undefined,
      target_recipient_count: payload.target_recipient_count ?? 150,
      read_receipts: [],
      created_at: new Date().toISOString(),
    };

    this.campusNotices.unshift(newNotice);
    saveToStorage(STORAGE_KEYS.CAMPUS_NOTICES, this.campusNotices);
    this.notify();
    return newNotice;
  }

  public markNoticeAsRead(noticeId: string, user: UserProfile): CampusNotice | undefined {
    const notice = this.campusNotices.find((n) => n.id === noticeId);
    if (!notice) return undefined;

    const alreadyRead = notice.read_receipts.some((r) => r.user_id === user.id);
    if (!alreadyRead) {
      notice.read_receipts.push({
        user_id: user.id,
        user_name: user.full_name,
        role: user.role,
        read_at: new Date().toISOString(),
      });
      saveToStorage(STORAGE_KEYS.CAMPUS_NOTICES, this.campusNotices);
      this.notify();
    }
    return notice;
  }

  // --- 4. VERIFIED LOST & FOUND PORTAL ---
  public getLostFoundItems(institutionId: string): LostFoundItem[] {
    return this.lostFoundItems.filter((item) => item.institution_id === institutionId);
  }

  public postLostFoundItem(payload: {
    institution_id: string;
    kind: LostFoundKind;
    title: string;
    category: LostFoundItem['category'];
    description: string;
    tags?: string[];
    last_seen_zone: string;
    occurred_at: string;
    photo_url?: string;
    verification_question: string;
    posted_by: UserProfile;
  }): LostFoundItem {
    const newItem: LostFoundItem = {
      id: `lf-${Date.now()}-${this.lostFoundItems.length + 1}`,
      institution_id: payload.institution_id,
      kind: payload.kind,
      title: payload.title.trim(),
      category: payload.category,
      description: payload.description.trim(),
      tags: payload.tags?.map((t) => t.trim().toLowerCase()).filter(Boolean),
      last_seen_zone: payload.last_seen_zone.trim(),
      occurred_at: payload.occurred_at,
      photo_url: payload.photo_url,
      verification_question: payload.verification_question.trim(),
      posted_by_user_id: payload.posted_by.id,
      posted_by_name: payload.posted_by.full_name,
      status: 'OPEN',
      created_at: new Date().toISOString(),
    };
    this.lostFoundItems.unshift(newItem);
    saveToStorage(STORAGE_KEYS.LOST_FOUND, this.lostFoundItems);
    this.notify();
    return newItem;
  }

  public createLostFoundReport(payload: {
    institution_id: string;
    kind: LostFoundKind;
    title: string;
    category: LostFoundItem['category'];
    description: string;
    tags?: string[];
    last_seen_zone: string;
    occurred_at: string;
    photo_url?: string;
    verification_question: string;
    posted_by: UserProfile;
  }): LostFoundItem {
    return this.postLostFoundItem(payload);
  }

  public findLostFoundMatches(itemOrId: LostFoundItem | string, institutionId?: string): LostFoundItem[] {
    const target =
      typeof itemOrId === 'string'
        ? this.lostFoundItems.find((i) => i.id === itemOrId)
        : itemOrId;
    if (!target || target.status === 'VERIFIED_HANDOVER') return [];

    const instId = institutionId || target.institution_id;
    const stopWords = new Set(['the', 'and', 'for', 'with', 'near', 'from', 'lost', 'found', 'item']);
    const tokenize = (item: LostFoundItem) => {
      const raw = [item.title, item.description, item.last_seen_zone, ...(item.tags || [])]
        .join(' ')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ');
      return new Set(raw.split(/\s+/).filter((w) => w.length >= 3 && !stopWords.has(w)));
    };

    const targetTokens = tokenize(target);
    const oppositeKind: LostFoundKind = target.kind === 'LOST' ? 'FOUND' : 'LOST';

    return this.lostFoundItems.filter((candidate) => {
      if (candidate.institution_id !== instId) return false;
      if (candidate.id === target.id || candidate.kind !== oppositeKind) return false;
      if (candidate.status === 'VERIFIED_HANDOVER') return false;
      if (candidate.category !== target.category) return false;

      const candTokens = tokenize(candidate);
      let overlap = 0;
      for (const tok of targetTokens) {
        if (candTokens.has(tok)) overlap += 1;
      }
      return overlap >= 1;
    });
  }

  public getLostFoundClaims(institutionId: string): LostFoundClaim[] {
    return this.lostFoundClaims.filter((c) => c.institution_id === institutionId);
  }

  public submitItemClaim(
    itemId: string,
    claimant: UserProfile,
    proofAnswer: string
  ): LostFoundClaim | undefined {
    const updatedItem = this.submitLostFoundClaim(itemId, claimant, proofAnswer);
    if (!updatedItem) return undefined;

    const claim: LostFoundClaim = {
      id: `lfc-${Date.now()}-${this.lostFoundClaims.length + 1}`,
      institution_id: updatedItem.institution_id,
      item_id: itemId,
      claimant_id: claimant.id,
      claimant_name: claimant.full_name,
      proof_answer: proofAnswer.trim(),
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };
    this.lostFoundClaims.unshift(claim);
    saveToStorage(STORAGE_KEYS.LOST_FOUND_CLAIMS, this.lostFoundClaims);
    this.notify();
    return claim;
  }

  public resolveItemClaim(
    itemId: string,
    decision: 'APPROVED' | 'REJECTED',
    reviewerName: string
  ): LostFoundItem | undefined {
    const claim = this.lostFoundClaims.find((c) => c.item_id === itemId && c.status === 'PENDING');
    if (claim) {
      claim.status = decision;
      saveToStorage(STORAGE_KEYS.LOST_FOUND_CLAIMS, this.lostFoundClaims);
    }
    return this.reviewLostFoundClaim(
      itemId,
      decision === 'APPROVED' ? 'VERIFY_HANDOVER' : 'REJECT_CLAIM',
      reviewerName
    );
  }

  public submitLostFoundClaim(
    itemId: string,
    claimer: UserProfile,
    answer: string
  ): LostFoundItem | undefined {
    const item = this.lostFoundItems.find((i) => i.id === itemId);
    if (!item || item.status !== 'OPEN' || !answer.trim()) return undefined;

    item.status = 'CLAIM_PENDING';
    item.claimer_user_id = claimer.id;
    item.claimer_name = claimer.full_name;
    item.claimer_answer = answer.trim();
    item.claimed_at = new Date().toISOString();

    saveToStorage(STORAGE_KEYS.LOST_FOUND, this.lostFoundItems);
    this.addNotification({
      recipient_user_id: 'usr-warden',
      institution_id: item.institution_id,
      type: 'SYSTEM',
      title: `Lost & Found Claim Pending: ${item.title}`,
      message: `${claimer.full_name} submitted verification answer for "${item.title}".`,
      related_id: item.id,
    });
    this.notify();
    return item;
  }

  public reviewLostFoundClaim(
    itemId: string,
    decision: 'VERIFY_HANDOVER' | 'REJECT_CLAIM',
    reviewerName: string
  ): LostFoundItem | undefined {
    const item = this.lostFoundItems.find((i) => i.id === itemId);
    if (!item || item.status !== 'CLAIM_PENDING') return undefined;

    if (decision === 'VERIFY_HANDOVER') {
      item.status = 'VERIFIED_HANDOVER';
      item.verified_by_name = reviewerName;
      item.handover_at = new Date().toISOString();
    } else {
      item.status = 'OPEN';
      item.claimer_user_id = undefined;
      item.claimer_name = undefined;
      item.claimer_answer = undefined;
      item.claimed_at = undefined;
    }

    saveToStorage(STORAGE_KEYS.LOST_FOUND, this.lostFoundItems);
    this.notify();
    return item;
  }

  // ============================================================================
  // SECTION 4: STUDENT DAILY UTILITY & ENGAGEMENT
  // ============================================================================

  // --- 1. MESS MEAL SKIP & REBATE SYSTEM ---
  public getMealSkips(institutionId: string, studentId?: string): MealSkipRecord[] {
    return this.mealSkips.filter(
      (s) => s.institution_id === institutionId && (!studentId || s.student_id === studentId)
    );
  }

  public skipMeal(payload: {
    institution_id: string;
    student_id: string;
    student_name: string;
    student_roll: string;
    meal_date: string; // YYYY-MM-DD
    meal_type: MealType;
    bypassCutoff?: boolean;
    nowMs?: number;
  }): MealSkipRecord {
    const servingHours: Record<MealType, number> = {
      BREAKFAST: 8,
      LUNCH: 13,
      SNACKS: 17,
      DINNER: 20,
    };
    const rebateRates: Record<MealType, number> = {
      BREAKFAST: 45,
      LUNCH: 75,
      SNACKS: 30,
      DINNER: 75,
    };

    const nowMs = payload.nowMs ?? Date.now();
    const servingMs = Date.parse(
      `${payload.meal_date}T${String(servingHours[payload.meal_type]).padStart(2, '0')}:00:00`
    );

    if (!payload.bypassCutoff && !Number.isNaN(servingMs)) {
      const hoursUntilMeal = (servingMs - nowMs) / (1000 * 60 * 60);
      if (hoursUntilMeal < 4) {
        throw new Error(
          `Meal skip cutoff passed: ${payload.meal_type} on ${payload.meal_date} must be skipped at least 4 hours before serving.`
        );
      }
    }

    const duplicate = this.mealSkips.find(
      (s) =>
        s.institution_id === payload.institution_id &&
        s.student_id === payload.student_id &&
        s.meal_date === payload.meal_date &&
        s.meal_type === payload.meal_type
    );
    if (duplicate) {
      throw new Error(`You have already skipped ${payload.meal_type} on ${payload.meal_date}.`);
    }

    const record: MealSkipRecord = {
      id: `skip-${Date.now()}-${this.mealSkips.length + 1}`,
      institution_id: payload.institution_id,
      student_id: payload.student_id,
      student_name: payload.student_name,
      student_roll: payload.student_roll,
      meal_date: payload.meal_date,
      meal_type: payload.meal_type,
      rebate_amount: rebateRates[payload.meal_type],
      bypass_cutoff_used: Boolean(payload.bypassCutoff),
      created_at: new Date(nowMs).toISOString(),
    };

    this.mealSkips.unshift(record);
    saveToStorage(STORAGE_KEYS.MEAL_SKIPS, this.mealSkips);
    this.notify();
    return record;
  }

  public cancelMealSkip(skipId: string): boolean {
    const before = this.mealSkips.length;
    this.mealSkips = this.mealSkips.filter((s) => s.id !== skipId);
    if (this.mealSkips.length === before) return false;
    saveToStorage(STORAGE_KEYS.MEAL_SKIPS, this.mealSkips);
    this.notify();
    return true;
  }

  public getMessHeadcountSummary(institutionId: string, mealDate: string): {
    totalHostelResidents: number;
    byMeal: Record<MealType, { skipped: number; expected: number; rebateTotal: number }>;
    estimatedWasteSavedKg: number;
    totalRebateInr: number;
  } {
    const residents = this.getStudents(institutionId).filter(
      (s) => s.is_hostel_resident ?? Boolean(s.room_number)
    );
    const totalHostelResidents = residents.length;
    const skipsForDate = this.mealSkips.filter(
      (s) => s.institution_id === institutionId && s.meal_date === mealDate
    );

    const meals: MealType[] = ['BREAKFAST', 'LUNCH', 'SNACKS', 'DINNER'];
    const byMeal = {} as Record<MealType, { skipped: number; expected: number; rebateTotal: number }>;
    let totalRebateInr = 0;

    for (const m of meals) {
      const mSkips = skipsForDate.filter((s) => s.meal_type === m);
      const rebateTotal = mSkips.reduce((acc, s) => acc + s.rebate_amount, 0);
      totalRebateInr += rebateTotal;
      byMeal[m] = {
        skipped: mSkips.length,
        expected: Math.max(0, totalHostelResidents - mSkips.length),
        rebateTotal,
      };
    }

    return {
      totalHostelResidents,
      byMeal,
      estimatedWasteSavedKg: Number((skipsForDate.length * 0.45).toFixed(1)),
      totalRebateInr,
    };
  }

  public exportMealRebatesToCSV(institutionId: string): string {
    const skips = this.getMealSkips(institutionId);
    const byStudent = new Map<string, { name: string; roll: string; count: number; total: number }>();
    for (const s of skips) {
      const cur = byStudent.get(s.student_id) || {
        name: s.student_name,
        roll: s.student_roll,
        count: 0,
        total: 0,
      };
      cur.count += 1;
      cur.total += s.rebate_amount;
      byStudent.set(s.student_id, cur);
    }
    const headers = ['Student ID', 'Roll No', 'Student Name', 'Skipped Meals', 'Total Rebate (INR)'];
    const rows = Array.from(byStudent.entries()).map(([id, v]) => [
      id,
      `"${v.roll}"`,
      `"${v.name}"`,
      v.count,
      v.total,
    ]);
    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  // --- 2. CAMPUS EVENTS, WORKSHOPS & CLUB MANAGEMENT (QR CHECK-IN) ---
  public getCampusEvents(institutionId: string): CampusEvent[] {
    return this.campusEvents.filter((e) => e.institution_id === institutionId);
  }

  public createCampusEvent(payload: {
    institution_id: string;
    title: string;
    club_name: string;
    category: CampusEvent['category'];
    description: string;
    event_date: string;
    venue: string;
    capacity: number;
    registration_deadline: string;
    organizer_name: string;
  }): CampusEvent {
    const evt: CampusEvent = {
      ...payload,
      id: `evt-${Date.now()}-${this.campusEvents.length + 1}`,
      title: payload.title.trim(),
      club_name: payload.club_name.trim(),
      description: payload.description.trim(),
      venue: payload.venue.trim(),
      created_at: new Date().toISOString(),
    };
    this.campusEvents.unshift(evt);
    saveToStorage(STORAGE_KEYS.CAMPUS_EVENTS, this.campusEvents);
    this.notify();
    return evt;
  }

  public getEventRegistrations(institutionId: string, eventId?: string): EventRegistration[] {
    return this.eventRegistrations.filter(
      (r) => r.institution_id === institutionId && (!eventId || r.event_id === eventId)
    );
  }

  public registerForEvent(
    eventId: string,
    student: UserProfile,
    studentRoll = '22CS104'
  ): EventRegistration {
    const evt = this.campusEvents.find((e) => e.id === eventId);
    if (!evt) throw new Error('Event not found.');

    const existing = this.eventRegistrations.find(
      (r) => r.event_id === eventId && r.student_id === student.id
    );
    if (existing && existing.status !== 'CANCELLED') return existing;

    const currentCount = this.eventRegistrations.filter(
      (r) => r.event_id === eventId && r.status !== 'CANCELLED'
    ).length;
    if (currentCount >= evt.capacity) {
      throw new Error(`Event "${evt.title}" has reached full seat capacity (${evt.capacity}).`);
    }

    if (existing && existing.status === 'CANCELLED') {
      existing.status = 'REGISTERED';
      existing.registered_at = new Date().toISOString();
      saveToStorage(STORAGE_KEYS.EVENT_REGISTRATIONS, this.eventRegistrations);
      this.notify();
      return existing;
    }

    const ticketCode = `EVT-${eventId.slice(-4).toUpperCase()}-${studentRoll.toUpperCase()}`;
    const reg: EventRegistration = {
      id: `reg-${Date.now()}-${this.eventRegistrations.length + 1}`,
      event_id: eventId,
      institution_id: evt.institution_id,
      student_id: student.id,
      student_name: student.full_name,
      student_roll: studentRoll,
      qr_pass_code: ticketCode,
      ticket_code: ticketCode,
      status: 'REGISTERED',
      registered_at: new Date().toISOString(),
    };

    this.eventRegistrations.unshift(reg);
    saveToStorage(STORAGE_KEYS.EVENT_REGISTRATIONS, this.eventRegistrations);
    this.notify();
    return reg;
  }

  public cancelEventRegistration(
    eventId: string,
    userId: string
  ): EventRegistration | undefined {
    const reg = this.eventRegistrations.find(
      (r) => r.event_id === eventId && r.student_id === userId && r.status !== 'CANCELLED'
    );
    if (!reg) return undefined;
    reg.status = 'CANCELLED';
    saveToStorage(STORAGE_KEYS.EVENT_REGISTRATIONS, this.eventRegistrations);
    this.notify();
    return reg;
  }

  public checkInEventParticipant(
    qrPassOrRegId: string,
    institutionId?: string
  ): EventRegistration | undefined {
    const clean = qrPassOrRegId.trim().toLowerCase();
    const reg = this.eventRegistrations.find(
      (r) =>
        (r.id.toLowerCase() === clean || r.qr_pass_code.toLowerCase() === clean) &&
        (!institutionId || r.institution_id === institutionId)
    );
    if (!reg) return undefined;

    reg.status = 'CHECKED_IN';
    reg.checked_in_at = reg.checked_in_at || new Date().toISOString();
    reg.certificate_id =
      reg.certificate_id || `CERT-${reg.institution_id.toUpperCase()}-${String(1000 + this.eventRegistrations.length)}`;

    saveToStorage(STORAGE_KEYS.EVENT_REGISTRATIONS, this.eventRegistrations);
    this.notify();
    return reg;
  }

  // ============================================================================
  // SECTION 5: URGENT CAMPUS BROADCAST & EMERGENCY ALERT BANNER
  // ============================================================================

  public getCampusBroadcasts(institutionId: string, role?: UserRole): CampusBroadcast[] {
    return this.campusBroadcasts.filter((b) => {
      if (b.institution_id !== institutionId) return false;
      if (!role || b.target_roles === 'ALL') return true;
      return b.target_roles.includes(role);
    });
  }

  public publishCampusBroadcast(payload: {
    institution_id: string;
    title: string;
    message: string;
    severity: BroadcastSeverity;
    target_roles: UserRole[] | 'ALL';
    target_hostel_block?: string;
    sender_name: string;
    sender_role: UserRole;
  }): CampusBroadcast {
    const broadcast: CampusBroadcast = {
      id: `bc-${Date.now()}-${this.campusBroadcasts.length + 1}`,
      institution_id: payload.institution_id,
      title: payload.title.trim(),
      message: payload.message.trim(),
      severity: payload.severity,
      target_roles: payload.target_roles,
      target_hostel_block: payload.target_hostel_block?.trim() || undefined,
      sender_name: payload.sender_name,
      sender_role: payload.sender_role,
      acknowledged_by: [],
      dismissed_by: [],
      created_at: new Date().toISOString(),
    };

    this.campusBroadcasts.unshift(broadcast);
    saveToStorage(STORAGE_KEYS.CAMPUS_BROADCASTS, this.campusBroadcasts);

    this.addNotification({
      recipient_user_id: 'usr-student',
      institution_id: payload.institution_id,
      type: 'SYSTEM',
      title: `[${payload.severity}] ${broadcast.title}`,
      message: broadcast.message,
      related_id: broadcast.id,
    });

    if (payload.severity === 'URGENT' || payload.severity === 'EMERGENCY') {
      void this.dispatchExternalAlert({
        institutionId: payload.institution_id,
        recipientUserId: 'usr-warden',
        recipientName: 'Campus Emergency & Broadcast Desk',
        eventType: 'EMERGENCY_SOS',
        messageText: `[CampusSaathi ${payload.severity}] ${broadcast.title}: ${broadcast.message}`,
      });
    }

    this.notify();
    return broadcast;
  }

  public acknowledgeBroadcast(broadcastId: string, userId: string): CampusBroadcast | undefined {
    const b = this.campusBroadcasts.find((x) => x.id === broadcastId);
    if (!b) return undefined;
    if (!b.acknowledged_by.includes(userId)) {
      b.acknowledged_by.push(userId);
      saveToStorage(STORAGE_KEYS.CAMPUS_BROADCASTS, this.campusBroadcasts);
      this.notify();
    }
    return b;
  }

  public dismissBroadcast(broadcastId: string, userId: string): CampusBroadcast | undefined {
    const b = this.campusBroadcasts.find((x) => x.id === broadcastId);
    if (!b) return undefined;
    if (!b.dismissed_by.includes(userId)) {
      b.dismissed_by.push(userId);
      saveToStorage(STORAGE_KEYS.CAMPUS_BROADCASTS, this.campusBroadcasts);
      this.notify();
    }
    return b;
  }

  // ============================================================================
  // SECTION 6: PWA OFFLINE SYNC QUEUE, SLA ANALYTICS, COMPLIANCE & BIOMETRIC SYNC
  // ============================================================================

  // --- 1. OFFLINE ACTION QUEUE ---
  public setSimulatedOffline(offline: boolean): void {
    this.simulatedOffline = offline;
    this.notify();
  }

  public isOfflineMode(): boolean {
    if (this.simulatedOffline) return true;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
    return false;
  }

  public getOfflineQueue(institutionId?: string): OfflineQueuedAction[] {
    if (!institutionId) return [...this.offlineQueue];
    return this.offlineQueue.filter((q) => q.institution_id === institutionId);
  }

  public queueOfflineAction(
    action_type: OfflineActionType,
    institution_id: string,
    summary: string,
    payload: Record<string, unknown>
  ): OfflineQueuedAction {
    const item: OfflineQueuedAction = {
      id: `off-${Date.now()}-${this.offlineQueue.length + 1}`,
      institution_id,
      action_type,
      summary,
      payload,
      status: 'QUEUED',
      created_at: new Date().toISOString(),
    };
    this.offlineQueue.unshift(item);
    saveToStorage(STORAGE_KEYS.OFFLINE_QUEUE, this.offlineQueue);
    this.notify();
    return item;
  }

  public syncOfflineQueue(institutionId?: string): { syncedCount: number; remainingCount: number } {
    let syncedCount = 0;
    const now = new Date().toISOString();

    for (const item of this.offlineQueue) {
      if (institutionId && item.institution_id !== institutionId) continue;
      if (item.status !== 'QUEUED') continue;

      try {
        if (item.action_type === 'SUBMIT_COMPLAINT' && item.payload.title) {
          this.submitComplaint({
            institution_id: item.institution_id,
            student: (item.payload.student as UserProfile) || DEMO_USERS.student,
            category: String(item.payload.category || 'General campus issue'),
            title: String(item.payload.title),
            description: String(item.payload.description || 'Queued offline complaint'),
            building: String(item.payload.building || 'Main Campus'),
            suggested_priority: (item.payload.suggested_priority as PriorityLevel) || 'MEDIUM',
          });
        } else if (item.action_type === 'ATTENDANCE_BATCH' && Array.isArray(item.payload.records)) {
          this.recordAttendanceBatch(item.payload.records as Omit<AttendanceRecord, 'id'>[]);
        } else if (item.action_type === 'UPDATE_WORK_ORDER' && item.payload.complaintId) {
          this.updateWorkOrder(
            String(item.payload.complaintId),
            (item.payload.newStatus as 'IN_PROGRESS' | 'AWAITING_VERIFICATION') || 'IN_PROGRESS',
            String(item.payload.notes || 'Synced offline work order update'),
            undefined,
            String(item.payload.staffName || 'Maintenance Staff')
          );
        }
        item.status = 'SYNCED';
        item.synced_at = now;
        syncedCount += 1;
      } catch {
        item.status = 'FAILED';
      }
    }

    saveToStorage(STORAGE_KEYS.OFFLINE_QUEUE, this.offlineQueue);
    this.notify();
    const remainingCount = this.offlineQueue.filter(
      (q) => q.status === 'QUEUED' && (!institutionId || q.institution_id === institutionId)
    ).length;
    return { syncedCount, remainingCount };
  }

  // --- 2. TECHNICIAN PERFORMANCE & SLA ANALYTICS ---
  public getTechnicianMetrics(institutionId?: string, categoryFilter?: string): TechnicianMetric[] {
    let list = this.complaints;
    if (institutionId) list = list.filter((c) => c.institution_id === institutionId);
    if (categoryFilter && categoryFilter !== 'ALL') {
      list = list.filter((c) => c.category === categoryFilter);
    }

    const byStaff = new Map<
      string,
      {
        staff_id: string;
        staff_name: string;
        assigned: Complaint[];
      }
    >();

    for (const c of list) {
      if (!c.assigned_staff_name) continue;
      const key = c.assigned_to_staff_id || c.assigned_staff_name;
      const cur = byStaff.get(key) || {
        staff_id: key,
        staff_name: c.assigned_staff_name,
        assigned: [],
      };
      cur.assigned.push(c);
      byStaff.set(key, cur);
    }

    if (byStaff.size === 0) {
      return [
        {
          staff_id: 'usr-maintenance',
          staff_name: 'Ramesh Kumar',
          assigned_count: 0,
          resolved_count: 0,
          active_load: 0,
          avg_resolution_hours: 0,
          first_pass_approval_rate: 100,
        },
      ];
    }

    return Array.from(byStaff.values())
      .map((entry) => {
        const resolved = entry.assigned.filter((c) => c.status === 'RESOLVED');
        const active = entry.assigned.filter(
          (c) => c.status !== 'RESOLVED' && c.status !== 'CANCELLED' && c.status !== 'REJECTED'
        );
        const totalHours = resolved.reduce((acc, c) => {
          const start = Date.parse(c.created_at);
          const end = Date.parse(c.resolved_at || c.updated_at);
          const hrs = !Number.isNaN(start) && !Number.isNaN(end) ? Math.max(0.5, (end - start) / 3600000) : 4;
          return acc + hrs;
        }, 0);
        const reopenedCount = entry.assigned.filter((c) =>
          c.status_history.some((h) => h.new_status === 'REOPENED')
        ).length;
        const firstPassRate =
          resolved.length > 0
            ? Math.max(0, Math.round(((resolved.length - reopenedCount) / resolved.length) * 100))
            : 100;

        return {
          staff_id: entry.staff_id,
          staff_name: entry.staff_name,
          assigned_count: entry.assigned.length,
          resolved_count: resolved.length,
          active_load: active.length,
          avg_resolution_hours:
            resolved.length > 0 ? Number((totalHours / resolved.length).toFixed(1)) : 0,
          first_pass_approval_rate: firstPassRate,
        };
      })
      .sort((a, b) => b.resolved_count - a.resolved_count || b.assigned_count - a.assigned_count);
  }

  public getSlaCategoryBreakdown(institutionId?: string): SlaCategoryBreakdown[] {
    const list = institutionId
      ? this.complaints.filter((c) => c.institution_id === institutionId)
      : this.complaints;

    const map = new Map<string, { on_time: number; breached: number }>();
    for (const c of list) {
      const sla = this.getComplaintSlaStatus(c);
      const cur = map.get(c.category) || { on_time: 0, breached: 0 };
      if (sla.isBreached) cur.breached += 1;
      else cur.on_time += 1;
      map.set(c.category, cur);
    }

    return Array.from(map.entries()).map(([category, counts]) => {
      const total = counts.on_time + counts.breached;
      return {
        category,
        on_time: counts.on_time,
        breached: counts.breached,
        total,
        compliance_rate: total > 0 ? Math.round((counts.on_time / total) * 100) : 100,
      };
    });
  }

  // --- 3. AUTOMATED COMPLIANCE & AUDIT REPORT EXPORTER ---
  public generateComplianceExport(
    institutionId: string,
    reportType: ComplianceReportMeta['report_type'],
    generatedBy: string,
    format: 'CSV' | 'JSON' = 'CSV'
  ): { meta: ComplianceReportMeta; content: string; filename: string } {
    const inst = this.institutions.find((i) => i.id === institutionId);
    const instName = inst?.name || institutionId;
    const now = new Date().toISOString();
    const reportId = `RPT-${institutionId.toUpperCase()}-${Date.now().toString().slice(-6)}`;

    let content = '';
    let recordCount = 0;

    if (reportType === 'GRIEVANCE_SLA') {
      const list = this.getComplaints(institutionId);
      recordCount = list.length;
      if (format === 'JSON') {
        content = JSON.stringify({ reportId, institutionId, instName, generatedBy, generatedAt: now, records: list }, null, 2);
      } else {
        const headers = ['Reference', 'Category', 'Priority', 'Status', 'Escalation', 'SLA Status', 'Building'];
        const rows = list.map((c) => {
          const sla = this.getComplaintSlaStatus(c);
          return [
            c.reference_no,
            `"${c.category}"`,
            c.official_priority,
            c.status,
            sla.escalationLevel,
            `"${sla.label}"`,
            `"${c.building}"`,
          ].join(',');
        });
        content = [headers.join(','), ...rows].join('\n');
      }
    } else if (reportType === 'ATTENDANCE_ALERTS') {
      const students = this.getStudents(institutionId);
      recordCount = students.length;
      if (format === 'JSON') {
        content = JSON.stringify({ reportId, institutionId, instName, generatedBy, generatedAt: now, students }, null, 2);
      } else {
        const headers = ['Roll No', 'Name', 'Course', 'Semester', 'Overall Attendance %', 'Shortage Flag'];
        const rows = students.map((s) => {
          const calc = this.calculateStudentAttendance(s.roll_no, institutionId);
          const pct = calc.overallPercentage ?? s.overall_attendance;
          return [
            `"${s.roll_no}"`,
            `"${s.full_name}"`,
            `"${s.course_name}"`,
            s.current_semester,
            pct,
            pct < 75 ? 'BELOW_75' : 'OK',
          ].join(',');
        });
        content = [headers.join(','), ...rows].join('\n');
      }
    } else {
      const logs = this.auditLogs.filter((l) => !l.institution_id || l.institution_id === institutionId);
      recordCount = logs.length;
      if (format === 'JSON') {
        content = JSON.stringify({ reportId, institutionId, instName, generatedBy, generatedAt: now, auditLogs: logs }, null, 2);
      } else {
        const headers = ['Audit ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Resource', 'Details'];
        const rows = logs.map((l) =>
          [
            l.id,
            l.timestamp,
            `"${l.actor_name}"`,
            l.actor_role,
            l.action,
            l.resource_type,
            `"${l.details.replace(/"/g, '""')}"`,
          ].join(',')
        );
        content = [headers.join(','), ...rows].join('\n');
      }
    }

    const meta: ComplianceReportMeta = {
      report_id: reportId,
      institution_id: institutionId,
      institution_name: instName,
      report_type: reportType,
      generated_by: generatedBy,
      generated_at: now,
      record_count: recordCount,
      format,
    };

    const ext = format.toLowerCase();
    return {
      meta,
      content,
      filename: `${reportType.toLowerCase()}_${institutionId}.${ext}`,
    };
  }

  // --- 4. BIOMETRIC / RFID ATTENDANCE & ERP CSV SYNC ---
  public parseBiometricCsv(institutionId: string, csvText: string): BiometricImportRow[] {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return [];

    const startIdx = lines[0].toLowerCase().includes('student_roll_no') ? 1 : 0;
    const validStatuses: AttendanceStatus[] = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'];
    const seenKeys = new Set<string>();
    const rows: BiometricImportRow[] = [];

    for (let i = startIdx; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim().replace(/^["']|["']$/g, ''));
      const [roll = '', date = '', sessionLabel = '', rawStatus = ''] = parts;
      const status = rawStatus.toUpperCase() as AttendanceStatus;
      const student = this.getStudentByRoll(institutionId, roll);
      const dedupKey = `${roll.toUpperCase()}|${date}|${sessionLabel.toLowerCase()}`;
      const isDuplicateInFile = seenKeys.has(dedupKey);
      seenKeys.add(dedupKey);

      const isDuplicateExisting = this.attendance.some(
        (a) =>
          a.institution_id === institutionId &&
          a.roll_no.toUpperCase() === roll.toUpperCase() &&
          a.session_date === date &&
          a.subject_name.toLowerCase() === sessionLabel.toLowerCase()
      );

      let error: string | undefined;
      if (!roll || !date || !sessionLabel || !rawStatus) {
        error = 'Missing required column (expected: student_roll_no,date,session_label,status)';
      } else if (!validStatuses.includes(status)) {
        error = `Invalid status "${rawStatus}"`;
      } else if (!student) {
        error = `Roll number "${roll}" not found in institution`;
      } else if (isDuplicateInFile || isDuplicateExisting) {
        error = 'Duplicate attendance punch for this roll/date/session';
      }

      rows.push({
        row_number: i + 1,
        student_roll_no: roll,
        date,
        session_label: sessionLabel,
        status: validStatuses.includes(status) ? status : 'PRESENT',
        valid: !error,
        error,
        is_duplicate: isDuplicateInFile || isDuplicateExisting,
        student_name: student?.full_name,
      });
    }

    return rows;
  }

  public commitBiometricImport(
    institutionId: string,
    rows: BiometricImportRow[],
    importedBy: string
  ): { importedCount: number; skippedCount: number } {
    const validRows = rows.filter((r) => r.valid && !r.is_duplicate);
    if (validRows.length === 0) {
      return { importedCount: 0, skippedCount: rows.length };
    }

    const batch: Omit<AttendanceRecord, 'id'>[] = validRows.map((r) => {
      const stu = this.getStudentByRoll(institutionId, r.student_roll_no);
      return {
        institution_id: institutionId,
        student_id: stu?.id || r.student_roll_no,
        student_name: stu?.full_name || r.student_name || r.student_roll_no,
        roll_no: r.student_roll_no,
        subject_name: r.session_label,
        session_date: r.date,
        status: r.status,
        recorded_by_name: `${importedBy} (Biometric/RFID Sync)`,
      };
    });

    this.recordAttendanceBatch(batch);
    this.addAuditLog({
      institution_id: institutionId,
      actor_name: importedBy,
      actor_role: 'institution_admin',
      action: 'BIOMETRIC_ATTENDANCE_SYNC',
      resource_type: 'Attendance',
      details: `Merged ${validRows.length} biometric/RFID attendance punches (${rows.length - validRows.length} skipped).`,
    });

    return {
      importedCount: validRows.length,
      skippedCount: rows.length - validRows.length,
    };
  }

  // ============================================================================
  // SECTION 7: FEES PAYMENT GATEWAY & PLACEMENT PORTAL
  // ============================================================================

  // --- 1. FEES PAYMENT GATEWAY ---
  public getFeeDemands(institutionId: string, studentRollOrId?: string): FeeDemand[] {
    return this.feeDemands.filter(
      (f) =>
        f.institution_id === institutionId &&
        (!studentRollOrId ||
          f.student_id === studentRollOrId ||
          f.student_roll.toLowerCase() === studentRollOrId.toLowerCase())
    );
  }

  public calculateLateFee(fee: FeeDemand, nowMs = Date.now()): number {
    if (fee.status === 'PAID') return fee.late_fee_paid || 0;
    const dueMs = Date.parse(`${fee.due_date}T23:59:59`);
    if (Number.isNaN(dueMs) || nowMs <= dueMs) return 0;
    const overdueDays = Math.ceil((nowMs - dueMs) / (1000 * 60 * 60 * 24));
    return Math.min(2500, overdueDays * (fee.late_fee_per_day || 50));
  }

  public createFeeDemand(payload: {
    institution_id: string;
    student_id: string;
    student_name: string;
    student_roll: string;
    category: FeeCategory;
    title: string;
    amount: number;
    due_date: string;
    late_fee_per_day?: number;
  }): FeeDemand {
    const demand: FeeDemand = {
      id: `fee-${Date.now()}-${this.feeDemands.length + 1}`,
      institution_id: payload.institution_id,
      student_id: payload.student_id,
      student_name: payload.student_name.trim(),
      student_roll: payload.student_roll.trim(),
      category: payload.category,
      title: payload.title.trim(),
      amount: Number(payload.amount),
      due_date: payload.due_date,
      late_fee_per_day: payload.late_fee_per_day ?? 50,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };
    this.feeDemands.unshift(demand);
    saveToStorage(STORAGE_KEYS.FEE_DEMANDS, this.feeDemands);
    if (isLiveSupabaseConfigured) {
      void supabase.from('fee_demands').upsert(demand);
    }
    this.addNotification({
      recipient_user_id: payload.student_id,
      institution_id: payload.institution_id,
      type: 'SYSTEM',
      title: `New Fee Demand: ${demand.category}`,
      message: `${demand.title} (₹${demand.amount.toLocaleString()}) due by ${demand.due_date}.`,
      related_id: demand.id,
    });
    this.notify();
    return demand;
  }

  public recordFeePayment(
    feeId: string,
    paymentAmount: number,
    method: FeePaymentMethod = 'UPI',
    nowMs = Date.now()
  ): FeeDemand | undefined {
    const fee = this.feeDemands.find((f) => f.id === feeId);
    if (!fee) return undefined;

    const lateFee = this.calculateLateFee(fee, nowMs);
    const totalDue = fee.amount + lateFee;
    const prevPaid = fee.paid_amount ?? 0;
    const nextPaid = Math.min(totalDue, prevPaid + Math.max(0, Number(paymentAmount) || 0));

    fee.paid_amount = nextPaid;
    fee.payment_method = method;
    if (nextPaid >= totalDue) {
      fee.status = 'PAID';
      fee.late_fee_paid = lateFee;
      fee.transaction_id = fee.transaction_id || `TXN-${method}-${Date.now().toString().slice(-7)}`;
      fee.receipt_no = fee.receipt_no || `RCPT-${fee.institution_id.toUpperCase()}-${String(400 + this.feeDemands.length)}`;
      fee.paid_at = new Date(nowMs).toISOString();
    }

    saveToStorage(STORAGE_KEYS.FEE_DEMANDS, this.feeDemands);
    if (isLiveSupabaseConfigured) {
      void supabase.from('fee_demands').update({
        paid_amount: fee.paid_amount,
        late_fee_paid: fee.late_fee_paid,
        status: fee.status,
        payment_method: fee.payment_method,
        transaction_id: fee.transaction_id,
        receipt_no: fee.receipt_no,
        paid_at: fee.paid_at,
      }).eq('id', fee.id);
    }
    this.addAuditLog({
      institution_id: fee.institution_id,
      actor_name: fee.student_name,
      actor_role: 'institution_admin',
      action: 'FEE_BALANCE_UPDATE',
      resource_type: 'FeeDemand',
      details: `Recorded ₹${paymentAmount} payment for ${fee.student_roll} (${fee.title}). Status: ${fee.status}.`,
    });
    this.notify();
    return fee;
  }

  public getStudentFeeLedger(institutionId: string): Array<{
    student_id: string;
    student_name: string;
    student_roll: string;
    department_name: string;
    totalPayable: number;
    totalPaid: number;
    balanceDue: number;
    status: 'PAID' | 'PARTIAL' | 'PENDING' | 'NO_DUES';
    demands: FeeDemand[];
  }> {
    const students = this.getStudents(institutionId);
    const allDemands = this.getFeeDemands(institutionId);
    const byRoll = new Map<string, {
      student_id: string;
      student_name: string;
      student_roll: string;
      department_name: string;
      demands: FeeDemand[];
    }>();

    for (const s of students) {
      byRoll.set(s.roll_no.toUpperCase(), {
        student_id: s.user_id || s.id,
        student_name: s.full_name,
        student_roll: s.roll_no,
        department_name: s.department_name || 'General',
        demands: [],
      });
    }

    for (const d of allDemands) {
      const key = d.student_roll.toUpperCase();
      const existing = byRoll.get(key);
      if (existing) {
        existing.demands.push(d);
      } else {
        byRoll.set(key, {
          student_id: d.student_id,
          student_name: d.student_name,
          student_roll: d.student_roll,
          department_name: 'General',
          demands: [d],
        });
      }
    }

    return Array.from(byRoll.values()).map((entry) => {
      const totalPayable = entry.demands.reduce(
        (sum, f) => sum + f.amount + this.calculateLateFee(f),
        0
      );
      const totalPaid = entry.demands.reduce(
        (sum, f) => sum + (f.status === 'PAID' ? (f.paid_amount ?? f.amount) : (f.paid_amount ?? 0)),
        0
      );
      const balanceDue = Math.max(0, totalPayable - totalPaid);
      let status: 'PAID' | 'PARTIAL' | 'PENDING' | 'NO_DUES' = 'NO_DUES';
      if (entry.demands.length > 0) {
        if (balanceDue === 0) status = 'PAID';
        else if (totalPaid > 0) status = 'PARTIAL';
        else status = 'PENDING';
      }
      return {
        ...entry,
        totalPayable,
        totalPaid,
        balanceDue,
        status,
      };
    });
  }

  public payFeeDemand(
    feeId: string,
    method: FeePaymentMethod,
    nowMs = Date.now()
  ): FeeDemand | undefined {
    const fee = this.feeDemands.find((f) => f.id === feeId);
    if (!fee || fee.status === 'PAID') return fee;

    const lateFee = this.calculateLateFee(fee, nowMs);
    fee.status = 'PAID';
    fee.late_fee_paid = lateFee;
    fee.paid_amount = fee.amount + lateFee;
    fee.payment_method = method;
    fee.transaction_id = `TXN-${method}-${Date.now().toString().slice(-7)}`;
    fee.receipt_no = `RCPT-${fee.institution_id.toUpperCase()}-${String(400 + this.feeDemands.length)}`;
    fee.paid_at = new Date(nowMs).toISOString();

    saveToStorage(STORAGE_KEYS.FEE_DEMANDS, this.feeDemands);
    this.addAuditLog({
      institution_id: fee.institution_id,
      actor_name: fee.student_name,
      actor_role: 'student',
      action: 'FEE_PAYMENT',
      resource_type: 'FeeDemand',
      details: `Paid ${fee.receipt_no} (${fee.category}) ₹${fee.paid_amount} via ${method}.`,
    });
    this.notify();
    return fee;
  }

  public getFeeCollectionStats(institutionId: string): {
    totalDemanded: number;
    totalCollected: number;
    totalPending: number;
    paidCount: number;
    pendingCount: number;
    collectionRate: number;
  } {
    const list = this.getFeeDemands(institutionId);
    const totalDemanded = list.reduce((acc, f) => acc + f.amount, 0);
    const paidList = list.filter((f) => f.status === 'PAID');
    const pendingList = list.filter((f) => f.status === 'PENDING');
    const totalCollected = list.reduce(
      (acc, f) => acc + (f.status === 'PAID' ? (f.paid_amount ?? f.amount) : (f.paid_amount ?? 0)),
      0
    );
    const totalPending = pendingList.reduce(
      (acc, f) => acc + Math.max(0, f.amount - (f.paid_amount ?? 0)),
      0
    );
    return {
      totalDemanded,
      totalCollected,
      totalPending,
      paidCount: paidList.length,
      pendingCount: pendingList.length,
      collectionRate: totalDemanded > 0 ? Math.round((totalCollected / totalDemanded) * 100) : 100,
    };
  }

  // --- 2. PLACEMENT PORTAL ---
  public getPlacementDrives(institutionId: string): PlacementDrive[] {
    return this.placementDrives.filter((d) => d.institution_id === institutionId);
  }

  public createPlacementDrive(payload: {
    institution_id: string;
    company_name: string;
    role_title: string;
    drive_type: PlacementDriveType;
    ctc_package: string;
    ctc_lpa?: number;
    location: string;
    min_cgpa: number;
    max_backlogs?: number;
    eligible_departments: string[];
    drive_date?: string;
    deadline: string;
    status?: 'OPEN' | 'CLOSED';
    description: string;
    posted_by: string;
  }): PlacementDrive {
    const drive: PlacementDrive = {
      ...payload,
      id: `drv-${Date.now()}-${this.placementDrives.length + 1}`,
      company_name: payload.company_name.trim(),
      role_title: payload.role_title.trim(),
      max_backlogs: payload.max_backlogs ?? 0,
      status: payload.status ?? 'OPEN',
      created_at: new Date().toISOString(),
    };
    this.placementDrives.unshift(drive);
    saveToStorage(STORAGE_KEYS.PLACEMENT_DRIVES, this.placementDrives);
    this.notify();
    return drive;
  }

  public updatePlacementDrive(
    driveId: string,
    updates: Partial<Omit<PlacementDrive, 'id' | 'institution_id' | 'created_at'>>
  ): PlacementDrive | undefined {
    const drive = this.placementDrives.find((d) => d.id === driveId);
    if (!drive) return undefined;
    Object.assign(drive, updates);
    if (updates.company_name) drive.company_name = updates.company_name.trim();
    if (updates.role_title) drive.role_title = updates.role_title.trim();
    saveToStorage(STORAGE_KEYS.PLACEMENT_DRIVES, this.placementDrives);
    this.notify();
    return drive;
  }

  public checkPlacementEligibility(
    drive: PlacementDrive,
    profile: { cgpa: number; department?: string; backlogs?: number }
  ): { eligible: boolean; reasons: string[] } {
    const reasons: string[] = [];
    if (drive.status === 'CLOSED') {
      reasons.push('Drive is closed');
    }
    if (profile.cgpa < drive.min_cgpa) {
      reasons.push(`Min CGPA ${drive.min_cgpa} required (yours: ${profile.cgpa})`);
    }
    const maxBacklogs = drive.max_backlogs ?? 0;
    const studentBacklogs = profile.backlogs ?? 0;
    if (studentBacklogs > maxBacklogs) {
      reasons.push(`Max ${maxBacklogs} backlog(s) allowed (yours: ${studentBacklogs})`);
    }
    if (
      profile.department &&
      drive.eligible_departments.length > 0 &&
      !drive.eligible_departments.includes('All') &&
      !drive.eligible_departments.some(
        (d) => d.trim().toLowerCase() === profile.department!.trim().toLowerCase()
      )
    ) {
      reasons.push(`Branch ${profile.department} not in allowed branches`);
    }
    return { eligible: reasons.length === 0, reasons };
  }

  public getPlacementApplications(
    institutionId: string,
    driveId?: string,
    studentId?: string
  ): PlacementApplication[] {
    return this.placementApplications.filter(
      (a) =>
        a.institution_id === institutionId &&
        (!driveId || a.drive_id === driveId) &&
        (!studentId || a.student_id === studentId)
    );
  }

  public applyToPlacementDrive(
    driveId: string,
    student: UserProfile,
    studentRoll: string,
    studentCgpa: number,
    options?: { resumeUrl?: string; note?: string; department?: string; backlogs?: number }
  ): PlacementApplication {
    const drive = this.placementDrives.find((d) => d.id === driveId);
    if (!drive) throw new Error('Placement drive not found.');

    const eligibility = this.checkPlacementEligibility(drive, {
      cgpa: studentCgpa,
      department: options?.department,
      backlogs: options?.backlogs,
    });
    if (!eligibility.eligible) {
      throw new Error(`Ineligible: ${eligibility.reasons.join('; ')}`);
    }

    const existing = this.placementApplications.find(
      (a) => a.drive_id === driveId && a.student_id === student.id
    );
    if (existing) return existing;

    const now = new Date().toISOString();
    const app: PlacementApplication = {
      id: `app-${Date.now()}-${this.placementApplications.length + 1}`,
      drive_id: driveId,
      institution_id: drive.institution_id,
      student_id: student.id,
      student_name: student.full_name,
      student_roll: studentRoll,
      student_cgpa: studentCgpa,
      department: options?.department || student.department_name,
      backlogs: options?.backlogs ?? 0,
      resume_url: options?.resumeUrl?.trim() || undefined,
      note: options?.note?.trim() || undefined,
      status: 'APPLIED',
      applied_at: now,
      updated_at: now,
    };

    this.placementApplications.unshift(app);
    saveToStorage(STORAGE_KEYS.PLACEMENT_APPS, this.placementApplications);
    this.notify();
    return app;
  }

  public updatePlacementApplicationStatus(
    appId: string,
    status: PlacementApplicationStatus
  ): PlacementApplication | undefined {
    const app = this.placementApplications.find((a) => a.id === appId);
    if (!app) return undefined;
    app.status = status;
    app.updated_at = new Date().toISOString();
    saveToStorage(STORAGE_KEYS.PLACEMENT_APPS, this.placementApplications);
    this.addNotification({
      recipient_user_id: app.student_id,
      institution_id: app.institution_id,
      type: 'SYSTEM',
      title: `Placement Update: ${status}`,
      message: `Your placement application status has been updated to ${status}.`,
      related_id: app.id,
    });
    this.notify();
    return app;
  }

  public updateApplicationStage(
    appId: string,
    stage: PlacementApplicationStatus
  ): PlacementApplication | undefined {
    return this.updatePlacementApplicationStatus(appId, stage);
  }

  // ============================================================================
  // SMART CANTEEN MANAGEMENT MODULE
  // ============================================================================

  public getCanteenItems(institutionId: string): CanteenItem[] {
    return this.canteenItems.filter((item) => item.institution_id === institutionId);
  }

  public getCanteenOrders(institutionId: string, userId?: string): CanteenOrder[] {
    return this.canteenOrders.filter(
      (o) => o.institution_id === institutionId && (!userId || o.user_id === userId)
    );
  }

  public placeCanteenOrder(
    userId: string,
    institutionId: string,
    items: Array<{ itemId: string; quantity: number }>,
    instructions?: string,
    customerName = 'Campus Member'
  ): CanteenOrder {
    if (!items || items.length === 0) {
      throw new Error('Cannot place an empty canteen order.');
    }

    const orderId = `ord-${Date.now()}-${this.canteenOrders.length + 1}`;
    const orderItems: CanteenOrderItem[] = [];
    let totalAmount = 0;

    for (let i = 0; i < items.length; i++) {
      const entry = items[i];
      const menuItem = this.canteenItems.find(
        (m) => m.id === entry.itemId && m.institution_id === institutionId
      );
      if (!menuItem) {
        throw new Error(`Menu item "${entry.itemId}" not found in this institution.`);
      }
      if (!menuItem.is_available) {
        throw new Error(`"${menuItem.name}" is currently Sold Out.`);
      }
      const qty = Math.max(1, Math.floor(entry.quantity));
      totalAmount += menuItem.price * qty;
      orderItems.push({
        id: `oi-${Date.now()}-${i}`,
        order_id: orderId,
        item_id: menuItem.id,
        item_name: menuItem.name,
        quantity: qty,
        unit_price: menuItem.price,
      });
    }

    const tokenSeq = 104 + this.canteenOrders.length;
    const tokenNumber = `CS-${tokenSeq}`;
    const now = new Date().toISOString();

    const newOrder: CanteenOrder = {
      id: orderId,
      institution_id: institutionId,
      user_id: userId,
      customer_name: customerName,
      token_number: tokenNumber,
      status: 'PLACED',
      total_amount: totalAmount,
      payment_status: 'PAID',
      special_instructions: instructions?.trim() || undefined,
      items: orderItems,
      created_at: now,
      updated_at: now,
    };

    this.canteenOrders.unshift(newOrder);
    saveToStorage(STORAGE_KEYS.CANTEEN_ORDERS, this.canteenOrders);

    if (typeof window !== 'undefined') {
      try {
        toast.success(`Order Placed! Pickup Token: ${tokenNumber}`, {
          description: `Total ₹${totalAmount} paid. Kitchen has received your order.`,
        });
      } catch {
        // safe fallback in tests
      }
    }

    this.notify();
    return newOrder;
  }

  public updateCanteenOrderStatus(
    orderId: string,
    newStatus: CanteenOrderStatus
  ): CanteenOrder | undefined {
    const order = this.canteenOrders.find((o) => o.id === orderId);
    if (!order) return undefined;

    order.status = newStatus;
    order.updated_at = new Date().toISOString();
    saveToStorage(STORAGE_KEYS.CANTEEN_ORDERS, this.canteenOrders);

    if (newStatus === 'READY') {
      this.addNotification({
        recipient_user_id: order.user_id,
        institution_id: order.institution_id,
        type: 'SYSTEM',
        title: `Canteen Order Ready: ${order.token_number}`,
        message: `Your canteen order (${order.token_number}) is ready for pickup at the counter!`,
        related_id: order.id,
      });
    }

    this.notify();
    return order;
  }

  public toggleCanteenItemAvailability(itemId: string): CanteenItem | undefined {
    const item = this.canteenItems.find((i) => i.id === itemId);
    if (!item) return undefined;
    item.is_available = !item.is_available;
    saveToStorage(STORAGE_KEYS.CANTEEN_ITEMS, this.canteenItems);
    this.notify();
    return item;
  }

  public addOrUpdateCanteenItem(itemData: {
    id?: string;
    institution_id: string;
    name: string;
    category: CanteenCategory;
    price: number;
    prep_time_mins: number;
    is_veg: boolean;
    is_available?: boolean;
    image_url?: string;
  }): CanteenItem {
    if (itemData.id) {
      const idx = this.canteenItems.findIndex((i) => i.id === itemData.id);
      if (idx >= 0) {
        this.canteenItems[idx] = {
          ...this.canteenItems[idx],
          ...itemData,
          name: itemData.name.trim(),
          price: Number(itemData.price),
          prep_time_mins: Number(itemData.prep_time_mins),
        };
        saveToStorage(STORAGE_KEYS.CANTEEN_ITEMS, this.canteenItems);
        this.notify();
        return this.canteenItems[idx];
      }
    }

    const created: CanteenItem = {
      id: `cnt-${Date.now()}-${this.canteenItems.length + 1}`,
      institution_id: itemData.institution_id,
      name: itemData.name.trim(),
      category: itemData.category,
      price: Number(itemData.price),
      prep_time_mins: Number(itemData.prep_time_mins) || 10,
      is_veg: itemData.is_veg,
      is_available: itemData.is_available ?? true,
      image_url: itemData.image_url?.trim() || undefined,
      created_at: new Date().toISOString(),
    };
    this.canteenItems.unshift(created);
    saveToStorage(STORAGE_KEYS.CANTEEN_ITEMS, this.canteenItems);
    this.notify();
    return created;
  }

  // ============================================================================
  // LAB & SPORTS/FACILITY SLOT BOOKING MODULE
  // ============================================================================

  public getCampusResources(institutionId: string): CampusResource[] {
    return this.campusResources.filter((r) => r.institution_id === institutionId);
  }

  public createCampusResource(payload: {
    institution_id: string;
    name: string;
    resource_type: CampusResourceType;
    location: string;
    capacity_or_qty: number;
    is_active?: boolean;
  }): CampusResource {
    const resource: CampusResource = {
      id: `res-${Date.now()}-${this.campusResources.length + 1}`,
      institution_id: payload.institution_id,
      name: payload.name.trim(),
      resource_type: payload.resource_type,
      location: payload.location.trim(),
      capacity_or_qty: Math.max(1, Number(payload.capacity_or_qty) || 1),
      is_active: payload.is_active ?? true,
      created_at: new Date().toISOString(),
    };
    this.campusResources.unshift(resource);
    saveToStorage(STORAGE_KEYS.CAMPUS_RESOURCES, this.campusResources);
    this.notify();
    return resource;
  }

  public getResourceBookings(
    institutionId: string,
    resourceId?: string,
    bookingDate?: string
  ): ResourceBooking[] {
    return this.resourceBookings.filter(
      (b) =>
        b.institution_id === institutionId &&
        (!resourceId || b.resource_id === resourceId) &&
        (!bookingDate || b.booking_date === bookingDate)
    );
  }

  public bookResourceSlot(payload: {
    institution_id: string;
    resource_id: string;
    booked_by: string;
    booked_by_name: string;
    booking_date: string;
    time_slot: string;
    purpose: string;
  }): ResourceBooking {
    const resource = this.campusResources.find(
      (r) => r.id === payload.resource_id && r.institution_id === payload.institution_id
    );
    if (!resource) {
      throw new Error('Facility or equipment resource not found.');
    }
    if (!resource.is_active) {
      throw new Error(`Resource "${resource.name}" is currently unavailable for booking.`);
    }

    const conflict = this.resourceBookings.find(
      (b) =>
        b.resource_id === payload.resource_id &&
        b.booking_date === payload.booking_date &&
        b.time_slot === payload.time_slot &&
        b.status === 'CONFIRMED'
    );
    if (conflict) {
      throw new Error(
        `Slot ${payload.time_slot} on ${payload.booking_date} is already booked for ${resource.name}.`
      );
    }

    const booking: ResourceBooking = {
      id: `bkg-${Date.now()}-${this.resourceBookings.length + 1}`,
      institution_id: payload.institution_id,
      resource_id: payload.resource_id,
      resource_name: resource.name,
      booked_by: payload.booked_by,
      booked_by_name: payload.booked_by_name,
      booking_date: payload.booking_date,
      time_slot: payload.time_slot,
      purpose: payload.purpose.trim(),
      status: 'CONFIRMED',
      created_at: new Date().toISOString(),
    };

    this.resourceBookings.unshift(booking);
    saveToStorage(STORAGE_KEYS.RESOURCE_BOOKINGS, this.resourceBookings);
    this.notify();
    return booking;
  }

  public cancelResourceBooking(bookingId: string): ResourceBooking | undefined {
    const booking = this.resourceBookings.find((b) => b.id === bookingId);
    if (!booking) return undefined;
    booking.status = 'CANCELLED';
    saveToStorage(STORAGE_KEYS.RESOURCE_BOOKINGS, this.resourceBookings);
    this.notify();
    return booking;
  }

  // --- RESET SYSTEM ---
  public resetToDemo(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
    this.institutions = [...DEMO_INSTITUTIONS];
    this.complaints = [...DEMO_COMPLAINTS];
    this.notifications = [...DEMO_NOTIFICATIONS];
    this.attendance = [...DEMO_ATTENDANCE];
    this.academics = [...DEMO_ACADEMICS];
    this.parentLinks = [...DEMO_PARENT_LINKS];
    this.parentRequests = [...DEMO_PARENT_REQUESTS];
    this.messMenus = [...DEMO_MESS_MENUS];
    this.messFeedback = [...DEMO_MESS_FEEDBACK];
    this.auditLogs = [...DEMO_AUDIT_LOGS];
    this.courses = [...DEMO_COURSES];
    this.sections = [...DEMO_SECTIONS];
    this.subjects = [...DEMO_SUBJECTS];
    this.students = [...DEMO_STUDENT_ROSTER];
    this.teachers = [...DEMO_TEACHERS];
    this.attendanceConfigs = [...DEMO_ATTENDANCE_CONFIGS];
    this.attendanceSubmissions = [...DEMO_ATTENDANCE_SUBMISSIONS];
    this.attendanceCorrections = [...DEMO_ATTENDANCE_CORRECTIONS];
    this.assignments = [...DEMO_ASSIGNMENTS];
    this.assignmentSubmissions = [...DEMO_ASSIGNMENT_SUBMISSIONS];
    this.studyMaterials = [...DEMO_STUDY_MATERIALS];
    this.examinations = [...DEMO_EXAMINATIONS];
    this.examResults = [...DEMO_EXAM_RESULTS];
    this.calendarEvents = [...DEMO_CALENDAR_EVENTS];
    this.announcements = [...DEMO_ANNOUNCEMENTS];
    this.timetables = [...DEMO_TIMETABLE];
    this.supportTickets = [...DEMO_SUPPORT_TICKETS];
    this.userFeedbacks = [...DEMO_USER_FEEDBACK];
    this.bugReports = [...DEMO_BUG_REPORTS];
    this.qrLocations = [...DEMO_QR_LOCATIONS];
    this.gatePasses = [...DEMO_GATE_PASSES];
    this.hostelRooms = DEMO_HOSTEL_ROOMS.map((r) => ({
      ...r,
      assigned_students: [...r.assigned_students],
      assets: r.assets.map((a) => ({ ...a })),
    }));
    this.visitorLogs = [...DEMO_VISITOR_LOGS];
    this.slaPolicies = [...DEMO_SLA_POLICIES];
    this.notificationPrefs = [...DEMO_NOTIFICATION_PREFS];
    this.externalAlertLogs = [...DEMO_EXTERNAL_ALERT_LOGS];
    this.campusNotices = DEMO_CAMPUS_NOTICES.map((n) => ({ ...n, read_receipts: [...n.read_receipts] }));
    this.lostFoundItems = DEMO_LOST_FOUND_ITEMS.map((i) => ({ ...i }));
    this.lostFoundClaims = [];
    this.mealSkips = DEMO_MEAL_SKIPS.map((s) => ({ ...s }));
    this.campusEvents = DEMO_CAMPUS_EVENTS.map((e) => ({ ...e }));
    this.eventRegistrations = DEMO_EVENT_REGISTRATIONS.map((r) => ({ ...r }));
    this.campusBroadcasts = DEMO_CAMPUS_BROADCASTS.map((b) => ({
      ...b,
      acknowledged_by: [...b.acknowledged_by],
      dismissed_by: [...b.dismissed_by],
    }));
    this.offlineQueue = [];
    this.feeDemands = DEMO_FEE_DEMANDS.map((f) => ({ ...f }));
    this.placementDrives = DEMO_PLACEMENT_DRIVES.map((d) => ({ ...d }));
    this.placementApplications = DEMO_PLACEMENT_APPLICATIONS.map((a) => ({ ...a }));
    this.canteenItems = DEMO_CANTEEN_ITEMS.map((i) => ({ ...i }));
    this.canteenOrders = DEMO_CANTEEN_ORDERS.map((o) => ({ ...o, items: o.items.map((it) => ({ ...it })) }));
    this.campusResources = DEMO_CAMPUS_RESOURCES.map((r) => ({ ...r }));
    this.resourceBookings = DEMO_RESOURCE_BOOKINGS.map((b) => ({ ...b }));
    this.simulatedOffline = false;
    this.notify();
  }
}

export const campusStore = new CampusStore();
export const store = campusStore;
