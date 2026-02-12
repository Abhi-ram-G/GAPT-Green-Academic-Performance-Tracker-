import React, { useState, useEffect, useContext, useMemo } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { AuthContext } from '../AuthContext';
import { User, UserRole, MarkBatch, MarkRecord, BatchStatus, Notification, Course } from '../types';
import { MockDB } from '../store';

const MarkEntry: React.FC = () => {
  const { user } = useContext(AuthContext);
  const [batches, setBatches] = useState<MarkBatch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>('1st Year');
  const [students, setStudents] = useState<User[]>([]);
  const [markData, setMarkData] = useState<Record<string, number>>({});
  const [subject, setSubject] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'info' | 'error', msg: string } | null>(null);
  const [curriculum, setCurriculum] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const cur = await MockDB.getCurriculum();
      setCurriculum(cur);
      const allBatches = (await MockDB.getMarkBatches()).filter(b => b.status !== BatchStatus.BLOCKED);
      setBatches(allBatches);
      if (allBatches.length > 0) {
        setSelectedBatchId(allBatches[0].id);
        if (allBatches[0].subjects && allBatches[0].subjects.length > 0) {
          setSubject(allBatches[0].subjects[0]);
        }
      }
      setIsLoading(false);
    };
    init();
  }, []);

  const departments = useMemo(() => curriculum.map(c => `${c.name} (${c.degree})`), [curriculum]);

  useEffect(() => {
    if (departments.length > 0 && !selectedDept) setSelectedDept(departments[0]);
  }, [departments, selectedDept]);

  const activeBatch = batches.find(b => b.id === selectedBatchId);
  const isFrozen = activeBatch?.status === BatchStatus.FROZEN;

  useEffect(() => {
    const fetchData = async () => {
      if (!selectedDept) return;
      const allUsers = await MockDB.getUsers();
      const filtered = allUsers.filter(u => 
        u.role === UserRole.STUDENT && 
        u.department === selectedDept && 
        u.studyYear === selectedYear
      );
      setStudents(filtered);
      if (selectedBatchId && subject) {
        const records = await MockDB.getMarkRecords(selectedBatchId);
        const filteredRecords = records.filter(r => r.subject === subject);
        const existing: Record<string, number> = {};
        filteredRecords.forEach(r => existing[r.studentId] = r.marks);
        setMarkData(existing);
      } else {
        setMarkData({});
      }
    };
    fetchData();
  }, [selectedDept, selectedYear, selectedBatchId, subject]);

  const handleBatchChange = (id: string) => {
    setSelectedBatchId(id);
    const batch = batches.find(b => b.id === id);
    if (batch && batch.subjects && batch.subjects.length > 0) {
      setSubject(batch.subjects[0]);
    } else {
      setSubject('');
    }
  };

  const handleMarkChange = (studentId: string, val: string) => {
    if (isFrozen) return;
    const num = parseInt(val) || 0;
    setMarkData(prev => ({ ...prev, [studentId]: Math.min(100, num) }));
  };

  const handleSave = async () => {
    if (isFrozen) {
      setStatus({ type: 'error', msg: 'Batch is frozen.' });
      return;
    }
    
    setStatus({ type: 'info', msg: 'Synchronizing performance data...' });

    for (const s of students) {
      const marks = markData[s.id] || 0;
      const record: MarkRecord = {
        id: crypto.randomUUID(),
        batchId: selectedBatchId,
        studentId: s.id,
        subject: subject,
        marks: marks,
        maxMarks: 100,
        updatedAt: new Date().toISOString(),
        updatedBy: user?.id || 'system'
      };
      await MockDB.upsertMarkRecord(record);

      const notif: Notification = {
        id: crypto.randomUUID(),
        userId: s.id,
        message: `Academic Update: Your marks for ${subject} (${activeBatch?.name}) have been updated to ${marks}/100.`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'MARK_UPDATE'
      };
      await MockDB.addNotification(notif);
    }
    
    setStatus({ type: 'success', msg: `Marks synchronized successfully.` });
    setTimeout(() => setStatus(null), 3000);
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Mark Entry">
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Performance Entry">
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase">Batch Cycle</label>
            <select value={selectedBatchId} onChange={e => handleBatchChange(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none">
              {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase">Subject Unit</label>
            <select value={subject} onChange={e => setSubject(e.target.value)} disabled={!activeBatch?.subjects?.length} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none">
              {activeBatch?.subjects?.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase">Department</label>
            <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none">
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase">Cohort Year</label>
            <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none">
              {['1st Year', '2nd Year', '3rd Year', '4th Year'].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-[3rem] overflow-hidden shadow-xl">
          <table className="w-full text-left">
            <thead className="bg-slate-950/50">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase">Student Identification</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase text-right">Score (Max 100)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {students.map(s => (
                <tr key={s.id} className="hover:bg-white/[0.02]">
                  <td className="px-8 py-5">
                     <p className="text-sm font-black text-white uppercase">{s.name}</p>
                     <p className="text-[10px] text-slate-500 font-mono">{s.regNo}</p>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <input type="number" value={markData[s.id] || ''} onChange={e => handleMarkChange(s.id, e.target.value)} disabled={isFrozen} className="w-24 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-center text-white font-black outline-none focus:ring-1 focus:ring-indigo-500" />
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr><td colSpan={2} className="py-20 text-center text-slate-600 font-black uppercase text-[10px]">No students found for this selection</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-center">
          <button onClick={handleSave} disabled={isFrozen || !subject || students.length === 0} className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase shadow-xl hover:bg-indigo-500 transition-all active:scale-95 disabled:opacity-20">Sync Performance Data</button>
        </div>
        {status && <div className={`p-4 rounded-2xl border text-center font-black uppercase text-xs ${status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>{status.msg}</div>}
      </div>
    </DashboardLayout>
  );
};

export default MarkEntry;
