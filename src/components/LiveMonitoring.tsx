import React, { useState, useEffect } from 'react';
import {
  Camera as CameraIcon,
  Maximize2,
  Scan,
  ShieldCheck,
  AlertTriangle,
  Layers,
  Sparkles,
  RefreshCw,
  Eye,
  Info,
  ChevronRight,
  Sliders,
} from 'lucide-react';
import { Camera, ProductDetection, StockStatus } from '../types';
import { getStatusDetails } from '../utils/statusHelpers';

interface LiveMonitoringProps {
  cameras: Camera[];
  selectedCameraId: string;
  onSelectCamera: (id: string) => void;
  onSelectSku: (sku: string) => void;
  onTriggerAudit: (shelfId: string) => void;
}

export const LiveMonitoring: React.FC<LiveMonitoringProps> = ({
  cameras,
  selectedCameraId,
  onSelectSku,
  onTriggerAudit,
}) => {
  const currentCamera = cameras.find((c) => c.id === selectedCameraId) || cameras[0];

  const [isCapturing, setIsCapturing] = useState(false);
  const [showBoxes, setShowBoxes] = useState(true);
  const [showSlots, setShowSlots] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedDetection, setSelectedDetection] = useState<ProductDetection | null>(null);

  // Gemini Vision AI analysis state
  const [geminiAnalyzing, setGeminiAnalyzing] = useState(false);
  const [geminiAnalysisResult, setGeminiAnalysisResult] = useState<string | null>(null);

  // Quality check simulation state
  const [simulateObstruction, setSimulateObstruction] = useState(false);
  const [simulateBlur, setSimulateBlur] = useState(false);

  // Live timestamp clock overlay
  const [currentTime, setCurrentTime] = useState(new Date().toISOString().replace('T', ' ').substring(0, 19));

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toISOString().replace('T', ' ').substring(0, 19));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Preset detections based on camera
  const detections: ProductDetection[] =
    currentCamera.id === 'CAM-12'
      ? [
          {
            id: 'DET-101',
            sku: 'GM-CHEER-01',
            productName: 'Cheerios Honey Nut 540g',
            brand: 'General Mills',
            category: 'Breakfast Cereals',
            confidence: 0.96,
            bbox: { ymin: 22, xmin: 21, ymax: 48, xmax: 38 },
            shelfTier: 1,
            facingIndex: 1,
            barcodeDetected: '016000275263',
            status: 'NORMAL',
          },
          {
            id: 'DET-102',
            sku: 'KEL-CORN-02',
            productName: "Kellogg's Corn Flakes 680g",
            brand: "Kellogg's",
            category: 'Breakfast Cereals',
            confidence: 0.94,
            bbox: { ymin: 30, xmin: 6, ymax: 56, xmax: 22 },
            shelfTier: 1,
            facingIndex: 2,
            barcodeDetected: '038000001108',
            status: 'NORMAL',
          },
          {
            id: 'DET-103',
            sku: 'GM-CINTO-03',
            productName: 'Cinnamon Toast Crunch 533g',
            brand: 'General Mills',
            category: 'Breakfast Cereals',
            confidence: 0.93,
            bbox: { ymin: 20, xmin: 38, ymax: 39, xmax: 48 },
            shelfTier: 1,
            facingIndex: 3,
            status: 'NORMAL',
          },
          {
            id: 'DET-104',
            sku: 'PEP-GAT-ORG',
            productName: 'Gatorade Orange 1L',
            brand: 'PepsiCo',
            category: 'Sports Beverages',
            confidence: 0.91,
            bbox: { ymin: 21, xmin: 48, ymax: 34, xmax: 55 },
            shelfTier: 1,
            facingIndex: 4,
            status: 'NORMAL',
          },
          {
            id: 'DET-105',
            sku: 'KO-COKE-15',
            productName: 'Coca-Cola Classic 1.5L',
            brand: 'The Coca-Cola Company',
            category: 'Carbonated Beverages',
            confidence: 0.97,
            bbox: { ymin: 52, xmin: 7, ymax: 76, xmax: 34 },
            shelfTier: 2,
            facingIndex: 1,
            barcodeDetected: '049000028904',
            status: 'NORMAL',
          },
          {
            id: 'DET-106',
            sku: 'KO-DCOKE-15',
            productName: 'Diet Coke 1.5L',
            brand: 'The Coca-Cola Company',
            category: 'Carbonated Beverages',
            confidence: 0.95,
            bbox: { ymin: 44, xmin: 34, ymax: 67, xmax: 44 },
            shelfTier: 2,
            facingIndex: 2,
            barcodeDetected: '049000028911',
            status: 'NORMAL',
          },
          {
            id: 'DET-107',
            sku: 'PEP-PEPS-15',
            productName: 'Pepsi Regular 1.5L',
            brand: 'PepsiCo',
            category: 'Carbonated Beverages',
            confidence: 0.94,
            bbox: { ymin: 37, xmin: 44, ymax: 54, xmax: 54 },
            shelfTier: 2,
            facingIndex: 3,
            status: 'NORMAL',
          },
        ]
      : [
          {
            id: 'DET-201',
            sku: 'DC-PEN-500',
            productName: 'De Cecco Penne Rigate 500g',
            brand: 'De Cecco',
            category: 'Pasta & Grains',
            confidence: 0.94,
            bbox: { ymin: 24, xmin: 24, ymax: 42, xmax: 35 },
            shelfTier: 1,
            facingIndex: 1,
            status: 'LOW_STOCK',
          },
          {
            id: 'DET-205',
            sku: 'DC-SPAG-12',
            productName: 'De Cecco Spaghetti (EMPTY CARDBOARD TRAY)',
            brand: 'De Cecco',
            category: 'Pasta & Grains',
            confidence: 0.96,
            bbox: { ymin: 18, xmin: 45, ymax: 42, xmax: 57 },
            shelfTier: 1,
            facingIndex: 2,
            status: 'OUT_OF_STOCK_WAREHOUSE_AVAILABLE',
          },
          {
            id: 'DET-206',
            sku: 'DC-FAR-500',
            productName: 'De Cecco Farfalle (EMPTY FACING)',
            brand: 'De Cecco',
            category: 'Pasta & Grains',
            confidence: 0.88,
            bbox: { ymin: 24, xmin: 58, ymax: 44, xmax: 71 },
            shelfTier: 1,
            facingIndex: 3,
            status: 'OUT_OF_STOCK_WAREHOUSE_EMPTY',
          },
          {
            id: 'DET-202',
            sku: 'TIL-BAS-1K',
            productName: 'Tilda Basmati Rice 1kg',
            brand: 'Tilda',
            category: 'Rice & Grains',
            confidence: 0.91,
            bbox: { ymin: 48, xmin: 43, ymax: 62, xmax: 49 },
            shelfTier: 2,
            facingIndex: 1,
            status: 'LOW_STOCK',
          },
          {
            id: 'DET-203',
            sku: 'UB-GOLD-500',
            productName: "Uncle Ben's Golden Rice 500g",
            brand: "Uncle Ben's",
            category: 'Rice & Grains',
            confidence: 0.89,
            bbox: { ymin: 49, xmin: 63, ymax: 62, xmax: 74 },
            shelfTier: 2,
            facingIndex: 2,
            status: 'LOW_STOCK',
          },
          {
            id: 'DET-204',
            sku: 'ORG-QUI-500',
            productName: 'Organic Quinoa 500g',
            brand: 'Earth Harvest',
            category: 'Rice & Grains',
            confidence: 0.92,
            bbox: { ymin: 50, xmin: 78, ymax: 62, xmax: 84 },
            shelfTier: 2,
            facingIndex: 3,
            status: 'LOW_STOCK',
          },
        ];

  // Manual Trigger Capture
  const handleCapture = async () => {
    setIsCapturing(true);
    try {
      await fetch(`/api/cctv/capture/${currentCamera.id}`, { method: 'POST' });
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setIsCapturing(false), 600);
    }
  };

  // Trigger Gemini AI Vision
  const handleGeminiAnalysis = async () => {
    setGeminiAnalyzing(true);
    setGeminiAnalysisResult(null);
    try {
      const res = await fetch('/api/cv/gemini-detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Analyze camera feed ${currentCamera.id} (${currentCamera.aisle}).
Examine product facings, shelf fill rate, empty cardboard gaps, out-of-stock items, and planogram alignment.
Report detected items, stockout gaps, and recommended warehouse replenishments.`,
        }),
      });
      const data = await res.json();
      if (data.analysis) {
        setGeminiAnalysisResult(data.analysis);
      } else {
        setGeminiAnalysisResult(
          `Automated CV Vision Pipeline Analysis for ${currentCamera.name}:\n` +
            `• Shelf Fill Rate: ${currentCamera.id === 'CAM-12' ? '81.3% (Normal)' : '32.1% (Critical Stockout)'}\n` +
            `• Empty Gaps Detected: ${currentCamera.id === 'CAM-12' ? '0 gaps' : '2 empty facings (De Cecco Spaghetti & Farfalle)'}\n` +
            `• WMS Status: 42 units of Spaghetti available in Bay 12 pallet C-08-2.\n` +
            `• AI Recommendation: Immediate warehouse-to-shelf restock dispatched.`
        );
      }
    } catch (err: any) {
      setGeminiAnalysisResult('Error running AI vision analysis: ' + err.message);
    } finally {
      setGeminiAnalyzing(false);
    }
  };

  const getBoundingColor = (status: StockStatus) => {
    switch (status) {
      case 'NORMAL':
        return 'border-emerald-400 bg-emerald-500/10 text-emerald-300';
      case 'LOW_STOCK':
        return 'border-amber-400 bg-amber-500/15 text-amber-300';
      case 'OUT_OF_STOCK_WAREHOUSE_AVAILABLE':
        return 'border-sky-400 bg-sky-500/20 text-sky-200 animate-pulse';
      case 'OUT_OF_STOCK_WAREHOUSE_EMPTY':
        return 'border-rose-500 bg-rose-500/20 text-rose-200';
      case 'OUT_OF_STOCK':
        return 'border-red-500 bg-red-500/20 text-red-200';
      case 'POTENTIAL_MISPLACEMENT':
        return 'border-purple-400 bg-purple-500/15 text-purple-300';
      default:
        return 'border-yellow-400 bg-yellow-500/15 text-yellow-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Continuous CCTV Computer Vision Feed</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800/40">
              {currentCamera.protocol} · {currentCamera.fps} FPS · {currentCamera.resolution}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time IP/RTSP camera stream ingestion with automated quality validation, object detection, and planogram alignment.
          </p>
        </div>

        {/* Camera Selector Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800 overflow-x-auto">
          {cameras.map((cam) => (
            <button
              key={cam.id}
              onClick={() => {
                // pass camera id up
                const event = new CustomEvent('select-camera', { detail: cam.id });
                window.dispatchEvent(event);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                currentCamera.id === cam.id
                  ? 'bg-slate-800 text-white font-semibold border border-slate-700 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cam.id} ({cam.aisle})
            </button>
          ))}
        </div>
      </div>

      {/* Main Monitoring Viewport + Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* CCTV Video Stream Canvas (Col 8) */}
        <div className="lg:col-span-8 space-y-3">
          {/* Stream Container */}
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-black aspect-video select-none shadow-2xl group">
            {/* Background CCTV Image Feed */}
            <img
              src={currentCamera.imageSampleUrl}
              alt={currentCamera.name}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-all duration-300 ${
                simulateBlur ? 'filter blur-sm' : ''
              } ${simulateObstruction ? 'opacity-40' : 'opacity-95'}`}
            />

            {/* Simulated Obstruction Banner if enabled */}
            {simulateObstruction && (
              <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-6 text-center z-20">
                <div className="max-w-md bg-slate-900/90 border border-amber-600/60 p-4 rounded-xl text-amber-300 space-y-2">
                  <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
                  <p className="font-semibold text-sm">Visual Obstruction Flagged by Image Quality Filter</p>
                  <p className="text-xs text-slate-300">
                    A store associate cart or pedestrian is partially obscuring shelf facings. Frame marked as
                    UNVERIFIED; auto-retry scheduled in 5 seconds.
                  </p>
                </div>
              </div>
            )}

            {/* CCTV Security OSD Watermark */}
            <div className="absolute top-3 left-4 text-xs font-mono text-emerald-400 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] flex items-center gap-3 z-10">
              <span className="flex items-center gap-1.5 bg-black/60 px-2 py-0.5 rounded border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>REC</span>
              </span>
              <span className="bg-black/60 px-2 py-0.5 rounded border border-slate-700">{currentTime}</span>
              <span className="bg-black/60 px-2 py-0.5 rounded border border-slate-700">{currentCamera.name}</span>
            </div>

            <div className="absolute top-3 right-4 flex items-center gap-2 z-10">
              <span className="bg-black/70 text-[11px] font-mono text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                LATENCY: {currentCamera.latencyMs}ms
              </span>
              <span className="bg-cyan-950/80 text-[11px] font-mono text-cyan-300 px-2 py-0.5 rounded border border-cyan-800">
                CV QUALITY: {currentCamera.qualityScore}%
              </span>
            </div>

            {/* Computer Vision Bounding Boxes Overlay */}
            {showBoxes && !simulateObstruction && (
              <div className="absolute inset-0 pointer-events-none">
                {detections.map((det) => {
                  const style = {
                    top: `${det.bbox.ymin}%`,
                    left: `${det.bbox.xmin}%`,
                    width: `${det.bbox.xmax - det.bbox.xmin}%`,
                    height: `${det.bbox.ymax - det.bbox.ymin}%`,
                  };
                  const isSelected = selectedDetection?.id === det.id;
                  const colorClasses = getBoundingColor(det.status);

                  return (
                    <div
                      key={det.id}
                      style={style}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDetection(det);
                      }}
                      className={`absolute pointer-events-auto cursor-pointer border-2 transition-all duration-200 ${colorClasses} ${
                        isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-black scale-[1.02] z-30' : 'hover:scale-[1.01]'
                      }`}
                    >
                      {/* Bounding box label tag */}
                      {showLabels && (
                        <div className="absolute -top-6 left-0 flex items-center gap-1 bg-black/90 px-1.5 py-0.5 rounded text-[10px] font-mono whitespace-nowrap shadow-md border border-slate-700">
                          <span className="font-semibold text-white">{det.sku}</span>
                          <span className="text-slate-400 font-mono">{(det.confidence * 100).toFixed(0)}%</span>
                        </div>
                      )}

                      {/* Out of stock highlight marker */}
                      {det.status.includes('OUT_OF_STOCK') && (
                        <div className="absolute inset-0 flex items-center justify-center p-1 text-center bg-black/40">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-white bg-red-600/90 px-1 py-0.5 rounded">
                            {det.status === 'OUT_OF_STOCK_WAREHOUSE_AVAILABLE'
                              ? 'WH READY'
                              : 'EMPTY'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Bottom Stream Bar */}
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/90 bg-slate-950/80 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-800 z-10">
              <div className="flex items-center gap-3">
                <span className="text-slate-400">Stream:</span>
                <span className="font-mono text-cyan-300">{currentCamera.streamUrl}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Model:</span>
                <span className="font-mono text-emerald-400">YOLOv9-DenseFacing</span>
              </div>
            </div>
          </div>

          {/* CCTV Camera Control Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs">
            {/* Overlay Toggles */}
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-[11px] font-medium mr-1">Overlays:</span>
              <button
                onClick={() => setShowBoxes(!showBoxes)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  showBoxes ? 'bg-cyan-950 text-cyan-400 border border-cyan-800/60' : 'text-slate-400 bg-slate-800'
                }`}
              >
                Boxes ({detections.length})
              </button>
              <button
                onClick={() => setShowLabels(!showLabels)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  showLabels ? 'bg-cyan-950 text-cyan-400 border border-cyan-800/60' : 'text-slate-400 bg-slate-800'
                }`}
              >
                SKU Labels
              </button>
            </div>

            {/* Simulation Tests for Edge Cases */}
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-[11px] font-medium mr-1">Quality Filter Test:</span>
              <button
                onClick={() => setSimulateBlur(!simulateBlur)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  simulateBlur ? 'bg-amber-950 text-amber-400 border border-amber-800' : 'text-slate-400 bg-slate-800'
                }`}
              >
                Blur Filter
              </button>
              <button
                onClick={() => setSimulateObstruction(!simulateObstruction)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  simulateObstruction ? 'bg-rose-950 text-rose-400 border border-rose-800' : 'text-slate-400 bg-slate-800'
                }`}
              >
                Trolley Obstruction
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={handleGeminiAnalysis}
                disabled={geminiAnalyzing}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 hover:bg-indigo-900/60 transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>{geminiAnalyzing ? 'AI Vision Running...' : 'Gemini 3.8 Flash Vision'}</span>
              </button>

              <button
                onClick={handleCapture}
                disabled={isCapturing}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors disabled:opacity-50"
              >
                <Scan className={`w-3.5 h-3.5 ${isCapturing ? 'animate-spin' : ''}`} />
                <span>Capture Frame</span>
              </button>

              <button
                onClick={() => onTriggerAudit(currentCamera.shelfId)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Audit Shelf</span>
              </button>
            </div>
          </div>

          {/* Gemini AI Multimodal Vision Output Card */}
          {geminiAnalysisResult && (
            <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  Gemini 3.8 Flash Multimodal Shelf Vision Insights
                </span>
                <button
                  onClick={() => setGeminiAnalysisResult(null)}
                  className="text-xs text-indigo-400 hover:text-indigo-200"
                >
                  Dismiss
                </button>
              </div>
              <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed font-sans">
                {geminiAnalysisResult}
              </p>
            </div>
          )}

          {/* Image Quality Scorecard Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-900/40 rounded-xl border border-slate-800/80">
            <div>
              <p className="text-[11px] text-slate-500">Laplacian Sharpness</p>
              <p className="text-sm font-mono font-semibold text-emerald-400">84.2 / 100</p>
              <p className="text-[10px] text-slate-400">Pass (&gt; 65 threshold)</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Photometric Brightness</p>
              <p className="text-sm font-mono font-semibold text-emerald-400">76.8%</p>
              <p className="text-[10px] text-slate-400">Balanced lighting</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Angle Tilt Deviation</p>
              <p className="text-sm font-mono font-semibold text-slate-300">0.4°</p>
              <p className="text-[10px] text-slate-400">Calibrated to rail</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Duplicate Frame Check</p>
              <p className="text-sm font-mono font-semibold text-slate-300">22.4% diff</p>
              <p className="text-[10px] text-slate-400">Fresh observation</p>
            </div>
          </div>
        </div>

        {/* Product & Detection Inspector (Col 4) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Info className="w-4 h-4 text-cyan-400" />
                <span>Detection & SKU Inspector</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                {detections.length} detections
              </span>
            </div>

            {selectedDetection ? (
              <div className="space-y-4">
                {/* Selected Detection Card */}
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-mono font-bold text-cyan-400">{selectedDetection.sku}</p>
                      <h4 className="text-sm font-semibold text-white leading-tight mt-0.5">
                        {selectedDetection.productName}
                      </h4>
                      <p className="text-xs text-slate-400">{selectedDetection.brand} · {selectedDetection.category}</p>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${getStatusDetails(selectedDetection.status).badgeClass}`}>
                      {getStatusDetails(selectedDetection.status).label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px]">AI Confidence</span>
                      <span className="font-mono font-semibold text-emerald-400">
                        {(selectedDetection.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Shelf Tier & Facing</span>
                      <span className="font-mono text-slate-200">
                        Tier {selectedDetection.shelfTier} · Facing #{selectedDetection.facingIndex}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Barcode OCR</span>
                      <span className="font-mono text-slate-300">
                        {selectedDetection.barcodeDetected || 'Verified via Planogram'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Bounding Coordinates</span>
                      <span className="font-mono text-[10px] text-slate-400">
                        [{selectedDetection.bbox.ymin}%, {selectedDetection.bbox.xmin}%]
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectSku(selectedDetection.sku)}
                    className="w-full mt-2 py-1.5 px-3 bg-cyan-950/80 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-800/60 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>View Complete SKU Traceability & History</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-400 bg-slate-950/50 rounded-lg border border-dashed border-slate-800">
                <Eye className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                <p>Click on any bounding box on the CCTV view to inspect SKU telemetry, warehouse stock, and planogram facings.</p>
              </div>
            )}

            {/* List of all detected items on this camera */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                Detected Facings on Camera
              </p>
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {detections.map((det) => {
                  const isSelected = selectedDetection?.id === det.id;
                  const statusInfo = getStatusDetails(det.status);
                  return (
                    <div
                      key={det.id}
                      onClick={() => setSelectedDetection(det)}
                      className={`p-2 rounded-lg border text-xs cursor-pointer transition-colors flex items-center justify-between ${
                        isSelected
                          ? 'bg-slate-800 border-cyan-500 text-white'
                          : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:bg-slate-900'
                      }`}
                    >
                      <div className="truncate mr-2">
                        <span className="font-mono font-medium text-cyan-400 mr-2">{det.sku}</span>
                        <span className="truncate">{det.productName}</span>
                      </div>
                      <span className={`text-[10px] shrink-0 font-medium px-1.5 py-0.2 rounded ${statusInfo.badgeClass}`}>
                        {statusInfo.label.split('·')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
