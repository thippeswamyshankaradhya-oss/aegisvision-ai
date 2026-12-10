import React, { useState } from 'react';
import {
  FileCheck2,
  Calendar,
  Download,
  Eye,
  Camera as CameraIcon,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  FileText,
  Code,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { ShelfAuditRecord } from '../types';
import { getStatusDetails, formatDateTime } from '../utils/statusHelpers';

interface ShelfAuditCenterProps {
  audits: ShelfAuditRecord[];
  onTriggerAudit: (shelfId: string) => void;
  onSelectAuditForModal?: (audit: ShelfAuditRecord) => void;
}

export const ShelfAuditCenter: React.FC<ShelfAuditCenterProps> = ({
  audits,
  onTriggerAudit,
}) => {
  const [selectedAuditId, setSelectedAuditId] = useState<string>(audits[0]?.id || '');
  const [activeViewMode, setActiveViewMode] = useState<'RAW' | 'ANNOTATED'>('ANNOTATED');

  const selectedAudit = audits.find((a) => a.id === selectedAuditId) || audits[0];

  // Export handlers
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(selectedAudit, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `Shelf_Audit_${selectedAudit.id}.json`);
    dlAnchor.click();
  };

  const handleExportCsv = () => {
    const headers = ['SKU', 'Product Name', 'Detected Quantity', 'Expected Quantity', 'Warehouse Available', 'Stock Status', 'AI Confidence', 'Planogram Compliant'];
    const rows = selectedAudit.items.map((item) => [
      `"${item.sku}"`,
      `"${item.productName}"`,
      item.detectedCount,
      item.expectedCount,
      item.warehouseAvailable,
      `"${item.status}"`,
      (item.confidence * 100).toFixed(1) + '%',
      item.complianceOk ? 'YES' : 'NO',
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Shelf_Audit_${selectedAudit.id}.csv`);
    link.click();
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Automated Shelf Audits & Compliance Reports</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              {audits.length} Historical Audits
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete CCTV audit logs with planogram compliance verification, detection accuracy, and exportable executive reports.
          </p>
        </div>

        {/* Export Toolbar */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>CSV / Excel</span>
          </button>
          <button
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg transition-colors"
          >
            <Code className="w-3.5 h-3.5 text-cyan-400" />
            <span>JSON</span>
          </button>
          <button
            onClick={handlePrintPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold rounded-lg shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Print Audit PDF</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Audit List (left) + Detailed Report Inspector (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Audit History Selector (Col 4) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium px-1">
            <span>Audit History</span>
            <button
              onClick={() => onTriggerAudit('SHELF-A08-01')}
              className="text-cyan-400 hover:text-cyan-300 font-semibold"
            >
              + Run New Audit
            </button>
          </div>

          <div className="space-y-2">
            {audits.map((audit) => {
              const isSelected = selectedAudit.id === audit.id;
              const hasAlerts = audit.recommendedActionsCount > 0;

              return (
                <div
                  key={audit.id}
                  onClick={() => setSelectedAuditId(audit.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-500 shadow-md ring-1 ring-cyan-500/20'
                      : 'bg-slate-950/70 border-slate-800 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono font-bold text-cyan-400">{audit.id}</span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {formatDateTime(audit.timestamp)}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-white truncate">{audit.shelfName}</p>

                  <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-800 text-[11px]">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Fill Rate</span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          audit.shelfFillRatePercent < 50
                            ? 'text-rose-400'
                            : audit.shelfFillRatePercent < 80
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {audit.shelfFillRatePercent.toFixed(1)}%
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-[10px]">Planogram</span>
                      <span className="font-mono font-bold text-slate-200 tabular-nums">
                        {audit.planogramCompliancePercent.toFixed(1)}%
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-[10px]">AI Conf</span>
                      <span className="font-mono font-bold text-cyan-400 tabular-nums">
                        {(audit.averageAiConfidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Audit Inspector (Col 8) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-5">
            {/* Report Header Card */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                    {selectedAudit.id}
                  </span>
                  <span className="text-xs text-slate-400">Store: {selectedAudit.storeName}</span>
                </div>
                <h2 className="text-lg font-bold text-white mt-1">{selectedAudit.shelfName}</h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Audited via {selectedAudit.cameraId} on {new Date(selectedAudit.timestamp).toUTCString()}
                </p>
              </div>

              {/* Overall Adherence Badges */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider">Shelf Fill Rate</span>
                  <span
                    className={`font-mono text-2xl font-bold tabular-nums ${
                      selectedAudit.shelfFillRatePercent < 50 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {selectedAudit.shelfFillRatePercent.toFixed(1)}%
                  </span>
                </div>
                <div className="text-right border-l border-slate-800 pl-3">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider">Planogram Fit</span>
                  <span className="font-mono text-2xl font-bold text-white tabular-nums">
                    {selectedAudit.planogramCompliancePercent.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Audit Image Evidence */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <CameraIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>CCTV Source Frame Evidence</span>
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {selectedAudit.cameraId} · 30 FPS Ingestion
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-slate-800 aspect-video bg-black max-h-72">
                <img
                  src={selectedAudit.sourceImageUrl}
                  alt={selectedAudit.shelfName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 text-[10px] font-mono bg-black/80 px-2 py-0.5 rounded text-emerald-400 border border-slate-800">
                  VERIFIED AUDIT FRAME · {selectedAudit.id}
                </div>
              </div>
            </div>

            {/* Auditor Notes & Recommendation Summary */}
            {selectedAudit.auditorNotes && (
              <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs space-y-1">
                <p className="font-semibold text-slate-300">Auditor Observations & Automated Recommendations</p>
                <p className="text-slate-400 leading-relaxed font-sans">{selectedAudit.auditorNotes}</p>
              </div>
            )}

            {/* SKU-level Breakdown Table */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Product Facing Reconciliation Breakdown
              </h3>

              <div className="rounded-lg border border-slate-800 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-medium border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">SKU & Product</th>
                      <th className="py-2.5 px-2 text-right">Detected</th>
                      <th className="py-2.5 px-2 text-right">Expected</th>
                      <th className="py-2.5 px-2 text-right">Warehouse Avail</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-2 text-right">AI Conf</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-sans">
                    {selectedAudit.items.map((item) => {
                      const statusInfo = getStatusDetails(item.status);
                      return (
                        <tr key={item.sku} className="hover:bg-slate-900/40">
                          <td className="py-2.5 px-3">
                            <span className="font-mono text-cyan-400 font-semibold mr-1.5">{item.sku}</span>
                            <span className="text-slate-200">{item.productName}</span>
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums">
                            <span
                              className={
                                item.detectedCount === 0
                                  ? 'text-rose-400'
                                  : item.detectedCount < item.expectedCount
                                  ? 'text-amber-400'
                                  : 'text-emerald-400'
                              }
                            >
                              {item.detectedCount}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono text-slate-400 tabular-nums">
                            {item.expectedCount}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono text-slate-300 tabular-nums">
                            {item.warehouseAvailable}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${statusInfo.badgeClass}`}>
                              {statusInfo.label}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono text-slate-400 tabular-nums">
                            {(item.confidence * 100).toFixed(0)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
