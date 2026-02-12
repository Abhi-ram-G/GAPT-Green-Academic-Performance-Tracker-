export enum UserRole {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
  STUDENT = 'STUDENT',
  HOD = 'HOD',
  DEAN = 'DEAN',
  ASSOC_PROF_I = 'ASSOC_PROF_I',
  ASSOC_PROF_II = 'ASSOC_PROF_II',
  ASSOC_PROF_III = 'ASSOC_PROF_III'
}

export enum UserStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum ThemeMode {
  LIGHT = 'LIGHT',
  DARK = 'DARK',
  SYSTEM = 'SYSTEM',
  CUSTOM = 'CUSTOM'
}

export interface UserTheme {
  mode: ThemeMode;
  primaryColor?: string;
}

export interface User {
  id: string;
  email: string;
  password?: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  department?: string;
  studyYear?: string;
  regNo?: string;
  staffId?: string;
  designation?: string;
  experience?: string;
  avatar?: string;
  theme?: UserTheme;
  passwordViewRequestStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface AcademicData {
  attendance: number;
  cgpa: number;
  sgpa: number;
  credits: number;
  greenPoints: number;
}

export enum Feature {
  USER_DIRECTORY = 'USER_DIRECTORY',
  ATTENDANCE_TRACKING = 'ATTENDANCE_TRACKING',
  MARK_ENTRY = 'MARK_ENTRY',
  LEAVE_MANAGEMENT = 'LEAVE_MANAGEMENT',
  ACADEMIC_ANALYTICS = 'ACADEMIC_ANALYTICS',
  GREEN_INSIGHTS = 'GREEN_INSIGHTS',
  STUDY_MATERIALS = 'STUDY_MATERIALS',
  IDENTITY_CREATION = 'IDENTITY_CREATION',
  PORTAL_INTERLINK = 'PORTAL_INTERLINK',
  WEBSITE_MANAGEMENT = 'WEBSITE_MANAGEMENT',
  BATCH_MANAGEMENT = 'BATCH_MANAGEMENT'
}

export enum AccessLevel {
  NO_ACCESS = 'NO_ACCESS',
  VIEW_ALL = 'VIEW_ALL',
  EDIT_STUDENTS = 'EDIT_STUDENTS',
  EDIT_STAFF = 'EDIT_STAFF',
  EDIT_HOD = 'EDIT_HOD',
  EDIT_STAFF_STUDENTS = 'EDIT_STAFF_STUDENTS',
  EDIT_HOD_STAFF = 'EDIT_HOD_STAFF',
  EDIT_HOD_STAFF_STUDENTS = 'EDIT_HOD_STAFF_STUDENTS',
  EDIT_ALL = 'EDIT_ALL'
}

export type PermissionMap = Record<string, AccessLevel>;

export interface Notification {
  id: string;
  userId?: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: string;
}

export interface SiteSettings {
  name: string;
  description: string;
  adminEmail: string;
  themeColor: string;
  institution: string;
}

export enum BatchStatus {
  OPEN = 'OPEN',
  FROZEN = 'FROZEN',
  BLOCKED = 'BLOCKED'
}

export interface MarkBatch {
  id: string;
  name: string;
  academicYear: string;
  status: BatchStatus;
  subjects: string[];
  createdAt: string;
}

export interface MarkRecord {
  id: string;
  batchId: string;
  studentId: string;
  subject: string;
  marks: number;
  maxMarks: number;
  updatedAt: string;
  updatedBy: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string;
  isPresent: boolean;
  markedBy: string;
}

export enum BatchCurriculumStatus {
  EDITABLE = 'EDITABLE',
  FROZEN = 'FROZEN'
}

export interface EditRequest {
  id: string;
  hodId: string;
  hodName: string;
  deptId: string;
  deptName: string;
  batchId: string;
  batchName: string;
  timestamp: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: number;
  lessonsCount: number;
  materials: string[];
  lessonNames?: string[];
  assignedStaffIds: string[];
}

export interface Course {
  id: string;
  name: string;
  degree: string;
  domain: string;
  batchType: 'UG' | 'PG';
  subjects: Subject[];
}

export interface AcademicBatch {
  id: string;
  name: string;
  startYear: number;
  endYear: number;
  batchType: 'UG' | 'PG';
  departmentIds: string[];
}

export enum PortalConnectionStatus {
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  PENDING = 'PENDING'
}

export enum PortalPermission {
  READ_ONLY = 'READ_ONLY',
  READ_WRITE = 'READ_WRITE'
}

export interface PortalConnection {
  id: string;
  name: string;
  url: string;
  handshakeId: string;
  status: PortalConnectionStatus;
  permission: PortalPermission;
  lastSync?: string;
}

export enum LeaveType {
  MEDICAL = 'MEDICAL',
  PERSONAL = 'PERSONAL',
  ACADEMIC = 'ACADEMIC'
}

export enum LeaveStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentYear: string;
  studentDegree: string;
  mentorId: string;
  type: LeaveType;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  reason: string;
  status: LeaveStatus;
  createdAt: string;
}