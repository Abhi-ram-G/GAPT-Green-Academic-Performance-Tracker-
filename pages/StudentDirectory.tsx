
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { User, UserRole, UserStatus } from '../types';
import { MockDB } from '../store';

const AttendanceCircle: React.FC<{ percentage: number }> = ({ percentage }) => {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  const getColor = (p: number) => {
    if (p >= 80) return 'stroke-emerald-500';
    if (p >= 70) return 'stroke-sky-500';
    return 'stroke-red-500';
  };

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative flex items-center justify-center w-14 h-14">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="28"
            cy="28"
            r={radius}
            className="stroke-slate-100"
            strokeWidth="4"
            fill="transparent"
          />
          <circle
            cx="28"
            cy="28"
            r={radius}
            className={`${getColor(percentage)} transition-all duration-1000 ease-out`}
            strokeWidth="4"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-[10px] font-black text-slate-900">{percentage}%</span>
      </div>
      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Attendance</span>
    </div>
  );
};

const StudentDirectory: React.FC = () => {
  const [students, setStudents] = useState<User[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<User[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('All Departments');
  const [availableDepts, setAvailableDepts] = useState<string[]>([]);
  const [studentAttendance, setStudentAttendance] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchStudents = async () => {
      // Corrected: added await for MockDB.getUsers()
      const allUsers = await MockDB.getUsers();
      const approvedStudents = allUsers.filter(u => u.role === UserRole.STUDENT && u.status === UserStatus.APPROVED);
      setStudents(approvedStudents);
      setFilteredStudents(approvedStudents);

      const depts = Array.from(new Set(approvedStudents.map(s => s.department).filter(Boolean) as string[]));
      setAvailableDepts(depts.sort());

      const attendanceMap: Record<string, number> = {};
      for (const student of approvedStudents) {
        // Corrected: added await for MockDB.getAcademicData()
        const data = await MockDB.getAcademicData(student.id);
        attendanceMap[student.id] = data.attendance;
      }
      setStudentAttendance(attendanceMap);
    };
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedDept === 'All Departments') {
      setFilteredStudents(students);
    } else {
      setFilteredStudents(students.filter(s => s.department === selectedDept));
    }
  }, [selectedDept, students]);

  return (
    <DashboardLayout title="Institutional Student Body">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl">
          <div>
            <h2 className="text-white font-black text-2xl tracking-tight lowercase">student directory</h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Total Enrolled Members: {students.length}</p>
          </div>
          <div className="relative min-w-[320px]">
            <select 
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-sky-500 transition-all appearance-none cursor-pointer font-bold"
            >
              <option value="All Departments">All Departments</option>
              {availableDepts.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
          {filteredStudents.map((student) => {
            const attendance = studentAttendance[student.id] || 0;
            const deptMain = student.department?.split(' (')[0] || 'DEPARTMENT NOT ASSIGNED';
            const degree = student.department?.split('(')[1]?.replace(')', '') || 'B.TECH';

            return (
              <div 
                key={student.id} 
                className="group bg-white border-2 border-sky-400/20 rounded-[2.5rem] p-8 shadow-xl hover:shadow-2xl hover:border-sky-400/50 transition-all duration-500 flex flex-col relative"
              >
                {/* Header Section */}
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center space-x-5">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 font-black text-2xl border-2 border-slate-50 group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                       {student.avatar ? <img src={student.avatar} className="w-full h-full object-cover" /> : student.name[0]}
                    </div>
                    <div className="max-w-[140px]">
                      <h3 className="text-slate-900 font-black text-xl leading-[1.1] uppercase tracking-tighter break-words mb-1">
                        {student.name}
                      </h3>
                      <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{UserRole.STUDENT}</p>
                    </div>
                  </div>
                  <AttendanceCircle percentage={attendance} />
                </div>

                {/* Department Section */}
                <div className="mb-8">
                  <h4 className="text-slate-900 font-black text-lg uppercase tracking-tight leading-tight">
                    {deptMain}
                  </h4>
                  <div className="h-0.5 w-full bg-slate-100 mt-4"></div>
                </div>

                {/* Info Grid */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Degree</span>
                    <span className="text-slate-900 text-xs font-black uppercase">{degree}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Academic Year</span>
                    <span className="text-indigo-600 text-xs font-black uppercase">{student.studyYear || 'TBD'}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Database ID</span>
                    <span className="text-slate-900 text-[9px] font-mono font-bold">{student.id.split('-')[0].toUpperCase()}</span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                   <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-sky-500 transition-colors">Performance Audit</button>
                   <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-sky-500 group-hover:text-white transition-all">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {filteredStudents.length === 0 && (
          <div className="py-32 text-center bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-800">
            <p className="text-slate-500 font-bold uppercase tracking-[0.3em]">no matching student records</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StudentDirectory;
