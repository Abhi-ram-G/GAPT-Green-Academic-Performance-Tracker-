
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Course, AcademicBatch } from '../types';
import { MockDB } from '../store';

const INSTITUTIONAL_DEPARTMENTS = [
  'Artificial Intelligence & Data Science', 'Artificial Intelligence & Machine Learning',
  'Computer Science & Engineering', 'Computer Science & Business Systems',
  'Information Technology', 'Mechanical Engineering', 'Civil Engineering',
  'Electronics & Communication Engineering', 'Electrical & Electronics Engineering',
  'Biomedical Engineering', 'Agricultural Engineering', 'Food Technology',
  'Fashion Technology', 'Mechatronics Engineering', 'Automobile Engineering',
  'MBA', 'MCA'
].sort();

const INSTITUTIONAL_DEGREES = ['B.E', 'B.Tech', 'M.E', 'M.Tech', 'MBA', 'MCA', 'Ph.D', 'Post Graduate'];

const DepartmentManagement: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<AcademicBatch[]>([]);
  const [isAddBatchModalOpen, setIsAddBatchModalOpen] = useState(false);
  const [isAddDeptModalOpen, setIsAddDeptModalOpen] = useState(false);
  
  const [viewMode, setViewMode] = useState<'BATCHES' | 'REGISTRY'>('BATCHES');
  const [batchTypeFilter, setBatchTypeFilter] = useState<'UG' | 'PG'>('UG');

  const [newBatch, setNewBatch] = useState({ name: '', startYear: 2024, endYear: 2028, batchType: 'UG' as 'UG' | 'PG', selectedDepts: [] as string[] });
  const [newCourse, setNewCourse] = useState({ name: '', degree: '', domain: 'CSE Cluster', batchType: 'UG' as 'UG' | 'PG' });

  // Fixed: Added async function inside useEffect to correctly await promises from MockDB
  useEffect(() => {
    const loadData = async () => {
      const cur = await MockDB.getCurriculum();
      const bat = await MockDB.getAcademicBatches();
      setCourses(cur);
      setBatches(bat);
    };
    loadData();
  }, []);

  const persist = (updatedCourses: Course[], updatedBatches: AcademicBatch[]) => {
    setCourses(updatedCourses);
    setBatches(updatedBatches);
    MockDB.saveCurriculum(updatedCourses);
    MockDB.saveAcademicBatches(updatedBatches);
  };

  const deleteBatch = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Permanently remove this cohort from the system?')) {
      const updated = batches.filter(b => b.id !== id);
      persist(courses, updated);
    }
  };

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const batch: AcademicBatch = {
      id: crypto.randomUUID(),
      name: newBatch.name || `${newBatch.startYear} - ${newBatch.endYear} Cohort`,
      startYear: newBatch.startYear,
      endYear: newBatch.endYear,
      batchType: newBatch.batchType,
      departmentIds: newBatch.selectedDepts
    };
    persist(courses, [...batches, batch]);
    setIsAddBatchModalOpen(false);
    setNewBatch({ name: '', startYear: 2024, endYear: 2028, batchType: 'UG', selectedDepts: [] });
  };

  const handleCreateDept = (e: React.FormEvent) => {
    e.preventDefault();
    const course: Course = {
      id: crypto.randomUUID(),
      name: newCourse.name,
      degree: newCourse.degree,
      domain: newCourse.domain,
      batchType: newCourse.batchType,
      subjects: []
    };
    const updatedCourses = [...courses, course];
    if (isAddBatchModalOpen) {
      setNewBatch(prev => ({ ...prev, selectedDepts: [...prev.selectedDepts, course.id] }));
    }
    persist(updatedCourses, batches);
    setIsAddDeptModalOpen(false);
    setNewCourse({ ...newCourse, name: '', degree: '' });
  };

  const deleteCourse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this department from the master registry? This will also unregister it from all active batches.')) {
      const updatedBatches = batches.map(b => ({
        ...b,
        departmentIds: b.departmentIds.filter(did => did !== id)
      }));
      persist(courses.filter(c => c.id !== id), updatedBatches);
    }
  };

  const toggleDeptInBatch = (deptId: string) => {
    setNewBatch(prev => ({
      ...prev,
      selectedDepts: prev.selectedDepts.includes(deptId) 
        ? prev.selectedDepts.filter(id => id !== deptId)
        : [...prev.selectedDepts, deptId]
    }));
  };

  const coursesByDomain = useMemo(() => {
    const groups: Record<string, Course[]> = {};
    courses.forEach(c => {
      if (!groups[c.domain]) groups[c.domain] = [];
      groups[c.domain].push(c);
    });
    return groups;
  }, [courses]);

  const filteredBatches = batches.filter(b => b.batchType === batchTypeFilter);

  return (
    <DashboardLayout title="Academic Structure">
      <div className="max-w-6xl mx-auto py-2">
        <div className="flex items-center justify-center gap-4 mb-10">
          <button type="button" onClick={() => setViewMode('BATCHES')} className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest border transition-all ${viewMode === 'BATCHES' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'bg-slate-900 text-slate-500 border-slate-800'}`}>Academic Batches</button>
          <button type="button" onClick={() => setViewMode('REGISTRY')} className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest border transition-all ${viewMode === 'REGISTRY' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'bg-slate-900 text-slate-500 border-slate-800'}`}>Master Registry</button>
        </div>

        {viewMode === 'BATCHES' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl">
              <div>
                <h3 className="text-white font-black text-2xl lowercase tracking-tight">Academic Cohorts</h3>
                <div className="flex bg-slate-950 p-1 rounded-xl mt-3 border border-slate-800 w-fit">
                  <button onClick={() => setBatchTypeFilter('UG')} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${batchTypeFilter === 'UG' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}>UG Division</button>
                  <button onClick={() => setBatchTypeFilter('PG')} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${batchTypeFilter === 'PG' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}>PG Division</button>
                </div>
              </div>
              <button onClick={() => { setNewBatch({...newBatch, batchType: batchTypeFilter}); setIsAddBatchModalOpen(true); }} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
                Initialize Batch
              </button>
            </div>

            <div className="space-y-5 pb-20">
              {filteredBatches.map(batch => (
                <div key={batch.id} onClick={() => navigate(`/admin/departments/batch/${batch.id}`)} className="bg-[#0b1224] border border-indigo-500/20 rounded-[2.5rem] p-8 cursor-pointer flex items-center justify-between group transition-all duration-300 hover:border-indigo-500/50 hover:bg-[#0e162b] shadow-lg">
                  <div className="flex items-center gap-8">
                    <div className="w-16 h-16 rounded-full bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-black text-2xl shadow-[0_0_15px_rgba(79,70,229,0.15)]">
                      {batch.startYear.toString().slice(-2)}
                    </div>
                    <div>
                      <h4 className="text-indigo-400 font-black text-2xl uppercase tracking-tighter leading-tight group-hover:text-indigo-300 transition-colors">
                        {batch.startYear} - {batch.endYear} COHORT
                      </h4>
                      <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.4em] mt-2">{batch.startYear} — {batch.endYear}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <div className="bg-[#080d1a] px-8 py-5 rounded-[1.5rem] border border-white/5 flex items-center justify-center">
                      <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                        {batch.departmentIds.length} DEPARTMENTS REGISTERED
                      </span>
                    </div>
                    <div className="text-indigo-400 group-hover:translate-x-1 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"></path></svg>
                    </div>
                    <button type="button" onClick={(e) => deleteBatch(batch.id, e)} className="p-3 bg-slate-950 border-2 border-white/10 rounded-xl text-red-500 hover:text-white hover:bg-red-600 hover:border-red-500 transition-all active:scale-95">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {viewMode === 'REGISTRY' && (
          <div className="animate-in fade-in duration-500 space-y-12 pb-20">
            <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl">
              <div>
                <h3 className="text-white font-black text-2xl lowercase tracking-tight">Institutional Registry</h3>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Master list of all authorized academic branches</p>
              </div>
              <button onClick={() => setIsAddDeptModalOpen(true)} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
                Register Branch
              </button>
            </div>

            {Object.entries(coursesByDomain).map(([domain, domainCourses]) => (
              <div key={domain} className="space-y-6">
                <div className="flex items-center gap-4 px-4">
                  <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>
                  <h4 className="text-white font-black text-sm uppercase tracking-[0.2em]">{domain}</h4>
                  <span className="text-[10px] text-slate-600 font-bold">{domainCourses.length} Branches</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {domainCourses.map(dept => (
                     <div key={dept.id} className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 group hover:border-emerald-500/30 transition-all flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-6">
                           <div className="min-w-0">
                             <h5 className="text-white font-black text-lg uppercase truncate leading-tight group-hover:text-emerald-400 transition-colors">{dept.name}</h5>
                             <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">{dept.degree} • {dept.batchType}</p>
                           </div>
                           <button type="button" onClick={(e) => deleteCourse(dept.id, e)} className="p-2.5 text-slate-500 hover:text-white hover:bg-red-600/80 bg-slate-950/50 rounded-xl transition-all border border-white/5 active:scale-95">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                           </button>
                        </div>
                     </div>
                   ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Initialize Batch Modal */}
      {isAddBatchModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-[#1e293b] border border-white/10 p-10 rounded-[3rem] max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-200 my-10">
            <h3 className="text-2xl font-black text-white mb-8 lowercase tracking-tight">Initialize academic cohort</h3>
            <form onSubmit={handleCreateBatch} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Cohort Nomenclature</label>
                  <input type="text" required placeholder="Batch of 2024" value={newBatch.name} onChange={e => setNewBatch({...newBatch, name: e.target.value})} className="w-full bg-slate-950 border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:ring-1 focus:ring-indigo-500 transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Academic Division</label>
                  <div className="grid grid-cols-2 gap-3 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                    <button type="button" onClick={() => setNewBatch({...newBatch, batchType: 'UG'})} className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${newBatch.batchType === 'UG' ? 'bg-emerald-600 text-white' : 'text-slate-500'}`}>UG</button>
                    <button type="button" onClick={() => setNewBatch({...newBatch, batchType: 'PG'})} className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${newBatch.batchType === 'PG' ? 'bg-emerald-600 text-white' : 'text-slate-500'}`}>PG</button>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assign Initial Branches</label>
                <div className="max-h-64 overflow-y-auto custom-scrollbar space-y-6 pr-2">
                  {Object.entries(coursesByDomain).map(([domain, domainCourses]) => {
                    const filtered = domainCourses.filter(c => c.batchType === newBatch.batchType);
                    if (filtered.length === 0) return null;
                    return (
                      <div key={domain} className="space-y-3">
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest ml-1">{domain}</p>
                        <div className="grid grid-cols-2 gap-3">
                          {filtered.map(dept => {
                            const isSelected = newBatch.selectedDepts.includes(dept.id);
                            return (
                              <button key={dept.id} type="button" onClick={() => toggleDeptInBatch(dept.id)} className={`px-5 py-4 rounded-[1.5rem] text-[10px] font-black uppercase border transition-all ${isSelected ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                                {dept.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-4">
                <button type="button" onClick={() => setIsAddBatchModalOpen(false)} className="flex-1 py-4 text-xs font-black text-slate-500 uppercase">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white rounded-[2rem] text-xs font-black uppercase tracking-widest">Authorize Batch</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Department Modal */}
      {isAddDeptModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4">
          <div className="bg-[#1e293b] border border-white/10 p-10 rounded-[3rem] max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-white mb-8 lowercase tracking-tight">Register institutional branch</h3>
            <form onSubmit={handleCreateDept} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Branch Name</label>
                <input list="dept-options" type="text" required value={newCourse.name} onChange={e => setNewCourse({...newCourse, name: e.target.value})} className="w-full bg-slate-950 border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:ring-1 focus:ring-emerald-500" />
                <datalist id="dept-options">{INSTITUTIONAL_DEPARTMENTS.map(d => <option key={d} value={d} />)}</datalist>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Degree</label>
                <input list="degree-options" type="text" required value={newCourse.degree} onChange={e => setNewCourse({...newCourse, degree: e.target.value})} className="w-full bg-slate-950 border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:ring-1 focus:ring-emerald-500" />
                <datalist id="degree-options">{INSTITUTIONAL_DEGREES.map(d => <option key={d} value={d} />)}</datalist>
              </div>
              <div className="flex gap-4 pt-8">
                <button type="button" onClick={() => setIsAddDeptModalOpen(false)} className="flex-1 py-4 text-xs font-black text-slate-500 uppercase">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white rounded-[2rem] text-xs font-black uppercase tracking-widest">Authorize Branch</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default DepartmentManagement;
