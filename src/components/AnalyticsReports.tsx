import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Clock,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { ReconciliationRecord } from '../types';

interface AnalyticsReportsProps {
  reconciliation: ReconciliationRecord[];
}

export const AnalyticsReports: React.FC<AnalyticsReportsProps> = ({ reconciliation }) => {
  const [dateRange, setDateRange] = useState('7d');

  // Trend mocks
  const trendDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];
  const fillRateTrend = [84.2, 85.0, 81.6, 79.4, 88.1, 86.4, 88.4];
  const stockoutIncidents = [3, 2, 6, 8, 4, 2, 2];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Historical Analytics & Stockout Velocity</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Last 7 Days Rolling Window
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            SKU availability duration, mean time to replenishment (MTTR), out-of-stock duration, and computer vision planogram adherence trends.
          </p>
        </div>

        {/* Date Range Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800 text-xs font-medium">
          {['24h', '7d', '30d', '90d'].map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                dateRange === range
                  ? 'bg-slate-800 text-cyan-400 font-semibold border border-slate-700 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {range.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Average On-Shelf Availability</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-mono font-bold text-emerald-400 tabular-nums">94.8%</span>
            <span className="text-xs font-mono text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +2.1%
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Compared to prior period</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Mean Time to Replenish (MTTR)</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-mono font-bold text-cyan-400 tabular-nums">18.4 min</span>
            <span className="text-xs font-mono text-emerald-400 flex items-center">
              <ArrowDownRight className="w-3.5 h-3.5" /> -4.2m
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">From alert to shelf restock</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Planogram Compliance Index</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-mono font-bold text-white tabular-nums">92.6%</span>
            <span className="text-xs font-mono text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +1.4%
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Facing alignment accuracy</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Phantom Inventory Prevented</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-mono font-bold text-purple-400 tabular-nums">$4,820</span>
            <span className="text-xs font-mono text-slate-400">this week</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Zero-sales gap eliminations</p>
        </div>
      </div>

      {/* Visual Chart Bars (Pure Tailwind CSS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fill Rate Trend Chart */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Shelf Fill Rate % (Daily Audits)</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">Target: &gt;85%</span>
          </div>

          <div className="h-44 flex items-end gap-3 pt-6 border-b border-slate-800">
            {fillRateTrend.map((rate, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {rate}%
                </span>
                <div
                  style={{ height: `${(rate / 100) * 120}px` }}
                  className="w-full bg-cyan-500/80 hover:bg-cyan-400 rounded-t-sm transition-all"
                />
                <span className="text-[11px] text-slate-400 font-mono mt-1">{trendDays[idx]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stockout Incidents Chart */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-rose-400" />
              <span>Detected Stockout Incidents by Day</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">Total: 27 events</span>
          </div>

          <div className="h-44 flex items-end gap-3 pt-6 border-b border-slate-800">
            {stockoutIncidents.map((count, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {count}
                </span>
                <div
                  style={{ height: `${count * 15}px` }}
                  className="w-full bg-rose-500/80 hover:bg-rose-400 rounded-t-sm transition-all"
                />
                <span className="text-[11px] text-slate-400 font-mono mt-1">{trendDays[idx]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
