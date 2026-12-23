import React, { useState } from "react";
import {
  Download,
  FileText,
  Maximize2,
  Redo2,
  RotateCcw,
  Save,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { exportCvToDocx, exportCvToPdf } from "../services/cvExporter";
import { CvContentPanel } from "../components/cv/CvContentPanel";
import { CvDesignPanel } from "../components/cv/CvDesignPanel";
import { CvPreview } from "../components/cv/CvPreview";
import { Button } from "../components/ui/Primitives";

export function CvBuilderStudioPage() {
  const {
    cvData,
    cvDesign,
    preferences,
    updatePreferences,
    resetCvDesign,
    undoDesign,
    redoDesign,
    canUndoDesign,
    canRedoDesign,
    loadSampleCvIntoBuilder,
    logActivity,
    pushToast,
  } = useApp();

  const [zoom, setZoom] = useState(0.68);
  const [mobileTab, setMobileTab] = useState<"content" | "preview" | "design">(
    "preview"
  );
  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      const filename = await exportCvToDocx(cvData, cvDesign);
      logActivity({
        title: "Word CV Exported",
        detail: filename,
        page: "cv-builder",
      });
      pushToast({
        type: "success",
        title: "Word CV downloaded",
        description: `Saved editable file as ${filename}`,
      });
    } catch {
      pushToast({
        type: "error",
        title: "Word export failed",
        description: "Please verify your CV fields and try again.",
      });
    } finally {
      setExportingDocx(false);
    }
  };

  const handleExportPdf = () => {
    setExportingPdf(true);
    try {
      const filename = exportCvToPdf(cvData, cvDesign);
      logActivity({
        title: "PDF CV Exported",
        detail: filename,
        page: "cv-builder",
      });
      pushToast({
        type: "success",
        title: "PDF CV downloaded",
        description: `Saved A4 document as ${filename}`,
      });
    } catch {
      pushToast({
        type: "error",
        title: "PDF export failed",
        description: "Please verify your CV fields and try again.",
      });
    } finally {
      setExportingPdf(false);
    }
  };

  const fitToScreen = () => {
    if (window.innerWidth < 640) setZoom(0.42);
    else if (window.innerWidth < 1280) setZoom(0.55);
    else setZoom(0.68);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5.5rem)] min-h-[680px] gap-3">
      {/* Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white pr-2">
            CV Design Studio
          </h1>
          <button
            type="button"
            onClick={undoDesign}
            disabled={!canUndoDesign}
            title="Undo design change"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={redoDesign}
            disabled={!canRedoDesign}
            title="Redo design change"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              resetCvDesign();
              pushToast({ type: "info", title: "Design reset to default" });
            }}
            title="Reset design"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPreviewKey((k) => k + 1);
              pushToast({
                type: "success",
                title: "Draft saved",
                description: "Your CV and design layout are saved locally.",
              });
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save Draft</span>
          </button>
          <button
            type="button"
            onClick={() =>
              updatePreferences({ firstJobMode: !preferences.firstJobMode })
            }
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              preferences.firstJobMode
                ? "border-brand bg-brand-soft text-brand"
                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            }`}
          >
            First Job Mode: {preferences.firstJobMode ? "On" : "Off"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadSampleCvIntoBuilder}
            className="hidden xl:inline-flex text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 cursor-pointer"
          >
            Sample data
          </button>
          <Button
            variant="outline"
            size="sm"
            loading={exportingDocx}
            icon={<FileText className="w-3.5 h-3.5" />}
            onClick={handleExportDocx}
          >
            Download Word CV
          </Button>
          <Button
            size="sm"
            loading={exportingPdf}
            icon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportPdf}
          >
            Download PDF CV
          </Button>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 lg:hidden shrink-0">
        {(["content", "preview", "design"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setMobileTab(t)}
            className={`py-2 text-xs font-semibold rounded-md capitalize cursor-pointer ${
              mobileTab === t
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* 3-Area Studio Grid */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Left Panel: Content */}
        <section
          className={`${
            mobileTab === "content" ? "flex" : "hidden"
          } lg:flex lg:col-span-3 flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 min-h-0 overflow-hidden`}
        >
          <CvContentPanel />
        </section>

        {/* Center Panel: Live A4 Preview */}
        <section
          className={`${
            mobileTab === "preview" ? "flex" : "hidden"
          } lg:flex lg:col-span-6 flex-col bg-slate-200/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl min-h-0 overflow-hidden`}
        >
          {/* Zoom Bar */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-300/70 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 shrink-0 text-xs">
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              Live A4 Preview ({cvDesign.pagePreference})
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.1).toFixed(2))))}
                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono tabular-nums w-11 text-center text-slate-700 dark:text-slate-300">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))}
                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={fitToScreen}
                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                title="Fit to screen"
                aria-label="Fit to screen"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-5 flex justify-center items-start">
            <div
              key={previewKey}
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "top center",
                marginBottom: `${Math.max(0, (zoom - 1) * 1122)}px`,
              }}
            >
              <CvPreview
                cv={cvData}
                design={cvDesign}
                firstJobMode={preferences.firstJobMode}
              />
            </div>
          </div>
        </section>

        {/* Right Panel: Design Controls */}
        <section
          className={`${
            mobileTab === "design" ? "flex" : "hidden"
          } lg:flex lg:col-span-3 flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 min-h-0 overflow-hidden`}
        >
          <CvDesignPanel />
        </section>
      </div>
    </div>
  );
}
