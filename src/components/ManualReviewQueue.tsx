import React, { useState } from 'react';
import {
  UserCheck,
  Check,
  X,
  Edit3,
  Download,
  AlertTriangle,
  Sparkles,
  Camera,
  History,
  CheckCircle2,
} from 'lucide-react';
import { ManualReviewItem, UserRole } from '../types';

interface ManualReviewQueueProps {
  items: ManualReviewItem[];
  onSubmitReview: (
    id: string,
    status: 'APPROVED' | 'CORRECTED' | 'DISMISSED',
    notes: string,
    correctedSku?: string,
    correctedQty?: number
  ) => void;
  userRole: UserRole;
}

export const ManualReviewQueue: React.FC<ManualReviewQueueProps> = ({
  items,
  onSubmitReview,
  userRole,
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string>(items[0]?.id || '');
  const [correctedSku, setCorrectedSku] = useState('');
  const [correctedQty, setCorrectedQty] = useState<number>(0);
  const [reviewerNotes, setReviewerNotes] = useState('');

  const selectedItem = items.find((i) => i.id === selectedItemId) || items[0];

  const pendingCount = items.filter((i) => i.status === 'PENDING').length;
  const reviewedCount = items.filter((i) => i.status !== 'PENDING').length;

  const handleApprove = () => {
    if (!selectedItem) return;
    onSubmitReview(selectedItem.id, 'APPROVED', reviewerNotes || 'Verified detection accuracy visually.');
    setReviewerNotes('');
  };

  const handleCorrect = () => {
    if (!selectedItem) return;
    onSubmitReview(
      selectedItem.id,
      'CORRECTED',
      reviewerNotes || 'Auditor adjusted quantity / facing count.',
      correctedSku || selectedItem.sku,
      correctedQty !== undefined ? correctedQty : selectedItem.currentDetectedQuantity
    );
    setReviewerNotes('');
  };

  const handleDismiss = () => {
    if (!selectedItem) return;
    onSubmitReview(selectedItem.id, 'DISMISSED', reviewerNotes || 'Flagged as transient visual occlusion.');
    setReviewerNotes('');
  };

  const exportRetrainingDataset = () => {
    const dataset = items.map((item) => ({
      reviewId: item.id,
      sku: item.correctedSku || item.sku,
      initialDetectedQty: item.currentDetectedQuantity,
      correctedQty: item.correctedQuantity ?? item.currentDetectedQuantity,
      flagReason: item.flagReason,
      confidence: item.confidence,
      reviewer: item.reviewerName,
      reviewedAt: item.reviewedAt,
      modelVersion: 'AegisNet-Retail-v4.2.1-FP16',
      trainingAnnotationFormat: 'yolo_v9_obb',
    }));

    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AegisVision_Retraining_Dataset_${Date.now()}.json`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Human-in-the-Loop (HITL) Manual Verification</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-yellow-950/80 text-yellow-400 border border-yellow-800/40">
              {pendingCount} Awaiting Review
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review low-confidence detections, planogram deviations, and package occlusions. Approved corrections immediately update inventory reconciliation and export to the model retraining dataset.
          </p>
        </div>

        <button
          onClick={exportRetrainingDataset}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-cyan-400" />
          <span>Export AI Retraining Dataset</span>
        </button>
      </div>

      {/* Grid: Pending Items List (left) + Verification Console (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Items List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1 font-medium">
            <span>Verification Queue</span>
            <span>{items.length} Total</span>
          </div>

          <div className="space-y-2">
            {items.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              const isPending = item.status === 'PENDING';

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedItemId(item.id);
                    setCorrectedSku(item.correctedSku || item.sku);
                    setCorrectedQty(item.correctedQuantity ?? item.currentDetectedQuantity);
                  }}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-500 shadow-md ring-1 ring-cyan-500/20'
                      : 'bg-slate-950/70 border-slate-800 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono font-bold text-cyan-400">{item.sku}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        isPending
                          ? 'bg-yellow-950 text-yellow-400 border border-yellow-800'
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-white truncate">{item.productName}</p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800 font-mono">
                    <span>Conf: {(item.confidence * 100).toFixed(0)}%</span>
                    <span className="text-amber-400">{item.flagReason.replace('_', ' ')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Verification & Feedback Console */}
        <div className="lg:col-span-8">
          {selectedItem ? (
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-400">{selectedItem.id}</span>
                    <span className="text-xs text-slate-400">· Audit: {selectedItem.auditId}</span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-0.5">{selectedItem.productName}</h2>
                  <p className="text-xs text-slate-400 font-mono">Camera: {selectedItem.cameraId} · {selectedItem.shelfId}</p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider">AI Confidence</span>
                  <span className="font-mono text-2xl font-bold text-amber-400 tabular-nums">
                    {(selectedItem.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Flag Diagnostic Reason */}
              <div className="p-3.5 rounded-lg bg-amber-950/20 border border-amber-800/40 text-xs space-y-1">
                <p className="font-semibold text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Reason for Human Review: {selectedItem.flagReason}
                </p>
                <p className="text-slate-300 leading-relaxed font-sans">{selectedItem.auditorNotes}</p>
              </div>

              {/* Correction Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Verify or Re-assign SKU</label>
                  <input
                    type="text"
                    value={correctedSku || selectedItem.sku}
                    onChange={(e) => setCorrectedSku(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 font-mono text-xs rounded-lg px-3 py-2 outline-none focus:border-cyan-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Expected SKU on planogram: {selectedItem.sku}</p>
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">Adjust Confirmed Shelf Quantity</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={correctedQty}
                    onChange={(e) => setCorrectedQty(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 font-mono text-xs rounded-lg px-3 py-2 outline-none focus:border-cyan-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    AI detected: {selectedItem.currentDetectedQuantity} · Expected: {selectedItem.expectedQuantity}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-400 font-medium mb-1">Auditor Annotation Notes</label>
                  <textarea
                    rows={2}
                    value={reviewerNotes}
                    onChange={(e) => setReviewerNotes(e.target.value)}
                    placeholder="Provide context on occlusion, lighting, or package redesign..."
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2.5 outline-none focus:border-cyan-500 font-sans"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  onClick={handleDismiss}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg border border-slate-700 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Dismiss as Transient Error</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCorrect}
                    className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold rounded-lg shadow-sm transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Save Human Correction</span>
                  </button>

                  <button
                    onClick={handleApprove}
                    className="flex items-center gap-1.5 px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-semibold rounded-lg shadow-sm transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve AI Detection</span>
                  </button>
                </div>
              </div>

              {/* Traceability Audit stamp */}
              {selectedItem.reviewedAt && (
                <div className="text-[11px] text-slate-500 border-t border-slate-800 pt-2 font-mono flex items-center justify-between">
                  <span>Last Reviewed by {selectedItem.reviewerName}</span>
                  <span>{selectedItem.reviewedAt}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500 bg-slate-900/40 rounded-xl border border-slate-800">
              No items awaiting review.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
