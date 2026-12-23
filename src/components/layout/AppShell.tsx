import React, { useState } from "react";
import {
  ArrowRight,
  Compass,
  FileSearch,
  FileText,
  GraduationCap,
  Layers,
  Map,
  Menu,
  Mic,
  Palette,
  Settings,
  Target,
  X,
  LayoutDashboard,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { NavPage } from "../../types";
import { APP_IMAGES } from "../../data/defaults";
import { ThemePanel } from "../ui/ThemeSelector";

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: "cv-analyzer", label: "CV Analyzer", icon: <FileSearch className="w-4 h-4" /> },
  { id: "job-matcher", label: "Job Matcher", icon: <Target className="w-4 h-4" /> },
  { id: "skill-gap", label: "Skill Gap", icon: <Layers className="w-4 h-4" /> },
  { id: "interview", label: "Interview Practice", icon: <Mic className="w-4 h-4" /> },
  { id: "project-converter", label: "Project Converter", icon: <Compass className="w-4 h-4" /> },
  { id: "roadmap", label: "Career Roadmap", icon: <Map className="w-4 h-4" /> },
  { id: "cv-builder", label: "CV Builder", icon: <FileText className="w-4 h-4" /> },
  { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
];

const PAGE_LABELS: Record<NavPage, string> = {
  landing: "Welcome",
  dashboard: "Dashboard",
  "cv-analyzer": "AI CV Analyzer",
  "job-matcher": "Job Compatibility Analyzer",
  "skill-gap": "Skill Gap Detector",
  interview: "AI Interview Simulator",
  "project-converter": "Project-to-Experience Converter",
  roadmap: "Career Roadmap",
  "cv-builder": "AI CV Builder & Design Studio",
  settings: "Settings",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { page, setPage, preferences, updatePreferences } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  const handleNav = (id: NavPage) => {
    setPage(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleNav("landing")}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-4.5 h-4.5" />
          </span>
          <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            CareerMate AI
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-brand-soft text-brand"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* First Job Mode quick toggle */}
      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() =>
            updatePreferences({ firstJobMode: !preferences.firstJobMode })
          }
          className="w-full flex items-center justify-between gap-2 text-left py-1 cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-900 dark:text-white">
              First Job Mode
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {preferences.firstJobMode ? "Student-focused scoring" : "Standard experience view"}
            </p>
          </div>
          <span
            className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
              preferences.firstJobMode ? "bg-brand justify-end" : "bg-slate-300 dark:bg-slate-700 justify-start"
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
          </span>
        </button>
      </div>

      {/* Profile section */}
      <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleNav("settings")}
          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
        >
          <img
            src={APP_IMAGES.defaultAvatar}
            alt="Profile avatar"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover bg-slate-200 dark:bg-slate-700 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
              {preferences.displayName || "Student Profile"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {preferences.city || "Pakistan"}
            </p>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--surface-canvas)] text-[var(--text-main)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500">
                CareerMate AI
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {PAGE_LABELS[page]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative">
            <button
              type="button"
              onClick={() => setThemeOpen((o) => !o)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5 text-brand" />
              <span className="hidden sm:inline">Theme</span>
            </button>

            {themeOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setThemeOpen(false)}
                />
                <div className="absolute right-0 top-12 w-80 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-4 z-40">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Customize Theme
                    </span>
                    <button
                      type="button"
                      onClick={() => setThemeOpen(false)}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      aria-label="Close theme panel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <ThemePanel compact />
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setPage("cv-builder")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand text-white text-xs font-medium hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Design CV</span>
            </button>
          </div>
        </header>

        {/* Page viewport */}
        <main
          className={`flex-1 min-w-0 ${
            page === "cv-builder" ? "p-3 sm:p-4 lg:p-5" : "p-4 sm:p-6 lg:p-8 max-w-[1380px] w-full mx-auto"
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
