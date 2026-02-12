import React, { useState, useEffect, useMemo, useContext } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { User, UserRole, UserStatus, AcademicBatch, Course, AccessLevel, Feature } from '../types';
import { ApiService, MockDB } from '../store';
import { ADMIN_EMAIL } from '../constants';
import { AuthContext } from '../AuthContext';

const UserManagement: React.FC = () => {
  const { currentView } = useContext(AuthContext);
  const [users, setUsers] = useState<User[]>([]);
  const [batches, setBatches] = useState<AcademicBatch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [permissions, setPermissions] = useState<Record<string, any>>({});

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditPasswordModalOpen, setIsEditPasswordModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newPassVal, setNewPassVal] = useState('');

  const [enrollmentCategory, setEnrollmentCategory] = useState<'ADMIN' | 'STAFF' | 'STUDENT' | 'HOD' | 'DEAN'>('STUDENT');
  const [viewMode, setViewMode] = useState<'MANAGE' | 'LIST'>('LIST');
  const [activeTab, setActiveTab] = useState<UserRole>(UserRole.ADMIN);

  const [enrollmentMode, setEnrollmentMode] = useState<'SINGLE' | 'BULK'>('SINGLE');

  const [newStudent, setNewStudent] = useState({
    email: '', bulkEmails: '', name: '', departmentId: '', studyYear: '1st Year', regNo: '', batchType: 'UG' as 'UG' | 'PG'
  });

  const [newStaff, setNewStaff] = useState({
    email: '', bulkEmails: '', name: '', role: UserRole.STAFF, department: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [fetchedUsers, fetchedBatches, fetchedCourses, fetchedPerms] = await Promise.all([
      ApiService.getUsers(),
      ApiService.getAcademicBatches(),
      ApiService.getCurriculum(),
      MockDB.getPermissions()
    ]);
    setUsers(fetchedUsers);
    setBatches(fetchedBatches);
    setCourses(fetchedCourses);
    setPermissions(fetchedPerms);
  };

  const currentLevel = useMemo(() => {
    return permissions[currentView]?.[Feature.USER_DIRECTORY] || AccessLevel.NO_ACCESS;
  }, [permissions, currentView]);

  const canEditCurrentTab = useMemo(() => {
    if (currentLevel === AccessLevel.EDIT_ALL) return true;
    if (currentLevel === AccessLevel.VIEW_ALL || currentLevel === AccessLevel.NO_ACCESS) return false;

    // Granular Logic for List Editing
    if (activeTab === UserRole.STUDENT) {
      return [
        AccessLevel.EDIT_STUDENTS,
        AccessLevel.EDIT_STAFF_STUDENTS,
        AccessLevel.EDIT_HOD_STAFF_STUDENTS
      ].includes(currentLevel);
    }

    if ([UserRole.STAFF, UserRole.ASSOC_PROF_I, UserRole.ASSOC_PROF_II, UserRole.ASSOC_PROF_III].includes(activeTab)) {
      return [
        AccessLevel.EDIT_STAFF,
        AccessLevel.EDIT_STAFF_STUDENTS,
        AccessLevel.EDIT_HOD_STAFF,
        AccessLevel.EDIT_HOD_STAFF_STUDENTS
      ].includes(currentLevel);
    }

    if (activeTab === UserRole.HOD) {
      return [
        AccessLevel.EDIT_HOD,
        AccessLevel.EDIT_HOD_STAFF,
        AccessLevel.EDIT_HOD_STAFF_STUDENTS
      ].includes(currentLevel);
    }

    if (activeTab === UserRole.DEAN) {
      // Only Admin usually edits Deans, but if matrix allows EDIT_ALL it's fine
      return currentLevel === AccessLevel.EDIT_ALL;
    }

    return false;
  }, [currentLevel, activeTab]);

  const availableStudentDepartments = useMemo(() => {
    if (enrollmentCategory !== 'STUDENT') return [];
    const currentYear = new Date().getFullYear();
    let targetStartYear = currentYear;
    if (newStudent.studyYear === '1st Year') targetStartYear = currentYear;
    else if (newStudent.studyYear === '2nd Year') targetStartYear = currentYear - 1;
    else if (newStudent.studyYear === '3rd Year') targetStartYear = currentYear - 2;
    else if (newStudent.studyYear === '4th Year') targetStartYear = currentYear - 3;
    else if (newStudent.studyYear === 'Final Year') targetStartYear = currentYear - 4;

    const matchingBatch = batches.find(b => b.startYear === targetStartYear && b.batchType === newStudent.batchType);
    if (!matchingBatch) return [];
    return matchingBatch.departmentIds.map(id => courses.find(c => c.id === id)).filter(Boolean) as Course[];
  }, [newStudent.studyYear, newStudent.batchType, batches, courses, enrollmentCategory]);

  const allDepartments = useMemo(() => {
    const uniqueDepts = new Set<string>();
    courses.forEach(c => uniqueDepts.add(`${c.name} (${c.degree})`));
    return Array.from(uniqueDepts).sort();
  }, [courses]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enrollmentCategory === 'STUDENT') {
      const selectedCourse = courses.find(c => c.id === newStudent.departmentId);
      const deptName = selectedCourse ? `${selectedCourse.name} (${selectedCourse.degree})` : 'Unassigned';
      if (enrollmentMode === 'SINGLE') {
        await ApiService.addUser({
          id: crypto.randomUUID(), email: newStudent.email.toLowerCase().trim(), name: newStudent.name.toUpperCase().trim(),
          role: UserRole.STUDENT, status: UserStatus.APPROVED, createdAt: new Date().toISOString(), password: 'stdbitsathy',
          regNo: newStudent.regNo.toUpperCase().trim(), department: deptName, studyYear: newStudent.studyYear
        });
      } else {
        const emails = newStudent.bulkEmails.split(/[\n,]/).map(em => em.trim().toLowerCase()).filter(em => em.length > 0);
        for (const email of emails) {
          await ApiService.addUser({
            id: crypto.randomUUID(), email: email, name: email.split('@')[0].replace('.', ' ').toUpperCase(),
            role: UserRole.STUDENT, status: UserStatus.APPROVED, createdAt: new Date().toISOString(), password: 'stdbitsathy',
            department: deptName, studyYear: newStudent.studyYear
          });
        }
      }
    } else {
      if (enrollmentMode === 'SINGLE') {
        await ApiService.addUser({
          id: crypto.randomUUID(), email: newStaff.email.toLowerCase().trim(), name: newStaff.name.toUpperCase().trim(),
          role: newStaff.role, status: UserStatus.APPROVED, createdAt: new Date().toISOString(), password: 'stfbitsathy',
          department: newStaff.department, designation: newStaff.role.replace(/_/g, ' ')
        });
      } else {
        const emails = newStaff.bulkEmails.split(/[\n,]/).map(em => em.trim().toLowerCase()).filter(em => em.length > 0);
        for (const email of emails) {
          await ApiService.addUser({
            id: crypto.randomUUID(), email: email, name: email.split('@')[0].replace('.', ' ').toUpperCase(),
            role: newStaff.role, status: UserStatus.APPROVED, createdAt: new Date().toISOString(), password: 'stfbitsathy',
            department: newStaff.department, designation: newStaff.role.replace(/_/g, ' ')
          });
        }
      }
    }
    setIsAddModalOpen(false);
    fetchData();
    setNewStudent({ email: '', bulkEmails: '', name: '', departmentId: '', studyYear: '1st Year', regNo: '', batchType: 'UG' });
    setNewStaff({ email: '', bulkEmails: '', name: '', role: UserRole.STAFF, department: '' });
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !newPassVal) return;
    await ApiService.updateUser(editingUser.id, {
      password: newPassVal,
      passwordViewRequestStatus: 'NONE'
    });
    setIsEditPasswordModalOpen(false);
    setNewPassVal('');
    setEditingUser(null);
    fetchData();
  };

  const deleteUser = async (id: string) => {
    if (confirm('Permanently revoke access for this member?')) {
      await ApiService.deleteUser(id);
      fetchData();
    }
  };

  return (
    <DashboardLayout title="Member Directory">
      <div className="max-w-6xl mx-auto py-2">
        <div className="flex items-center justify-start md:justify-center gap-2 mb-8 overflow-x-auto no-scrollbar">
          <button onClick={() => setViewMode('LIST')} className={`px-10 py-2.5 rounded-full font-bold text-xs border transition-all ${viewMode === 'LIST' ? 'bg-primary text-white shadow-xl' : 'bg-surface-component text-text-muted border-border-subtle'}`}>Member List</button>

          {/* Enrollment visibility based on ANY edit permission */}
          {currentLevel !== AccessLevel.VIEW_ALL && currentLevel !== AccessLevel.NO_ACCESS && (
            <button onClick={() => setViewMode('MANAGE')} className={`px-10 py-2.5 rounded-full font-bold text-xs border transition-all ${viewMode === 'MANAGE' ? 'bg-primary text-white shadow-xl' : 'bg-surface-component text-text-muted border-border-subtle'}`}>Create Members</button>
          )}
        </div>

        {viewMode === 'LIST' && (
          <div className="animate-in fade-in duration-300">
            <div className="flex justify-center space-x-3 mb-8 overflow-x-auto no-scrollbar">
              {[UserRole.ADMIN, UserRole.STAFF, UserRole.HOD, UserRole.DEAN, UserRole.STUDENT].map(role => (
                <button key={role} onClick={() => setActiveTab(role)} className={`px-8 py-2.5 rounded-full font-bold text-[10px] uppercase tracking-widest transition-all ${activeTab === role ? 'bg-primary text-white' : 'bg-surface-component text-text-muted'}`}>{role.replace(/_/g, ' ')}s</button>
              ))}
            </div>

            <div className="bg-surface-component border border-border-subtle rounded-xl overflow-hidden shadow-lg overflow-x-auto custom-scrollbar">
              <table className="w-full text-left min-w-[800px]">
                <thead className="bg-black/5 dark:bg-black/20 border-b border-border-subtle">
                  <tr>
                    <th className="px-5 py-3 text-[10px] font-bold text-text-muted uppercase tracking-widest">Name</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-text-muted uppercase tracking-widest">ID / Email</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-primary uppercase tracking-widest">Password</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-text-muted uppercase tracking-widest text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {users.filter(u => {
                    if (activeTab === UserRole.STAFF) {
                      return [UserRole.STAFF, UserRole.ASSOC_PROF_I, UserRole.ASSOC_PROF_II, UserRole.ASSOC_PROF_III].includes(u.role);
                    }
                    return u.role === activeTab;
                  }).map(u => (
                    <tr key={u.id} className="hover:bg-black/5 transition-colors">
                      <td className="px-5 py-4 text-xs font-bold text-text-primary whitespace-nowrap">
                        <p>{u.name}</p>
                        <p className="text-[8px] text-text-muted font-black uppercase tracking-tighter mt-0.5">{u.role.replace(/_/g, ' ')}</p>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="text-[10px] font-mono text-text-muted">{u.email}</p>
                        <p className="text-[8px] font-mono text-primary mt-1 uppercase font-black">{u.staffId || u.regNo || '---'}</p>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <p className="text-[10px] font-mono font-black text-primary">{u.password || 'N/A'}</p>
                          {canEditCurrentTab && (
                            <button
                              onClick={() => { setEditingUser(u); setIsEditPasswordModalOpen(true); }}
                              className="p-1 text-slate-400 hover:text-primary transition-colors"
                              title="Force Reset Password"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {canEditCurrentTab && (
                          <button onClick={() => deleteUser(u.id)} disabled={u.email === ADMIN_EMAIL} className={`p-1 rounded transition-colors ${u.email === ADMIN_EMAIL ? 'opacity-20' : 'text-red-500 hover:bg-red-500/10'}`}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {viewMode === 'MANAGE' && (
          <div className="max-w-2xl mx-auto space-y-4 animate-in fade-in duration-300">
            {/* Conditional Enrollment Panes */}
            {[AccessLevel.EDIT_ALL].includes(currentLevel) && (
              <EnrollmentAction color="primary" label="admin enrollment" roleLabel="System Administrators" onClick={() => { setEnrollmentCategory('ADMIN'); setIsAddModalOpen(true); }} />
            )}
            {[AccessLevel.EDIT_ALL, AccessLevel.EDIT_HOD, AccessLevel.EDIT_HOD_STAFF, AccessLevel.EDIT_HOD_STAFF_STUDENTS].includes(currentLevel) && (
              <EnrollmentAction color="purple-600" label="hod enrollment" roleLabel="Heads of Departments" onClick={() => { setEnrollmentCategory('HOD'); setEnrollmentMode('SINGLE'); setIsAddModalOpen(true); }} />
            )}
            {[AccessLevel.EDIT_ALL, AccessLevel.EDIT_STAFF, AccessLevel.EDIT_STAFF_STUDENTS, AccessLevel.EDIT_HOD_STAFF, AccessLevel.EDIT_HOD_STAFF_STUDENTS].includes(currentLevel) && (
              <EnrollmentAction color="emerald-600" label="faculty enrollment" roleLabel="Educational Staff" onClick={() => { setEnrollmentCategory('STAFF'); setEnrollmentMode('SINGLE'); setIsAddModalOpen(true); }} />
            )}
            {[AccessLevel.EDIT_ALL, AccessLevel.EDIT_STUDENTS, AccessLevel.EDIT_STAFF_STUDENTS, AccessLevel.EDIT_HOD_STAFF_STUDENTS].includes(currentLevel) && (
              <EnrollmentAction color="blue-600" label="student enrollment" roleLabel="Institutional Students" onClick={() => { setEnrollmentCategory('STUDENT'); setEnrollmentMode('SINGLE'); setIsAddModalOpen(true); }} />
            )}
          </div>
        )}
      </div>

      {/* Modals for Add Member */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-elevated border border-border-subtle p-8 md:p-10 rounded-[3rem] max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-text-primary uppercase tracking-tight">REGISTER {enrollmentCategory}</h3>
              {enrollmentCategory !== 'ADMIN' && (
                <div className="flex bg-surface-deep p-1 rounded-xl border border-border-subtle">
                  <button onClick={() => setEnrollmentMode('SINGLE')} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${enrollmentMode === 'SINGLE' ? 'bg-primary text-white shadow-lg' : 'text-text-muted'}`}>Single</button>
                  <button onClick={() => setEnrollmentMode('BULK')} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${enrollmentMode === 'BULK' ? 'bg-primary text-white shadow-lg' : 'text-text-muted'}`}>Bulk</button>
                </div>
              )}
            </div>

            <form onSubmit={handleAddMember} className="space-y-5">
              {enrollmentCategory === 'STUDENT' ? (
                <>
                  {enrollmentMode === 'SINGLE' && (
                    <>
                      <div className="space-y-1">
                        <input type="text" placeholder="Full Name" required value={newStudent.name} onChange={e => setNewStudent({ ...newStudent, name: e.target.value })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none focus:ring-1 focus:ring-primary transition-all font-bold" />
                      </div>
                      <div className="space-y-1">
                        <input type="email" placeholder="Institutional Email" required value={newStudent.email} onChange={e => setNewStudent({ ...newStudent, email: e.target.value })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none font-mono" />
                      </div>
                      <div className="space-y-1">
                        <input type="text" placeholder="Register Number" required value={newStudent.regNo} onChange={e => setNewStudent({ ...newStudent, regNo: e.target.value })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none font-mono" />
                      </div>
                    </>
                  )}
                  {enrollmentMode === 'BULK' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-text-muted uppercase tracking-widest ml-1 mb-1 block">Bulk Mail Identifiers</label>
                      <textarea placeholder="Paste list of emails..." required rows={4} value={newStudent.bulkEmails} onChange={e => setNewStudent({ ...newStudent, bulkEmails: e.target.value })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none font-mono resize-none no-scrollbar" />
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <select required value={newStudent.studyYear} onChange={e => setNewStudent({ ...newStudent, studyYear: e.target.value })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none appearance-none cursor-pointer font-bold">
                      {['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year'].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                    <select required value={newStudent.batchType} onChange={e => setNewStudent({ ...newStudent, batchType: e.target.value as 'UG' | 'PG' })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none appearance-none cursor-pointer font-bold">
                      <option value="UG">UG</option>
                      <option value="PG">PG</option>
                    </select>
                  </div>
                  <select required value={newStudent.departmentId} onChange={e => setNewStudent({ ...newStudent, departmentId: e.target.value })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none appearance-none cursor-pointer font-bold">
                    <option value="" disabled>Select Department</option>
                    {availableStudentDepartments.map(dept => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
                  </select>
                </>
              ) : (
                <>
                  {enrollmentMode === 'SINGLE' && (
                    <>
                      <div className="space-y-1">
                        <input type="text" placeholder="Full Name" required value={newStaff.name} onChange={e => setNewStaff({ ...newStaff, name: e.target.value })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none font-bold" />
                      </div>
                      <div className="space-y-1">
                        <input type="email" placeholder="Email" required value={newStaff.email} onChange={e => setNewStaff({ ...newStaff, email: e.target.value })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none font-mono" />
                      </div>
                    </>
                  )}
                  <select required value={newStaff.department} onChange={e => setNewStaff({ ...newStaff, department: e.target.value })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none appearance-none cursor-pointer font-bold">
                    <option value="" disabled>Select Department</option>
                    {allDepartments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                  </select>
                  <select required value={newStaff.role} onChange={e => setNewStaff({ ...newStaff, role: e.target.value as UserRole })} className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-primary outline-none appearance-none cursor-pointer font-bold">
                    <option value={UserRole.STAFF}>Faculty Member</option>
                    <option value={UserRole.ASSOC_PROF_I}>Associate Professor I</option>
                    <option value={UserRole.ASSOC_PROF_II}>Associate Professor II</option>
                    <option value={UserRole.HOD}>Head of Department</option>
                    <option value={UserRole.DEAN}>Dean / Director</option>
                    {enrollmentCategory === 'ADMIN' && <option value={UserRole.ADMIN}>System Administrator</option>}
                  </select>
                </>
              )}

              <div className="flex items-center justify-between pt-8 gap-4">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 py-4 text-sm font-black text-text-muted uppercase tracking-widest">Cancel</button>
                <button type="submit" className="flex-[1.5] py-5 bg-primary text-white rounded-full text-sm font-black uppercase tracking-tight shadow-xl">AUTHORIZE IDENTITY</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Password Modal */}
      {isEditPasswordModalOpen && editingUser && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-surface-elevated border border-border-subtle p-10 rounded-[3rem] max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <h3 className="text-xl font-black text-text-primary uppercase tracking-tight mb-8">Administrative Reset</h3>
            <form onSubmit={handleUpdatePassword} className="space-y-6">
              <input type="text" required value={newPassVal} onChange={e => setNewPassVal(e.target.value)} placeholder="New Password" className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-text-primary font-mono outline-none focus:ring-1 focus:ring-primary" />
              <div className="flex gap-4">
                <button type="button" onClick={() => setIsEditPasswordModalOpen(false)} className="flex-1 py-4 text-xs font-black text-text-muted uppercase">Cancel</button>
                <button type="submit" className="flex-[1.5] py-4 bg-primary text-white rounded-2xl text-xs font-black uppercase shadow-xl">Apply Modification</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

const EnrollmentAction: React.FC<{ color: string, label: string, roleLabel: string, onClick: () => void }> = ({ color, label, roleLabel, onClick }) => (
  <div className={`flex items-center justify-between p-6 bg-${color}/5 border border-${color}/20 rounded-3xl shadow-md`}>
    <div className="flex flex-col">
      <span className="text-xl font-black text-text-primary lowercase tracking-tight">{label}</span>
      <p className={`text-[10px] text-${color} uppercase font-black`}>{roleLabel}</p>
    </div>
    <button onClick={onClick} className={`px-6 py-3 bg-${color} text-white font-black text-xs rounded-xl uppercase tracking-widest shadow-xl`}>Initialize</button>
  </div>
);

export default UserManagement;