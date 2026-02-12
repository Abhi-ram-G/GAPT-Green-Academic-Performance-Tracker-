import { User, UserRole, UserStatus, AcademicData, PortalConnection, LeaveRequest, Feature, Notification, SiteSettings, MarkBatch, MarkRecord, BatchStatus, AttendanceRecord, BatchCurriculumStatus, EditRequest, Course, AcademicBatch, Subject, AccessLevel, PermissionMap } from './types';
import { ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from './constants';

const INITIAL_USERS: User[] = [
  {
    id: 'admin-1',
    email: ADMIN_EMAIL,
    password: DEFAULT_ADMIN_PASSWORD,
    name: 'Chief Administrator',
    role: UserRole.ADMIN,
    status: UserStatus.APPROVED,
    createdAt: new Date().toISOString()
  },
  {
    id: 'hod-ai',
    email: 'hod.ai@bitsathy.ac.in',
    password: 'password',
    name: 'Dr. Sarah Mitchell',
    role: UserRole.HOD,
    status: UserStatus.APPROVED,
    department: 'Artificial Intelligence & Data Science (B.Tech)',
    createdAt: new Date().toISOString(),
    designation: 'Head of Department',
    experience: '15'
  },
  {
    id: 'staff-1',
    email: 'j.smith.stf.ad@bitsathy.ac.in',
    password: 'password',
    name: 'Prof. James Smith',
    role: UserRole.STAFF,
    status: UserStatus.APPROVED,
    department: 'Artificial Intelligence & Data Science (B.Tech)',
    designation: 'Assistant Professor',
    experience: '8',
    createdAt: new Date().toISOString()
  },
  {
    id: 'std-1',
    email: 'alex.std.ad@bitsathy.ac.in',
    password: 'password',
    name: 'Alex Rivera',
    role: UserRole.STUDENT,
    status: UserStatus.APPROVED,
    regNo: 'BIT23AD001',
    department: 'Artificial Intelligence & Data Science (B.Tech)',
    studyYear: '2nd Year',
    createdAt: new Date().toISOString()
  },
  {
    id: 'std-2',
    email: 'maya.std.ad@bitsathy.ac.in',
    password: 'password',
    name: 'Maya Sharma',
    role: UserRole.STUDENT,
    status: UserStatus.APPROVED,
    regNo: 'BIT24AD012',
    department: 'Artificial Intelligence & Data Science (B.Tech)',
    studyYear: '1st Year',
    createdAt: new Date().toISOString()
  }
];

const INITIAL_COURSES: Course[] = [
  {
    id: 'c1', name: 'Artificial Intelligence & Data Science', degree: 'B.Tech', domain: 'CSE Cluster', batchType: 'UG',
    subjects: [
      { id: 's1', code: 'AD23101', name: 'Neural Networks', credits: 4, semester: 1, lessonsCount: 5, materials: ['Lecture_01.pdf', 'Lecture_02.pdf'], assignedStaffIds: ['staff-1'] },
      { id: 's2', code: 'AD23102', name: 'Data Structures', credits: 3, semester: 1, lessonsCount: 3, materials: ['Stacks.pdf', '', 'Queues.pdf'], assignedStaffIds: ['staff-1'] }
    ]
  },
  {
    id: 'c2', name: 'Computer Science & Engineering', degree: 'B.E', domain: 'CSE Cluster', batchType: 'UG',
    subjects: [
      { id: 'cs1', code: 'CS22101', name: 'Operating Systems', credits: 4, semester: 3, lessonsCount: 5, materials: [], assignedStaffIds: [] }
    ]
  }
];

const INITIAL_BATCHES: AcademicBatch[] = [
  {
    id: 'b1',
    name: '2023 - 2027 Cohort',
    startYear: 2023,
    endYear: 2027,
    batchType: 'UG',
    departmentIds: ['c1', 'c2']
  },
  {
    id: 'b2',
    name: '2024 - 2028 Cohort',
    startYear: 2024,
    endYear: 2028,
    batchType: 'UG',
    departmentIds: ['c1']
  }
];

const DEFAULT_SETTINGS: SiteSettings = {
  name: 'GAPT',
  description: 'Green Academic Performance Tracker',
  adminEmail: ADMIN_EMAIL,
  themeColor: '#5d58ff',
  institution: 'Bannari Amman Institute of Technology'
};

const DEFAULT_PERMISSIONS: Record<UserRole, PermissionMap> = {
  [UserRole.ADMIN]: Object.values(Feature).reduce((acc, f) => ({ ...acc, [f]: AccessLevel.EDIT_ALL }), {}),
  [UserRole.DEAN]: {
    [Feature.USER_DIRECTORY]: AccessLevel.EDIT_HOD_STAFF_STUDENTS,
    [Feature.ATTENDANCE_TRACKING]: AccessLevel.VIEW_ALL,
    [Feature.MARK_ENTRY]: AccessLevel.VIEW_ALL,
    [Feature.LEAVE_MANAGEMENT]: AccessLevel.EDIT_ALL,
    [Feature.STUDY_MATERIALS]: AccessLevel.VIEW_ALL
  },
  [UserRole.HOD]: {
    [Feature.USER_DIRECTORY]: AccessLevel.EDIT_STAFF_STUDENTS,
    [Feature.ATTENDANCE_TRACKING]: AccessLevel.EDIT_ALL,
    [Feature.MARK_ENTRY]: AccessLevel.EDIT_ALL,
    [Feature.LEAVE_MANAGEMENT]: AccessLevel.EDIT_ALL,
    [Feature.STUDY_MATERIALS]: AccessLevel.EDIT_ALL
  },
  [UserRole.STAFF]: {
    [Feature.USER_DIRECTORY]: AccessLevel.EDIT_STUDENTS,
    [Feature.ATTENDANCE_TRACKING]: AccessLevel.EDIT_ALL,
    [Feature.MARK_ENTRY]: AccessLevel.EDIT_ALL,
    [Feature.LEAVE_MANAGEMENT]: AccessLevel.EDIT_ALL,
    [Feature.STUDY_MATERIALS]: AccessLevel.EDIT_ALL
  },
  [UserRole.STUDENT]: {
    [Feature.USER_DIRECTORY]: AccessLevel.VIEW_ALL,
    [Feature.LEAVE_MANAGEMENT]: AccessLevel.EDIT_ALL,
    [Feature.ACADEMIC_ANALYTICS]: AccessLevel.VIEW_ALL,
    [Feature.GREEN_INSIGHTS]: AccessLevel.VIEW_ALL,
    [Feature.STUDY_MATERIALS]: AccessLevel.VIEW_ALL
  },
  [UserRole.ASSOC_PROF_I]: {},
  [UserRole.ASSOC_PROF_II]: {},
  [UserRole.ASSOC_PROF_III]: {}
};

export class ApiService {
  private static KEY = 'gapt_db_v1';
  private static DELAY = 100;

  private static getStore() {
    const data = localStorage.getItem(this.KEY);
    if (!data) {
      const initialStore = {
        users: INITIAL_USERS,
        portals: [],
        leaveRequests: [],
        permissions: DEFAULT_PERMISSIONS,
        notifications: [],
        settings: DEFAULT_SETTINGS,
        markBatches: [],
        markRecords: [],
        attendance: [
          { id: 'att-1', userId: 'staff-1', date: new Date().toISOString().split('T')[0], isPresent: true, markedBy: 'admin-1' }
        ],
        curriculumStatuses: {},
        editRequests: [],
        curriculum: INITIAL_COURSES,
        academicBatches: INITIAL_BATCHES
      };
      this.saveStore(initialStore);
      return initialStore;
    }
    return JSON.parse(data);
  }

  private static saveStore(data: any) {
    localStorage.setItem(this.KEY, JSON.stringify(data));
  }

  private static async wait() {
    return new Promise(resolve => setTimeout(resolve, this.DELAY));
  }

  static async getUsers(): Promise<User[]> {
    await this.wait();
    return this.getStore().users || [];
  }

  static async addUser(user: User): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.users.push(user);
    this.saveStore(store);
  }

  static async updateUser(userId: string, updates: Partial<User>): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.users = store.users.map((u: User) => u.id === userId ? { ...u, ...updates } : u);
    this.saveStore(store);
  }

  static async deleteUser(userId: string): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.users = store.users.filter((u: User) => u.id !== userId);
    this.saveStore(store);
  }

  static async getCurriculum(): Promise<Course[]> {
    await this.wait();
    return this.getStore().curriculum || [];
  }

  static async saveCurriculum(courses: Course[]): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.curriculum = courses;
    this.saveStore(store);
  }

  static async getAcademicBatches(): Promise<AcademicBatch[]> {
    await this.wait();
    return this.getStore().academicBatches || [];
  }

  static async saveAcademicBatches(batches: AcademicBatch[]): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.academicBatches = batches;
    this.saveStore(store);
  }

  static async getAttendance(date?: string): Promise<AttendanceRecord[]> {
    await this.wait();
    const records = this.getStore().attendance || [];
    if (date) return records.filter((r: AttendanceRecord) => r.date === date);
    return records;
  }

  static async saveAttendanceBatch(records: AttendanceRecord[]): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.attendance) store.attendance = [];
    records.forEach(newRec => {
      const idx = store.attendance.findIndex((r: AttendanceRecord) =>
        r.userId === newRec.userId && r.date === newRec.date
      );
      if (idx > -1) store.attendance[idx] = newRec;
      else store.attendance.push(newRec);
    });
    this.saveStore(store);
  }

  static async getMarkBatches(): Promise<MarkBatch[]> {
    await this.wait();
    return this.getStore().markBatches || [];
  }

  static async addMarkBatch(batch: MarkBatch): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.markBatches) store.markBatches = [];
    store.markBatches.push(batch);
    this.saveStore(store);
  }

  static async updateMarkBatch(batchId: string, updates: Partial<MarkBatch>): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.markBatches = (store.markBatches || []).map((b: MarkBatch) =>
      b.id === batchId ? { ...b, ...updates } : b
    );
    this.saveStore(store);
  }

  static async getMarkRecords(batchId?: string): Promise<MarkRecord[]> {
    await this.wait();
    const records = this.getStore().markRecords || [];
    if (batchId) return records.filter((r: MarkRecord) => r.batchId === batchId);
    return records;
  }

  static async getMarkRecordsByStudent(studentId: string): Promise<MarkRecord[]> {
    await this.wait();
    const records = this.getStore().markRecords || [];
    return records.filter((r: MarkRecord) => r.studentId === studentId);
  }

  static async upsertMarkRecord(record: MarkRecord): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.markRecords) store.markRecords = [];
    const index = store.markRecords.findIndex((r: MarkRecord) =>
      r.batchId === record.batchId && r.studentId === record.studentId && r.subject === record.subject
    );
    if (index > -1) store.markRecords[index] = record;
    else store.markRecords.push(record);
    this.saveStore(store);
  }

  static async getPermissions(): Promise<Record<UserRole, PermissionMap>> {
    await this.wait();
    return this.getStore().permissions || DEFAULT_PERMISSIONS;
  }

  static async updatePermissions(role: UserRole, feature: Feature, level: AccessLevel): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.permissions) store.permissions = { ...DEFAULT_PERMISSIONS };
    if (!store.permissions[role]) store.permissions[role] = {};
    store.permissions[role][feature] = level;
    this.saveStore(store);
  }

  static async getNotifications(userId?: string): Promise<Notification[]> {
    await this.wait();
    const store = this.getStore();
    const all = store.notifications || [];
    if (!userId) return all;
    return all.filter((n: Notification) => !n.userId || n.userId === userId);
  }

  static async addNotification(notification: Notification): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.notifications) store.notifications = [];
    store.notifications.unshift(notification);
    this.saveStore(store);
  }

  static async clearNotifications(userId?: string): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.notifications) return;
    if (userId) store.notifications = store.notifications.filter((n: Notification) => n.userId !== userId);
    else store.notifications = [];
    this.saveStore(store);
  }

  static async getSettings(): Promise<SiteSettings> {
    await this.wait();
    return this.getStore().settings || DEFAULT_SETTINGS;
  }

  static async updateSettings(settings: SiteSettings): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.settings = settings;
    this.saveStore(store);
  }

  static async getLeaveRequests(): Promise<LeaveRequest[]> {
    await this.wait();
    return this.getStore().leaveRequests || [];
  }

  static async addLeaveRequest(request: LeaveRequest): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.leaveRequests) store.leaveRequests = [];
    store.leaveRequests.push(request);
    this.saveStore(store);
  }

  static async updateLeaveRequest(requestId: string, updates: Partial<LeaveRequest>): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.leaveRequests = (store.leaveRequests || []).map((r: LeaveRequest) =>
      r.id === requestId ? { ...r, ...updates } : r
    );
    this.saveStore(store);
  }

  static async getAcademicData(userId: string): Promise<AcademicData> {
    const records = await this.getMarkRecordsByStudent(userId);
    const batches = await this.getMarkBatches();

    const calculateGradePoint = (marks: number, max: number) => {
      const p = (marks / max) * 100;
      if (p >= 90) return 10;
      if (p >= 80) return 9;
      if (p >= 70) return 8;
      if (p >= 60) return 7;
      if (p >= 50) return 6;
      return 0;
    };

    const endSemRecords = records.filter(r => {
      const b = batches.find(batch => batch.id === r.batchId);
      return b?.name.toUpperCase().includes('END SEM');
    });

    if (endSemRecords.length === 0) {
      // Return default dummy if no real data
      const users = await this.getUsers();
      const u = users.find(usr => usr.id === userId);
      const isStaff = u?.role === UserRole.STAFF || u?.role === UserRole.HOD;
      const att = isStaff ? 95 : 88;
      return { attendance: att, cgpa: 0, sgpa: 0, credits: 0, greenPoints: 120 };
    }

    const totalGradePoints = endSemRecords.reduce((acc, curr) => acc + calculateGradePoint(curr.marks, curr.maxMarks), 0);
    const cgpa = totalGradePoints / endSemRecords.length;

    return {
      attendance: 92,
      cgpa: parseFloat(cgpa.toFixed(2)),
      sgpa: parseFloat(cgpa.toFixed(2)),
      credits: endSemRecords.length * 3,
      greenPoints: 150 + (endSemRecords.length * 10)
    };
  }

  static async getEditRequests(): Promise<EditRequest[]> {
    await this.wait();
    return this.getStore().editRequests || [];
  }

  static async addEditRequest(request: EditRequest): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.editRequests) store.editRequests = [];
    store.editRequests.push(request);
    this.saveStore(store);
  }

  static async updateEditRequest(id: string, status: 'PENDING' | 'APPROVED' | 'REJECTED'): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.editRequests = (store.editRequests || []).map((r: EditRequest) => r.id === id ? { ...r, status } : r);
    this.saveStore(store);
  }

  static async getCurriculumStatus(batchId: string, deptId: string): Promise<BatchCurriculumStatus> {
    await this.wait();
    const store = this.getStore();
    return store.curriculumStatuses?.[`${batchId}_${deptId}`] || BatchCurriculumStatus.FROZEN;
  }

  static async setCurriculumStatus(batchId: string, deptId: string, status: BatchCurriculumStatus): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.curriculumStatuses) store.curriculumStatuses = {};
    store.curriculumStatuses[`${batchId}_${deptId}`] = status;
    this.saveStore(store);
  }

  static async getPortals(): Promise<PortalConnection[]> {
    await this.wait();
    return this.getStore().portals || [];
  }

  static async addPortal(portal: PortalConnection): Promise<void> {
    await this.wait();
    const store = this.getStore();
    if (!store.portals) store.portals = [];
    store.portals.push(portal);
    this.saveStore(store);
  }

  static async updatePortal(id: string, updates: Partial<PortalConnection>): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.portals = (store.portals || []).map((p: PortalConnection) => p.id === id ? { ...p, ...updates } : p);
    this.saveStore(store);
  }

  static async deletePortal(id: string): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.portals = (store.portals || []).filter((p: PortalConnection) => p.id !== id);
    this.saveStore(store);
  }

  static async updateSubjectMaterials(courseId: string, subjectId: string, materials: string[]): Promise<void> {
    await this.wait();
    const store = this.getStore();
    store.curriculum = (store.curriculum || []).map((c: Course) => {
      if (c.id === courseId) {
        return {
          ...c,
          subjects: c.subjects.map((s: Subject) => s.id === subjectId ? { ...s, materials } : s)
        };
      }
      return c;
    });
    this.saveStore(store);
  }
}

export const MockDB = ApiService;