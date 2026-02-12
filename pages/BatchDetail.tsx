import React, { useState, useEffect, useMemo, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Course, Subject, AcademicBatch, UserRole, BatchCurriculumStatus } from '../types';
import { MockDB } from '../store';
import { AuthContext } from '../AuthContext';

const BatchDetail: React.FC = () => {
  const { batchId } = useParams<{ batchId: string }>();
  const navigate = useNavigate();
  const { user, currentView } = useContext(AuthContext);
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<AcademicBatch[]>([]);
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState(false);
  const [isAddDeptModalOpen, setIsAddDeptModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [deptStatuses, setDeptStatuses] = useState<Record<string, BatchCurriculumStatus>>({});

  const [subjectStep, setSubjectStep] = useState(1);
  const [uploadedMaterials, setUploadedMaterials] = useState<string[]>([]);
  const [lessonNames, setLessonNames] = useState<string[]>([]);
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
  const [newSubject, setNewSubject] = useState({ code: '', name: '', credits: 3, semester: 1, lessonsCount: 1 });
  
  const [expandedSemesters, setExpandedSemesters] = useState<Record<string, number | null>>({});
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      const fetchedCourses = await MockDB.getCurriculum();
      const fetchedBatches = await MockDB.getAcademicBatches();
      setCourses(fetchedCourses);
      setBatches(fetchedBatches);
      
      const activeBatch = fetchedBatches.find(b => b.id === batchId);
      if (activeBatch && batchId) {
        const statuses: Record<string, BatchCurriculumStatus> = {};
        for (const deptId of activeBatch.departmentIds) {
          statuses[deptId] = await MockDB.getCurriculumStatus(batchId, deptId);
        }
        setDeptStatuses(statuses);
      }
    };
    loadData();
  }, [batchId, refreshTrigger]);

  const persist = (updatedCourses: Course[], updatedBatches: AcademicBatch[]) => {
    setCourses(updatedCourses);
    setBatches(updatedBatches);
    MockDB.saveCurriculum(updatedCourses);
    MockDB.saveAcademicBatches(updatedBatches);
  };

  const activeBatch = useMemo(() => batches.find(b => b.id === batchId), [batches, batchId]);
  const batchDepartments = useMemo(() => {
    if (!activeBatch) return [];
    return activeBatch.departmentIds.map(id => courses.find(c => c.id === id)).filter(Boolean) as Course[];
  }, [activeBatch, courses]);

  const handleUpdateStatus = async (deptId: string, status: BatchCurriculumStatus) => {
    if (!batchId) return;
    await MockDB.setCurriculumStatus(batchId, deptId, status);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleRemoveDeptFromBatch = (deptId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeBatch || !confirm('Unregister this department from the current batch registry?')) return;
    const updatedBatches = batches.map(b => b.id === activeBatch.id ? { ...b, departmentIds: b.departmentIds.filter(id => id !== deptId) } : b);
    persist(courses, updatedBatches);
  };

  const handleEditSubject = (courseId: string, subject: Subject) => {
    setSelectedCourseId(courseId);
    setEditingSubjectId(subject.id);
    setNewSubject({ code: subject.code, name: subject.name, credits: subject.credits, semester: subject.semester || 1, lessonsCount: subject.lessonsCount });
    setUploadedMaterials(subject.materials || []);
    setLessonNames(subject.lessonNames || []);
    setSelectedStaffIds(subject.assignedStaffIds || []);
    setIsAddSubjectModalOpen(true);
    setSubjectStep(1);
  };

  const handleDeleteSubject = (courseId: string, subjectId: string, subjectName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to permanently delete the unit "${subjectName}"? This action cannot be undone.`)) return;
    const updatedCourses = courses.map(c => c.id === courseId ? { ...c, subjects: c.subjects.filter(s => s.id !== subjectId) } : c);
    persist(updatedCourses, batches);
  };

  const toggleSemesterExpansion = (deptId: string, semIndex: number) => {
    setExpandedSemesters(prev => ({ ...prev, [deptId]: prev[deptId] === semIndex ? null : semIndex }));
  };

  if (!activeBatch) {
    return <DashboardLayout title="Batch Detail"><div className="py-24 text-center"><button onClick={() => navigate('/admin/departments')} className="text-primary font-black uppercase">Cohort not found. Return to Registry</button></div></DashboardLayout>;
  }

  const isAdmin = currentView === UserRole.ADMIN;
  const isHOD = currentView === UserRole.HOD || currentView === UserRole.DEAN;

  return (
    <DashboardLayout title={`Batch Analysis: ${activeBatch.name}`}>
      <div className="max-w-6xl mx-auto space-y-10 pb-20">
        
        {/* Cohort Header */}
        <div className="bg-surface-component border border-border-subtle rounded-[2.5rem] p-10 flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
           <div className="flex items-center gap-10">
              <div className="w-28 h-28 rounded-[2rem] bg-primary flex items-center justify-center text-white font-black text-5xl shadow-xl shadow-primary/20 shrink-0">
                {activeBatch.startYear.toString().slice(-2)}
              </div>
              <div>
                <h4 className="text-text-primary font-black text-4xl uppercase tracking-tighter leading-tight">{activeBatch.name}</h4>
                <div className="flex items-center gap-2 mt-4">
                   <p className="text-text-muted text-[10px] font-black uppercase tracking-[0.6em]">{activeBatch.startYear} — {activeBatch.endYear}</p>
                   <span className="text-text-muted/60 font-black text-[10px] uppercase tracking-widest">• {activeBatch.batchType} DIVISION</span>
                </div>
              </div>
           </div>

           <div className="flex items-center gap-4">
              <div className="bg-surface-deep p-2 pl-8 rounded-2xl flex items-center gap-6 border border-border-subtle group">
                <span className="text-[10px] font-black text-primary uppercase tracking-widest">{batchDepartments.length} REGISTERED</span>
                {isAdmin && (
                  <button onClick={() => setIsAddDeptModalOpen(true)} className="w-10 h-10 bg-white/10 hover:bg-primary hover:text-white text-text-muted rounded-xl transition-all flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
                  </button>
                )}
              </div>
              
              <button onClick={() => navigate('/admin/departments')} className="w-14 h-14 bg-surface-elevated hover:bg-black/5 dark:hover:bg-white/10 border border-border-subtle text-text-muted rounded-2xl flex items-center justify-center transition-all active:scale-95 shadow-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
              </button>
           </div>
        </div>

        {/* Department List */}
        <div className="space-y-6">
           {batchDepartments.map((dept) => {
              const status = deptStatuses[dept.id] || BatchCurriculumStatus.FROZEN;
              const isEngineering = dept.degree === 'B.E' || dept.degree === 'B.Tech';
              
              return (
                <div key={dept.id} className="relative bg-surface-component border border-border-subtle p-10 rounded-[3rem] shadow-xl transition-all hover:border-primary/20 group/card">
                  
                  {(isAdmin || isHOD) && (
                    <button 
                      onClick={(e) => handleRemoveDeptFromBatch(dept.id, e)} 
                      className="absolute top-10 right-10 w-12 h-12 bg-surface-elevated/50 hover:bg-red-500/10 text-text-muted hover:text-red-500 rounded-2xl transition-all z-20 flex items-center justify-center group border border-border-subtle"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  )}

                  <div className="flex flex-col gap-10">
                     <div className="flex items-center gap-8">
                        <div className="w-20 h-20 rounded-[2rem] bg-surface-elevated border border-border-subtle flex items-center justify-center text-primary font-black text-3xl shadow-inner group-hover/card:scale-105 transition-transform shrink-0">
                          {dept.name[0]}
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-text-primary font-black text-3xl uppercase truncate tracking-tighter group-hover/card:text-primary transition-colors">{dept.name}</h5>
                          <p className="text-text-muted text-[10px] font-black uppercase tracking-[0.4em] mt-3 flex items-center gap-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> 
                            {dept.degree} 
                            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> 
                            {dept.domain}
                          </p>
                        </div>
                     </div>

                     <div className="space-y-4">
                        {Array.from({ length: isEngineering ? 8 : 4 }).map((_, sIdx) => {
                          const semNum = sIdx + 1;
                          const isExpanded = expandedSemesters[dept.id] === semNum;
                          const semSubjects = dept.subjects.filter(s => s.semester === semNum);
                          
                          return (
                            <div key={semNum} className="space-y-2">
                              <button 
                                onClick={() => toggleSemesterExpansion(dept.id, semNum)} 
                                className={`w-full flex items-center justify-between p-8 rounded-[2rem] border transition-all ${isExpanded ? 'bg-surface-elevated border-primary/30' : 'bg-surface-elevated/40 border-border-subtle hover:bg-surface-elevated/60'}`}
                              >
                                <div className="flex items-center gap-6">
                                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm transition-all ${isExpanded ? 'bg-primary text-white shadow-lg' : 'bg-surface-component text-text-muted border border-border-subtle'}`}>
                                    {semNum}
                                  </div>
                                  <div className="text-left">
                                    <p className="text-text-primary font-black text-base uppercase tracking-tight">Semester {semNum}</p>
                                    <p className="text-text-muted text-[10px] font-bold uppercase mt-1 tracking-widest">{semSubjects.length} Authorized Units</p>
                                  </div>
                                </div>
                                
                                <div className={`w-10 h-10 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center transition-all ${isExpanded ? 'rotate-180 bg-primary/20 text-primary' : 'text-text-muted'}`}>
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path>
                                  </svg>
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-4 duration-300">
                                  {semSubjects.length === 0 ? (
                                    <div className="col-span-2 py-12 bg-surface-deep/20 border border-dashed border-border-subtle rounded-[2rem] text-center">
                                      <p className="text-[10px] text-text-muted/60 font-black uppercase tracking-widest">No curriculum records available for this term</p>
                                    </div>
                                  ) : (
                                    semSubjects.map(s => (
                                      <div key={s.id} className="p-8 bg-surface-elevated border border-border-subtle rounded-[2.5rem] flex flex-col justify-between group/sub">
                                        <div className="flex justify-between items-start mb-6">
                                          <div>
                                            <p className="text-xs font-black text-primary uppercase tracking-[0.2em] mb-2">{s.code}</p>
                                            <h6 className="text-text-primary font-black text-lg uppercase tracking-tight leading-tight">{s.name}</h6>
                                          </div>
                                          {(isAdmin || isHOD) && status === BatchCurriculumStatus.EDITABLE && (
                                            <div className="flex gap-2">
                                              <button onClick={() => handleEditSubject(dept.id, s)} className="w-10 h-10 bg-surface-component text-text-muted hover:text-primary rounded-xl transition-all border border-border-subtle flex items-center justify-center">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                              </button>
                                              <button onClick={(e) => handleDeleteSubject(dept.id, s.id, s.name, e)} className="w-10 h-10 bg-surface-component text-text-muted hover:text-red-500 rounded-xl transition-all border border-border-subtle flex items-center justify-center">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                        <div className="flex items-center justify-between pt-6 border-t border-black/5 dark:border-white/[0.03]">
                                           <span className="text-[9px] font-black text-text-muted uppercase tracking-widest">{s.lessonsCount} Digital Modules</span>
                                           <span className="text-[10px] font-black text-primary uppercase tracking-widest">{s.credits} Credits</span>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                  {status === BatchCurriculumStatus.EDITABLE && (isAdmin || isHOD) && (
                                    <button 
                                      onClick={() => { setSelectedCourseId(dept.id); setEditingSubjectId(null); setIsAddSubjectModalOpen(true); }} 
                                      className="w-full col-span-1 md:col-span-2 py-8 border-2 border-dashed border-border-subtle hover:border-primary/50 rounded-[2.5rem] text-[10px] font-black uppercase text-text-muted hover:text-primary transition-all flex items-center justify-center gap-3"
                                    >
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
                                      Authorize New Course Module
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                     </div>
                  </div>
                </div>
              );
           })}
        </div>
      </div>

      {/* Initialize Subject Modal */}
      {isAddSubjectModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
           <div className="bg-surface-elevated border border-border-subtle p-10 rounded-[3rem] max-w-lg w-full shadow-2xl animate-in zoom-in-95">
              <h3 className="text-2xl font-black text-text-primary mb-10 lowercase tracking-tight">
                {editingSubjectId ? 'modify subject data' : 'register new unit'}
              </h3>
              
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <label className="text-[9px] font-black text-text-muted uppercase tracking-widest ml-1">Subject Code</label>
                     <input 
                       type="text" value={newSubject.code} onChange={e => setNewSubject({...newSubject, code: e.target.value.toUpperCase()})}
                       placeholder="AD23101" className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-text-primary font-bold outline-none focus:ring-1 focus:ring-primary" 
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[9px] font-black text-text-muted uppercase tracking-widest ml-1">Credits</label>
                     <input 
                       type="number" value={newSubject.credits} onChange={e => setNewSubject({...newSubject, credits: parseInt(e.target.value)})}
                       className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-text-primary font-bold outline-none focus:ring-1 focus:ring-primary" 
                     />
                   </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-text-muted uppercase tracking-widest ml-1">Subject Nomenclature</label>
                  <input 
                    type="text" value={newSubject.name} onChange={e => setNewSubject({...newSubject, name: e.target.value})}
                    placeholder="E.g. Machine Learning" className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-text-primary font-bold outline-none focus:ring-1 focus:ring-primary" 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <label className="text-[9px] font-black text-text-muted uppercase tracking-widest ml-1">Term Semester</label>
                     <select 
                       value={newSubject.semester} onChange={e => setNewSubject({...newSubject, semester: parseInt(e.target.value)})}
                       className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-text-primary font-bold outline-none appearance-none cursor-pointer"
                     >
                        {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                     </select>
                   </div>
                   <div className="space-y-2">
                     <label className="text-[9px] font-black text-text-muted uppercase tracking-widest ml-1">Lessons/Modules</label>
                     <input 
                       type="number" value={newSubject.lessonsCount} onChange={e => setNewSubject({...newSubject, lessonsCount: parseInt(e.target.value)})}
                       className="w-full bg-surface-deep border border-border-subtle rounded-2xl px-6 py-4 text-text-primary font-bold outline-none" 
                     />
                   </div>
                </div>

                <div className="flex gap-4 pt-8">
                   <button onClick={() => setIsAddSubjectModalOpen(false)} className="flex-1 py-4 text-sm font-black text-text-muted uppercase">Cancel</button>
                   <button 
                     onClick={() => {
                        if (!selectedCourseId) return;
                        const subject: Subject = { 
                          id: editingSubjectId || crypto.randomUUID(), 
                          ...newSubject,
                          code: newSubject.code.toUpperCase(),
                          materials: uploadedMaterials, 
                          lessonNames: lessonNames, 
                          assignedStaffIds: selectedStaffIds 
                        };
                        const updatedCourses = courses.map(c => c.id === selectedCourseId ? { ...c, subjects: editingSubjectId ? c.subjects.map(s => s.id === editingSubjectId ? subject : s) : [...c.subjects, subject] } : c);
                        persist(updatedCourses, batches);
                        setIsAddSubjectModalOpen(false);
                        setEditingSubjectId(null);
                     }}
                     className="flex-1 py-4 bg-primary text-white rounded-[2rem] text-sm font-black uppercase shadow-xl"
                   >
                     {editingSubjectId ? 'Update Module' : 'Authorize Unit'}
                   </button>
                </div>
              </div>
           </div>
        </div>
      )}

    </DashboardLayout>
  );
};

export default BatchDetail;