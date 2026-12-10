import React from 'react';
import {
  LayoutDashboard,
  Video,
  Grid3X3,
  GitCompare,
  Boxes,
  Truck,
  FileCheck2,
  UserCheck,
  BellRing,
  BarChart3,
  Cpu,
  PackageSearch,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  pendingReviewsCount: number;
  urgentAlertsCount: number;
  outOfStockCount: number;
  replenishmentTasksCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  pendingReviewsCount,
  urgentAlertsCount,
  outOfStockCount,
  replenishmentTasksCount,
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'live-cctv', label: 'CCTV Vision Feed', icon: Video, highlight: 'LIVE' },
    { id: 'shelves', label: 'Planograms & Shelves', icon: Grid3X3 },
    {
      id: 'reconciliation',
      label: 'Inventory Reconciliation',
      icon: GitCompare,
      badge: outOfStockCount > 0 ? `${outOfStockCount} critical` : undefined,
      badgeType: 'critical',
    },
    {
      id: 'replenishment',
      label: 'Replenishment Hub',
      icon: Truck,
      badge: replenishmentTasksCount > 0 ? `${replenishmentTasksCount} tasks` : undefined,
      badgeType: 'warning',
    },
    { id: 'audits', label: 'Shelf Audits & Reports', icon: FileCheck2 },
    {
      id: 'manual-review',
      label: 'HITL Manual Review',
      icon: UserCheck,
      badge: pendingReviewsCount > 0 ? `${pendingReviewsCount}` : undefined,
      badgeType: 'info',
    },
    { id: 'products', label: 'Product Master Catalog', icon: PackageSearch },
    { id: 'warehouse', label: 'Warehouse & WMS Sync', icon: Boxes },
    {
      id: 'alerts',
      label: 'Alerts & Escalations',
      icon: BellRing,
      badge: urgentAlertsCount > 0 ? `${urgentAlertsCount}` : undefined,
      badgeType: 'critical',
    },
    { id: 'analytics', label: 'Analytics & Trends', icon: BarChart3 },
    { id: 'model', label: 'AI Pipeline & Cameras', icon: Cpu },
  ];

  return (
    <aside className="w-64 shrink-0 bg-slate-950 border-r border-slate-800/80 flex flex-col justify-between hidden md:flex">
      <div className="py-4">
        <div className="px-5 mb-3">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-500">
            Operations & Vision
          </p>
        </div>

        <nav className="space-y-0.5 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                  isActive
                    ? 'bg-slate-800/90 text-cyan-400 font-semibold border border-slate-700/60 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-cyan-400' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.highlight && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                    {item.highlight}
                  </span>
                )}

                {item.badge && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                      item.badgeType === 'critical'
                        ? 'bg-rose-950/80 text-rose-400 border border-rose-800/40'
                        : item.badgeType === 'warning'
                        ? 'bg-amber-950/80 text-amber-400 border border-amber-800/40'
                        : 'bg-cyan-950/80 text-cyan-400 border border-cyan-800/40'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* System Status Footnote */}
      <div className="p-4 border-t border-slate-800/80 m-2 rounded-lg bg-slate-900/40">
        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
          <span>Vision Pipeline</span>
          <span className="text-emerald-400 font-mono">Active 30 FPS</span>
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>WMS Database</span>
          <span className="text-cyan-400 font-mono">Connected</span>
        </div>
      </div>
    </aside>
  );
};
