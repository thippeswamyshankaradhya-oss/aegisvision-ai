import React from 'react';
import { Camera, RefreshCw } from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  userRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onRunAudit: () => void;
  isAuditing?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  userRole,
  onRoleChange,
  onRunAudit,
  isAuditing,
}) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3.5 border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-50">
      {/* Zone 1: Brand wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
          <Camera className="w-4 h-4" />
        </div>
        <button
          onClick={() => onTabChange('dashboard')}
          className="text-lg font-bold tracking-tight text-white whitespace-nowrap hover:text-cyan-400 transition-colors"
        >
          AegisVision
        </button>
      </div>

      {/* Zone 2: 4-5 concise single-line navigation links */}
      <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-400">
        <button
          onClick={() => onTabChange('live-cctv')}
          className={`whitespace-nowrap transition-colors hover:text-white ${
            currentTab === 'live-cctv' ? 'text-cyan-400 font-semibold' : ''
          }`}
        >
          Live Feeds
        </button>
        <button
          onClick={() => onTabChange('reconciliation')}
          className={`whitespace-nowrap transition-colors hover:text-white ${
            currentTab === 'reconciliation' ? 'text-cyan-400 font-semibold' : ''
          }`}
        >
          Reconciliation
        </button>
        <button
          onClick={() => onTabChange('replenishment')}
          className={`whitespace-nowrap transition-colors hover:text-white ${
            currentTab === 'replenishment' ? 'text-cyan-400 font-semibold' : ''
          }`}
        >
          Replenishment
        </button>
        <button
          onClick={() => onTabChange('audits')}
          className={`whitespace-nowrap transition-colors hover:text-white ${
            currentTab === 'audits' ? 'text-cyan-400 font-semibold' : ''
          }`}
        >
          Shelf Audits
        </button>
        <button
          onClick={() => onTabChange('manual-review')}
          className={`whitespace-nowrap transition-colors hover:text-white ${
            currentTab === 'manual-review' ? 'text-cyan-400 font-semibold' : ''
          }`}
        >
          HITL Review
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
          <span className="text-slate-500">Role:</span>
          <select
            value={userRole}
            onChange={(e) => onRoleChange(e.target.value as UserRole)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded px-2 py-1 outline-none focus:border-cyan-500"
          >
            <option value="Super Admin">Super Admin</option>
            <option value="Store Manager">Store Manager</option>
            <option value="Inventory Manager">Inventory Manager</option>
            <option value="Auditor">Auditor</option>
            <option value="Viewer">Viewer</option>
          </select>
        </div>

        <button
          onClick={onRunAudit}
          disabled={isAuditing}
          className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isAuditing ? 'animate-spin' : ''}`} />
          <span>{isAuditing ? 'Auditing...' : 'Trigger Live Audit'}</span>
        </button>
      </div>
    </header>
  );
};
