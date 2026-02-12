import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import { UserRole, UserStatus, Feature, Notification as GaptNotification, SiteSettings, PermissionMap, AccessLevel } from '../types';
import { MockDB } from '../store';

interface Props {
  children: React.ReactNode;
  title: string;
}

const FEATURE_ICONS: Record<string, React.ReactNode> = {
  DIRECTORY: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>,
  DEPARTMENTS: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>,
  IDENTITY: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>,
  INTERLINK: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg>,
  BRANDING: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path></svg>,
  ATTENDANCE: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>,
  MARK_ENTRY: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 v2M7 7h10"></path></svg>,
  LEAVE: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>,
  ANALYTICS: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 02 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>,
  MATERIALS: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
};

const DashboardLayout: React.FC<Props> = ({ children, title }) => {
  const { user, currentView, setCurrentView, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  
  const [pendingCount, setPendingCount] = useState(0);
  const [leavePendingCount, setLeavePendingCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<GaptNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({ name: 'GAPT', description: '', adminEmail: '', themeColor: '', institution: '' });
  const [permissions, setPermissions] = useState<Record<string, PermissionMap>>({});

  useEffect(() => {
    const updateData = async () => {
      const users = await MockDB.getUsers();
      const editRequests = await MockDB.getEditRequests();
      const leaveRequests = await MockDB.getLeaveRequests();
      const notifs = await MockDB.getNotifications(user?.id);
      const settings = await MockDB.getSettings();
      const perms = await MockDB.getPermissions();

      setPendingCount(users.filter(u => u.status === UserStatus.PENDING).length + editRequests.filter(r => r.status === 'PENDING').length);
      setLeavePendingCount(leaveRequests.filter(l => l.status === 'PENDING').length);
      setNotifications(notifs);
      setSiteSettings(settings);
      setPermissions(perms);
    };
    updateData();
    const interval = setInterval(updateData, 5000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShowNotifications(false);
  }, [location.pathname]);

  const NavItem = ({ to, label, icon, badge }: { to: string, label: string, icon: React.ReactNode, badge?: number }) => {
    const isActive = location.pathname === to;
    return (
      <Link to={to} className={`flex items-center justify-between p-3 rounded-xl transition-all ${isActive ? 'bg-primary/10 text-primary border border-primary/20 font-medium' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
        <div className="flex items-center space-x-3">
          {icon}
          <span className="text-sm">{label}</span>
        </div>
        {badge !== undefined && badge > 0 && (
          <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">{badge}</span>
        )}
      </Link>
    );
  };

  const NavContent = () => {
    const permissionsMap = permissions[currentView] || {};
    const hasAccess = (f: Feature) => {
      const level = permissionsMap[f];
      // HIDE MENUBAR if set to NO_ACCESS
      return level !== undefined && level !== AccessLevel.NO_ACCESS;
    };
    const isActuallyAdmin = user?.role === UserRole.ADMIN;

    return (
      <div className="flex flex-col h-full">
        <div className="p-6 flex items-center justify-between shrink-0">
          <Link to="/" onClick={() => isActuallyAdmin && setCurrentView(UserRole.ADMIN)} className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-black text-xl">G</div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-blue-500 bg-clip-text text-transparent">{siteSettings.name}</h2>
          </Link>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar pb-8">
          {isActuallyAdmin && (
            <>
              <div className="pb-2 text-[10px] font-bold text-slate-600 uppercase px-3 tracking-widest">Portal Teleport</div>
              <div className="grid grid-cols-2 gap-2 mb-6">
                <button onClick={() => { setCurrentView(UserRole.ADMIN); navigate('/'); }} className={`p-2 rounded-xl text-[9px] font-black uppercase transition-all ${currentView === UserRole.ADMIN ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>Admin</button>
                <button onClick={() => { setCurrentView(UserRole.DEAN); navigate('/'); }} className={`p-2 rounded-xl text-[9px] font-black uppercase transition-all ${currentView === UserRole.DEAN ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>Dean</button>
                <button onClick={() => { setCurrentView(UserRole.HOD); navigate('/'); }} className={`p-2 rounded-xl text-[9px] font-black uppercase transition-all ${currentView === UserRole.HOD ? 'bg-primary text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>HOD</button>
                <button onClick={() => { setCurrentView(UserRole.STAFF); navigate('/'); }} className={`p-2 rounded-xl text-[9px] font-black uppercase transition-all ${currentView === UserRole.STAFF ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>Staff</button>
                <button onClick={() => { setCurrentView(UserRole.STUDENT); navigate('/'); }} className={`p-2 rounded-xl text-[9px] font-black uppercase transition-all ${currentView === UserRole.STUDENT ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>Student</button>
              </div>
            </>
          )}

          {(hasAccess(Feature.USER_DIRECTORY) || hasAccess(Feature.IDENTITY_CREATION) || hasAccess(Feature.PORTAL_INTERLINK)) && (
            <>
              <div className="pt-4 pb-2 text-[10px] font-bold text-slate-600 uppercase px-3 tracking-widest border-t border-slate-800">Governance</div>
              {hasAccess(Feature.USER_DIRECTORY) && (
                <>
                  <NavItem to="/admin/users" label="Member Directory" icon={FEATURE_ICONS.DIRECTORY} />
                  {(currentView === UserRole.ADMIN || currentView === UserRole.HOD || currentView === UserRole.DEAN) && (
                    <NavItem to="/admin/departments" label="Cohort Registry" icon={FEATURE_ICONS.DEPARTMENTS} />
                  )}
                  {currentView === UserRole.ADMIN && <NavItem to="/admin/requests" label="Access Requests" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>} badge={pendingCount} />}
                </>
              )}
              {hasAccess(Feature.IDENTITY_CREATION) && <NavItem to="/admin/create-mail" label="Identity Creator" icon={FEATURE_ICONS.IDENTITY} />}
              {hasAccess(Feature.PORTAL_INTERLINK) && <NavItem to="/admin/portal-connection" label="Interlink Control" icon={FEATURE_ICONS.INTERLINK} />}
              {hasAccess(Feature.WEBSITE_MANAGEMENT) && <NavItem to="/admin/edit-website" label="Branding Hub" icon={FEATURE_ICONS.BRANDING} />}
              {currentView === UserRole.ADMIN && <NavItem to="/admin/access" label="Access Matrix" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>} />}
            </>
          )}

          {(hasAccess(Feature.ATTENDANCE_TRACKING) || hasAccess(Feature.MARK_ENTRY) || hasAccess(Feature.LEAVE_MANAGEMENT) || hasAccess(Feature.STUDY_MATERIALS)) && (
            <>
              <div className="pt-6 pb-2 text-[10px] font-bold text-slate-600 uppercase px-3 tracking-widest border-t border-slate-800">Academic Ops</div>
              {(currentView === UserRole.STAFF || currentView === UserRole.HOD || currentView === UserRole.DEAN || currentView === UserRole.ADMIN) && (
                <>
                  {hasAccess(Feature.MARK_ENTRY) && <NavItem to="/staff/mark-entry" label="Update Marks" icon={FEATURE_ICONS.MARK_ENTRY} />}
                  {hasAccess(Feature.ATTENDANCE_TRACKING) && <NavItem to="/staff/attendance" label="Daily Attendance" icon={FEATURE_ICONS.ATTENDANCE} />}
                  {hasAccess(Feature.STUDY_MATERIALS) && <NavItem to="/staff/materials" label="Upload Resources" icon={FEATURE_ICONS.MATERIALS} />}
                  {hasAccess(Feature.LEAVE_MANAGEMENT) && <NavItem to="/staff/leave-approval" label="Approve Absences" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>} badge={leavePendingCount} />}
                </>
              )}

              {currentView === UserRole.STUDENT && (
                <>
                  {hasAccess(Feature.STUDY_MATERIALS) && <NavItem to="/student/materials" label="Study Materials" icon={FEATURE_ICONS.MATERIALS} />}
                  {hasAccess(Feature.LEAVE_MANAGEMENT) && <NavItem to="/student/leave-apply" label="Apply for Leave" icon={FEATURE_ICONS.LEAVE} />}
                  {hasAccess(Feature.ACADEMIC_ANALYTICS) && <NavItem to="/" label="Academic Analysis" icon={FEATURE_ICONS.ANALYTICS} />}
                  {hasAccess(Feature.GREEN_INSIGHTS) && <NavItem to="/" label="Green Insights" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>} />}
                </>
              )}
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-surface-elevated/50 shrink-0 space-y-2">
          <Link to="/settings" className="flex items-center space-x-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path></svg>
            <span className="text-sm font-medium">Settings</span>
          </Link>
          <div className="flex items-center space-x-3 py-2 px-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold shrink-0">{user?.name?.[0]}</div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-text-primary truncate">{user?.name}</p>
            </div>
          </div>
          <button onClick={logout} className="w-full flex items-center justify-center space-x-2 p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all text-xs font-bold uppercase">
            <span>Logout</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-surface-deep">
      <aside className="hidden md:flex flex-col w-72 h-screen fixed border-r border-slate-800 bg-surface-elevated/50 backdrop-blur-xl z-30">
        <NavContent />
      </aside>
      <div className="flex-1 md:ml-72 flex flex-col min-h-screen">
        <header className="h-16 md:h-20 flex items-center justify-between px-4 md:px-10 border-b border-slate-800 sticky top-0 bg-surface-deep/80 backdrop-blur-md z-20">
          <h1 className="text-lg md:text-xl font-black text-text-primary uppercase tracking-tighter">{title}</h1>
          <div className="flex items-center gap-4">
            <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 text-slate-400 hover:text-white transition-colors relative">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
              {notifications.some(n => !n.read) && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>}
            </button>
            {showNotifications && (
              <div className="absolute right-0 mt-64 w-80 bg-surface-elevated border border-slate-800 rounded-2xl shadow-2xl p-4 z-50">
                <h4 className="text-xs font-bold text-slate-500 uppercase mb-4 border-b border-slate-800 pb-2 flex justify-between">Alerts <button onClick={async () => { await MockDB.clearNotifications(user?.id); const n = await MockDB.getNotifications(user?.id); setNotifications(n); }} className="text-red-400">Clear</button></h4>
                <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
                  {notifications.map(n => (
                    <div key={n.id} className="p-3 bg-surface-deep rounded-xl border border-white/5">
                      <p className="text-[10px] text-text-primary/70">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>
        <main className="p-4 md:p-10">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;