import React, { useState } from 'react';
import {
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Truck,
  ShoppingCart,
  Clock,
  ArrowRight,
  RefreshCw,
  Eye,
} from 'lucide-react';
import { ReconciliationRecord, StockStatus } from '../types';
import { getStatusDetails, formatDateTime } from '../utils/statusHelpers';

interface ReconciliationMatrixProps {
  records: ReconciliationRecord[];
  onSelectSku: (sku: string) => void;
  onDispatchTask: (sku: string) => void;
  onApprovePo: (sku: string) => void;
  onSyncWarehouse: () => void;
  isSyncingWh?: boolean;
}

export const ReconciliationMatrix: React.FC<ReconciliationMatrixProps> = ({
  records,
  onSelectSku,
  onDispatchTask,
  onApprovePo,
  onSyncWarehouse,
  isSyncingWh,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [aisleFilter, setAisleFilter] = useState<string>('ALL');

  // Filtered records
  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.productName.toLowerCase().includes(search.toLowerCase()) ||
      r.sku.toLowerCase().includes(search.toLowerCase()) ||
      r.brand.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || r.stockStatus === statusFilter;
    const matchesAisle = aisleFilter === 'ALL' || r.aisle === aisleFilter;

    return matchesSearch && matchesStatus && matchesAisle;
  });

  // KPI calculations
  const totalSkus = records.length;
  const normalCount = records.filter((r) => r.stockStatus === 'NORMAL').length;
  const lowStockCount = records.filter((r) => r.stockStatus === 'LOW_STOCK').length;
  const oosWhAvailCount = records.filter((r) => r.stockStatus === 'OUT_OF_STOCK_WAREHOUSE_AVAILABLE').length;
  const oosWhEmptyCount = records.filter((r) => r.stockStatus === 'OUT_OF_STOCK_WAREHOUSE_EMPTY').length;

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Shelf vs Warehouse Reconciliation Matrix</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              {records.length} Monitored SKUs
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time reconciliation of CCTV detected shelf facings against WMS warehouse inventory. Availability excludes reserved and damaged units.
          </p>
        </div>

        <button
          onClick={onSyncWarehouse}
          disabled={isSyncingWh}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncingWh ? 'animate-spin text-cyan-400' : 'text-slate-400'}`} />
          <span>{isSyncingWh ? 'Syncing WMS...' : 'Sync WMS / ERP Inventory'}</span>
        </button>
      </div>

      {/* KPI Highlight Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Normal Stock</p>
          <p className="text-2xl font-mono font-bold text-emerald-400 mt-1 tabular-nums">{normalCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">Compliant with planogram</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Low Stock on Shelf</p>
          <p className="text-2xl font-mono font-bold text-amber-400 mt-1 tabular-nums">{lowStockCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">Below safety thresholds</p>
        </div>

        <div className="p-4 rounded-xl bg-sky-950/20 border border-sky-800/40">
          <p className="text-xs text-sky-400 font-medium">OOS · Warehouse Available</p>
          <p className="text-2xl font-mono font-bold text-sky-300 mt-1 tabular-nums">{oosWhAvailCount}</p>
          <p className="text-[11px] text-sky-400/80 mt-1">Ready for warehouse pick</p>
        </div>

        <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/40">
          <p className="text-xs text-rose-400 font-medium">OOS · Warehouse Depleted</p>
          <p className="text-2xl font-mono font-bold text-rose-400 mt-1 tabular-nums">{oosWhEmptyCount}</p>
          <p className="text-[11px] text-rose-400/80 mt-1">Purchase orders required</p>
        </div>
      </div>

      {/* Search and Filter Ribbon */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search SKU, Product Name, Brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700/80 text-slate-200 text-xs rounded-lg pl-9 pr-3 py-2 outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Status filter tabs */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-2 outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Statuses ({totalSkus})</option>
            <option value="NORMAL">Normal Stock ({normalCount})</option>
            <option value="LOW_STOCK">Low Stock ({lowStockCount})</option>
            <option value="OUT_OF_STOCK_WAREHOUSE_AVAILABLE">OOS · WH Available ({oosWhAvailCount})</option>
            <option value="OUT_OF_STOCK_WAREHOUSE_EMPTY">OOS · WH Empty ({oosWhEmptyCount})</option>
          </select>

          <select
            value={aisleFilter}
            onChange={(e) => setAisleFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-2 outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Aisles</option>
            <option value="Aisle 12">Aisle 12 (Cereals & Drinks)</option>
            <option value="Aisle 08">Aisle 08 (Pasta & Grains)</option>
          </select>
        </div>
      </div>

      {/* Reconciliation Data Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400 font-medium">
              <tr>
                <th className="py-3 px-4">SKU / Product</th>
                <th className="py-3 px-3">Location & Planogram</th>
                <th className="py-3 px-3 text-right">Detected (Shelf)</th>
                <th className="py-3 px-3 text-right">Warehouse Available</th>
                <th className="py-3 px-3 text-right">WMS Details</th>
                <th className="py-3 px-3">Stock Status</th>
                <th className="py-3 px-3">Traceability & Evidence</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No products match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item) => {
                  const statusInfo = getStatusDetails(item.stockStatus);
                  const isOosWhAvail = item.stockStatus === 'OUT_OF_STOCK_WAREHOUSE_AVAILABLE';
                  const isOosWhEmpty = item.stockStatus === 'OUT_OF_STOCK_WAREHOUSE_EMPTY';
                  const isLow = item.stockStatus === 'LOW_STOCK';

                  return (
                    <tr
                      key={item.sku}
                      className="hover:bg-slate-900/40 transition-colors cursor-pointer"
                      onClick={() => onSelectSku(item.sku)}
                    >
                      {/* Product & SKU */}
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-cyan-400 font-bold text-[11px]">{item.sku}</div>
                        <div className="font-semibold text-slate-100 max-w-xs truncate">{item.productName}</div>
                        <div className="text-[11px] text-slate-400">{item.brand} · {item.category}</div>
                      </td>

                      {/* Location & Planogram */}
                      <td className="py-3.5 px-3">
                        <div className="text-slate-200 font-medium">{item.aisle}</div>
                        <div className="text-[11px] text-slate-400">Tier {item.shelfTier} · Cap: {item.shelfCapacity}</div>
                        <div className="text-[11px] text-slate-500">Min Safety: {item.minShelfQuantity}</div>
                      </td>

                      {/* Detected Shelf Quantity */}
                      <td className="py-3.5 px-3 text-right">
                        <span
                          className={`font-mono text-sm font-bold tabular-nums px-2 py-0.5 rounded ${
                            item.detectedShelfQuantity === 0
                              ? 'bg-rose-950/80 text-rose-400 border border-rose-800/40'
                              : item.detectedShelfQuantity < item.minShelfQuantity
                              ? 'bg-amber-950/80 text-amber-400 border border-amber-800/40'
                              : 'text-emerald-400'
                          }`}
                        >
                          {item.detectedShelfQuantity}
                        </span>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Conf: {(item.detectionConfidence * 100).toFixed(0)}%
                        </div>
                      </td>

                      {/* Actual Warehouse Available Stock */}
                      <td className="py-3.5 px-3 text-right">
                        <div
                          className={`font-mono text-sm font-bold tabular-nums ${
                            item.warehouseAvailable === 0 ? 'text-rose-400' : 'text-slate-200'
                          }`}
                        >
                          {item.warehouseAvailable}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {item.warehouseLocation.split('/')[0]}
                        </div>
                      </td>

                      {/* WMS Details */}
                      <td className="py-3.5 px-3 text-right font-mono text-[11px] text-slate-400">
                        <div>On-Hand: {item.warehouseOnHand}</div>
                        <div className="text-[10px] text-slate-500">
                          Res: {item.warehouseReserved} · Dam: {item.warehouseDamaged}
                        </div>
                        <div className="text-[10px] text-cyan-400">Inc: +{item.warehouseIncoming}</div>
                      </td>

                      {/* Computed Stock Status */}
                      <td className="py-3.5 px-3">
                        <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded ${statusInfo.badgeClass}`}>
                          {statusInfo.label}
                        </span>
                        <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] truncate leading-tight">
                          {item.statusReason}
                        </p>
                      </td>

                      {/* Traceability */}
                      <td className="py-3.5 px-3 text-[11px] text-slate-400">
                        <div className="flex items-center gap-1.5 font-mono text-slate-300">
                          <Eye className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{item.sourceCameraId}</span>
                        </div>
                        <div className="text-[10px] text-slate-500">Synced: {item.warehouseLastSynced}</div>
                        <div className="text-[10px] text-slate-500 font-mono">Audit #{item.lastAuditId}</div>
                      </td>

                      {/* Action Button */}
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        {isOosWhAvail || (isLow && item.warehouseAvailable > 0) ? (
                          <button
                            onClick={() => onDispatchTask(item.sku)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors whitespace-nowrap"
                          >
                            <Truck className="w-3 h-3" />
                            <span>Pick +{item.suggestedMoveQuantity}</span>
                          </button>
                        ) : isOosWhEmpty || (isLow && item.warehouseAvailable === 0) ? (
                          <button
                            onClick={() => onApprovePo(item.sku)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-300 bg-rose-950 hover:bg-rose-900 border border-rose-800 rounded-md transition-colors whitespace-nowrap"
                          >
                            <ShoppingCart className="w-3 h-3" />
                            <span>Create PO</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => onSelectSku(item.sku)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-400 hover:text-white bg-slate-900 rounded-md border border-slate-800 transition-colors"
                          >
                            <span>Inspect</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
