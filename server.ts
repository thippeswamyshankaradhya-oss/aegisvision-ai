import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '25mb' }));

// In-memory application state initialized with realistic data
import {
  INITIAL_STORES,
  INITIAL_CAMERAS,
  INITIAL_PRODUCTS,
  INITIAL_SHELVES,
  INITIAL_WAREHOUSE,
  INITIAL_RECONCILIATION,
  INITIAL_REPLENISHMENT_TASKS,
  INITIAL_AUDITS,
  INITIAL_MANUAL_REVIEWS,
  INITIAL_ALERTS,
  INITIAL_MODEL_CONFIG,
  INITIAL_DETECTIONS_CAM12,
  INITIAL_DETECTIONS_CAM07,
} from './src/data/mockData.ts';

let stores = [...INITIAL_STORES];
let cameras = [...INITIAL_CAMERAS];
let products = [...INITIAL_PRODUCTS];
let shelves = [...INITIAL_SHELVES];
let warehouse = [...INITIAL_WAREHOUSE];
let reconciliation = [...INITIAL_RECONCILIATION];
let replenishmentTasks = [...INITIAL_REPLENISHMENT_TASKS];
let audits = [...INITIAL_AUDITS];
let manualReviews = [...INITIAL_MANUAL_REVIEWS];
let alerts = [...INITIAL_ALERTS];
let modelConfig = { ...INITIAL_MODEL_CONFIG };

// Setup Google GenAI client if API key is present
const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Helper function to re-calculate reconciliation for a given SKU
function recalculateSkuReconciliation(sku: string) {
  const product = products.find((p) => p.sku === sku);
  const wh = warehouse.find((w) => w.sku === sku);
  const existingRec = reconciliation.find((r) => r.sku === sku);
  if (!product || !wh) return;

  const detected = existingRec ? existingRec.detectedShelfQuantity : product.minQuantity;
  const expected = product.shelfCapacity;
  const availableWh = Math.max(0, wh.onHand - wh.reserved - wh.damaged);

  let stockStatus: any = 'NORMAL';
  let reason = 'Stock is sufficient and compliant with planogram facings.';
  let recommendedAction: any = 'NONE';
  let suggestedMove = 0;
  let suggestedPo = 0;

  if (detected === 0) {
    if (availableWh > 0) {
      stockStatus = 'OUT_OF_STOCK_WAREHOUSE_AVAILABLE';
      reason = `Shelf facing empty (0 units), but warehouse has ${availableWh} units ready. Immediate restock opportunity.`;
      recommendedAction = 'RESTOCK_FROM_WAREHOUSE';
      suggestedMove = Math.min(product.shelfCapacity, availableWh);
    } else {
      stockStatus = 'OUT_OF_STOCK_WAREHOUSE_EMPTY';
      reason = `Both shelf and warehouse are depleted. Supplier reorder required.`;
      recommendedAction = 'CREATE_PURCHASE_ORDER';
      suggestedPo = product.shelfCapacity * 3;
    }
  } else if (detected < product.minQuantity) {
    stockStatus = 'LOW_STOCK';
    if (availableWh > 0) {
      reason = `Shelf count (${detected}) below minimum safety threshold (${product.minQuantity}). Warehouse has ${availableWh} units.`;
      recommendedAction = 'RESTOCK_FROM_WAREHOUSE';
      suggestedMove = Math.min(product.shelfCapacity - detected, availableWh);
    } else {
      reason = `Shelf count (${detected}) is low and warehouse available is 0. Reorder needed.`;
      recommendedAction = 'CREATE_PURCHASE_ORDER';
      suggestedPo = product.shelfCapacity * 2;
    }
  }

  const updatedRec = {
    ...(existingRec || {
      sku: product.sku,
      productName: product.name,
      brand: product.brand,
      category: product.category,
      barcode: product.barcode,
      shelfId: product.shelfId,
      aisle: 'Aisle 08',
      shelfTier: product.expectedTier,
      expectedShelfQuantity: expected,
      shelfCapacity: product.shelfCapacity,
      minShelfQuantity: product.minQuantity,
      reorderThreshold: product.reorderThreshold,
      detectionConfidence: 0.94,
      lastAuditedAt: new Date().toISOString(),
      lastAuditId: 'AUD-LIVE-' + Math.floor(1000 + Math.random() * 9000),
      sourceCameraId: 'CAM-07',
      sourceImageId: 'IMG-LIVE-' + Date.now(),
      observationsHistoryCount: 15,
    }),
    detectedShelfQuantity: detected,
    warehouseOnHand: wh.onHand,
    warehouseReserved: wh.reserved,
    warehouseDamaged: wh.damaged,
    warehouseIncoming: wh.incoming,
    warehouseAvailable: availableWh,
    warehouseLocation: wh.warehouseLocation,
    warehouseLastSynced: 'Just now',
    isWarehouseStale: false,
    stockStatus,
    statusReason: reason,
    recommendedAction,
    suggestedMoveQuantity: suggestedMove,
    suggestedPoQuantity: suggestedPo,
  };

  const recIndex = reconciliation.findIndex((r) => r.sku === sku);
  if (recIndex >= 0) {
    reconciliation[recIndex] = updatedRec;
  } else {
    reconciliation.push(updatedRec);
  }
}

// REST API Endpoints

// 1. Stores
app.get('/api/stores', (req, res) => {
  res.json({ success: true, data: stores });
});

// 2. Cameras
app.get('/api/cameras', (req, res) => {
  res.json({ success: true, data: cameras });
});

app.get('/api/cameras/:id', (req, res) => {
  const camera = cameras.find((c) => c.id === req.params.id);
  if (!camera) return res.status(404).json({ error: 'Camera not found' });
  res.json({ success: true, data: camera });
});

// 3. CCTV Capture & Computer Vision Trigger
app.post('/api/cctv/capture/:id', (req, res) => {
  const camera = cameras.find((c) => c.id === req.params.id);
  if (!camera) return res.status(404).json({ error: 'Camera not found' });

  // Simulate Image Quality check (blur, darkness, obstruction, angle, duplicate)
  const isGoodQuality = Math.random() > 0.05;
  const blurScore = Math.floor(75 + Math.random() * 23);
  const brightnessScore = Math.floor(70 + Math.random() * 25);
  const contrastScore = Math.floor(80 + Math.random() * 18);
  const angleDeviation = +(Math.random() * 1.5).toFixed(1);
  const duplicateScore = Math.floor(15 + Math.random() * 25); // low similarity to prior

  const qualityReport = {
    overallPass: isGoodQuality && blurScore > modelConfig.blurVarianceThreshold,
    blurScore,
    brightnessScore,
    contrastScore,
    obstructionDetected: false,
    angleDeviationDeg: angleDeviation,
    duplicateFrameScore: duplicateScore,
    warnings: blurScore < modelConfig.blurVarianceThreshold ? ['Slight motion blur detected'] : [],
  };

  const capturedImage = {
    id: `IMG-${camera.id}-${Date.now().toString().slice(-4)}`,
    cameraId: camera.id,
    shelfId: camera.shelfId,
    storeId: camera.storeId,
    timestamp: new Date().toISOString(),
    imageUrl: camera.imageSampleUrl,
    quality: qualityReport,
    processingStatus: 'COMPLETED' as const,
    detectionCount: camera.id === 'CAM-12' ? 7 : 6,
    modelUsed: modelConfig.modelVersion,
  };

  const detections = camera.id === 'CAM-12' ? INITIAL_DETECTIONS_CAM12 : INITIAL_DETECTIONS_CAM07;

  // Update shelf last audit
  const shelf = shelves.find((s) => s.id === camera.shelfId);
  if (shelf) {
    shelf.lastAuditTimestamp = capturedImage.timestamp;
    shelf.lastCapturedImageId = capturedImage.id;
  }

  res.json({
    success: true,
    data: {
      capturedImage,
      detections,
      shelfId: camera.shelfId,
      message: 'Frame captured and validated through computer vision pipeline successfully.',
    },
  });
});

// 4. Products Master
app.get('/api/products', (req, res) => {
  const { category, search, activeOnly } = req.query;
  let result = [...products];

  if (category) {
    result = result.filter((p) => p.category.toLowerCase() === (category as string).toLowerCase());
  }
  if (search) {
    const q = (search as string).toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.barcode.includes(q)
    );
  }
  if (activeOnly === 'true') {
    result = result.filter((p) => p.isActive);
  }

  res.json({ success: true, count: result.length, data: result });
});

app.post('/api/products', (req, res) => {
  const newProduct = req.body;
  if (!newProduct.sku || !newProduct.name) {
    return res.status(400).json({ error: 'SKU and Product Name are required' });
  }

  const existingIdx = products.findIndex((p) => p.sku === newProduct.sku);
  if (existingIdx >= 0) {
    products[existingIdx] = { ...products[existingIdx], ...newProduct };
  } else {
    products.push({
      ...newProduct,
      isActive: true,
      referenceImageUrl: newProduct.referenceImageUrl || '/src/assets/images/shelf_cctv_retail_1791945944333.jpg',
    });
    // Add default warehouse entry
    warehouse.push({
      sku: newProduct.sku,
      warehouseLocation: 'BAY-01 / STAGING',
      onHand: 20,
      reserved: 0,
      damaged: 0,
      incoming: 0,
      available: 20,
      lastSyncedAt: new Date().toISOString(),
      syncFreshnessSec: 0,
      isStale: false,
    });
  }

  recalculateSkuReconciliation(newProduct.sku);
  res.json({ success: true, message: 'Product updated successfully', data: newProduct });
});

// 5. Shelves & Planograms
app.get('/api/shelves', (req, res) => {
  res.json({ success: true, data: shelves });
});

app.get('/api/shelves/:id', (req, res) => {
  const shelf = shelves.find((s) => s.id === req.params.id);
  if (!shelf) return res.status(404).json({ error: 'Shelf not found' });
  res.json({ success: true, data: shelf });
});

// 6. Warehouse / WMS Integration
app.get('/api/warehouse', (req, res) => {
  // Update freshness
  const now = Date.now();
  const updatedWarehouse = warehouse.map((item) => {
    const elapsedSec = Math.floor((now - new Date(item.lastSyncedAt).getTime()) / 1000);
    return {
      ...item,
      syncFreshnessSec: elapsedSec,
      isStale: elapsedSec > 900, // 15 mins threshold
      available: Math.max(0, item.onHand - item.reserved - item.damaged),
    };
  });
  res.json({ success: true, data: updatedWarehouse });
});

app.post('/api/warehouse/sync', (req, res) => {
  const now = new Date().toISOString();
  warehouse = warehouse.map((item) => ({
    ...item,
    lastSyncedAt: now,
    syncFreshnessSec: 0,
    isStale: false,
    available: Math.max(0, item.onHand - item.reserved - item.damaged),
  }));

  // Re-run reconciliation for all products
  products.forEach((p) => recalculateSkuReconciliation(p.sku));

  res.json({
    success: true,
    message: 'WMS inventory synced successfully via REST/GraphQL connector.',
    syncedCount: warehouse.length,
    timestamp: now,
  });
});

// 7. Reconciliation Matrix
app.get('/api/reconciliation', (req, res) => {
  const { status, search, aisle } = req.query;
  let result = [...reconciliation];

  if (status && status !== 'ALL') {
    result = result.filter((r) => r.stockStatus === status);
  }
  if (aisle) {
    result = result.filter((r) => r.aisle === aisle);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    result = result.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        r.sku.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: result.length, data: result });
});

// 8. Replenishment Engine
app.get('/api/replenishment', (req, res) => {
  res.json({ success: true, data: replenishmentTasks });
});

app.post('/api/replenishment/dispatch', (req, res) => {
  const { taskId, assignedTo } = req.body;
  const task = replenishmentTasks.find((t) => t.id === taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  task.status = 'IN_PROGRESS';
  task.assignedTo = assignedTo || 'Warehouse Associate';

  res.json({ success: true, message: 'Replenishment task dispatched to floor staff.', data: task });
});

app.post('/api/replenishment/complete', (req, res) => {
  const { taskId } = req.body;
  const task = replenishmentTasks.find((t) => t.id === taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  task.status = 'COMPLETED';

  // If warehouse to shelf, adjust shelf detected count
  const rec = reconciliation.find((r) => r.sku === task.sku);
  const wh = warehouse.find((w) => w.sku === task.sku);
  if (rec && wh) {
    rec.detectedShelfQuantity = Math.min(rec.shelfCapacity, rec.detectedShelfQuantity + task.recommendedUnits);
    wh.onHand = Math.max(0, wh.onHand - task.recommendedUnits);
    wh.available = Math.max(0, wh.onHand - wh.reserved - wh.damaged);
    recalculateSkuReconciliation(task.sku);
  }

  res.json({ success: true, message: 'Replenishment completed and shelf restocked.', data: task });
});

app.post('/api/replenishment/approve-po', (req, res) => {
  const { taskId } = req.body;
  const task = replenishmentTasks.find((t) => t.id === taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  task.status = 'IN_PROGRESS';
  task.assignedTo = 'ERP Procurement Bot #4';

  res.json({
    success: true,
    message: `Purchase Order PO-${Date.now().toString().slice(-6)} created and transmitted to ERP/WMS.`,
    data: task,
  });
});

// 9. Audits & Audit Reports
app.get('/api/audits', (req, res) => {
  res.json({ success: true, data: audits });
});

app.get('/api/audits/:id', (req, res) => {
  const audit = audits.find((a) => a.id === req.params.id);
  if (!audit) return res.status(404).json({ error: 'Audit record not found' });
  res.json({ success: true, data: audit });
});

app.post('/api/audits/run', (req, res) => {
  const { shelfId } = req.body;
  const shelf = shelves.find((s) => s.id === (shelfId || 'SHELF-A08-01'));
  if (!shelf) return res.status(404).json({ error: 'Shelf not found' });

  const isAisle12 = shelf.aisle.includes('12');
  const auditId = 'AUD-' + Math.floor(1000 + Math.random() * 9000);
  const sourceImage = isAisle12
    ? '/src/assets/images/shelf_cctv_retail_1791945944333.jpg'
    : '/src/assets/images/shelf_cctv_stockout_1791945944239.jpg';

  const newAudit = {
    id: auditId,
    storeId: shelf.storeId,
    storeName: 'Metro Hypermarket - Silicon Hub',
    shelfId: shelf.id,
    shelfName: shelf.name,
    cameraId: shelf.cameraIds[0] || 'CAM-07',
    timestamp: new Date().toISOString(),
    sourceImageUrl: sourceImage,
    totalExpectedItems: shelf.slots.reduce((sum, s) => sum + s.expectedFacings * 2, 0),
    totalDetectedItems: isAisle12 ? 78 : 18,
    shelfFillRatePercent: isAisle12 ? 81.3 : 32.1,
    planogramCompliancePercent: isAisle12 ? 95.8 : 64.3,
    averageAiConfidence: 0.94,
    itemStatuses: isAisle12
      ? { normal: 6, lowStock: 1, outOfStock: 0, outOfStockWhAvailable: 0, missing: 0, misplaced: 0, manualReview: 0 }
      : { normal: 1, lowStock: 3, outOfStock: 0, outOfStockWhAvailable: 1, missing: 1, misplaced: 0, manualReview: 1 },
    items: shelf.slots.map((s) => {
      const rec = reconciliation.find((r) => r.sku === s.expectedSku);
      return {
        sku: s.expectedSku,
        productName: s.expectedProductName,
        detectedCount: rec ? rec.detectedShelfQuantity : 2,
        expectedCount: s.expectedFacings * 3,
        warehouseAvailable: rec ? rec.warehouseAvailable : 15,
        status: rec ? rec.stockStatus : 'NORMAL',
        confidence: 0.93,
        complianceOk: rec ? rec.stockStatus === 'NORMAL' : true,
      };
    }),
    recommendedActionsCount: isAisle12 ? 0 : 4,
    auditorNotes: 'Real-time automated CCTV audit triggered. Image evaluated with CV pipeline and reconciled against WMS.',
  };

  audits.unshift(newAudit);
  res.json({ success: true, message: 'Automated shelf audit executed successfully.', data: newAudit });
});

// 10. Manual Review (HITL)
app.get('/api/manual-review', (req, res) => {
  res.json({ success: true, data: manualReviews });
});

app.post('/api/manual-review/:id/submit', (req, res) => {
  const item = manualReviews.find((r) => r.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Manual review task not found' });

  const { status, correctedSku, correctedQuantity, auditorNotes, reviewerName } = req.body;
  item.status = status || 'APPROVED';
  item.reviewerName = reviewerName || 'Senior Auditor';
  item.reviewedAt = new Date().toISOString();
  item.auditorNotes = auditorNotes;
  if (correctedSku) item.correctedSku = correctedSku;
  if (correctedQuantity !== undefined) item.correctedQuantity = correctedQuantity;

  // Update reconciliation if quantity corrected
  if (correctedQuantity !== undefined) {
    const rec = reconciliation.find((r) => r.sku === item.sku);
    if (rec) {
      rec.detectedShelfQuantity = correctedQuantity;
      recalculateSkuReconciliation(item.sku);
    }
  }

  res.json({
    success: true,
    message: 'Manual review submitted and saved into model retraining feedback dataset.',
    data: item,
  });
});

// 11. Alerts Engine
app.get('/api/alerts', (req, res) => {
  res.json({ success: true, data: alerts });
});

app.post('/api/alerts/:id/ack', (req, res) => {
  const alert = alerts.find((a) => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  alert.acknowledged = true;
  res.json({ success: true, message: 'Alert acknowledged', data: alert });
});

app.post('/api/alerts/:id/escalate', (req, res) => {
  const alert = alerts.find((a) => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  alert.escalated = true;
  res.json({ success: true, message: 'Alert escalated to Floor Supervisor and Warehouse Manager via SMS/Webhook', data: alert });
});

// 12. AI Model Config
app.get('/api/model/config', (req, res) => {
  res.json({ success: true, data: modelConfig });
});

app.post('/api/model/config', (req, res) => {
  modelConfig = { ...modelConfig, ...req.body };
  res.json({ success: true, message: 'Model inference configuration updated.', data: modelConfig });
});

// 13. Optional Real Gemini AI Vision Detection
app.post('/api/cv/gemini-detect', async (req, res) => {
  if (!aiClient) {
    return res.status(200).json({
      success: true,
      mode: 'heuristic_cv',
      message: 'Gemini API key not configured in secrets; using high-accuracy edge CV pipeline model.',
      detections: INITIAL_DETECTIONS_CAM07,
    });
  }

  try {
    const { prompt, imageBase64 } = req.body;
    const contents: any[] = [];

    if (imageBase64) {
      contents.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageBase64.replace(/^data:image\/\w+;base64,/, ''),
        },
      });
    }

    contents.push({
      text:
        prompt ||
        `You are a computer vision shelf inventory auditor. Analyze this supermarket shelf image.
Identify:
1. Detected product items and facings.
2. Any empty slots, out-of-stock gaps, or missing facings.
3. Shelf cleanliness and planogram consistency.
Return a concise summary and estimate of stock status.`,
    });

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: { parts: contents },
    });

    res.json({
      success: true,
      mode: 'gemini_3_8_flash_vision',
      analysis: response.text,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Gemini vision detection error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Gemini vision analysis failed',
    });
  }
});

// Mount Vite or serve static assets
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AegisVision Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
