import React, { useState } from "react";
import {
  AlertTriangle,
  Compass,
  Copy,
  Download,
  Plus,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { convertProjectApi } from "../services/aiService";
import { exportProjectConversionPdf } from "../services/cvExporter";
import { ProjectConversionResult } from "../types";
import {
  AnalysisSkeleton,
  Button,
  Card,
  EmptyState,
  InputLabel,
  PageHeader,
  inputClassName,
} from "../components/ui/Primitives";

export function ProjectConverterPage() {
  const {
    projectHistory,
    addProjectConversion,
    appendProjectToCvBuilder,
    logActivity,
    pushToast,
    setPage,
  } = useApp();

  const [name, setName] = useState("");
  const [technologies, setTechnologies] = useState("");
  const [description, setDescription] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [contributions, setContributions] = useState("");
  const [achievements, setAchievements] = useState("");
  const [result, setResult] = useState<ProjectConversionResult | null>(
    projectHistory[0] || null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSample = () => {
    setName("Smart Campus Attendance Portal");
    setTechnologies("React, TypeScript, Node.js, Express, PostgreSQL");
    setDescription(
      "A semester group project that allowed university lecturers to mark and export section-wise attendance without paper sheets."
    );
    setResponsibilities(
      "Designed the database tables, built login forms, and created the attendance export endpoint."
    );
    setContributions(
      "Implemented CSV export and responsive tables for laptop and tablet browsers."
    );
    setAchievements("Tested by 2 faculty advisors during final-year viva presentation.");
  };

  const handleConvert = async () => {
    setError(null);
    if (!name.trim() || description.trim().length < 20) {
      setError("Please enter your project name and a brief description.");
      return;
    }

    setLoading(true);
    try {
      const converted = await convertProjectApi({
        name: name.trim(),
        description: description.trim(),
        technologies: technologies.trim(),
        responsibilities: responsibilities.trim(),
        contributions: contributions.trim(),
        achievements: achievements.trim(),
      });
      const enriched = { ...converted, projectName: name.trim() };
      setResult(enriched);
      addProjectConversion(enriched);
      logActivity({
        title: "Project Converted",
        detail: `${enriched.projectName} · ${enriched.cvBullets.length} CV bullets`,
        page: "project-converter",
      });
      pushToast({
        type: "success",
        title: "Project converted",
        description: "Polished strictly from the details you supplied.",
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not convert project.";
      setError(msg);
      pushToast({ type: "error", title: "Conversion failed", description: msg });
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (txt: string, label: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      pushToast({ type: "success", title: `Copied ${label}` });
    } catch {
      pushToast({ type: "error", title: "Clipboard unavailable" });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project-to-Experience Converter"
        description="Turn academic capstones, lab assignments, and personal builds into polished, honest CV bullet points and interview explanations — without inventing metrics."
        actions={
          <Button variant="outline" size="sm" onClick={loadSample}>
            Load Sample Project
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Project Details (Real Facts Only)
          </h2>
          <div>
            <InputLabel htmlFor="pc-name" required>
              Project name
            </InputLabel>
            <input
              id="pc-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClassName}
              placeholder="e.g. Campus Textbook Exchange"
            />
          </div>
          <div>
            <InputLabel htmlFor="pc-tech">Technologies / tools used</InputLabel>
            <input
              id="pc-tech"
              value={technologies}
              onChange={(e) => setTechnologies(e.target.value)}
              className={inputClassName}
              placeholder="e.g. React, Python, SQL, Figma"
            />
          </div>
          <div>
            <InputLabel htmlFor="pc-desc" required>
              Short project description
            </InputLabel>
            <textarea
              id="pc-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClassName}
              placeholder="What problem did this project solve and who was it for?"
            />
          </div>
          <div>
            <InputLabel htmlFor="pc-resp">Your actual responsibilities</InputLabel>
            <textarea
              id="pc-resp"
              rows={2}
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
              className={inputClassName}
              placeholder="What were you specifically assigned to build or research?"
            />
          </div>
          <div>
            <InputLabel htmlFor="pc-contrib">Your individual contributions</InputLabel>
            <textarea
              id="pc-contrib"
              rows={2}
              value={contributions}
              onChange={(e) => setContributions(e.target.value)}
              className={inputClassName}
              placeholder="Features, models, UI screens, or analysis you actually produced"
            />
          </div>
          <div>
            <InputLabel htmlFor="pc-ach">Real outcomes or achievements (optional)</InputLabel>
            <input
              id="pc-ach"
              value={achievements}
              onChange={(e) => setAchievements(e.target.value)}
              className={inputClassName}
              placeholder="Leave blank if no formal metrics exist"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button
            className="w-full"
            loading={loading}
            icon={<Compass className="w-4 h-4" />}
            onClick={handleConvert}
          >
            Convert to CV Experience
          </Button>
        </Card>

        <div className="lg:col-span-7 space-y-5">
          {loading && <AnalysisSkeleton label="Crafting honest, employer-ready project wording..." />}

          {!loading && !result && (
            <EmptyState
              icon={<Compass className="w-5 h-5" />}
              title="No converted project yet"
              description="Fill in a real university or personal project on the left (or load the sample project) to generate polished CV bullets and interview notes."
            />
          )}

          {!loading && result && (
            <Card className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-brand">Converted Entry</p>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {result.projectName}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Plus className="w-3.5 h-3.5" />}
                    onClick={() => {
                      appendProjectToCvBuilder(result, technologies);
                      setPage("cv-builder");
                    }}
                  >
                    Add to CV
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Download className="w-3.5 h-3.5" />}
                    onClick={() => exportProjectConversionPdf(result)}
                  >
                    PDF
                  </Button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Professional CV Bullet Points
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        result.cvBullets.map((b) => `• ${b}`).join("\n"),
                        "CV bullets"
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                </div>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {result.cvBullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                    Short Description
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {result.shortDescription}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                    Detailed Description
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {result.detailedDescription}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                    Skills Demonstrated
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {result.skillsDemonstrated.join(" · ")}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      How to Explain This in an Interview
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(result.interviewExplanation, "interview script")
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {result.interviewExplanation}
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
