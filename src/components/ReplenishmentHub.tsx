import React, { useState } from 'react';
import {
  Truck,
  ShoppingCart,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Send,
  Boxes,
} from 'lucide-react';
import { ReplenishmentTask, UserRole } from '../types';

interface ReplenishmentHubProps {
  tasks: ReplenishmentTask[];
  onDispatch: (taskId: string, assignee: string) => void;
  onComplete: (taskId: string) => void;
  onApprovePo: (taskId: string) => void;
  userRole: UserRole;
}

export const ReplenishmentHub: React.FC<ReplenishmentHubProps> = ({
  tasks,
  onDispatch,
  onComplete,
  onApprovePo,
  userRole,
}) => {
  const [filterType, setFilterType] = useState<'ALL' | 'WAREHOUSE_TO_SHELF' | 'PURCHASE_ORDER'>('ALL');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const canApprovePo = userRole === 'Super Admin' || userRole === 'Store Manager' || userRole === 'Inventory Manager';

  const filteredTasks = tasks.filter((t) => {
    if (filterType === 'ALL') return true;
    return t.type === filterType;
  });

  const whToShelfTasks = tasks.filter((t) => t.type === 'WAREHOUSE_TO_SHELF');
  const poTasks = tasks.filter((t) => t.type === 'PURCHASE_ORDER');

  const pendingCount = tasks.filter((t) => t.status === 'PENDING').length;
  const inProgressCount = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Intelligent Replenishment & Order Dispatch</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800/40">
              {pendingCount} Pending Tasks
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Autonomous calculation of pick quantities based on shelf capacity, real warehouse availability, daily consumption velocity, and supplier lead times.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterType === 'ALL'
                ? 'bg-slate-800 text-white font-semibold border border-slate-700 shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Tasks ({tasks.length})
          </button>
          <button
            onClick={() => setFilterType('WAREHOUSE_TO_SHELF')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
              filterType === 'WAREHOUSE_TO_SHELF'
                ? 'bg-slate-800 text-cyan-400 font-semibold border border-slate-700 shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Warehouse Restock ({whToShelfTasks.length})</span>
          </button>
          <button
            onClick={() => setFilterType('PURCHASE_ORDER')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
              filterType === 'PURCHASE_ORDER'
                ? 'bg-slate-800 text-rose-400 font-semibold border border-slate-700 shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Purchase Orders ({poTasks.length})</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pending Dispatch</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-mono font-bold text-amber-400 mt-1 tabular-nums">{pendingCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">Awaiting associate assignment</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>In-Progress Picking</span>
            <Truck className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-mono font-bold text-cyan-400 mt-1 tabular-nums">{inProgressCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">Staff active on store floor</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Completed Today</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-mono font-bold text-emerald-400 mt-1 tabular-nums">{completedCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">Shelves replenished</p>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.map((task) => {
          const isPo = task.type === 'PURCHASE_ORDER';
          const isPending = task.status === 'PENDING';
          const isInProgress = task.status === 'IN_PROGRESS';
          const isCompleted = task.status === 'COMPLETED';

          return (
            <div
              key={task.id}
              className={`p-4 rounded-xl border transition-all ${
                task.priority === 'CRITICAL'
                  ? 'bg-rose-950/15 border-rose-900/40'
                  : 'bg-slate-900/50 border-slate-800'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Left info */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-cyan-400">{task.id}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        task.priority === 'CRITICAL'
                          ? 'bg-rose-950 text-rose-400 border border-rose-800'
                          : 'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}
                    >
                      {task.priority} PRIORITY
                    </span>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded ${
                        isPo
                          ? 'bg-purple-950 text-purple-300 border border-purple-800'
                          : 'bg-sky-950 text-sky-300 border border-sky-800'
                      }`}
                    >
                      {isPo ? 'ERP Purchase Order' : 'Warehouse Pick & Restock'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      Created: {task.createdAt.substring(11, 16)} UTC
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <h3 className="text-sm font-bold text-white">{task.productName}</h3>
                    <span className="font-mono text-xs text-slate-400">({task.sku})</span>
                  </div>

                  {/* Logistics routing */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-slate-300 font-sans">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500">From:</span>
                      <span className="font-mono text-[11px] text-slate-300">{task.sourceLocation}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500">To:</span>
                      <span className="font-mono text-[11px] text-cyan-300">{task.targetLocation}</span>
                    </div>
                  </div>
                </div>

                {/* Units & Value */}
                <div className="flex items-center gap-6 shrink-0 lg:border-l lg:border-slate-800 lg:pl-6">
                  <div className="text-right">
                    <span className="text-slate-500 block text-[10px] uppercase tracking-wider">Recommended</span>
                    <span className="font-mono text-xl font-bold text-white tabular-nums">
                      +{task.recommendedUnits}{' '}
                      <span className="text-xs font-normal text-slate-400">units</span>
                    </span>
                    {task.estimatedCost && (
                      <span className="block text-[10px] text-slate-400 font-mono">
                        Est: ${task.estimatedCost.toFixed(2)}
                      </span>
                    )}
                  </div>

                  {/* Actions based on state */}
                  <div className="flex items-center gap-2 shrink-0">
                    {isPo ? (
                      isPending ? (
                        <div className="space-y-1 text-right">
                          <button
                            onClick={() => onApprovePo(task.id)}
                            disabled={!canApprovePo}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-40"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Authorize & Transmit PO</span>
                          </button>
                          {!canApprovePo && (
                            <p className="text-[10px] text-slate-500">Requires Store/Inventory Manager role</p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs font-mono text-purple-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>PO Transmitted to ERP</span>
                        </span>
                      )
                    ) : (
                      <>
                        {isPending && (
                          <button
                            onClick={() => onDispatch(task.id, 'Floor Associate #3')}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-semibold rounded-lg shadow-sm transition-colors"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Dispatch Pick Task</span>
                          </button>
                        )}
                        {isInProgress && (
                          <button
                            onClick={() => onComplete(task.id)}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Shelf Restocked</span>
                          </button>
                        )}
                        {isCompleted && (
                          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Restocked</span>
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
