import React, { useState } from 'react';
import {
  Cpu,
  Sliders,
  CheckCircle2,
  Camera,
  Activity,
  Layers,
  Sparkles,
  ShieldAlert,
  Server,
  Zap,
} from 'lucide-react';
import { AiModelConfig, Camera as CameraType } from '../types';

interface ModelManagementProps {
  modelConfig: AiModelConfig;
  cameras: CameraType[];
  onSaveConfig: (cfg: Partial<AiModelConfig>) => void;
}

export const ModelManagement: React.FC<ModelManagementProps> = ({
  modelConfig,
  cameras,
  onSaveConfig,
}) => {
  const [confidenceThreshold, setConfidenceThreshold] = useState(modelConfig.confidenceThreshold * 100);
  const [multiObservationWindow, setMultiObservationWindow] = useState(modelConfig.multiObservationWindow);
  const [blurThreshold, setBlurThreshold] = useState(modelConfig.blurVarianceThreshold);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    onSaveConfig({
      confidenceThreshold: confidenceThreshold / 100,
      multiObservationWindow,
      blurVarianceThreshold: blurThreshold,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Computer Vision Architecture & CCTV Health</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40">
              {modelConfig.modelVersion}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Model hyperparameter configuration, multi-observation temporal smoothing, and RTSP camera heartbeat telemetry.
          </p>
        </div>

        {savedNotice && (
          <span className="text-xs text-emerald-400 font-mono flex items-center gap-1.5 bg-emerald-950/80 px-3 py-1.5 rounded-lg border border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Parameters Updated Successfully
          </span>
        )}
      </div>

      {/* Model Benchmark Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Model Accuracy (mAP@50)</p>
          <p className="text-2xl font-mono font-bold text-emerald-400 mt-1 tabular-nums">{modelConfig.mAP50}%</p>
          <p className="text-[11px] text-slate-500 mt-1">Evaluated on test set</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Strict Accuracy (mAP@50-95)</p>
          <p className="text-2xl font-mono font-bold text-cyan-400 mt-1 tabular-nums">{modelConfig.mAP50_95}%</p>
          <p className="text-[11px] text-slate-500 mt-1">Dense facing IoU thresholds</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Dataset Samples</p>
          <p className="text-2xl font-mono font-bold text-white mt-1 tabular-nums">
            {modelConfig.datasetSamples.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Retail shelf bounding boxes</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400">Active Inference Engine</p>
          <p className="text-sm font-mono font-semibold text-purple-300 mt-1 truncate">
            YOLOv9 + DeepSORT
          </p>
          <p className="text-[11px] text-slate-500 mt-1">TensorRT FP16 Accelerated</p>
        </div>
      </div>

      {/* Parameters & Multi-Observation Slider Panel */}
      <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Detection Confidence & Temporal Filter Tuning</span>
          </h3>
          <button
            onClick={handleSave}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-colors"
          >
            Apply Parameters
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          {/* Minimum Confidence Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-slate-300 font-medium">Confidence Rejection Threshold</label>
              <span className="font-mono text-cyan-400 font-bold">{confidenceThreshold}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(parseInt(e.target.value, 10))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">
              Detections with confidence below this threshold are routed to the HITL Manual Review Queue.
            </p>
          </div>

          {/* Multi-observation confirmation window */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-slate-300 font-medium">Multi-Observation Scans</label>
              <span className="font-mono text-emerald-400 font-bold">{multiObservationWindow} scans</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={multiObservationWindow}
              onChange={(e) => setMultiObservationWindow(parseInt(e.target.value, 10))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">
              Requires N consecutive consistent observations before triggering stockout or replenishment alerts.
            </p>
          </div>

          {/* Blur Threshold */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-slate-300 font-medium">Laplacian Blur Variance Threshold</label>
              <span className="font-mono text-amber-400 font-bold">{blurThreshold}</span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              value={blurThreshold}
              onChange={(e) => setBlurThreshold(parseInt(e.target.value, 10))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">
              Frames below this sharpness variance are rejected to prevent blurred misclassifications.
            </p>
          </div>
        </div>
      </div>

      {/* CCTV Camera Fleet Health Telemetry */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Connected Camera Fleet Telemetry ({cameras.length} Active Nodes)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cameras.map((cam) => (
            <div key={cam.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono font-bold text-white text-xs">{cam.id}</span>
                  <span className="text-xs text-slate-400">({cam.aisle})</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {cam.protocol}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 border-t border-slate-800/80">
                <div>
                  <span className="text-slate-500 block text-[10px]">FPS / Resolution</span>
                  <span className="font-mono text-slate-200">
                    {cam.fps} FPS · {cam.resolution.split(' ')[0]}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Stream Latency</span>
                  <span className="font-mono text-cyan-400">{cam.latencyMs} ms</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Optical Quality</span>
                  <span className="font-mono text-emerald-400">{cam.qualityScore}% score</span>
                </div>
              </div>

              <div className="text-[10px] font-mono text-slate-500 truncate">
                RTSP URI: {cam.streamUrl}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
