import React, { useState } from 'react';
import { Grid3X3, Layers, CheckCircle, AlertTriangle, Package, Eye } from 'lucide-react';
import { Shelf, PlanogramSlot, ReconciliationRecord } from '../types';
import { getStatusDetails } from '../utils/statusHelpers';

interface ShelfPlanogramViewProps {
  shelves: Shelf[];
  reconciliation: ReconciliationRecord[];
  onSelectSku: (sku: string) => void;
  onTriggerAudit: (shelfId: string) => void;
}

export const ShelfPlanogramView: React.FC<ShelfPlanogramViewProps> = ({
  shelves,
  reconciliation,
  onSelectSku,
  onTriggerAudit,
}) => {
  const [selectedShelfId, setSelectedShelfId] = useState<string>(shelves[0]?.id || '');
  const [selectedSlot, setSelectedSlot] = useState<PlanogramSlot | null>(null);

  const currentShelf = shelves.find((s) => s.id === selectedShelfId) || shelves[0];

  // Group slots by tier
  const tiersMap: { [tier: number]: PlanogramSlot[] } = {};
  currentShelf.slots.forEach((slot) => {
    if (!tiersMap[slot.tier]) tiersMap[slot.tier] = [];
    tiersMap[slot.tier].push(slot);
  });

  return (
    <div className="space-y-6">
      {/* Header & Shelf Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Visual Shelf Planograms & Facing Compliance</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              {currentShelf.aisle} · {currentShelf.section}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Visual planogram layouts mapped against CCTV cameras to detect facings, stockout gaps, and misplacements.
          </p>
        </div>

        {/* Shelf Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800">
          {shelves.map((shelf) => (
            <button
              key={shelf.id}
              onClick={() => {
                setSelectedShelfId(shelf.id);
                setSelectedSlot(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                currentShelf.id === shelf.id
                  ? 'bg-slate-800 text-white font-semibold border border-slate-700 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {shelf.name.split('·')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Shelf Metrics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Shelf Fill Rate</p>
          <p
            className={`text-2xl font-mono font-bold mt-1 tabular-nums ${
              currentShelf.fillRatePercent < 50
                ? 'text-rose-400'
                : currentShelf.fillRatePercent < 80
                ? 'text-amber-400'
                : 'text-emerald-400'
            }`}
          >
            {currentShelf.fillRatePercent.toFixed(1)}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {currentShelf.currentDetectedQuantity} / {currentShelf.totalCapacity} total units
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Planogram Compliance</p>
          <p className="text-2xl font-mono font-bold text-white mt-1 tabular-nums">
            {currentShelf.planogramCompliancePercent.toFixed(1)}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Facing positioning score</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Mapped Camera</p>
          <p className="text-lg font-mono font-semibold text-cyan-400 mt-1 truncate">
            {currentShelf.cameraIds.join(', ')}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Automated 30s capture</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <p className="text-xs text-slate-400">Last Audited</p>
            <p className="text-xs font-mono text-slate-200 mt-1">
              {new Date(currentShelf.lastAuditTimestamp).toLocaleTimeString()}
            </p>
          </div>
          <button
            onClick={() => onTriggerAudit(currentShelf.id)}
            className="w-full py-1 text-center bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800/60 text-[11px] rounded font-medium transition-colors"
          >
            Trigger Full Audit
          </button>
        </div>
      </div>

      {/* Visual Gondola Rack Elevation Layout */}
      <div className="p-6 bg-slate-950 rounded-xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Gondola Shelf Rack Facing Diagram (Top-to-Bottom Tiers)</span>
          </span>
          <span className="text-[11px] text-slate-500 font-mono">Click any slot facing to inspect</span>
        </div>

        {/* Tiers Rendering */}
        <div className="space-y-6">
          {Object.keys(tiersMap)
            .map(Number)
            .sort((a, b) => a - b)
            .map((tierNum) => {
              const tierSlots = tiersMap[tierNum];
              return (
                <div key={tierNum} className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-slate-300 font-mono">
                      TIER {tierNum} · {tierNum === 1 ? 'TOP SHELF' : tierNum === 2 ? 'EYE LEVEL' : 'BOTTOM SHELF'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">{tierSlots.length} Facings</span>
                  </div>

                  {/* Physical Shelf Rack Slot Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-3 bg-slate-900/40 rounded-xl border border-slate-800/90">
                    {tierSlots.map((slot) => {
                      const rec = reconciliation.find((r) => r.sku === slot.expectedSku);
                      const detected = rec ? rec.detectedShelfQuantity : slot.capacity;
                      const status = rec ? rec.stockStatus : 'NORMAL';
                      const statusInfo = getStatusDetails(status);
                      const isSelected = selectedSlot?.expectedSku === slot.expectedSku;

                      return (
                        <div
                          key={slot.expectedSku}
                          onClick={() => {
                            setSelectedSlot(slot);
                            onSelectSku(slot.expectedSku);
                          }}
                          className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-slate-850 border-cyan-400 ring-2 ring-cyan-500/20 shadow-md'
                              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1 mb-1">
                            <span className="font-mono text-[11px] font-bold text-cyan-400">{slot.expectedSku}</span>
                            <span className={`text-[9px] font-semibold px-1.5 py-0.2 rounded ${statusInfo.badgeClass}`}>
                              {statusInfo.label.split('·')[0]}
                            </span>
                          </div>

                          <h4 className="text-xs font-semibold text-white truncate">{slot.expectedProductName}</h4>

                          {/* Facing capacity visual bar */}
                          <div className="mt-3 space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                              <span>Detected: {detected}</span>
                              <span>Cap: {slot.capacity}</span>
                            </div>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${Math.min(100, (detected / slot.capacity) * 100)}%` }}
                                className={`h-full rounded-full ${
                                  detected === 0
                                    ? 'bg-rose-500'
                                    : detected < slot.minQuantity
                                    ? 'bg-amber-400'
                                    : 'bg-emerald-400'
                                }`}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 font-mono">
                            <span>Min: {slot.minQuantity}</span>
                            <span>WH: {rec ? rec.warehouseAvailable : '--'}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {/* Metal Shelf Rail Graphic */}
                  <div className="h-1.5 bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 rounded-full shadow-inner" />
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
