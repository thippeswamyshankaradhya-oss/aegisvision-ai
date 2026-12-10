import React from 'react';
import {
  Video,
  GitCompare,
  Truck,
  FileCheck2,
  BellRing,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Layers,
  Camera,
  Boxes,
  Package,
} from 'lucide-react';
import { Camera as CameraType, ReconciliationRecord, SystemAlert, ReplenishmentTask } from '../types';
import { getStatusDetails, formatDateTime } from '../utils/statusHelpers';

interface DashboardOverviewProps {
  cameras: CameraType[];
  reconciliation: ReconciliationRecord[];
  alerts: SystemAlert[];
  tasks: ReplenishmentTask[];
  onNavigate: (tab: string) => void;
  onSelectSku: (sku: string) => void;
  onTriggerAudit: (shelfId: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  cameras,
  reconciliation,
  alerts,
  tasks,
  onNavigate,
  onSelectSku,
  onTriggerAudit,
}) => {
  const oosWhAvail = reconciliation.filter((r) => r.stockStatus === 'OUT_OF_STOCK_WAREHOUSE_AVAILABLE');
  const oosWhEmpty = reconciliation.filter((r) => r.stockStatus === 'OUT_OF_STOCK_WAREHOUSE_EMPTY');
  const lowStock = reconciliation.filter((r) => r.stockStatus === 'LOW_STOCK');
  const normalStock = reconciliation.filter((r) => r.stockStatus === 'NORMAL');

  const pendingTasks = tasks.filter((t) => t.status === 'PENDING');
  const activeAlerts = alerts.filter((a) => !a.acknowledged);

  return (
    <div className="space-y-6">
      {/* Welcome & System Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>AegisVision Executive Operations Console</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40">
              CCTV AI ACTIVE · 38 CAMERAS
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Autonomous shelf inventory auditing, real-time computer vision classification, and warehouse stock reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('live-cctv')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-colors whitespace-nowrap"
          >
            <Video className="w-3.5 h-3.5" />
            <span>Open Multi-Camera Stream</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Out of Stock - Warehouse Ready */}
        <div
          onClick={() => onNavigate('reconciliation')}
          className="p-4 rounded-xl bg-sky-950/20 border border-sky-800/40 cursor-pointer hover:border-sky-600 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-sky-400 font-medium">OOS · Warehouse Ready</span>
            <ArrowRight className="w-4 h-4 text-sky-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-3xl font-mono font-bold text-sky-300 mt-2 tabular-nums">
            {oosWhAvail.length}
          </p>
          <p className="text-[11px] text-sky-400/80 mt-1">Empty shelf, warehouse has stock</p>
        </div>

        {/* Low Stock on Shelf */}
        <div
          onClick={() => onNavigate('reconciliation')}
          className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Low Shelf Facings</span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-3xl font-mono font-bold text-amber-400 mt-2 tabular-nums">
            {lowStock.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Below minimum threshold</p>
        </div>

        {/* Pending Replenishment Tasks */}
        <div
          onClick={() => onNavigate('replenishment')}
          className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Pick Tasks to Dispatch</span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-3xl font-mono font-bold text-white mt-2 tabular-nums">
            {pendingTasks.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Warehouse-to-shelf queue</p>
        </div>

        {/* Critical Alerts */}
        <div
          onClick={() => onNavigate('alerts')}
          className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/40 cursor-pointer hover:border-rose-700 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-rose-400 font-medium">Active Critical Alerts</span>
            <ArrowRight className="w-4 h-4 text-rose-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-3xl font-mono font-bold text-rose-400 mt-2 tabular-nums">
            {activeAlerts.length}
          </p>
          <p className="text-[11px] text-rose-400/80 mt-1">Stockouts & camera alerts</p>
        </div>
      </div>

      {/* Live CCTV Video Preview Feeds */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Video className="w-4 h-4 text-cyan-400" />
            <span>Active CCTV Camera Streams (Real-time Vision)</span>
          </h2>
          <button
            onClick={() => onNavigate('live-cctv')}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
          >
            View all 38 cameras &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cameras.slice(0, 2).map((cam) => (
            <div
              key={cam.id}
              onClick={() => onNavigate('live-cctv')}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/80 transition-all cursor-pointer group shadow-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="font-mono text-xs font-bold text-white">{cam.id}</span>
                  <span className="text-xs text-slate-400 truncate">{cam.aisle}</span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/40">
                  {cam.resolution.split(' ')[0]} · {cam.fps} FPS
                </span>
              </div>

              {/* Feed Preview Image */}
              <div className="relative rounded-lg overflow-hidden aspect-video bg-black border border-slate-800">
                <img
                  src={cam.imageSampleUrl}
                  alt={cam.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/80 px-2 py-0.5 rounded text-white border border-slate-700">
                  {cam.id === 'CAM-12' ? 'AISLE 12: BEVERAGES & CEREALS' : 'AISLE 08: PASTA & GRAINS (STOCKOUT DETECTED)'}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 font-mono">
                <span>Latency: {cam.latencyMs}ms</span>
                <span>Optical Score: {cam.qualityScore}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Split Grid: Urgent Restock Opportunities + Recent Real-Time Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Instant Replenishment Opportunities (Col 7) */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Truck className="w-4 h-4 text-cyan-400" />
              <span>Immediate Warehouse-to-Shelf Opportunities</span>
            </h3>
            <button
              onClick={() => onNavigate('replenishment')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
            >
              Dispatch Center &rarr;
            </button>
          </div>

          <div className="space-y-2">
            {oosWhAvail.concat(lowStock).slice(0, 4).map((item) => (
              <div
                key={item.sku}
                onClick={() => onSelectSku(item.sku)}
                className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors flex items-center justify-between gap-3"
              >
                <div className="truncate flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-400">{item.sku}</span>
                    <span className="text-xs font-semibold text-white truncate">{item.productName}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {item.aisle} · Warehouse: {item.warehouseLocation}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-mono">
                    <span className="text-rose-400 font-bold">{item.detectedShelfQuantity} on shelf</span>
                    <span className="text-slate-500"> / </span>
                    <span className="text-emerald-400 font-bold">{item.warehouseAvailable} in WH</span>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400 block mt-0.5">
                    Suggested Pick: +{item.suggestedMoveQuantity} units
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Alert Ticker Feed (Col 5) */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <BellRing className="w-4 h-4 text-rose-400" />
              <span>Real-Time Audit Alerts</span>
            </h3>
            <button
              onClick={() => onNavigate('alerts')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
            >
              Alerts Manager &rarr;
            </button>
          </div>

          <div className="space-y-2.5">
            {alerts.slice(0, 4).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border text-xs space-y-1 ${
                  alert.severity === 'CRITICAL'
                    ? 'bg-rose-950/20 border-rose-900/40 text-rose-200'
                    : 'bg-amber-950/20 border-amber-900/40 text-amber-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white truncate">{alert.title}</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {formatDateTime(alert.timestamp).split(',')[1]}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                  {alert.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
