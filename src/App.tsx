/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Home from './pages/Home';
import About from './pages/About';
import Features from './pages/Features';
import Contact from './pages/Contact';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardOverview } from './components/DashboardOverview';
import { LiveMonitoring } from './components/LiveMonitoring';
import { ReconciliationMatrix } from './components/ReconciliationMatrix';
import { ShelfPlanogramView } from './components/ShelfPlanogramView';
import { ReplenishmentHub } from './components/ReplenishmentHub';
import { ShelfAuditCenter } from './components/ShelfAuditCenter';
import { ManualReviewQueue } from './components/ManualReviewQueue';
import { ProductMaster } from './components/ProductMaster';
import { WarehouseIntegration } from './components/WarehouseIntegration';
import { AlertsManager } from './components/AlertsManager';
import { AnalyticsReports } from './components/AnalyticsReports';
import { ModelManagement } from './components/ModelManagement';
import { SkuTraceModal } from './components/SkuTraceModal';

import {
  UserRole,
  Camera,
  ProductMasterItem,
  WarehouseInventoryItem,
  Shelf,
  ReconciliationRecord,
  ReplenishmentTask,
  ShelfAuditRecord,
  ManualReviewItem,
  SystemAlert,
  AiModelConfig,
} from './types';

import {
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
} from './data/mockData';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [publicPage, setPublicPage] = useState<'home' | 'about' | 'features' | 'contact' | null>('home'); const [userRole, setUserRole] = useState<UserRole>('Store Manager');

  // Application Data State
  const [cameras, setCameras] = useState<Camera[]>(INITIAL_CAMERAS);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('CAM-07');
  const [products, setProducts] = useState<ProductMasterItem[]>(INITIAL_PRODUCTS);
  const [shelves, setShelves] = useState<Shelf[]>(INITIAL_SHELVES);
  const [warehouse, setWarehouse] = useState<WarehouseInventoryItem[]>(INITIAL_WAREHOUSE);
  const [reconciliation, setReconciliation] = useState<ReconciliationRecord[]>(INITIAL_RECONCILIATION);
  const [tasks, setTasks] = useState<ReplenishmentTask[]>(INITIAL_REPLENISHMENT_TASKS);
  const [audits, setAudits] = useState<ShelfAuditRecord[]>(INITIAL_AUDITS);
  const [manualReviews, setManualReviews] = useState<ManualReviewItem[]>(INITIAL_MANUAL_REVIEWS);
  const [alerts, setAlerts] = useState<SystemAlert[]>(INITIAL_ALERTS);
  const [modelConfig, setModelConfig] = useState<AiModelConfig>(INITIAL_MODEL_CONFIG);

  // Traceability Modal State
  const [selectedSkuForModal, setSelectedSkuForModal] = useState<string | null>(null);

  // Global Action States
  const [isAuditing, setIsAuditing] = useState(false);
  const [isSyncingWh, setIsSyncingWh] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  // Listen for custom camera select events from child components
  useEffect(() => {
    const handleCameraSelect = (e: any) => {
      if (e.detail) setSelectedCameraId(e.detail);
    };

    window.addEventListener('select-camera', handleCameraSelect);

    return () => window.removeEventListener('select-camera', handleCameraSelect);
  }, []);

  // Fetch initial data from server APIs
  useEffect(() => {
    async function loadData() {
      try {
        const [camRes, prodRes, whRes, recRes, taskRes, audRes, revRes, altRes, cfgRes] =
          await Promise.all([
            fetch('/api/cameras').then((r) => r.json()).catch(() => null),
            fetch('/api/products').then((r) => r.json()).catch(() => null),
            fetch('/api/warehouse').then((r) => r.json()).catch(() => null),
            fetch('/api/reconciliation').then((r) => r.json()).catch(() => null),
            fetch('/api/replenishment').then((r) => r.json()).catch(() => null),
            fetch('/api/audits').then((r) => r.json()).catch(() => null),
            fetch('/api/manual-review').then((r) => r.json()).catch(() => null),
            fetch('/api/alerts').then((r) => r.json()).catch(() => null),
            fetch('/api/model/config').then((r) => r.json()).catch(() => null),
          ]);

        if (camRes?.data) setCameras(camRes.data);
        if (prodRes?.data) setProducts(prodRes.data);
        if (whRes?.data) setWarehouse(whRes.data);
        if (recRes?.data) setReconciliation(recRes.data);
        if (taskRes?.data) setTasks(taskRes.data);
        if (audRes?.data) setAudits(audRes.data);
        if (revRes?.data) setManualReviews(revRes.data);
        if (altRes?.data) setAlerts(altRes.data);
        if (cfgRes?.data) setModelConfig(cfgRes.data);
      } catch (err) {
        console.warn('Backend loading defaulted to client dataset:', err);
      }
    }
    loadData();
  }, []);

  // Trigger Live Audit Action
  const handleRunAudit = async (shelfId?: string) => {
    setIsAuditing(true);
    try {
      const res = await fetch('/api/audits/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shelfId: shelfId || 'SHELF-A08-01' }),
      });
      const data = await res.json();
      if (data.data) {
        setAudits((prev) => [data.data, ...prev]);
        setBannerNotice(`Automated CCTV Audit ${data.data.id} executed successfully.`);
        setTimeout(() => setBannerNotice(null), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAuditing(false);
    }
  };

  // Sync WMS Inventory
  const handleSyncWarehouse = async () => {
    setIsSyncingWh(true);
    try {
      const res = await fetch('/api/warehouse/sync', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        // Refresh warehouse & reconciliation
        const whRes = await fetch('/api/warehouse').then((r) => r.json());
        const recRes = await fetch('/api/reconciliation').then((r) => r.json());
        if (whRes.data) setWarehouse(whRes.data);
        if (recRes.data) setReconciliation(recRes.data);
        setBannerNotice(`WMS database synchronized. ${data.syncedCount} SKU availability records updated.`);
        setTimeout(() => setBannerNotice(null), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncingWh(false);
    }
  };

  // Dispatch Replenishment Pick Task
  const handleDispatchTask = async (taskIdOrSku: string, assignee: string = 'Associate Carlos M.') => {
    const task = tasks.find((t) => t.id === taskIdOrSku || t.sku === taskIdOrSku);
    if (!task) return;

    try {
      await fetch('/api/replenishment/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId: task.id, assignedTo: assignee }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: 'IN_PROGRESS', assignedTo: assignee } : t))
      );
      setBannerNotice(`Restock Pick Task ${task.id} dispatched to floor associate.`);
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // Complete Replenishment Task
  const handleCompleteTask = async (taskId: string) => {
    try {
      await fetch('/api/replenishment/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: 'COMPLETED' } : t))
      );
      // Refresh reconciliation
      const recRes = await fetch('/api/reconciliation').then((r) => r.json());
      if (recRes.data) setReconciliation(recRes.data);
      setBannerNotice(`Task ${taskId} marked as completed. Shelf restocked successfully.`);
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // Approve Purchase Order
  const handleApprovePo = async (taskIdOrSku: string) => {
    const task = tasks.find((t) => t.id === taskIdOrSku || t.sku === taskIdOrSku);
    if (!task) return;

    try {
      await fetch('/api/replenishment/approve-po', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId: task.id }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: 'IN_PROGRESS', assignedTo: 'ERP Procurement Bot' } : t))
      );
      setBannerNotice(`Purchase Order approved and transmitted to vendor EDI network.`);
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // Submit HITL Manual Review
  const handleSubmitReview = async (
    id: string,
    status: 'APPROVED' | 'CORRECTED' | 'DISMISSED',
    notes: string,
    correctedSku?: string,
    correctedQty?: number
  ) => {
    try {
      await fetch(`/api/manual-review/${id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          auditorNotes: notes,
          correctedSku,
          correctedQuantity: correctedQty,
          reviewerName: userRole,
        }),
      });

      setManualReviews((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
              ...r,
              status,
              auditorNotes: notes,
              correctedSku,
              correctedQuantity: correctedQty,
              reviewedAt: new Date().toISOString(),
              reviewerName: userRole,
            }
            : r
        )
      );

      // Refresh reconciliation
      const recRes = await fetch('/api/reconciliation').then((r) => r.json());
      if (recRes.data) setReconciliation(recRes.data);

      setBannerNotice(`Human verification recorded and stored in retraining feedback dataset.`);
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // Acknowledge Alert
  const handleAcknowledgeAlert = async (id: string) => {
    try {
      await fetch(`/api/alerts/${id}/ack`, { method: 'POST' });
      setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
    } catch (err) {
      console.error(err);
    }
  };

  // Escalate Alert
  const handleEscalateAlert = async (id: string) => {
    try {
      await fetch(`/api/alerts/${id}/escalate`, { method: 'POST' });
      setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, escalated: true } : a)));
      setBannerNotice(`Alert ${id} escalated to Floor Manager and Warehouse via SMS/Webhook.`);
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // Save Product Master item
  const handleSaveProduct = async (product: ProductMasterItem) => {
    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      const prodRes = await fetch('/api/products').then((r) => r.json());
      const recRes = await fetch('/api/reconciliation').then((r) => r.json());
      if (prodRes.data) setProducts(prodRes.data);
      if (recRes.data) setReconciliation(recRes.data);
      setBannerNotice(`Product ${product.sku} updated in master catalog.`);
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // Save AI Model Config
  const handleSaveModelConfig = async (cfg: Partial<AiModelConfig>) => {
    try {
      await fetch('/api/model/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cfg),
      });
      setModelConfig((prev) => ({ ...prev, ...cfg }));
    } catch (err) {
      console.error(err);
    }
  };

  // Count calculations for badges
  const pendingReviewsCount = manualReviews.filter((r) => r.status === 'PENDING').length;
  const urgentAlertsCount = alerts.filter((a) => a.severity === 'CRITICAL' && !a.acknowledged).length;
  const outOfStockCount = reconciliation.filter((r) => r.stockStatus.includes('OUT_OF_STOCK')).length;
  const replenishmentTasksCount = tasks.filter((t) => t.status === 'PENDING').length;
  if (publicPage !== null) {
    return (
      <div>
        {publicPage !== 'home' && (
          <nav className="bg-slate-950 border-b border-slate-800 px-8 py-5 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-cyan-400">
              AegisVision
            </h1>

            <div className="flex flex-wrap gap-5 text-white">
              <button onClick={() => setPublicPage('home')}>Home</button>
              <button onClick={() => setPublicPage('about')}>About</button>
              <button onClick={() => setPublicPage('features')}>Features</button>
              <button onClick={() => setPublicPage('contact')}>Contact</button>
              <button
                onClick={() => setPublicPage(null)}
                className="bg-cyan-500 text-slate-950 px-4 py-2 rounded-lg font-bold"
              >
                Get Started
              </button>
            </div>
          </nav>
        )}

        {publicPage === 'home' && (
          <Home
            onGetStarted={() => setPublicPage(null)}
            onNavigate={setPublicPage}
          />
        )}

        {publicPage === 'about' && <About />}
        {publicPage === 'features' && <Features />}
        {publicPage === 'contact' && <Contact />}
      </div>
    );
  }
  return (

    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        userRole={userRole}
        onRoleChange={setUserRole}
        onRunAudit={() => handleRunAudit()}
        isAuditing={isAuditing}
      />

      {/* Global Banner Notification */}
      {bannerNotice && (
        <div className="bg-cyan-950/90 border-b border-cyan-800/80 px-6 py-2 text-xs font-medium text-cyan-200 flex items-center justify-between">
          <span>{bannerNotice}</span>
          <button onClick={() => setBannerNotice(null)} className="text-cyan-400 hover:text-white">
            &times;
          </button>
        </div>
      )}

      {/* Body Layout: Sidebar + Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          pendingReviewsCount={pendingReviewsCount}
          urgentAlertsCount={urgentAlertsCount}
          outOfStockCount={outOfStockCount}
          replenishmentTasksCount={replenishmentTasksCount}
        />

        {/* Main Content Viewport */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {currentTab === 'dashboard' && (
            <DashboardOverview
              cameras={cameras}
              reconciliation={reconciliation}
              alerts={alerts}
              tasks={tasks}
              onNavigate={setCurrentTab}
              onSelectSku={setSelectedSkuForModal}
              onTriggerAudit={handleRunAudit}
            />
          )}

          {currentTab === 'live-cctv' && (
            <LiveMonitoring
              cameras={cameras}
              selectedCameraId={selectedCameraId}
              onSelectCamera={setSelectedCameraId}
              onSelectSku={setSelectedSkuForModal}
              onTriggerAudit={handleRunAudit}
            />
          )}

          {currentTab === 'reconciliation' && (
            <ReconciliationMatrix
              records={reconciliation}
              onSelectSku={setSelectedSkuForModal}
              onDispatchTask={handleDispatchTask}
              onApprovePo={handleApprovePo}
              onSyncWarehouse={handleSyncWarehouse}
              isSyncingWh={isSyncingWh}
            />
          )}

          {currentTab === 'shelves' && (
            <ShelfPlanogramView
              shelves={shelves}
              reconciliation={reconciliation}
              onSelectSku={setSelectedSkuForModal}
              onTriggerAudit={handleRunAudit}
            />
          )}

          {currentTab === 'replenishment' && (
            <ReplenishmentHub
              tasks={tasks}
              onDispatch={handleDispatchTask}
              onComplete={handleCompleteTask}
              onApprovePo={handleApprovePo}
              userRole={userRole}
            />
          )}

          {currentTab === 'audits' && (
            <ShelfAuditCenter
              audits={audits}
              onTriggerAudit={handleRunAudit}
            />
          )}

          {currentTab === 'manual-review' && (
            <ManualReviewQueue
              items={manualReviews}
              onSubmitReview={handleSubmitReview}
              userRole={userRole}
            />
          )}

          {currentTab === 'products' && (
            <ProductMaster
              products={products}
              onSaveProduct={handleSaveProduct}
              onSelectSku={setSelectedSkuForModal}
            />
          )}

          {currentTab === 'warehouse' && (
            <WarehouseIntegration
              items={warehouse}
              onSync={handleSyncWarehouse}
              isSyncing={isSyncingWh}
            />
          )}

          {currentTab === 'alerts' && (
            <AlertsManager
              alerts={alerts}
              onAcknowledge={handleAcknowledgeAlert}
              onEscalate={handleEscalateAlert}
              onSelectSku={setSelectedSkuForModal}
            />
          )}

          {currentTab === 'analytics' && (
            <AnalyticsReports reconciliation={reconciliation} />
          )}

          {currentTab === 'model' && (
            <ModelManagement
              modelConfig={modelConfig}
              cameras={cameras}
              onSaveConfig={handleSaveModelConfig}
            />
          )}
        </main>
      </div>

      {/* Forensic SKU Traceability Modal */}
      <SkuTraceModal
        sku={selectedSkuForModal}
        records={reconciliation}
        onClose={() => setSelectedSkuForModal(null)}
        onDispatchTask={handleDispatchTask}
      />
    </div>
  );
}
