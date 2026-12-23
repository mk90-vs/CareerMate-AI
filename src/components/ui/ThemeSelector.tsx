import React from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { THEME_PRESETS } from "../../data/defaults";

export function ThemePanel({ compact = false }: { compact?: boolean }) {
  const { preferences, updatePreferences, setTheme } = useApp();

  return (
    <div className={compact ? "space-y-4" : "space-y-6"}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-white">
            Appearance mode
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Switch between crisp light and low-glare dark surfaces
          </p>
        </div>
        <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => updatePreferences({ darkMode: false })}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              !preferences.darkMode
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Light
          </button>
          <button
            type="button"
            onClick={() => updatePreferences({ darkMode: true })}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              preferences.darkMode
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            Dark
          </button>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-slate-900 dark:text-white mb-2.5">
          Colour themes
        </p>
        <div className={`grid gap-2.5 ${compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`}>
          {THEME_PRESETS.map((theme) => {
            const active =
              preferences.themeId === theme.id && !preferences.customAccent;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setTheme(theme.id)}
                className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                  active
                    ? "border-brand bg-brand-soft"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600"
                }`}
              >
                <span
                  className="w-6 h-6 rounded-md shrink-0 flex items-center justify-center text-white"
                  style={{ backgroundColor: theme.primary }}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                    {theme.name}
                  </p>
                  <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {theme.primary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-brand" />
          <div>
            <p className="text-xs font-medium text-slate-900 dark:text-white">
              Custom accent colour
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Overrides primary highlights immediately
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label="Pick custom accent color"
            value={
              preferences.customAccent ||
              THEME_PRESETS.find((t) => t.id === preferences.themeId)?.primary ||
              "#7655D9"
            }
            onChange={(e) => updatePreferences({ customAccent: e.target.value })}
            className="w-9 h-9 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent p-0.5"
          />
          {preferences.customAccent && (
            <button
              type="button"
              onClick={() => updatePreferences({ customAccent: null })}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
