import React, { useState } from 'react';
import {
  Boxes,
  RefreshCw,
  Database,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Server,
  KeyRound,
  ExternalLink,
} from 'lucide-react';
import { WarehouseInventoryItem } from '../types';

interface WarehouseIntegrationProps {
  items: WarehouseInventoryItem[];
  onSync: () => void;
  isSyncing: boolean;
}

export const WarehouseIntegration: React.FC<WarehouseIntegrationProps> = ({
  items,
  onSync,
  isSyncing,
}) => {
  const [protocol, setProtocol] = useState<'REST' | 'GRAPHQL' | 'SQL' | 'WEBHOOK'>('REST');
  const [endpointUrl, setEndpointUrl] = useState('https://wms-api.internal.metro-hypermarket.com/v2/inventory');
  const [syncIntervalMin, setSyncIntervalMin] = useState(5);
  const [savedSettings, setSavedSettings] = useState(false);

  const staleCount = items.filter((i) => i.isStale).length;
  const totalOnHand = items.reduce((sum, i) => sum + i.onHand, 0);
  const totalReserved = items.reduce((sum, i) => sum + i.reserved, 0);
  const totalDamaged = items.reduce((sum, i) => sum + i.damaged, 0);
  const totalAvailable = items.reduce((sum, i) => sum + i.available, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Warehouse Inventory & WMS/ERP Connector</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40">
              WMS CONNECTED · TLS 1.3
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time stock synchronization with warehouse management systems. Availability = On-Hand - Reserved - Damaged.
          </p>
        </div>

        <button
          onClick={onSync}
          disabled={isSyncing}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Syncing WMS Database...' : 'Trigger Immediate WMS Sync'}</span>
        </button>
      </div>

      {/* Warehouse Logistics KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Total On-Hand Stock</p>
          <p className="text-2xl font-mono font-bold text-white mt-1 tabular-nums">{totalOnHand}</p>
          <p className="text-[11px] text-slate-500 mt-1">Physical warehouse tally</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Allocated / Reserved</p>
          <p className="text-2xl font-mono font-bold text-amber-400 mt-1 tabular-nums">{totalReserved}</p>
          <p className="text-[11px] text-slate-500 mt-1">E-commerce order holds</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Damaged / Non-Sellable</p>
          <p className="text-2xl font-mono font-bold text-rose-400 mt-1 tabular-nums">{totalDamaged}</p>
          <p className="text-[11px] text-slate-500 mt-1">Excluded from replenishment</p>
        </div>

        <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-800/40">
          <p className="text-xs text-cyan-400 font-semibold">True Available Buffer</p>
          <p className="text-2xl font-mono font-bold text-cyan-300 mt-1 tabular-nums">{totalAvailable}</p>
          <p className="text-[11px] text-cyan-400/80 mt-1">Eligible for shelf restocking</p>
        </div>
      </div>

      {/* Freshness & Connection Status Bar */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <Database className="w-5 h-5 text-cyan-400 shrink-0" />
          <div>
            <span className="font-semibold text-white">Active Connector: SAP ERP / Manhattan WMS REST API</span>
            <p className="text-slate-400 text-[11px]">
              Last full sync completed 2 minutes ago. Freshness threshold: 15 minutes.
            </p>
          </div>
        </div>

        {staleCount > 0 ? (
          <span className="text-amber-400 bg-amber-950/80 px-2.5 py-1 rounded border border-amber-800 font-medium">
            {staleCount} records approaching stale threshold
          </span>
        ) : (
          <span className="text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded border border-emerald-800 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>All records fresh & verified</span>
          </span>
        )}
      </div>

      {/* Warehouse Inventory Items Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400 font-medium">
              <tr>
                <th className="py-3 px-4">SKU Code</th>
                <th className="py-3 px-3">Pallet / Bin Location</th>
                <th className="py-3 px-3 text-right">On-Hand</th>
                <th className="py-3 px-3 text-right">Reserved</th>
                <th className="py-3 px-3 text-right">Damaged</th>
                <th className="py-3 px-3 text-right">Incoming In-Transit</th>
                <th className="py-3 px-3 text-right">Actual Available</th>
                <th className="py-3 px-4 text-right">Freshness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {items.map((item) => (
                <tr key={item.sku} className="hover:bg-slate-900/40">
                  <td className="py-3 px-4 font-mono font-bold text-cyan-400">{item.sku}</td>
                  <td className="py-3 px-3 font-mono text-slate-300">{item.warehouseLocation}</td>
                  <td className="py-3 px-3 text-right font-mono text-slate-200 tabular-nums">{item.onHand}</td>
                  <td className="py-3 px-3 text-right font-mono text-amber-400 tabular-nums">{item.reserved}</td>
                  <td className="py-3 px-3 text-right font-mono text-rose-400 tabular-nums">{item.damaged}</td>
                  <td className="py-3 px-3 text-right font-mono text-cyan-300 tabular-nums">+{item.incoming}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400 tabular-nums text-sm">
                    {item.available}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[11px] text-slate-400">
                    {item.syncFreshnessSec}s ago
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
