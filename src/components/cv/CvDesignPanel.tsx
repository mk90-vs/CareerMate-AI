import React from "react";
import {
  AlignCenter,
  AlignLeft,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  CV_COLOR_PRESETS,
  CV_SECTION_LABELS,
  CV_TEMPLATES,
} from "../../data/defaults";
import { CvFontFamily, CvSectionKey, CvTemplateId } from "../../types";

function TemplateThumb({ id, accent }: { id: CvTemplateId; accent: string }) {
  if (id === "modern-professional" || id === "creative-portfolio") {
    return (
      <div className="w-full h-14 rounded border border-slate-200 overflow-hidden bg-white flex">
        <div
          className="h-full"
          style={{
            width: id === "creative-portfolio" ? "38%" : "32%",
            backgroundColor: accent,
          }}
        />
        <div className="flex-1 p-1.5 space-y-1">
          <div className="h-1.5 w-3/4 rounded-full" style={{ backgroundColor: accent, opacity: 0.4 }} />
          <div className="h-1 w-full bg-slate-200 rounded-full" />
          <div className="h-1 w-5/6 bg-slate-200 rounded-full" />
          <div className="h-1 w-2/3 bg-slate-200 rounded-full mt-2" />
        </div>
      </div>
    );
  }
  if (id === "executive-professional") {
    return (
      <div className="w-full h-14 rounded border border-slate-200 overflow-hidden bg-white">
        <div className="h-4.5 w-full" style={{ backgroundColor: accent }} />
        <div className="p-1.5 space-y-1">
          <div className="h-1 w-full bg-slate-200 rounded-full" />
          <div className="h-1 w-4/5 bg-slate-200 rounded-full" />
          <div className="h-1 w-3/5 bg-slate-300 rounded-full" />
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-14 rounded border border-slate-200 overflow-hidden bg-white p-1.5 space-y-1">
      <div
        className={`h-2 rounded-sm ${id === "classic-professional" ? "w-1/2 mx-auto" : "w-3/5"}`}
        style={{ backgroundColor: accent }}
      />
      <div
        className="h-0.5 w-full"
        style={{ backgroundColor: id === "modern-minimal" ? "#E2E8F0" : accent }}
      />
      <div className="h-1 w-full bg-slate-200 rounded-full" />
      <div className="h-1 w-5/6 bg-slate-200 rounded-full" />
      <div className="h-1 w-2/3 bg-slate-200 rounded-full" />
    </div>
  );
}

export function CvDesignPanel() {
  const { cvDesign, updateCvDesign } = useApp();

  const moveSection = (idx: number, dir: -1 | 1) => {
    const next = [...cvDesign.sectionOrder];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    updateCvDesign({ sectionOrder: next });
  };

  const toggleSection = (key: CvSectionKey) => {
    updateCvDesign({
      visibleSections: {
        ...cvDesign.visibleSections,
        [key]: !cvDesign.visibleSections[key],
      },
    });
  };

  const fonts: CvFontFamily[] = ["Lato", "Inter", "Georgia", "Arial", "Calibri"];

  return (
    <div className="h-full overflow-y-auto pr-1 space-y-5 pb-8 text-xs">
      {/* Templates */}
      <div>
        <h3 className="font-semibold text-slate-900 dark:text-white mb-2.5">
          Templates (6 Layouts)
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {CV_TEMPLATES.map((tpl) => {
            const active = cvDesign.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() =>
                  updateCvDesign({
                    templateId: tpl.id,
                    layoutColumns: tpl.defaultColumns,
                  })
                }
                className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                  active
                    ? "border-brand bg-brand-soft"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300"
                }`}
              >
                <TemplateThumb id={tpl.id} accent={cvDesign.accentColor} />
                <p className="mt-1.5 font-semibold text-[11px] text-slate-900 dark:text-white leading-tight">
                  {tpl.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5 truncate">
                  {tpl.recommendedFor}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Colors */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Colour Palette
        </h3>
        <div className="grid grid-cols-4 gap-2">
          {CV_COLOR_PRESETS.map((c) => {
            const active =
              cvDesign.accentColor.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() =>
                  updateCvDesign({ accentColor: c.hex, sidebarColor: c.hex })
                }
                className={`h-8 rounded-md border-2 transition-transform cursor-pointer ${
                  active
                    ? "border-slate-900 dark:border-white scale-105"
                    : "border-transparent"
                }`}
                style={{ backgroundColor: c.hex }}
                aria-label={`Set CV color to ${c.name}`}
              />
            );
          })}
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1">
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500 block">Accent</span>
            <input
              type="color"
              value={cvDesign.accentColor}
              onChange={(e) =>
                updateCvDesign({
                  accentColor: e.target.value,
                  sidebarColor: e.target.value,
                })
              }
              className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500 block">Paper BG</span>
            <input
              type="color"
              value={cvDesign.backgroundColor}
              onChange={(e) => updateCvDesign({ backgroundColor: e.target.value })}
              className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500 block">Text</span>
            <input
              type="color"
              value={cvDesign.textColor}
              onChange={(e) => updateCvDesign({ textColor: e.target.value })}
              className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Typography */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Typography &amp; Spacing
        </h3>
        <div>
          <label className="text-[11px] text-slate-500 block mb-1">Font family</label>
          <select
            value={cvDesign.fontFamily}
            onChange={(e) =>
              updateCvDesign({ fontFamily: e.target.value as CvFontFamily })
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          >
            {fonts.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-[11px] text-slate-500">Body font size</span>
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {cvDesign.fontSize}pt
            </span>
          </div>
          <input
            type="range"
            min={8.5}
            max={11.5}
            step={0.5}
            value={cvDesign.fontSize}
            onChange={(e) =>
              updateCvDesign({ fontSize: Number(e.target.value) })
            }
            className="w-full accent-[var(--brand-primary)]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-[11px] text-slate-500">Heading size</span>
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {cvDesign.headingSize}pt
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={15}
            step={0.5}
            value={cvDesign.headingSize}
            onChange={(e) =>
              updateCvDesign({ headingSize: Number(e.target.value) })
            }
            className="w-full accent-[var(--brand-primary)]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-[11px] text-slate-500">Line spacing</span>
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {cvDesign.lineHeight.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={1.2}
            max={1.65}
            step={0.05}
            value={cvDesign.lineHeight}
            onChange={(e) =>
              updateCvDesign({ lineHeight: Number(e.target.value) })
            }
            className="w-full accent-[var(--brand-primary)]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-[11px] text-slate-500">Section spacing</span>
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {cvDesign.sectionSpacing}px
            </span>
          </div>
          <input
            type="range"
            min={8}
            max={26}
            step={1}
            value={cvDesign.sectionSpacing}
            onChange={(e) =>
              updateCvDesign({ sectionSpacing: Number(e.target.value) })
            }
            className="w-full accent-[var(--brand-primary)]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-[11px] text-slate-500">Page margins</span>
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {cvDesign.marginMm}mm
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={22}
            step={1}
            value={cvDesign.marginMm}
            onChange={(e) =>
              updateCvDesign({ marginMm: Number(e.target.value) })
            }
            className="w-full accent-[var(--brand-primary)]"
          />
        </label>
      </div>

      {/* Layout Controls */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Layout Controls
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => updateCvDesign({ headerAlignment: "left" })}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
              cvDesign.headerAlignment === "left"
                ? "border-brand bg-brand-soft text-brand"
                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            }`}
          >
            <AlignLeft className="w-3.5 h-3.5" /> Left
          </button>
          <button
            type="button"
            onClick={() => updateCvDesign({ headerAlignment: "center" })}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
              cvDesign.headerAlignment === "center"
                ? "border-brand bg-brand-soft text-brand"
                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            }`}
          >
            <AlignCenter className="w-3.5 h-3.5" /> Center
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => updateCvDesign({ pagePreference: "1-page" })}
            className={`py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              cvDesign.pagePreference === "1-page"
                ? "border-brand bg-brand-soft text-brand"
                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            }`}
          >
            1-Page Target
          </button>
          <button
            type="button"
            onClick={() => updateCvDesign({ pagePreference: "2-page" })}
            className={`py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              cvDesign.pagePreference === "2-page"
                ? "border-brand bg-brand-soft text-brand"
                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            }`}
          >
            2-Page Target
          </button>
        </div>
      </div>

      {/* Section Ordering & Visibility */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
          Section Order &amp; Visibility
        </h3>
        {cvDesign.sectionOrder.map((key, idx) => {
          const visible = cvDesign.visibleSections[key];
          return (
            <div
              key={key}
              className="flex items-center justify-between gap-2 py-1.5 px-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => toggleSection(key)}
                className="flex items-center gap-2 text-left flex-1 min-w-0 cursor-pointer"
              >
                {visible ? (
                  <Eye className="w-3.5 h-3.5 text-brand shrink-0" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
                <span
                  className={`truncate ${
                    visible
                      ? "text-slate-900 dark:text-slate-100 font-medium"
                      : "text-slate-400 line-through"
                  }`}
                >
                  {CV_SECTION_LABELS[key]}
                </span>
              </button>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                  aria-label="Move section up"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === cvDesign.sectionOrder.length - 1}
                  className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                  aria-label="Move section down"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
