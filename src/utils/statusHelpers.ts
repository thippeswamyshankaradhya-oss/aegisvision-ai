import { StockStatus } from '../types';

export function getStatusDetails(status: StockStatus): {
  label: string;
  badgeClass: string;
  dotColor: string;
  description: string;
} {
  switch (status) {
    case 'NORMAL':
      return {
        label: 'Normal Stock',
        badgeClass: 'text-emerald-400 bg-emerald-950/60 border border-emerald-800/40',
        dotColor: 'bg-emerald-400',
        description: 'Shelf stock meets or exceeds minimum safety thresholds and adheres to planogram facings.',
      };
    case 'LOW_STOCK':
      return {
        label: 'Low Stock',
        badgeClass: 'text-amber-400 bg-amber-950/60 border border-amber-800/40',
        dotColor: 'bg-amber-400',
        description: 'Shelf quantity has fallen below the configured minimum threshold.',
      };
    case 'OUT_OF_STOCK':
      return {
        label: 'Out of Stock',
        badgeClass: 'text-red-400 bg-red-950/60 border border-red-800/40',
        dotColor: 'bg-red-400',
        description: 'No product detected in designated facing slot.',
      };
    case 'OUT_OF_STOCK_WAREHOUSE_AVAILABLE':
      return {
        label: 'Out of Stock · Warehouse Available',
        badgeClass: 'text-sky-400 bg-sky-950/60 border border-sky-800/40',
        dotColor: 'bg-sky-400',
        description: 'Shelf facing is empty, but warehouse buffer has available stock ready for immediate replenishment.',
      };
    case 'OUT_OF_STOCK_WAREHOUSE_EMPTY':
      return {
        label: 'Out of Stock · Warehouse Depleted',
        badgeClass: 'text-rose-400 bg-rose-950/60 border border-rose-800/40',
        dotColor: 'bg-rose-400',
        description: 'Both shelf and warehouse inventory are completely depleted. Requires procurement purchase order.',
      };
    case 'MISSING':
      return {
        label: 'Missing Product',
        badgeClass: 'text-purple-400 bg-purple-950/60 border border-purple-800/40',
        dotColor: 'bg-purple-400',
        description: 'Expected planogram product is missing from its allocated tier/slot.',
      };
    case 'POTENTIAL_MISPLACEMENT':
      return {
        label: 'Potential Misplacement',
        badgeClass: 'text-orange-400 bg-orange-950/60 border border-orange-800/40',
        dotColor: 'bg-orange-400',
        description: 'Product recognized in an unauthorized slot or adjacent facing.',
      };
    case 'MANUAL_REVIEW':
      return {
        label: 'Manual Review Required',
        badgeClass: 'text-yellow-400 bg-yellow-950/60 border border-yellow-800/40',
        dotColor: 'bg-yellow-400',
        description: 'AI confidence score is below threshold or visual obstruction was flagged.',
      };
    default:
      return {
        label: status,
        badgeClass: 'text-slate-400 bg-slate-900 border border-slate-800',
        dotColor: 'bg-slate-400',
        description: 'Status uncertain.',
      };
  }
}

export function formatDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    return isoString;
  }
}
