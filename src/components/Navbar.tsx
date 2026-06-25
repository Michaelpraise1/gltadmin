import React from 'react';
import type { Branch } from '../types';

type PortalMode = 'super' | 'branch';

interface NavbarProps {
  portalMode: PortalMode;
  selectedBranchId: string;
  branches: Branch[];
  showSimulator: boolean;
  onSetPortalMode: (mode: PortalMode) => void;
  onSetBranch: (id: string) => void;
  onToggleSimulator: () => void;
  onSignOut?: () => void;
  adminUser?: { id?: string; fullName: string; role: string; branch?: string; email?: string } | null;
}

const Navbar: React.FC<NavbarProps> = ({
  portalMode,
  selectedBranchId,
  branches,
  showSimulator,
  onSetPortalMode,
  onSetBranch,
  onToggleSimulator,
  onSignOut,
  adminUser,
}) => {
  const isSuperAdmin = 
    !adminUser || 
    !adminUser.branch || 
    adminUser.branch === '6a3ab6e72fa92b73e195c6ce' || 
    adminUser.email === 'admin@glt.com';

  return (
    <header className="flex-shrink-0 flex items-center justify-between px-5 py-3 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 z-30">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-950/60 flex-shrink-0">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
        </div>
        <div className="hidden sm:block">
          <div className="text-sm font-extrabold text-white tracking-tight leading-tight">GLT Admin</div>
          <div className="text-[9px] text-slate-400 font-semibold uppercase tracking-widest leading-none">
            MultiBranch Dashboard
          </div>
        </div>
      </div>

      {/* Centre — Portal switcher */}
      {isSuperAdmin ? (
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1">
          <button
            id="nav-super-admin-btn"
            onClick={() => onSetPortalMode('super')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              portalMode === 'super'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-950/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Super Admin
          </button>
          <button
            id="nav-branch-admin-btn"
            onClick={() => onSetPortalMode('branch')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              portalMode === 'branch'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            Branch Admin
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-xl text-xs font-bold shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span>Branch Admin Portal</span>
        </div>
      )}

      {/* Right — Branch selector + Simulator toggle */}
      <div className="flex items-center gap-2">
        {adminUser && (
          <div className="hidden md:flex items-center gap-2 mr-2 border-r border-slate-800 pr-4">
            <div className="text-right">
              <div className="text-xs font-bold text-white leading-tight">{adminUser.fullName}</div>
              <div className="text-[9px] text-purple-400 font-semibold uppercase leading-none mt-0.5">{adminUser.role}</div>
            </div>
            <button
              onClick={onSignOut}
              title="Sign Out"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-rose-400 hover:bg-rose-950/20 hover:border-rose-500/30 transition ml-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        )}
        {/* Branch dropdown (only shown in branch mode) */}
        {portalMode === 'branch' && (
          <select
            id="nav-branch-selector"
            value={selectedBranchId}
            onChange={(e) => onSetBranch(e.target.value)}
            className="hidden sm:block bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold rounded-xl px-3 py-2 outline-none focus:border-indigo-500 max-w-[180px]"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        )}

        {/* Simulator toggle */}
        <button
          id="nav-simulator-toggle"
          onClick={onToggleSimulator}
          title="Toggle Mobile App Simulator"
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
            showSimulator
              ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-400 hover:bg-emerald-600/30'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <span className="hidden sm:inline">{showSimulator ? 'Hide App' : 'Mobile App'}</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;