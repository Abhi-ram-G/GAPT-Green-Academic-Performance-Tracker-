import React, { useContext, useMemo, useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { AuthContext } from '../AuthContext';
import { MockDB } from '../store';
import { UserRole, User, AcademicData } from '../types';

const StaffDashboard: React.FC = () => {
  const { user } = useContext(AuthContext);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [studentStats, setStudentStats] = useState<Record<string, any>>({});

  useEffect(() => {
    const fetchStudents = async () => {
      const allUsers = await MockDB.getUsers();
      const filtered = allUsers.filter(u => u.role === UserRole.STUDENT);
      setStudents(filtered);

      const stats: Record<string, any> = {};
      for (const s of filtered) {
        const data = await MockDB.getAcademicData(s.id);
        const totalDays = 60;
        const present = Math.round((data.attendance / 100) * totalDays);
        const absent = totalDays - present;
        stats[s.id] = { present, absent, data };
      }
      setStudentStats(stats);
    };
    fetchStudents();
  }, []);

  const menteesCount = useMemo(() => {
    return students.filter(s => s.department?.split(' (')[0] === user?.department?.split(' (')[0]).length;
  }, [students, user]);

  const deptName = user?.department?.split(' (')[0] || 'Faculty of Engineering';
  const degreeName = user?.department?.split('(')[1]?.replace(')', '') || 'PHD / M.E';
  const joiningBatch = user?.createdAt ? new Date(user.createdAt).getFullYear() : '2024';

  const openStudentDetail = (student: User) => {
    setSelectedStudent(student);
  };

  const closeStudentDetail = () => {
    setSelectedStudent(null);
  };

  return (
    <DashboardLayout title="Staff Classroom Portal">
      <div className="space-y-8">
        <div className="bg-surface-component border border-border-subtle rounded-[2.5rem] p-8 shadow-2xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/5 rounded-full blur-3xl -mr-48 -mt-48 transition-transform group-hover:scale-110 duration-700"></div>
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1 flex flex-col items-center justify-center text-center p-4 bg-surface-elevated rounded-3xl border border-border-subtle">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-black text-4xl mb-4 shadow-xl border-4 border-surface-component">
                {user?.name?.[0].toUpperCase()}
              </div>
              <h2 className="text-text-primary font-black text-xl uppercase tracking-tighter leading-tight">{user?.name}</h2>
              <p className="text-emerald-500 text-[10px] font-black uppercase tracking-widest mt-1">Staff Faculty Profile</p>
            </div>
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <DetailItem label="Department" value={deptName} />
                <DetailItem label="Highest Degree" value={degreeName} />
                <DetailItem label="Joining Batch" value={joiningBatch.toString()} />
              </div>
              <div className="space-y-4">
                <DetailItem label="Designation" value={user?.designation || 'Associate Professor'} color="text-emerald-500" />
                <DetailItem label="Teaching Experience" value={user?.experience || '12+ Years'} />
              </div>
              <div className="bg-surface-elevated p-6 rounded-3xl border border-border-subtle flex flex-col justify-center items-center text-center">
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-2">Assigned Mentees</p>
                <p className="text-4xl font-black text-text-primary">{menteesCount}</p>
                <p className="text-[9px] text-text-muted uppercase tracking-tighter mt-1">Students under supervision</p>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-surface-component border border-border-subtle rounded-2xl shadow-sm">
            <p className="text-text-muted text-xs font-bold uppercase mb-2">Class Strength</p>
            <p className="text-3xl font-bold text-text-primary">{students.length}</p>
          </div>
          <div className="p-6 bg-surface-component border border-border-subtle rounded-2xl shadow-sm">
            <p className="text-text-muted text-xs font-bold uppercase mb-2">Pending Attendance</p>
            <p className="text-3xl font-bold text-text-primary">0</p>
          </div>
          <div className="p-6 bg-surface-component border border-border-subtle rounded-2xl shadow-sm">
            <p className="text-text-muted text-xs font-bold uppercase mb-2">Evaluations Done</p>
            <p className="text-3xl font-bold text-text-primary">0%</p>
          </div>
        </div>
        <div className="bg-surface-component border border-border-subtle rounded-2xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-text-primary font-bold">Class List</h3>
            <button className="bg-primary hover:opacity-90 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all">Mark Attendance</button>
          </div>
          <div className="space-y-3">
            {students.map((student) => {
              const academic = studentStats[student.id]?.data || { cgpa: 0 };
              return (
                <div key={student.id} onClick={() => openStudentDetail(student)} className="p-4 bg-surface-elevated/50 rounded-xl flex items-center justify-between group hover:bg-surface-elevated transition-all cursor-pointer border border-border-subtle hover:border-primary/30">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-surface-component flex items-center justify-center text-text-muted font-black group-hover:bg-primary group-hover:text-white transition-colors border border-border-subtle">{student.name[0]}</div>
                    <div>
                      <p className="text-text-primary font-medium group-hover:text-primary transition-colors uppercase text-sm">{student.name}</p>
                      <p className="text-[10px] text-text-muted font-mono">{student.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-6">
                    <div className="text-right">
                      <p className="text-[10px] text-text-muted uppercase font-black">CGPA</p>
                      <p className="text-text-primary font-black">{(academic.cgpa || 0).toFixed(2)}</p>
                    </div>
                    <div className="bg-surface-component group-hover:bg-primary group-hover:text-white text-text-muted p-2 rounded-lg transition-colors border border-border-subtle">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {selectedStudent && (() => {
        const stats = studentStats[selectedStudent.id] || { present: 0, absent: 0, data: { cgpa: 0, credits: 0 } };
        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xl p-4 animate-in fade-in duration-300">
            <div className="bg-surface-elevated border border-border-subtle w-full max-w-2xl rounded-[3rem] shadow-2xl relative overflow-hidden p-8 animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
              <button onClick={closeStudentDetail} className="absolute top-8 right-8 text-text-muted hover:text-text-primary transition-colors z-20">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
              <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
                <div className="w-24 h-24 rounded-3xl bg-primary flex items-center justify-center text-white text-4xl font-black">{selectedStudent.name[0]}</div>
                <div className="text-center md:text-left">
                  <h3 className="text-3xl font-black text-text-primary uppercase tracking-tighter mb-1">{selectedStudent.name}</h3>
                  <div className="flex gap-3"><span className="text-[10px] font-black bg-primary/10 text-primary px-3 py-1 rounded-full">{selectedStudent.regNo}</span></div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <h4 className="text-[11px] font-black text-text-muted uppercase tracking-[0.2em] border-b border-border-subtle pb-3">Attendance Analytics</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 rounded-2xl">
                      <p className="text-[9px] font-black text-emerald-500 uppercase">Present</p>
                      <p className="text-3xl font-black text-text-primary">{stats.present}</p>
                    </div>
                    <div className="bg-red-500/5 border border-red-500/10 p-5 rounded-2xl">
                      <p className="text-[9px] font-black text-red-500 uppercase">Absent</p>
                      <p className="text-3xl font-black text-text-primary">{stats.absent}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-6">
                  <h4 className="text-[11px] font-black text-text-muted uppercase tracking-[0.2em] border-b border-border-subtle pb-3">Academic Matrix</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between"><span className="text-xs font-bold text-text-muted">CGPA</span><span className="text-lg font-black text-text-primary">{(stats.data?.cgpa || 0).toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-xs font-bold text-text-muted">Credits</span><span className="text-lg font-black text-primary">{stats.data?.credits || 0}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </DashboardLayout>
  );
};

const DetailItem: React.FC<{ label: string; value: string; color?: string }> = ({ label, value, color = 'text-text-primary' }) => (
  <div>
    <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-sm font-black uppercase tracking-tight ${color}`}>{value}</p>
  </div>
);

export default StaffDashboard;