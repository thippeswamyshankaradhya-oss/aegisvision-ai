/**
 * Domain Types for CCTV Shelf Inventory Auditing & Warehouse Reconciliation
 */

export type StockStatus =
  | 'NORMAL'
  | 'LOW_STOCK'
  | 'OUT_OF_STOCK'
  | 'OUT_OF_STOCK_WAREHOUSE_AVAILABLE'
  | 'OUT_OF_STOCK_WAREHOUSE_EMPTY'
  | 'MISSING'
  | 'POTENTIAL_MISPLACEMENT'
  | 'MANUAL_REVIEW';

export type UserRole = 'Super Admin' | 'Store Manager' | 'Inventory Manager' | 'Auditor' | 'Viewer';

export type CameraProtocol = 'RTSP' | 'ONVIF' | 'IP_HTTP' | 'WEBRTC';
export type CameraStatus = 'ONLINE' | 'DEGRADED' | 'OFFLINE' | 'MAINTENANCE';

export interface Camera {
  id: string;
  name: string;
  storeId: string;
  shelfId: string;
  aisle: string;
  streamUrl: string;
  protocol: CameraProtocol;
  status: CameraStatus;
  fps: number;
  resolution: string;
  lensAngle: string;
  lastHeartbeat: string;
  latencyMs: number;
  qualityScore: number; // 0-100
  imageSampleUrl: string;
}

export interface Store {
  id: string;
  name: string;
  code: string;
  location: string;
  shelfCount: number;
  cameraCount: number;
  skuCount: number;
  overallFillRate: number;
  wmsConnected: boolean;
  lastAuditTime: string;
}

export interface BoundingBox {
  ymin: number; // 0-100%
  xmin: number; // 0-100%
  ymax: number; // 0-100%
  xmax: number; // 0-100%
}

export interface ProductDetection {
  id: string;
  sku: string;
  productName: string;
  brand: string;
  category: string;
  confidence: number; // 0-1
  bbox: BoundingBox;
  shelfTier: number; // 1 = top, 2 = mid, 3 = bottom, etc.
  facingIndex: number;
  barcodeDetected?: string;
  ocrTextSnippet?: string;
  isMisplaced?: boolean;
  status: StockStatus;
}

export interface ImageQualityReport {
  overallPass: boolean;
  blurScore: number; // 0-100 (higher = sharper)
  brightnessScore: number; // 0-100
  contrastScore: number; // 0-100
  obstructionDetected: boolean;
  obstructionReason?: string;
  angleDeviationDeg: number;
  duplicateFrameScore: number; // 0-100 (similarity to last)
  warnings: string[];
}

export interface CapturedImage {
  id: string;
  cameraId: string;
  shelfId: string;
  storeId: string;
  timestamp: string;
  imageUrl: string;
  quality: ImageQualityReport;
  processingStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REJECTED';
  detectionCount: number;
  modelUsed: string;
}

export interface PlanogramSlot {
  tier: number;
  slotIndex: number;
  expectedSku: string;
  expectedProductName: string;
  expectedFacings: number;
  capacity: number;
  minQuantity: number;
  reorderThreshold: number;
}

export interface Shelf {
  id: string;
  name: string;
  storeId: string;
  aisle: string;
  section: string;
  tierCount: number;
  totalCapacity: number;
  currentDetectedQuantity: number;
  fillRatePercent: number;
  planogramCompliancePercent: number;
  cameraIds: string[];
  lastCapturedImageId?: string;
  lastAuditTimestamp: string;
  slots: PlanogramSlot[];
}

export interface ProductMasterItem {
  sku: string;
  name: string;
  brand: string;
  category: string;
  barcode: string;
  referenceImageUrl: string;
  shelfId: string;
  expectedTier: number;
  expectedSlot: number;
  shelfCapacity: number;
  minQuantity: number;
  reorderThreshold: number;
  unitPrice: number;
  leadTimeDays: number;
  dailyConsumptionRate: number;
  isActive: boolean;
}

export interface WarehouseInventoryItem {
  sku: string;
  warehouseLocation: string; // e.g. "ZONE B4 - PALLET A-14-1"
  onHand: number;
  reserved: number;
  damaged: number;
  incoming: number;
  available: number; // onHand - reserved - damaged
  lastSyncedAt: string;
  syncFreshnessSec: number;
  isStale: boolean; // > 900 seconds
}

export interface ReconciliationRecord {
  sku: string;
  productName: string;
  brand: string;
  category: string;
  barcode: string;
  shelfId: string;
  aisle: string;
  shelfTier: number;
  
  // Shelf Vision Quantities
  detectedShelfQuantity: number;
  expectedShelfQuantity: number;
  shelfCapacity: number;
  minShelfQuantity: number;
  reorderThreshold: number;
  detectionConfidence: number;
  
  // Warehouse Quantities
  warehouseOnHand: number;
  warehouseReserved: number;
  warehouseDamaged: number;
  warehouseIncoming: number;
  warehouseAvailable: number;
  warehouseLocation: string;
  warehouseLastSynced: string;
  isWarehouseStale: boolean;
  
  // Computed Status
  stockStatus: StockStatus;
  statusReason: string;
  
  // Recommendations
  recommendedAction: 'NONE' | 'RESTOCK_FROM_WAREHOUSE' | 'CREATE_PURCHASE_ORDER' | 'RESOLVE_MISPLACEMENT' | 'MANUAL_REVIEW_REQUIRED';
  suggestedMoveQuantity: number;
  suggestedPoQuantity: number;
  
  // Traceability
  lastAuditedAt: string;
  lastAuditId: string;
  sourceCameraId: string;
  sourceImageId: string;
  observationsHistoryCount: number;
}

export interface ReplenishmentTask {
  id: string;
  sku: string;
  productName: string;
  category: string;
  sourceLocation: string; // Warehouse bin
  targetLocation: string; // Store shelf & tier
  recommendedUnits: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  assignedTo?: string;
  type: 'WAREHOUSE_TO_SHELF' | 'PURCHASE_ORDER';
  supplierLeadDays?: number;
  estimatedCost?: number;
}

export interface ShelfAuditItemSummary {
  sku: string;
  productName: string;
  detectedCount: number;
  expectedCount: number;
  warehouseAvailable: number;
  status: StockStatus;
  confidence: number;
  complianceOk: boolean;
}

export interface ShelfAuditRecord {
  id: string;
  storeId: string;
  storeName: string;
  shelfId: string;
  shelfName: string;
  cameraId: string;
  timestamp: string;
  sourceImageUrl: string;
  annotatedImageUrl?: string;
  totalExpectedItems: number;
  totalDetectedItems: number;
  shelfFillRatePercent: number;
  planogramCompliancePercent: number;
  averageAiConfidence: number;
  itemStatuses: {
    normal: number;
    lowStock: number;
    outOfStock: number;
    outOfStockWhAvailable: number;
    missing: number;
    misplaced: number;
    manualReview: number;
  };
  items: ShelfAuditItemSummary[];
  recommendedActionsCount: number;
  auditorNotes?: string;
}

export interface ManualReviewItem {
  id: string;
  auditId: string;
  cameraId: string;
  shelfId: string;
  sku: string;
  productName: string;
  cropImageUrl?: string;
  currentDetectedQuantity: number;
  expectedQuantity: number;
  confidence: number;
  flagReason: 'LOW_CONFIDENCE' | 'POSSIBLE_MISPLACEMENT' | 'OCR_MISMATCH' | 'VISUAL_OBSTRUCTION' | 'PLANOGRAM_DEVIATION';
  createdAt: string;
  status: 'PENDING' | 'APPROVED' | 'CORRECTED' | 'DISMISSED';
  reviewerName?: string;
  reviewedAt?: string;
  correctedSku?: string;
  correctedQuantity?: number;
  auditorNotes?: string;
}

export interface SystemAlert {
  id: string;
  type:
    | 'OUT_OF_STOCK_URGENT'
    | 'WAREHOUSE_RESTOCK_READY'
    | 'LOW_SHELF_STOCK'
    | 'PLANOGRAM_VIOLATION'
    | 'CAMERA_DEGRADED'
    | 'POOR_IMAGE_QUALITY'
    | 'STALE_WAREHOUSE_DATA'
    | 'AI_LOW_CONFIDENCE';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  message: string;
  storeId: string;
  shelfId?: string;
  sku?: string;
  cameraId?: string;
  timestamp: string;
  acknowledged: boolean;
  escalated: boolean;
  channels: ('DASHBOARD' | 'WEBHOOK' | 'EMAIL' | 'SMS')[];
}

export interface AiModelConfig {
  modelVersion: string;
  detectionArchitecture: string;
  confidenceThreshold: number; // e.g. 0.75
  nmsIouThreshold: number; // e.g. 0.45
  multiObservationWindow: number; // e.g. 2 scans
  blurVarianceThreshold: number; // e.g. 60
  darknessThreshold: number; // e.g. 35
  enableGeminiValidation: boolean;
  activeTrainedDate: string;
  datasetSamples: number;
  mAP50: number;
  mAP50_95: number;
}
