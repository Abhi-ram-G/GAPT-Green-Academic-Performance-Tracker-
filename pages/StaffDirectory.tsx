
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { User, UserRole, UserStatus } from '../types';
import { MockDB } from '../store';

const AttendanceCircle: React.FC<{ percentage: number }> = ({ percentage }) => {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  const getColor = (p: number) => {
    if (p >= 85) return 'stroke-emerald-500';
    if (p >= 75) return 'stroke-sky-500';
    return 'stroke-amber-500';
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

const StaffDirectory: React.FC = () => {
  const [staff, setStaff] = useState<User[]>([]);
  const [filteredStaff, setFilteredStaff] = useState<User[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('All Departments');
  const [availableDepts, setAvailableDepts] = useState<string[]>([]);
  const [staffAttendance, setStaffAttendance] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchStaff = async () => {
      // Corrected: added await for MockDB.getUsers()
      const allUsers = await MockDB.getUsers();
      const approvedStaff = allUsers.filter(u => u.role === UserRole.STAFF && u.status === UserStatus.APPROVED);
      setStaff(approvedStaff);
      setFilteredStaff(approvedStaff);

      const depts = Array.from(new Set(approvedStaff.map(s => s.department).filter(Boolean) as string[]));
      setAvailableDepts(depts.sort());

      const attendanceMap: Record<string, number> = {};
      for (const member of approvedStaff) {
        // Corrected: added await for MockDB.getAcademicData()
        const data = await MockDB.getAcademicData(member.id);
        attendanceMap[member.id] = data.attendance;
      }
      setStaffAttendance(attendanceMap);
    };
    fetchStaff();
  }, []);

  useEffect(() => {
    if (selectedDept === 'All Departments') {
      setFilteredStaff(staff);
    } else {
      setFilteredStaff(staff.filter(s => s.department === selectedDept));
    }
  }, [selectedDept, staff]);

  return (
    <DashboardLayout title="Faculty Command Center">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl">
          <div>
            <h2 className="text-white font-black text-2xl tracking-tight lowercase">faculty directory</h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Total Verified Educators: {staff.length}</p>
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
          {filteredStaff.map((member) => {
            const attendance = staffAttendance[member.id] || 0;
            return (
              <div 
                key={member.id} 
                className="group bg-white border-2 border-sky-400/20 rounded-[2.5rem] p-8 shadow-xl hover:shadow-2xl hover:border-sky-400/50 transition-all duration-500 flex flex-col relative"
              >
                {/* Header Section */}
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center space-x-5">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 font-black text-2xl border-2 border-slate-50 group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                       {member.avatar ? <img src={member.avatar} className="w-full h-full object-cover" /> : member.name[0]}
                    </div>
                    <div className="max-w-[140px]">
                      <h3 className="text-slate-900 font-black text-xl leading-[1.1] uppercase tracking-tighter break-words mb-1">
                        {member.name}
                      </h3>
                      <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{UserRole.STAFF}</p>
                    </div>
                  </div>
                  <AttendanceCircle percentage={attendance} />
                </div>

                {/* Department Section */}
                <div className="mb-8">
                  <h4 className="text-slate-900 font-black text-lg uppercase tracking-tight leading-tight">
                    {member.department?.split(' (')[0] || 'UNASSIGNED'}
                  </h4>
                  <div className="h-0.5 w-full bg-slate-100 mt-4"></div>
                </div>

                {/* Info Grid */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Designation</span>
                    <span className="text-slate-900 text-xs font-black uppercase">{member.designation || 'Faculty'}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Experience</span>
                    <span className="text-sky-600 text-xs font-black uppercase">{member.experience || 'Not Listed'}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Sync Status</span>
                    <span className="flex items-center space-x-1.5 text-emerald-500 text-[10px] font-black uppercase">
                       <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
                       <span>Verified</span>
                    </span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                   <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-sky-500 transition-colors">View Full Profile</button>
                   <div className="flex -space-x-2">
                      <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white"></div>
                      <div className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white"></div>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {filteredStaff.length === 0 && (
          <div className="py-32 text-center bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-800">
            <p className="text-slate-500 font-bold uppercase tracking-[0.3em]">no faculty records found</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StaffDirectory;
