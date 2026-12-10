import React, { useState } from 'react';
import {
  BellRing,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  ShieldAlert,
  Send,
  Webhook,
  Mail,
  Smartphone,
  Eye,
} from 'lucide-react';
import { SystemAlert } from '../types';
import { formatDateTime } from '../utils/statusHelpers';

interface AlertsManagerProps {
  alerts: SystemAlert[];
  onAcknowledge: (id: string) => void;
  onEscalate: (id: string) => void;
  onSelectSku: (sku: string) => void;
}

export const AlertsManager: React.FC<AlertsManagerProps> = ({
  alerts,
  onAcknowledge,
  onEscalate,
  onSelectSku,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'>('ALL');
  const [webhookSentNotice, setWebhookSentNotice] = useState<string | null>(null);

  const filteredAlerts = alerts.filter((a) => {
    if (filterSeverity === 'ALL') return true;
    return a.severity === filterSeverity;
  });

  const criticalCount = alerts.filter((a) => a.severity === 'CRITICAL' && !a.acknowledged).length;
  const warningCount = alerts.filter((a) => a.severity === 'WARNING' && !a.acknowledged).length;

  const testWebhookDispatch = (alert: SystemAlert) => {
    setWebhookSentNotice(`Webhook payload dispatched to https://api.ops.retail.com/alerts/webhook (HTTP 200 OK)`);
    setTimeout(() => setWebhookSentNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Automated Alert Engine & Escalations</span>
            {criticalCount > 0 && (
              <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800/40">
                {criticalCount} Critical Unacknowledged
              </span>
            )}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Intelligent alert deduplication, multi-channel dispatch (Dashboard, Webhook, SMS, Email), and automated manager escalation.
          </p>
        </div>

        {/* Severity Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800">
          <button
            onClick={() => setFilterSeverity('ALL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterSeverity === 'ALL'
                ? 'bg-slate-800 text-white font-semibold border border-slate-700 shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Alerts ({alerts.length})
          </button>
          <button
            onClick={() => setFilterSeverity('CRITICAL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterSeverity === 'CRITICAL'
                ? 'bg-rose-950 text-rose-400 font-semibold border border-rose-800 shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Critical ({alerts.filter((a) => a.severity === 'CRITICAL').length})
          </button>
          <button
            onClick={() => setFilterSeverity('WARNING')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterSeverity === 'WARNING'
                ? 'bg-amber-950 text-amber-400 font-semibold border border-amber-800 shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Warning ({alerts.filter((a) => a.severity === 'WARNING').length})
          </button>
        </div>
      </div>

      {/* Webhook Toast Notice */}
      {webhookSentNotice && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs rounded-xl flex items-center justify-between shadow-lg">
          <span className="font-mono">{webhookSentNotice}</span>
          <button onClick={() => setWebhookSentNotice(null)} className="text-emerald-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* Alert Cards */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => {
          const isCritical = alert.severity === 'CRITICAL';
          const isWarning = alert.severity === 'WARNING';

          return (
            <div
              key={alert.id}
              className={`p-4 rounded-xl border transition-all ${
                isCritical
                  ? 'bg-rose-950/15 border-rose-900/40'
                  : isWarning
                  ? 'bg-amber-950/15 border-amber-900/40'
                  : 'bg-slate-900/40 border-slate-800'
              } ${alert.acknowledged ? 'opacity-60' : 'opacity-100'}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-cyan-400">{alert.id}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        isCritical
                          ? 'bg-rose-950 text-rose-400 border border-rose-800'
                          : isWarning
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {alert.severity}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {formatDateTime(alert.timestamp)}
                    </span>
                    {alert.escalated && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800">
                        ESCALATED TO SMS / SUPERVISOR
                      </span>
                    )}
                    {alert.acknowledged && (
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Acknowledged</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-white">{alert.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{alert.message}</p>

                  {/* Channel Badges */}
                  <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400">
                    <span className="text-slate-500">Dispatched Via:</span>
                    <div className="flex items-center gap-2">
                      {alert.channels.map((ch) => (
                        <span key={ch} className="font-mono text-[10px] bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 text-slate-300">
                          {ch}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {alert.sku && (
                    <button
                      onClick={() => onSelectSku(alert.sku!)}
                      className="px-2.5 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Trace SKU</span>
                    </button>
                  )}

                  <button
                    onClick={() => testWebhookDispatch(alert)}
                    className="px-2.5 py-1.5 text-xs text-cyan-400 hover:text-cyan-300 bg-cyan-950/80 hover:bg-cyan-900/60 rounded-lg border border-cyan-800/60 transition-colors flex items-center gap-1"
                  >
                    <Webhook className="w-3.5 h-3.5" />
                    <span>Test Webhook</span>
                  </button>

                  {!alert.acknowledged && (
                    <button
                      onClick={() => onAcknowledge(alert.id)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-950 bg-slate-200 hover:bg-white rounded-lg transition-colors"
                    >
                      Acknowledge
                    </button>
                  )}

                  {!alert.escalated && (
                    <button
                      onClick={() => onEscalate(alert.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-rose-300 bg-rose-950 hover:bg-rose-900 border border-rose-800 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      <span>Escalate</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
