// CampusSaathi Domain Types

export type UserRole =
  | 'platform_admin'
  | 'institution_admin'
  | 'student'
  | 'parent'
  | 'teacher'
  | 'warden'
  | 'mess_manager'
  | 'CANTEEN_MANAGER'
  | 'maintenance'
  | 'staff';

export type InstitutionStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'SUSPENDED' | 'REJECTED';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'AWAITING_VERIFICATION'
  | 'RESOLVED'
  | 'REOPENED'
  | 'REJECTED'
  | 'CANCELLED';

export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export type MealType = 'BREAKFAST' | 'LUNCH' | 'SNACKS' | 'DINNER';

export type LinkStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVOKED';

export interface InstitutionThemeConfig {
  primary_color?: string;
  secondary_color?: string;
  accent_color?: string;
  card_style?: 'glass_light' | 'glass_dark' | 'solid';
  custom_tagline?: string;
  glass_opacity?: number;
}

export interface Institution {
  id: string;
  code: string;
  name: string;
  type: string;
  official_email: string;
  phone?: string;
  state: string;
  city: string;
  campus_count?: number;
  website?: string;
  description?: string;
  status: InstitutionStatus;
  verification_enabled?: boolean;
  logo_url?: string;
  background_images?: string[];
  hero_tagline?: string;
  theme_config?: InstitutionThemeConfig;
  created_at: string;
  updated_at?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  phone?: string;
  role: UserRole;
  institution_id?: string;
  institution_name?: string;
  department_name?: string;
  roll_number?: string;
  student_id?: string;
  is_active: boolean;
  created_at: string;
}

export interface Student {
  id: string;
  user_id: string;
  institution_id: string;
  full_name: string;
  email: string;
  phone?: string;
  enrollment_no: string;
  roll_no: string;
  current_semester: number;
  batch_year: number;
  department_name: string;
  course_name: string;
  is_hostel_resident?: boolean;
  hostel_name?: string;
  hostel_block?: string;
  room_number?: string;
  parent_link_pin?: string;
  is_active?: boolean;
  overall_attendance: number;
}

export type StudentRecord = Student;

export interface ParentLinkRequest {
  id: string;
  parent_user_id: string;
  parent_name: string;
  parent_email: string;
  institution_id: string;
  student_enrollment_no: string;
  student_name: string;
  verification_pin: string;
  relationship_type: 'FATHER' | 'MOTHER' | 'GUARDIAN';
  status: LinkStatus;
  created_at: string;
}

export interface ParentStudentLink {
  id: string;
  parent_user_id: string;
  student_id: string;
  student: Student;
  institution_id: string;
  relationship_type: 'FATHER' | 'MOTHER' | 'GUARDIAN';
  status: LinkStatus;
  verified_at?: string;
  created_at: string;
}

export interface Complaint {
  id: string;
  reference_no: string;
  institution_id: string;
  campus_name?: string;
  student_id: string;
  student_name: string;
  student_roll: string;
  category: string;
  title: string;
  description: string;
  building: string;
  block?: string;
  floor?: string;
  room_number?: string;
  suggested_priority: PriorityLevel;
  official_priority: PriorityLevel;
  status: ComplaintStatus;
  problem_photo_url?: string;
  resolution_photo_url?: string;
  assigned_to_staff_id?: string;
  assigned_staff_name?: string;
  verified_by_warden_id?: string;
  verified_warden_name?: string;
  resolution_notes?: string;
  is_duplicate_of?: string;
  resolved_at?: string;
  sla_due_at?: string;
  escalation_level?: EscalationLevel;
  escalated_at?: string;
  created_at: string;
  updated_at: string;
  status_history: ComplaintStatusEntry[];
}

export interface ComplaintStatusEntry {
  id: string;
  complaint_id: string;
  previous_status?: ComplaintStatus;
  new_status: ComplaintStatus;
  changed_by_name: string;
  comment?: string;
  resolution_photo_url?: string;
  timestamp: string;
}

export interface AttendanceRecord {
  id: string;
  institution_id: string;
  session_id?: string;
  student_id: string;
  student_name: string;
  roll_no: string;
  course_name?: string;
  semester?: number;
  section?: string;
  subject_name: string;
  session_date: string;
  status: AttendanceStatus;
  topic?: string;
  recorded_by_name: string;
  submission_id?: string;
}

// Academic Hierarchy & Structure
export interface AcademicYear {
  id: string;
  institution_id: string;
  name: string; // e.g. "2025-2026"
  start_date: string;
  end_date: string;
  is_current: boolean;
}

export interface Course {
  id: string;
  institution_id: string;
  name: string; // e.g. "B.Tech Computer Science & Engineering"
  code: string; // e.g. "BTECH-CSE"
  degree_level: 'Undergraduate' | 'Postgraduate' | 'Diploma' | 'Doctoral';
  total_semesters: number;
  department_name: string;
}

export interface Semester {
  id: string;
  institution_id: string;
  course_id: string;
  course_name: string;
  semester_number: number;
  academic_year: string;
}

export interface Section {
  id: string;
  institution_id: string;
  course_name: string;
  semester: number;
  name: string; // e.g. "Section A", "Section B"
  room_number?: string;
}

export interface Subject {
  id: string;
  institution_id: string;
  course_id: string;
  course_name: string;
  semester: number;
  name: string;
  code: string;
  credits: number;
  teacher_id?: string;
  teacher_name?: string;
}

export interface Teacher {
  id: string;
  user_id: string;
  institution_id: string;
  full_name: string;
  email: string;
  phone?: string;
  employee_id: string;
  department: string;
  designation: string;
  assigned_subjects: string[];
  assigned_classes: string[];
  joined_date: string;
}

export type FacultyRecord = Teacher;
export type TeacherRecord = Teacher;

// Complete Attendance Workflow Models (15-Day / Monthly)
export interface AttendanceConfig {
  id: string;
  institution_id: string;
  frequency: '15_DAY' | 'MONTHLY';
  approval_required: boolean;
  current_period_name: string;
  period_start_date: string;
  period_end_date: string;
  submission_deadline: string;
  late_submission_policy: string;
  minimum_percentage?: number;
  auto_lock_days?: number;
}

export interface AttendanceSession {
  id: string;
  institution_id: string;
  subject_id: string;
  subject_name: string;
  course_name: string;
  semester: number;
  section: string;
  teacher_id: string;
  teacher_name: string;
  session_date: string;
  topic: string;
  status: 'CONDUCTED' | 'CANCELLED';
  created_at: string;
}

export interface AttendanceSubmission {
  id: string;
  institution_id: string;
  period_name: string;
  frequency: '15_DAY' | 'MONTHLY';
  subject_name: string;
  course_name: string;
  semester: number;
  section: string;
  teacher_id: string;
  teacher_name: string;
  total_conducted: number;
  total_records: number;
  present_count: number;
  absent_count: number;
  late_count: number;
  excused_count: number;
  average_attendance_pct: number;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  submission_date: string;
  reviewed_by?: string;
  reviewed_at?: string;
  rejection_reason?: string;
  records_count: number;
}

export interface AttendanceCorrectionRequest {
  id: string;
  institution_id: string;
  attendance_record_id: string;
  student_id: string;
  student_name: string;
  roll_no: string;
  subject_name: string;
  session_date: string;
  original_status: AttendanceStatus;
  proposed_status: AttendanceStatus;
  reason: string;
  requested_by_name: string;
  requested_by_role: UserRole;
  requested_at: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewed_by?: string;
  reviewed_at?: string;
  review_notes?: string;
}

// Assignments & Submissions
export interface Assignment {
  id: string;
  institution_id: string;
  course_name: string;
  semester: number;
  section?: string;
  subject_name: string;
  title: string;
  description: string;
  due_date: string;
  max_marks: number;
  created_by_name: string;
  attachment_name?: string;
  created_at: string;
}

export interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  institution_id: string;
  student_id: string;
  student_name: string;
  student_roll: string;
  submission_text: string;
  attachment_name?: string;
  submitted_at: string;
  status: 'SUBMITTED' | 'GRADED' | 'LATE';
  marks?: number;
  feedback?: string;
  graded_by?: string;
  graded_at?: string;
}

// Study Materials & Academic Resources
export interface StudyMaterial {
  id: string;
  institution_id: string;
  course_name: string;
  semester: number;
  subject_name: string;
  title: string;
  description: string;
  file_type: 'PDF' | 'PPT' | 'DOC' | 'NOTES';
  file_url?: string;
  file_size: string;
  uploaded_by_name: string;
  uploaded_at: string;
  download_count: number;
}

// Examination & Results Management
export interface Examination {
  id: string;
  institution_id: string;
  name: string;
  academic_year: string;
  course_name: string;
  semester: number;
  subject_name: string;
  exam_date: string;
  start_time: string;
  end_time: string;
  venue: string;
  max_marks: number;
  status: 'SCHEDULED' | 'COMPLETED' | 'RESULTS_PUBLISHED';
}

export interface ExamResult {
  id: string;
  institution_id: string;
  exam_id: string;
  exam_name: string;
  student_id: string;
  student_name: string;
  student_roll: string;
  subject_name: string;
  marks_obtained: number;
  max_marks: number;
  percentage: number;
  grade: string;
  is_published: boolean;
  remarks?: string;
  published_at?: string;
}

// Academic Calendar Events
export interface AcademicCalendarEvent {
  id: string;
  institution_id: string;
  title: string;
  event_type: 'SEMESTER_START' | 'SEMESTER_END' | 'EXAM' | 'HOLIDAY' | 'SUBMISSION_DEADLINE' | 'COLLEGE_EVENT';
  start_date: string;
  end_date: string;
  description: string;
}

export interface AcademicRecord {
  id: string;
  institution_id: string;
  student_id: string;
  student_name: string;
  subject_name: string;
  assessment_title: string;
  max_marks: number;
  marks_obtained: number;
  percentage: number;
  grade: string;
  feedback?: string;
  assessment_date: string;
}

export interface TimetableSlot {
  id: string;
  institution_id: string;
  course_name: string;
  semester: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
  subject_name: string;
  room_no: string;
  teacher_name: string;
}

export interface Announcement {
  id: string;
  institution_id: string;
  title: string;
  content: string;
  audience: 'ALL' | 'STUDENTS' | 'PARENTS' | 'TEACHERS' | 'STAFF' | 'WARDENS';
  priority: 'NORMAL' | 'URGENT';
  course_name?: string;
  semester?: number;
  attachment_name?: string;
  author_name: string;
  published_at: string;
  expires_at?: string;
}

export interface MessMenu {
  id: string;
  institution_id: string;
  day_of_week: string;
  meal_type: MealType;
  menu_items: string;
  dietary_notes?: string;
  is_active: boolean;
}

export interface MessFeedback {
  id: string;
  institution_id: string;
  student_id: string;
  student_name: string;
  meal_type: MealType;
  rating: number; // 1-5
  category: 'TASTE' | 'HYGIENE' | 'TEMPERATURE' | 'SHORTAGE' | 'OTHER';
  comments: string;
  photo_url?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  recipient_user_id: string;
  institution_id?: string;
  type: 'COMPLAINT_UPDATE' | 'ASSIGNMENT' | 'ATTENDANCE_WARNING' | 'ANNOUNCEMENT' | 'LINK_REQUEST' | 'SYSTEM';
  title: string;
  message: string;
  related_id?: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  institution_id?: string;
  actor_name: string;
  actor_role: UserRole;
  action: string;
  resource_type: string;
  details: string;
  timestamp: string;
}

export interface RoleInvitation {
  id: string;
  institution_id: string;
  code: string;
  intended_role: UserRole;
  department?: string;
  expires_at: string;
  usage_limit: number;
  usage_count: number;
  is_active: boolean;
  created_by: string;
}

export interface RoleRegistrationPayload {
  role: UserRole;
  full_name: string;
  email: string;
  password?: string;
  institution_id: string;
  verification_code?: string;
  department?: string;
  designation?: string;
  roll_no?: string;
  enrollment_no?: string;
  semester?: number;
  course_name?: string;
  employee_id?: string;
  hostel_assignment?: string;
  service_area?: string;
  student_reference?: string;
  relationship_type?: 'FATHER' | 'MOTHER' | 'GUARDIAN';
}

// ============================================================
// Support, Feedback, Bug Reporting & Compliance Types
// ============================================================

export type SupportTicketStatus =
  | 'Open'
  | 'Submitted'
  | 'Under Review'
  | 'In Progress'
  | 'Awaiting User Response'
  | 'Resolved'
  | 'Closed';

export type SupportCategory =
  | 'GENERAL'
  | 'General Inquiries'
  | 'Attendance Issues'
  | 'Account & Login'
  | 'Marks & Results'
  | 'College Registration'
  | 'Hostel & Mess'
  | 'LOGIN_ACCESS'
  | 'ACADEMIC_PORTAL'
  | 'ATTENDANCE_QUERY'
  | 'GRIEVANCE_HELP'
  | 'INSTITUTION_ONBOARDING'
  | 'OTHER';

export interface SupportTicket {
  id: string; // e.g. CS-SUP-2026-1001
  institution_id?: string;
  user_id?: string;
  name: string;
  full_name?: string;
  email: string;
  phone?: string;
  college_name?: string;
  category: SupportCategory;
  subject: string;
  message: string;
  description?: string;
  attachment_url?: string;
  attachment_name?: string;
  status: SupportTicketStatus;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | string;
  created_at: string;
  updated_at?: string;
  admin_notes?: string;
  admin_reply?: string;
  replied_by?: string;
}

export type FeedbackCategory =
  | 'UI_UX'
  | 'User Experience (UI/UX)'
  | 'Feature Suggestion'
  | 'Performance & Speed'
  | 'Attendance System'
  | 'Role Portals'
  | 'General Praise / Other'
  | 'PERFORMANCE'
  | 'ACADEMICS'
  | 'ATTENDANCE'
  | 'HOSTEL_MESS'
  | 'FEATURE_REQUEST'
  | 'OTHER';

export interface UserFeedback {
  id: string; // e.g. CS-FDB-2026-2001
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
  rating: number; // 1-5
  screenshot_url?: string;
  created_at: string;
}

export type BugSeverity =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'CRITICAL'
  | 'Low (Cosmetic)'
  | 'Medium (Partial function blocked)'
  | 'High (Core feature unusable)'
  | 'Critical (Security / Data integrity)';

export type BugCategory =
  | 'LOGIN_AUTH'
  | 'Visual / Styling Glitch'
  | 'Attendance Calculation Error'
  | 'Form Submission Failure'
  | 'Authentication / Session Issue'
  | 'Role Permission Discrepancy'
  | 'Performance / Slow Loading'
  | 'Other Technical Issue'
  | 'ATTENDANCE'
  | 'DASHBOARD'
  | 'FORMS'
  | 'NAVIGATION'
  | 'THEME_DISPLAY'
  | 'OTHER';

export interface BugReport {
  id: string; // e.g. CS-BUG-2026-3001
  institution_id?: string;
  reporter_name: string;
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
  severity: BugSeverity;
  affected_page?: string;
  browser_device_info?: string;
  browser_info?: string;
  attachment_url?: string;
  attachment_name?: string;
  status: SupportTicketStatus | 'Investigating';
  created_at: string;
  updated_at?: string;
  admin_notes?: string;
}

export interface CookieConsentPreferences {
  necessary: boolean; // Always true
  essential?: boolean; // Alias for necessary
  analytics: boolean;
  functional: boolean;
  timestamp: string;
}

// Section 1: AI & Smart Automation Types
export type ImageVerificationStatus =
  | 'Likely Resolved'
  | 'Needs Manual Check'
  | 'Mismatch Detected';

export interface ImageVerificationResult {
  status: ImageVerificationStatus;
  confidence: number; // 0-100
  reason: string;
  mode: 'ai' | 'heuristic';
  checked_at: string;
}

export type VoiceLanguage = 'en-IN' | 'hi-IN' | 'pa-IN';

export interface ParsedVoiceComplaint {
  transcript: string;
  language: VoiceLanguage;
  title: string;
  description: string;
  suggestedCategory: string;
  suggestedPriority: PriorityLevel;
  suggestedBuilding?: string;
  suggestedBlock?: string;
  suggestedFloor?: string;
  suggestedRoomNumber?: string;
  reason: string;
}

export interface PredictiveMaintenanceAlert {
  id: string;
  institution_id: string;
  building: string;
  block?: string;
  floor?: string;
  category: string;
  incident_count: number;
  window_days: number;
  severity: 'HIGH' | 'CRITICAL';
  recommendation: string;
  recent_complaint_refs: string[];
  latest_incident_at: string;
}

export interface CampusAssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  mode?: 'ai' | 'local';
}

// Section 2: Hostel & Campus Operations Types
export type QrAssetType =
  | 'HOSTEL_ROOM'
  | 'WASHROOM'
  | 'LAB'
  | 'WATER_COOLER'
  | 'CLASSROOM'
  | 'COMMON_AREA';

export interface QrLocationTag {
  id: string;
  code: string;
  institution_id: string;
  building: string;
  block: string;
  floor: string;
  room_or_zone: string;
  asset_type: QrAssetType;
  suggested_category: string;
  label: string;
  created_at: string;
}

export type GatePassStatus =
  | 'REQUESTED'
  | 'PARENT_APPROVED'
  | 'WARDEN_APPROVED'
  | 'CHECKED_OUT'
  | 'CHECKED_IN'
  | 'REJECTED';

export type GatePassType = 'DAY_OUTING' | 'NIGHT_OUT' | 'HOME_VISIT' | 'MEDICAL';

export type GatePassApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type GatePassGateStatus =
  | 'NOT_ISSUED'
  | 'ACTIVE'
  | 'CHECKED_OUT'
  | 'CHECKED_IN'
  | 'OVERDUE';

export interface GatePassRequest {
  id: string;
  pass_code: string;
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
  status: GatePassStatus;
  parent_status?: GatePassApprovalStatus;
  warden_status?: GatePassApprovalStatus;
  gate_status?: GatePassGateStatus;
  attendance_flag?: string;
  disciplinary_flag?: string;
  parent_remarks?: string;
  parent_approved_by?: string;
  parent_approved_at?: string;
  warden_remarks?: string;
  warden_approved_by?: string;
  warden_approved_at?: string;
  checked_out_at?: string;
  checked_out_by?: string;
  checked_in_at?: string;
  checked_in_by?: string;
  is_late_return?: boolean;
  created_at: string;
  updated_at: string;
}

export type RoomAssetCondition = 'GOOD' | 'NEEDS_REPAIR' | 'DAMAGED';

export interface RoomAssetItem {
  id: string;
  name: string;
  condition: RoomAssetCondition;
  linked_complaint_id?: string;
  last_inspected_at?: string;
}

export interface HostelRoom {
  id: string;
  institution_id: string;
  hostel_name: string;
  block: string;
  floor: string;
  room_number: string;
  capacity: number;
  occupied_beds: number;
  assigned_students: Array<{
    student_id: string;
    full_name: string;
    roll_no: string;
  }>;
  assets: RoomAssetItem[];
}

export type VisitorLogStatus =
  | 'PRE_APPROVED'
  | 'PENDING_APPROVAL'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'REJECTED';

export interface VisitorLog {
  id: string;
  badge_code: string;
  entry_code?: string;
  institution_id: string;
  visitor_name: string;
  phone: string;
  organization?: string;
  id_type: 'Aadhaar' | 'Driving License' | 'PAN' | 'College/Corp ID' | 'Passport';
  id_last4?: string;
  purpose: string;
  host_name: string;
  host_role_or_dept?: string;
  vehicle_number?: string;
  photo_url?: string;
  expected_date?: string;
  valid_until: string;
  status: VisitorLogStatus;
  checked_in_at: string;
  checked_in_by: string;
  checked_out_at?: string;
  checked_out_by?: string;
  approved_by?: string;
  rejection_reason?: string;
  created_at?: string;
}

// Section 3: Communication & Engagement Types
export type EscalationLevel = 'WARDEN' | 'CHIEF_WARDEN' | 'INSTITUTION_ADMIN';

export interface SlaPolicy {
  institution_id: string;
  URGENT: number; // hours (default 4)
  HIGH: number;   // hours (default 12)
  MEDIUM: number; // hours (default 24)
  LOW: number;    // hours (default 48)
}

export type AlertChannelType = 'WHATSAPP' | 'TELEGRAM';

export type AlertEventType =
  | 'COMPLAINT_ASSIGNED'
  | 'RESOLUTION_PROOF_READY'
  | 'GATE_PASS_APPROVAL'
  | 'LOW_ATTENDANCE_WARNING'
  | 'SLA_ESCALATION'
  | 'EMERGENCY_SOS';

export interface NotificationChannelPreference {
  user_id: string;
  institution_id: string;
  user_name: string;
  role: UserRole;
  whatsapp_phone?: string;
  telegram_chat_id?: string;
  in_app_enabled?: boolean;
  web_push_enabled?: boolean;
  whatsapp_enabled: boolean;
  telegram_enabled: boolean;
  events: Record<AlertEventType, boolean>;
  updated_at: string;
}

export type NotificationPreference = NotificationChannelPreference;

export interface ExternalAlertLog {
  id: string;
  institution_id: string;
  recipient_user_id: string;
  recipient_name: string;
  channel: AlertChannelType;
  destination: string;
  event_type: AlertEventType;
  message_text: string;
  delivery_mode: 'LIVE_WEBHOOK' | 'DEMO_OUTBOX';
  status: 'SENT' | 'QUEUED' | 'FAILED';
  created_at: string;
}

export type CampusNoticeAudience =
  | 'ALL'
  | 'STUDENTS'
  | 'HOSTEL_RESIDENTS'
  | 'FACULTY'
  | 'PARENTS';

export type CampusNoticePriority = 'GENERAL' | 'EXAM' | 'HOSTEL' | 'EVENT' | 'URGENT';

export interface NoticeReadReceipt {
  user_id: string;
  user_name: string;
  role: UserRole;
  read_at: string;
}

export interface CampusNotice {
  id: string;
  institution_id: string;
  title: string;
  content: string;
  author_name: string;
  author_role: UserRole;
  target_audience: CampusNoticeAudience;
  priority: CampusNoticePriority;
  attachment_url?: string;
  attachment_label?: string;
  target_recipient_count: number;
  read_receipts: NoticeReadReceipt[];
  created_at: string;
}

export type LostFoundKind = 'LOST' | 'FOUND';
export type LostFoundStatus = 'OPEN' | 'CLAIM_PENDING' | 'VERIFIED_HANDOVER';

export interface LostFoundItem {
  id: string;
  institution_id: string;
  kind: LostFoundKind;
  title: string;
  category: 'Electronics' | 'ID / Documents' | 'ID & Cards' | 'Keys & Wallet' | 'Books & Bags' | 'Other';
  description: string;
  tags?: string[];
  last_seen_zone: string;
  occurred_at: string;
  photo_url?: string;
  verification_question: string;
  posted_by_user_id: string;
  posted_by_name: string;
  status: LostFoundStatus;
  claimer_user_id?: string;
  claimer_name?: string;
  claimer_answer?: string;
  claimed_at?: string;
  verified_by_name?: string;
  handover_at?: string;
  created_at: string;
}

export interface LostFoundClaim {
  id: string;
  institution_id: string;
  item_id: string;
  claimant_id: string;
  claimant_name: string;
  proof_answer: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

// Section 4: Student Daily Utility & Engagement Types
export interface MealSkipRecord {
  id: string;
  institution_id: string;
  student_id: string;
  student_name: string;
  student_roll: string;
  meal_date: string; // YYYY-MM-DD
  meal_type: MealType;
  rebate_amount: number; // INR
  bypass_cutoff_used?: boolean;
  created_at: string;
}

export interface CampusEvent {
  id: string;
  institution_id: string;
  title: string;
  club_name: string;
  category: 'Hackathon' | 'Workshop' | 'Cultural' | 'Sports' | 'Fest' | 'Seminar' | 'Club Meet';
  description: string;
  event_date: string;
  venue: string;
  capacity: number;
  registration_deadline: string;
  organizer_name: string;
  banner_url?: string;
  created_at: string;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  institution_id: string;
  student_id: string;
  student_name: string;
  student_roll: string;
  qr_pass_code: string;
  ticket_code?: string;
  status: 'REGISTERED' | 'CHECKED_IN' | 'ATTENDED' | 'CANCELLED';
  certificate_id?: string;
  checked_in_at?: string;
  registered_at: string;
}

// Section 5: Urgent Campus Broadcast & Emergency Alert Banner
export type BroadcastSeverity = 'INFO' | 'ADVISORY' | 'URGENT' | 'EMERGENCY';

export interface CampusBroadcast {
  id: string;
  institution_id: string;
  title: string;
  message: string;
  severity: BroadcastSeverity;
  target_roles: UserRole[] | 'ALL';
  target_hostel_block?: string;
  sender_name: string;
  sender_role: UserRole;
  acknowledged_by: string[];
  dismissed_by: string[];
  created_at: string;
}

// Section 6: Technical, Analytics & Admin Upgrades Types
export type OfflineActionType =
  | 'SUBMIT_COMPLAINT'
  | 'ATTENDANCE_BATCH'
  | 'UPDATE_WORK_ORDER'
  | 'OTHER';

export interface OfflineQueuedAction {
  id: string;
  institution_id: string;
  action_type: OfflineActionType;
  summary: string;
  payload: Record<string, unknown>;
  status: 'QUEUED' | 'SYNCED' | 'FAILED';
  created_at: string;
  synced_at?: string;
}

export interface TechnicianMetric {
  staff_id: string;
  staff_name: string;
  assigned_count: number;
  resolved_count: number;
  active_load: number;
  avg_resolution_hours: number;
  first_pass_approval_rate: number;
}

export interface SlaCategoryBreakdown {
  category: string;
  on_time: number;
  breached: number;
  total: number;
  compliance_rate: number;
}

export interface ComplianceReportMeta {
  report_id: string;
  institution_id: string;
  institution_name: string;
  report_type: 'GRIEVANCE_SLA' | 'ATTENDANCE_ALERTS' | 'AUDIT_SNAPSHOT';
  generated_by: string;
  generated_at: string;
  record_count: number;
  format: 'CSV' | 'JSON';
}

export interface BiometricImportRow {
  row_number: number;
  student_roll_no: string;
  date: string;
  session_label: string;
  status: AttendanceStatus;
  valid: boolean;
  error?: string;
  is_duplicate?: boolean;
  student_name?: string;
}

// Section 7: Fees Payment Gateway & Placement Portal Types
export type FeeCategory = 'TUITION' | 'HOSTEL' | 'EXAM';
export type FeeStatus = 'PENDING' | 'PAID';
export type FeePaymentMethod = 'UPI' | 'CARD' | 'NET_BANKING';

export interface FeeDemand {
  id: string;
  institution_id: string;
  student_id: string;
  student_name: string;
  student_roll: string;
  category: FeeCategory;
  title: string;
  amount: number;
  due_date: string; // YYYY-MM-DD
  late_fee_per_day: number;
  status: FeeStatus;
  paid_amount?: number;
  late_fee_paid?: number;
  payment_method?: FeePaymentMethod;
  transaction_id?: string;
  receipt_no?: string;
  paid_at?: string;
  created_at: string;
}

export type PlacementDriveType = 'FULL_TIME' | 'INTERNSHIP';
export type PlacementDriveStatus = 'OPEN' | 'CLOSED';
export type PlacementApplicationStatus =
  | 'APPLIED'
  | 'APTITUDE'
  | 'TECHNICAL'
  | 'HR'
  | 'SHORTLISTED'
  | 'SELECTED'
  | 'REJECTED';

export interface PlacementDrive {
  id: string;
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
  status?: PlacementDriveStatus;
  description: string;
  posted_by: string;
  created_at: string;
}

export interface PlacementApplication {
  id: string;
  drive_id: string;
  institution_id: string;
  student_id: string;
  student_name: string;
  student_roll: string;
  student_cgpa: number;
  department?: string;
  backlogs?: number;
  resume_url?: string;
  note?: string;
  status: PlacementApplicationStatus;
  applied_at: string;
  updated_at: string;
}

// Smart Canteen Management Module Types
export type CanteenCategory = 'Snacks' | 'Beverages' | 'Meals' | 'Combos';
export type CanteenOrderStatus = 'PLACED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';

export interface CanteenItem {
  id: string;
  institution_id: string;
  name: string;
  category: CanteenCategory;
  price: number;
  prep_time_mins: number;
  is_veg: boolean;
  is_available: boolean;
  image_url?: string;
  created_at: string;
}

export interface CanteenOrderItem {
  id: string;
  order_id: string;
  item_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
}

export interface CanteenOrder {
  id: string;
  institution_id: string;
  user_id: string;
  customer_name: string;
  token_number: string;
  status: CanteenOrderStatus;
  total_amount: number;
  payment_status: 'PAID';
  special_instructions?: string;
  items: CanteenOrderItem[];
  created_at: string;
  updated_at?: string;
}

// Lab & Sports/Facility Slot Booking Module Types
export type CampusResourceType = 'LAB' | 'HALL' | 'SPORTS' | 'EQUIPMENT';
export type ResourceBookingStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface CampusResource {
  id: string;
  institution_id: string;
  name: string;
  resource_type: CampusResourceType;
  location: string;
  capacity_or_qty: number;
  is_active: boolean;
  created_at: string;
}

export interface ResourceBooking {
  id: string;
  institution_id: string;
  resource_id: string;
  resource_name: string;
  booked_by: string;
  booked_by_name: string;
  booking_date: string; // YYYY-MM-DD
  time_slot: string;
  purpose: string;
  status: ResourceBookingStatus;
  created_at: string;
}
