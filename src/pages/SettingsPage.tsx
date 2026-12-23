import React, { useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import { ThemePanel } from "../components/ui/ThemeSelector";
import {
  Button,
  Card,
  ConfirmDialog,
  InputLabel,
  PageHeader,
  inputClassName,
} from "../components/ui/Primitives";

export function SettingsPage() {
  const {
    preferences,
    updatePreferences,
    clearAllSavedData,
    pushToast,
  } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings & Personalization"
        description="Customize your profile details, appearance theme, First Job Mode, and browser privacy preferences."
      />

      {/* Profile Preferences */}
      <Card>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          Student Profile
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <InputLabel htmlFor="pref-name">Display name</InputLabel>
            <input
              id="pref-name"
              value={preferences.displayName}
              onChange={(e) => updatePreferences({ displayName: e.target.value })}
              className={inputClassName}
              placeholder="e.g. Ayesha Tariq"
            />
          </div>
          <div>
            <InputLabel htmlFor="pref-role">Target job role</InputLabel>
            <input
              id="pref-role"
              value={preferences.targetRole}
              onChange={(e) => updatePreferences({ targetRole: e.target.value })}
              className={inputClassName}
              placeholder="e.g. Junior Full-Stack Developer"
            />
          </div>
          <div>
            <InputLabel htmlFor="pref-uni">University / Institution</InputLabel>
            <input
              id="pref-uni"
              value={preferences.university}
              onChange={(e) => updatePreferences({ university: e.target.value })}
              className={inputClassName}
              placeholder="e.g. FAST-NUCES, Lahore"
            />
          </div>
          <div>
            <InputLabel htmlFor="pref-city">City</InputLabel>
            <input
              id="pref-city"
              value={preferences.city}
              onChange={(e) => updatePreferences({ city: e.target.value })}
              className={inputClassName}
              placeholder="e.g. Lahore, Karachi, Islamabad"
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <Button
            size="sm"
            onClick={() =>
              pushToast({
                type: "success",
                title: "Profile saved",
                description: "Dashboard personalization updated immediately.",
              })
            }
          >
            Save Profile
          </Button>
        </div>
      </Card>

      {/* Appearance & Themes */}
      <Card>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          Theme Customization
        </h2>
        <ThemePanel />
      </Card>

      {/* First Job Mode & Privacy */}
      <Card className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              First Job Mode
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              Tailors both the CV Analyzer and CV Builder for university students
              and fresh graduates without formal employment by prioritizing
              academic projects, coursework, technical skills, and volunteering.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updatePreferences({ firstJobMode: !preferences.firstJobMode })
            }
            className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center cursor-pointer ${
              preferences.firstJobMode
                ? "bg-brand justify-end"
                : "bg-slate-300 dark:bg-slate-700 justify-start"
            }`}
            aria-label="Toggle First Job Mode"
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
          </button>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Save drafts &amp; preferences in this browser
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              Uses browser localStorage only so your CV drafts, roadmap progress,
              and theme persist between visits. Turn off if using a shared campus
              or lab computer.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updatePreferences({
                saveLocalProgress: !preferences.saveLocalProgress,
              })
            }
            className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center cursor-pointer ${
              preferences.saveLocalProgress
                ? "bg-brand justify-end"
                : "bg-slate-300 dark:bg-slate-700 justify-start"
            }`}
            aria-label="Toggle local browser saving"
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
          </button>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Privacy &amp; Data Control
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                CareerMate AI never requires photos, date of birth, religion, or
                marital status. Clear all locally saved CV data and history below.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            icon={<Trash2 className="w-3.5 h-3.5 text-red-600" />}
            onClick={() => setConfirmClear(true)}
            className="text-red-600 dark:text-red-400"
          >
            Clear Saved Data
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmClear}
        title="Clear all saved workspace data?"
        message="This removes your saved CV drafts, analysis results, roadmap checkboxes, interview reports, and theme preferences from this browser."
        confirmLabel="Clear Data"
        danger
        onConfirm={() => {
          clearAllSavedData();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
