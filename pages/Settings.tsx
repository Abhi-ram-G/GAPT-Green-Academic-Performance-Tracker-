import React, { useState, useContext } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { AuthContext } from '../AuthContext';
import { ThemeContext } from '../ThemeContext';
import { MockDB } from '../store';
import { ThemeMode } from '../types';

const PRESET_ACCENTS = [
  { name: 'Indigo', color: '#5d58ff' },
  { name: 'Emerald', color: '#10b981' },
  { name: 'Rose', color: '#f43f5e' },
  { name: 'Amber', color: '#f59e0b' },
  { name: 'Sky', color: '#0ea5e9' },
  { name: 'Violet', color: '#8b5cf6' },
];

const Settings: React.FC = () => {
  const { user } = useContext(AuthContext);
  const { theme, setTheme } = useContext(ThemeContext);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', msg: 'Passwords do not match.' });
      return;
    }
    if (newPassword.length < 6) {
      setStatus({ type: 'error', msg: 'Password must be at least 6 characters.' });
      return;
    }

    if (user?.id) {
      MockDB.updateUser(user.id, { password: newPassword });
      setStatus({ type: 'success', msg: 'Institutional password updated successfully.' });
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setStatus(null), 3000);
    }
  };

  const updateThemeMode = (mode: ThemeMode) => {
    setTheme({ ...theme, mode });
    if (user?.id) {
      MockDB.updateUser(user.id, { theme: { ...theme, mode } });
    }
  };

  const updatePrimaryColor = (color: string) => {
    setTheme({ ...theme, primaryColor: color });
    if (user?.id) {
      MockDB.updateUser(user.id, { theme: { ...theme, primaryColor: color } });
    }
  };

  return (
    <DashboardLayout title="Identity & Workspace Settings">
      <div className="max-w-4xl mx-auto py-8 space-y-12">
        
        {/* Workspace Theme Settings */}
        <section className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl space-y-8">
          <div>
            <h2 className="text-white font-black text-xl lowercase tracking-tight">Workspace Appearance</h2>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Personalize your visual experience</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Interface Mode</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.values(ThemeMode).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => updateThemeMode(mode)}
                    className={`py-4 rounded-2xl border font-black text-[10px] uppercase tracking-widest transition-all ${
                      theme.mode === mode 
                        ? 'bg-primary text-white border-primary shadow-lg' 
                        : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Accent Identity</label>
              <div className="flex flex-wrap gap-4">
                {PRESET_ACCENTS.map((accent) => (
                  <button
                    key={accent.color}
                    onClick={() => updatePrimaryColor(accent.color)}
                    className={`w-12 h-12 rounded-2xl border-4 transition-all hover:scale-110 flex items-center justify-center ${
                      theme.primaryColor === accent.color ? 'border-white' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: accent.color }}
                  >
                    {theme.primaryColor === accent.color && (
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
                <div className="relative group">
                   <input 
                     type="color" 
                     value={theme.primaryColor} 
                     onChange={(e) => updatePrimaryColor(e.target.value)}
                     className="w-12 h-12 rounded-2xl cursor-pointer bg-transparent border-none p-0 overflow-hidden"
                   />
                   <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[8px] text-slate-500 font-bold whitespace-nowrap">Custom Hex</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Security Settings */}
        <section className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl">
          <h2 className="text-white font-black text-xl lowercase tracking-tight mb-8">Security Configuration</h2>
          
          <form onSubmit={handlePasswordChange} className="space-y-6 max-w-md">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Change Institutional Password</label>
              <input 
                type="password" required value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="New Password"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
              />
            </div>
            <div>
              <input 
                type="password" required value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Confirm New Password"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
              />
            </div>
            
            <button 
              type="submit"
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all"
            >
              Update Password
            </button>

            {status && (
              <div className={`p-4 rounded-xl border text-center text-[10px] font-black uppercase tracking-widest ${status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                {status.msg}
              </div>
            )}
          </form>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-xl">
          <h2 className="text-white font-black text-xl lowercase tracking-tight mb-6">Active Session info</h2>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Authenticated ID</p>
              <p className="text-sm font-black text-indigo-400 font-mono">{user?.email}</p>
            </div>
            <div>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Member Role</p>
               <p className="text-sm font-black text-slate-300 uppercase">{user?.role}</p>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
