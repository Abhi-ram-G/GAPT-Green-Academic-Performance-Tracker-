
import React, { useState, useEffect, useContext } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { AuthContext } from '../AuthContext';
import { MockDB } from '../store';
import { UserRole, User, AttendanceRecord, Notification } from '../types';

const StaffAttendance: React.FC = () => {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState<User[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, boolean>>({});
  const [date] = useState(new Date().toISOString().split('T')[0]);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      // Corrected: added await for MockDB async methods
      const allUsers = await MockDB.getUsers();
      const allStudents = allUsers.filter(u => u.role === UserRole.STUDENT);
      setStudents(allStudents);
      
      const existing = await MockDB.getAttendance(date);
      const initial: Record<string, boolean> = {};
      allStudents.forEach(s => {
        const rec = existing.find(r => r.userId === s.id);
        initial[s.id] = rec ? rec.isPresent : true;
      });
      setAttendanceRecords(initial);
    };
    fetchData();
  }, [date]);

  const toggleAttendance = (id: string) => {
    setAttendanceRecords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSave = async () => {
    const records: AttendanceRecord[] = Object.entries(attendanceRecords).map(([studentId, isPresent]) => ({
      id: crypto.randomUUID(),
      userId: studentId,
      date: date,
      isPresent: isPresent,
      markedBy: user?.id || 'system'
    }));
    // Corrected: added await for saveAttendanceBatch and addNotification
    await MockDB.saveAttendanceBatch(records);

    // Send notifications to students
    for (const r of records) {
      const notif: Notification = {
        id: crypto.randomUUID(),
        userId: r.userId,
        message: `Attendance Logged: You have been marked ${r.isPresent ? 'PRESENT' : 'ABSENT'} for today (${date}).`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'ATTENDANCE_UPDATE'
      };
      await MockDB.addNotification(notif);
    }

    setSaveStatus("Attendance synchronized.");
    setTimeout(() => setSaveStatus(null), 3000);
  };

  return (
    <DashboardLayout title="Attendance">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 flex justify-between items-center">
          <div>
            <h2 className="text-white font-black text-2xl lowercase">daily log</h2>
            <p className="text-slate-500 text-xs font-black">{date}</p>
          </div>
          <button onClick={handleSave} className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-black uppercase">Submit</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map(s => (
            <div key={s.id} onClick={() => toggleAttendance(s.id)} className={`p-6 border-2 rounded-[2rem] transition-all cursor-pointer ${attendanceRecords[s.id] ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
              <h4 className="text-white font-black uppercase">{s.name}</h4>
              <p className="text-slate-500 text-[10px] font-mono">{s.regNo}</p>
              <div className={`mt-4 px-3 py-1 rounded-full text-[9px] font-black uppercase inline-block ${attendanceRecords[s.id] ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                {attendanceRecords[s.id] ? 'Present' : 'Absent'}
              </div>
            </div>
          ))}
        </div>
        {saveStatus && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-center text-xs font-bold uppercase tracking-widest">
            {saveStatus}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StaffAttendance;
