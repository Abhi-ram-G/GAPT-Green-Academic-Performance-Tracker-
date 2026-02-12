import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { UserRole, Feature, AccessLevel, PermissionMap } from '../types';
import { MockDB } from '../store';

const ManageAccess: React.FC = () => {
  const [permissions, setPermissions] = useState<Record<UserRole, PermissionMap>>({} as any);
  const [isLoading, setIsLoading] = useState(true);
  const [activeDropdown, setActiveDropdown] = useState<{ role: UserRole, feature: Feature } | null>(null);

  const roles = [UserRole.STUDENT, UserRole.STAFF, UserRole.HOD, UserRole.DEAN, UserRole.ADMIN];
  const features = Object.values(Feature);

  useEffect(() => {
    fetchPerms();
  }, []);

  const fetchPerms = async () => {
    setIsLoading(true);
    const perms = await MockDB.getPermissions();
    setPermissions(perms);
    setIsLoading(false);
  };

  const handleUpdateLevel = async (role: UserRole, feature: Feature, level: AccessLevel) => {
    await MockDB.updatePermissions(role, feature, level);
    const updatedPerms = await MockDB.getPermissions();
    setPermissions(updatedPerms);
    setActiveDropdown(null);

    await MockDB.addNotification({
      id: crypto.randomUUID(),
      message: `Governance Alert: Authority for [${role}] on module [${feature.replace(/_/g, ' ')}] synchronized to ${level.replace(/_/g, ' ')}.`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'ACCESS_GRANTED'
    });
  };

  const getAvailableLevels = (role: UserRole): AccessLevel[] => {
    const base = [AccessLevel.NO_ACCESS, AccessLevel.VIEW_ALL];

    switch (role) {
      case UserRole.ADMIN:
        return [...base, AccessLevel.EDIT_ALL];
      case UserRole.DEAN:
        return [
          AccessLevel.NO_ACCESS,
          AccessLevel.VIEW_ALL,
          AccessLevel.EDIT_STUDENTS,
          AccessLevel.EDIT_STAFF,
          AccessLevel.EDIT_HOD,
          AccessLevel.EDIT_STAFF_STUDENTS,
          AccessLevel.EDIT_HOD_STAFF,
          AccessLevel.EDIT_HOD_STAFF_STUDENTS,
          AccessLevel.EDIT_ALL
        ];
      case UserRole.HOD:
        return [
          AccessLevel.NO_ACCESS,
          AccessLevel.VIEW_ALL,
          AccessLevel.EDIT_STUDENTS,
          AccessLevel.EDIT_STAFF,
          AccessLevel.EDIT_STAFF_STUDENTS
        ];
      case UserRole.STAFF:
        return [AccessLevel.NO_ACCESS, AccessLevel.VIEW_ALL, AccessLevel.EDIT_STUDENTS];
      case UserRole.STUDENT:
        return base;
      default:
        return base;
    }
  };

  const getLevelStyle = (level: AccessLevel) => {
    switch (level) {
      case AccessLevel.EDIT_ALL:
      case AccessLevel.EDIT_HOD_STAFF_STUDENTS:
        return 'bg-emerald-600 text-white border-emerald-400/30';
      case AccessLevel.EDIT_HOD_STAFF:
      case AccessLevel.EDIT_STAFF_STUDENTS:
        return 'bg-teal-600 text-white border-teal-400/30';
      case AccessLevel.EDIT_HOD:
        return 'bg-purple-600 text-white border-purple-400/30';
      case AccessLevel.EDIT_STAFF:
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20';
      case AccessLevel.EDIT_STUDENTS:
        return 'bg-blue-600 text-white border-blue-400/30';
      case AccessLevel.VIEW_ALL:
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case AccessLevel.NO_ACCESS:
        return 'bg-slate-800 text-slate-500 border-slate-700';
      default:
        return 'bg-slate-900 text-slate-400';
    }
  };

  const getDotColor = (level: AccessLevel) => {
    switch (level) {
      case AccessLevel.EDIT_ALL:
      case AccessLevel.EDIT_HOD_STAFF_STUDENTS: return 'bg-emerald-500';
      case AccessLevel.EDIT_HOD_STAFF:
      case AccessLevel.EDIT_STAFF_STUDENTS: return 'bg-teal-500';
      case AccessLevel.EDIT_HOD: return 'bg-purple-500';
      case AccessLevel.EDIT_STUDENTS: return 'bg-blue-500';
      case AccessLevel.VIEW_ALL: return 'bg-sky-500';
      default: return 'bg-slate-700';
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Registry Governance">
        <div className="flex items-center justify-center h-64">
           <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Institutional Access Matrix">
      <div className="max-w-7xl mx-auto py-2 space-y-10 pb-24">
        
        {/* Governance Header */}
        <div className="bg-surface-component border border-border-subtle rounded-[3rem] p-10 shadow-2xl flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
           <div className="relative z-10">
              <h2 className="text-text-primary font-black text-3xl lowercase tracking-tight">Access Matrix</h2>
              <p className="text-text-muted text-[10px] font-black uppercase tracking-[0.4em] mt-2">Manage menu visibility & management hierarchies</p>
           </div>
           <div className="bg-surface-elevated px-8 py-5 rounded-[2rem] border border-border-subtle text-center">
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Database Sync</p>
              <p className="text-sm font-black text-text-primary uppercase tracking-tighter">Registry Active</p>
           </div>
        </div>

        {/* Matrix Implementation */}
        <div className="bg-surface-component border border-border-subtle rounded-[3rem] shadow-2xl overflow-x-auto custom-scrollbar">
           <table className="w-full text-left border-collapse min-w-[1300px]">
              <thead>
                 <tr className="bg-black/30">
                    <th className="px-10 py-8 border-b border-border-subtle w-64 sticky left-0 bg-[#0f172a] z-40 shadow-xl">
                       <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em]">Module / Service</span>
                    </th>
                    {roles.map(role => (
                       <th key={role} className="px-6 py-8 border-b border-border-subtle text-center">
                          <div className="inline-block px-4 py-1.5 rounded-lg border border-primary/20 bg-primary/5 text-primary text-[9px] font-black uppercase tracking-widest">
                             {role}
                          </div>
                       </th>
                    ))}
                 </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                 {features.map((feature) => (
                    <tr key={feature} className="hover:bg-primary/5 transition-colors group">
                       <td className="px-10 py-6 sticky left-0 bg-[#161e2e] z-30 border-r border-border-subtle shadow-lg">
                          <div className="flex flex-col">
                             <span className="text-sm font-black text-text-primary uppercase tracking-tight group-hover:text-primary transition-colors">{feature.replace(/_/g, ' ')}</span>
                             <span className="text-[9px] text-text-muted font-bold uppercase mt-1">Core Registry</span>
                          </div>
                       </td>
                       {roles.map(role => {
                          const level = permissions[role]?.[feature] || AccessLevel.NO_ACCESS;
                          const available = getAvailableLevels(role);
                          const isDropdownOpen = activeDropdown?.role === role && activeDropdown?.feature === feature;
                          
                          return (
                             <td key={role} className="px-6 py-6 text-center relative">
                                <div className="inline-block w-56 relative">
                                   {/* Custom Dropdown Trigger */}
                                   <button 
                                      onClick={() => setActiveDropdown(isDropdownOpen ? null : { role, feature })}
                                      className={`w-full py-4 px-5 rounded-2xl text-[10px] font-black uppercase tracking-widest border shadow-xl transition-all flex items-center justify-between gap-2 active:scale-95 z-10 relative ${getLevelStyle(level)}`}
                                   >
                                      <span className="truncate">{level.replace(/_/g, ' ')}</span>
                                      <svg className={`w-3.5 h-3.5 shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
                                   </button>

                                   {/* Custom High-Visibility Dropdown Menu */}
                                   {isDropdownOpen && (
                                     <>
                                      <div className="fixed inset-0 z-40" onClick={() => setActiveDropdown(null)}></div>
                                      <div className="absolute top-full left-0 right-0 mt-3 bg-slate-900 border border-white/10 rounded-[1.5rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.9)] z-50 py-3 max-h-[350px] overflow-y-auto custom-scrollbar animate-in slide-in-from-top-3 duration-200 ring-4 ring-black/30">
                                         {available.map(opt => (
                                           <button 
                                             key={opt}
                                             onClick={() => handleUpdateLevel(role, feature, opt)}
                                             className={`w-full text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-4 group/opt ${level === opt ? 'bg-primary/20 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
                                           >
                                              <div className={`w-2.5 h-2.5 rounded-full shrink-0 shadow-sm ${getDotColor(opt)}`}></div>
                                              <span className="truncate">{opt === AccessLevel.NO_ACCESS ? 'HIDE MENUBAR (NO ACCESS)' : opt.replace(/_/g, ' ')}</span>
                                           </button>
                                         ))}
                                      </div>
                                     </>
                                   )}
                                </div>
                             </td>
                          );
                       })}
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>

        {/* Hierarchy Legend */}
        <div className="bg-amber-500/5 border border-amber-500/10 p-10 rounded-[3rem]">
           <div className="flex items-center gap-4 mb-8">
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
              <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Access Control Legend</h4>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <LegendCard level="NO_ACCESS" desc="Hide Menubar: The feature is completely purged from the user's sidebar navigation." color="bg-slate-800" />
              <LegendCard level="VIEW_ALL" desc="Read Only: User can audit records but has no data entry or modification capability." color="bg-sky-500" />
              <LegendCard level="EDIT_STUDENTS" desc="Tier 1 Management: Faculty level capability to modify student registry identities." color="bg-blue-600" />
              <LegendCard level="EDIT_HOD_STAFF_STUDENTS" desc="Executive Management: Dean level capability to manage all lower hierarchies." color="bg-teal-600" />
           </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

const LegendCard: React.FC<{ level: string, desc: string, color: string }> = ({ level, desc, color }) => (
  <div className="bg-surface-component p-6 rounded-2xl border border-border-subtle shadow-sm">
     <div className="flex items-center gap-3 mb-3">
        <div className={`w-3 h-3 rounded-full ${color}`}></div>
        <span className="text-[9px] font-black text-text-primary uppercase tracking-widest">{level.replace(/_/g, ' ')}</span>
     </div>
     <p className="text-[10px] text-text-muted leading-relaxed font-bold">{desc}</p>
  </div>
);

export default ManageAccess;