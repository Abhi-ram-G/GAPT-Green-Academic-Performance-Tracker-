
import React, { useContext, useState, useEffect, useMemo } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { AuthContext } from '../AuthContext';
import { MockDB } from '../store';
import { Course, Subject } from '../types';

const StaffMaterials: React.FC = () => {
  const { user } = useContext(AuthContext);
  const [curriculum, setCurriculum] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'info', msg: string } | null>(null);

  // Fixed: handle asynchronous getCurriculum call in useEffect
  useEffect(() => {
    const refresh = async () => {
      const cur = await MockDB.getCurriculum();
      setCurriculum(cur);
    };
    refresh();
    const interval = setInterval(refresh, 5000);
    return () => clearInterval(interval);
  }, []);

  const staffCourses = useMemo(() => {
    // Filter curriculum based on staff department or assignment
    const deptBase = user?.department?.split(' (')[0] || '';
    return curriculum.filter(c => c.name.includes(deptBase));
  }, [curriculum, user?.department]);

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    setSelectedSubject(null);
  };

  const handleSelectSubject = (subject: Subject) => {
    setSelectedSubject(subject);
  };

  // Fixed: handleUpload made asynchronous to correctly await MockDB calls
  const handleUpload = async (lIdx: number) => {
    if (!selectedCourse || !selectedSubject) return;
    
    const fileName = prompt("Enter Material Reference / Filename:", `Lesson_${lIdx + 1}_Plan.pdf`);
    if (fileName === null) return;

    const updatedMaterials = [...(selectedSubject.materials || [])];
    // Pad array if needed
    while (updatedMaterials.length < selectedSubject.lessonsCount) {
        updatedMaterials.push('');
    }
    updatedMaterials[lIdx] = fileName;

    await MockDB.updateSubjectMaterials(selectedCourse.id, selectedSubject.id, updatedMaterials);
    
    // Local update for immediate feedback
    const updatedSubject = { ...selectedSubject, materials: updatedMaterials };
    setSelectedSubject(updatedSubject);
    const refreshedCurriculum = await MockDB.getCurriculum();
    setCurriculum(refreshedCurriculum);

    setStatus({ type: 'success', msg: `Material uploaded for Module ${lIdx + 1}` });
    setTimeout(() => setStatus(null), 3000);
  };

  const isSubjectComplete = (subj: Subject) => {
    return (
      subj.materials &&
      subj.materials.length === subj.lessonsCount &&
      subj.materials.every(m => !!m)
    );
  };

  return (
    <DashboardLayout title="Faculty Content Portal">
      <div className="max-w-6xl mx-auto space-y-8 pb-24">
        
        <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl -mr-40 -mt-40"></div>
          <div className="relative z-10 space-y-2">
            <h2 className="text-white font-black text-3xl lowercase tracking-tight">Lesson Material management</h2>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">Maintain authorized curriculum assets for your department</p>
          </div>
        </div>

        {status && (
          <div className={`p-4 rounded-2xl border text-center text-xs font-black uppercase tracking-widest animate-in fade-in slide-in-from-top-2 ${status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-blue-500/10 border-blue-500/20 text-blue-400'}`}>
            {status.msg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Course & Subject Selection */}
          <div className="space-y-6">
            <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-4">Authorized Units</h3>
            <div className="space-y-4">
              {staffCourses.length === 0 ? (
                <div className="p-10 border-2 border-dashed border-slate-800 rounded-[2rem] text-center">
                  <p className="text-slate-600 text-[10px] font-black uppercase">No branches assigned</p>
                </div>
              ) : (
                staffCourses.map(course => (
                  <div key={course.id} className="space-y-2">
                    <button 
                      onClick={() => handleSelectCourse(course)}
                      className={`w-full p-5 rounded-[1.5rem] border text-left transition-all ${selectedCourse?.id === course.id ? 'bg-indigo-600/10 border-indigo-500/30' : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'}`}
                    >
                      <p className="text-xs font-black text-white uppercase truncate">{course.name}</p>
                      <p className="text-[8px] text-slate-500 font-mono mt-1">{course.degree} • Registry ID: {course.id.split('-')[0].toUpperCase()}</p>
                    </button>
                    
                    {selectedCourse?.id === course.id && (
                      <div className="pl-4 space-y-2 animate-in slide-in-from-left-2 duration-300">
                        {course.subjects.map(subj => {
                          const complete = isSubjectComplete(subj);
                          return (
                            <button 
                              key={subj.id}
                              onClick={() => handleSelectSubject(subj)}
                              className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all ${selectedSubject?.id === subj.id ? 'bg-white/5 border-white/20' : 'bg-slate-900 border-slate-800 hover:bg-slate-800/50'}`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className={`w-1.5 h-6 rounded-full ${complete ? 'bg-emerald-500' : 'bg-slate-700'}`}></div>
                                <p className="text-[11px] font-black text-slate-300 uppercase truncate">{subj.name}</p>
                              </div>
                              {complete && <svg className="w-3 h-3 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Module Material Editor */}
          <div className="lg:col-span-2">
            {!selectedSubject ? (
              <div className="h-full flex flex-col items-center justify-center py-20 border-4 border-dashed border-slate-800 rounded-[3rem]">
                <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center text-slate-700 mb-4">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                </div>
                <p className="text-slate-600 font-black uppercase tracking-widest text-xs">Select a unit to manage content</p>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8 md:p-12 shadow-2xl animate-in fade-in duration-500">
                <div className="flex items-center justify-between mb-10 pb-6 border-b border-slate-800">
                   <div>
                      <h4 className="text-white font-black text-2xl uppercase tracking-tighter">{selectedSubject.name}</h4>
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">{selectedSubject.code} • {selectedSubject.credits} Credits • Sem {selectedSubject.semester}</p>
                   </div>
                   <div className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${isSubjectComplete(selectedSubject) ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
                      {isSubjectComplete(selectedSubject) ? 'Repository Optimized' : 'Upload in Progress'}
                   </div>
                </div>

                <div className="space-y-4">
                   {Array.from({ length: selectedSubject.lessonsCount }).map((_, lIdx) => {
                     const material = selectedSubject.materials?.[lIdx];
                     const lessonName = selectedSubject.lessonNames?.[lIdx] || `Module ${lIdx + 1}`;
                     return (
                       <div key={lIdx} className={`p-6 rounded-[2rem] border transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group ${material ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-slate-950/40 border-white/5'}`}>
                          <div className="flex items-center gap-6">
                             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black transition-all ${material ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'}`}>
                               {lIdx + 1}
                             </div>
                             <div>
                                <p className="text-white font-black text-sm uppercase tracking-tight">{lessonName}</p>
                                {material ? (
                                  <p className="text-[10px] text-emerald-400/60 font-mono mt-1 flex items-center gap-2">
                                     <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg>
                                     {material}
                                  </p>
                                ) : (
                                  <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest mt-1">Pending Digital Deployment</p>
                                )}
                             </div>
                          </div>

                          <button 
                             onClick={() => handleUpload(lIdx)}
                             className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${material ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500'}`}
                          >
                             {material ? 'Overwrite Content' : 'Deploy Material'}
                          </button>
                       </div>
                     );
                   })}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default StaffMaterials;
