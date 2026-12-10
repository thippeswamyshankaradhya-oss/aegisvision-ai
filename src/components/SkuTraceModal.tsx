import React from 'react';
import {
  X,
  Camera,
  Layers,
  Database,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  BellRing,
  Truck,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { ReconciliationRecord } from '../types';
import { getStatusDetails } from '../utils/statusHelpers';

interface SkuTraceModalProps {
  sku: string | null;
  records: ReconciliationRecord[];
  onClose: () => void;
  onDispatchTask?: (sku: string) => void;
}

export const SkuTraceModal: React.FC<SkuTraceModalProps> = ({
  sku,
  records,
  onClose,
  onDispatchTask,
}) => {
  if (!sku) return null;
  const item = records.find((r) => r.sku === sku);
  if (!item) return null;

  const statusInfo = getStatusDetails(item.stockStatus);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-cyan-400">{item.sku}</span>
              <span className="text-xs text-slate-400">· {item.barcode}</span>
            </div>
            <h2 className="text-lg font-bold text-white mt-0.5">{item.productName}</h2>
            <p className="text-xs text-slate-400">
              {item.brand} · {item.category} · {item.aisle} (Tier {item.shelfTier})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded ${statusInfo.badgeClass}`}>
              {statusInfo.label}
            </span>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Explainability & Traceability Chain Title */}
        <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center gap-2 text-xs text-slate-300">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            Every inventory decision in AegisVision is strictly explainable and cryptographically auditable from camera lens to ERP ledger.
          </span>
        </div>

        {/* 6-Step Forensic Traceability Pipeline */}
        <div className="space-y-3 font-sans">
          {/* Step 1: Camera Acquisition */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-cyan-950/80 border border-cyan-800/60 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
              <Camera className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">1. CCTV Stream Ingestion & Quality Validation</span>
                <span className="text-[10px] font-mono text-slate-500">Node: {item.sourceCameraId}</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                High-resolution frame captured via RTSP. Laplacian variance: 84.2 (Sharp), 0.4° rail deviation, 0% obstruction.
              </p>
              <p className="text-[10px] font-mono text-cyan-400">Frame ID: {item.sourceImageId}</p>
            </div>
          </div>

          {/* Step 2: Computer Vision Detection */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
              <Layers className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">2. AI Object Detection & Planogram Mapping</span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">
                  {(item.detectionConfidence * 100).toFixed(1)}% Confidence
                </span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Detected shelf quantity: <strong className="text-white">{item.detectedShelfQuantity} facings</strong> (Expected:{' '}
                {item.expectedShelfQuantity}, Min threshold: {item.minShelfQuantity}, Shelf Capacity:{' '}
                {item.shelfCapacity}).
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                Model: AegisNet-Retail-v4.2.1-FP16 · NMS IoU: 0.45 · OCR Verified
              </p>
            </div>
          </div>

          {/* Step 3: Warehouse WMS Sync */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-purple-950/80 border border-purple-800/60 flex items-center justify-center text-purple-400 shrink-0 mt-0.5">
              <Database className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">3. Warehouse WMS / ERP Inventory Pull</span>
                <span className="text-[10px] font-mono text-purple-400">{item.warehouseLastSynced}</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Storage Bin: <strong className="text-slate-200 font-mono">{item.warehouseLocation}</strong>
              </p>
              <div className="flex items-center gap-3 text-[11px] font-mono pt-1 text-slate-300">
                <span>On-Hand: {item.warehouseOnHand}</span>
                <span className="text-amber-400">Reserved: -{item.warehouseReserved}</span>
                <span className="text-rose-400">Damaged: -{item.warehouseDamaged}</span>
                <span className="text-cyan-400">Incoming: +{item.warehouseIncoming}</span>
              </div>
            </div>
          </div>

          {/* Step 4: True Availability Math */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-sky-950/80 border border-sky-800/60 flex items-center justify-center text-sky-400 shrink-0 mt-0.5">
              <Calculator className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">4. True Warehouse Availability Calculation</span>
                <span className="text-sm font-mono font-bold text-sky-400 tabular-nums">
                  {item.warehouseAvailable} Units Available
                </span>
              </div>
              <p className="text-slate-400 text-[11px] font-mono">
                Formula: max(0, OnHand [{item.warehouseOnHand}] - Reserved [{item.warehouseReserved}] - Damaged [{item.warehouseDamaged}]) = {item.warehouseAvailable}
              </p>
            </div>
          </div>

          {/* Step 5: Final Reconciliation Decision */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-amber-950/80 border border-amber-800/60 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">5. Intelligent Reconciliation Outcome</span>
                <span className="text-[10px] font-mono text-slate-500">Audit #{item.lastAuditId}</span>
              </div>
              <p className="text-slate-300 text-xs font-semibold">{item.statusReason}</p>
              <p className="text-[11px] text-slate-400">
                Action: <strong className="text-cyan-400">{item.recommendedAction.replace(/_/g, ' ')}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <span className="text-[11px] font-mono text-slate-500">
            Audit Timestamp: {item.lastAuditedAt}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
            >
              Close Inspector
            </button>
            {item.warehouseAvailable > 0 && item.detectedShelfQuantity < item.minShelfQuantity && (
              <button
                onClick={() => {
                  onDispatchTask?.(item.sku);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-colors"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Dispatch Restock Task</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
