import React, { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSearch,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { SAMPLE_CV_TEXT, THEME_PRESETS } from "../data/defaults";
import { analyzeCvApi } from "../services/aiService";
import { exportAnalysisReportPdf } from "../services/cvExporter";
import { UploadZone } from "../components/ui/UploadZone";
import {
  AnalysisSkeleton,
  Button,
  Card,
  EmptyState,
  InputLabel,
  PageHeader,
  ProgressBar,
  ScoreRing,
  inputClassName,
} from "../components/ui/Primitives";

const SECTION_LABELS: Record<string, string> = {
  personalInfo: "Personal Information",
  professionalSummary: "Professional Summary",
  education: "Education",
  technicalSkills: "Technical Skills",
  softSkills: "Soft Skills",
  projects: "Projects",
  workExperience: "Work Experience",
  certifications: "Certifications",
  achievements: "Achievements",
};

export function CvAnalyzerPage() {
  const {
    preferences,
    updatePreferences,
    cvTextCache,
    setCvTextCache,
    cvAnalysis,
    setCvAnalysis,
    logActivity,
    pushToast,
  } = useApp();

  const [fileName, setFileName] = useState<string | null>(
    cvAnalysis?.fileName || null
  );
  const [fileSize, setFileSize] = useState<number | undefined>(undefined);
  const [targetRole, setTargetRole] = useState(preferences.targetRole || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accentHex =
    preferences.customAccent ||
    THEME_PRESETS.find((t) => t.id === preferences.themeId)?.primary ||
    "#7655D9";

  const handleAnalyze = async () => {
    setError(null);
    if (cvTextCache.trim().length < 40) {
      setError("Please upload a PDF/DOCX CV or paste at least 40 characters of CV text.");
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeCvApi({
        cvText: cvTextCache,
        firstJobMode: preferences.firstJobMode,
        targetRole,
      });
      const enriched = {
        ...result,
        fileName: fileName || "Pasted CV Text",
        analyzedAt: new Date().toLocaleDateString("en-PK", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      };
      setCvAnalysis(enriched);
      logActivity({
        title: "CV Analyzed",
        detail: `${enriched.fileName} · Score ${enriched.overallScore}/100`,
        page: "cv-analyzer",
        score: enriched.overallScore,
      });
      pushToast({
        type: "success",
        title: "CV analysis complete",
        description: `Overall score: ${enriched.overallScore}/100`,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to analyze CV right now. Your text is preserved.";
      setError(msg);
      pushToast({ type: "error", title: "Analysis failed", description: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI CV Analyzer"
        description="Upload your PDF or DOCX CV to get honest, structured feedback on ATS readiness, sections, wording, and student-friendly improvements without invented facts."
        actions={
          cvAnalysis && (
            <Button
              variant="outline"
              icon={<Download className="w-4 h-4" />}
              onClick={() => exportAnalysisReportPdf(cvAnalysis, fileName || undefined)}
            >
              Download Report PDF
            </Button>
          )
        }
      />

      {/* Input Card */}
      <Card className="space-y-5">
        <UploadZone
          value={cvTextCache}
          fileName={fileName}
          fileSize={fileSize}
          onChangeText={(txt, meta) => {
            setCvTextCache(txt);
            if (meta && "fileName" in meta) {
              setFileName(meta.fileName);
              setFileSize(meta.fileSize);
            }
          }}
          onLoadSample={() => {
            setCvTextCache(SAMPLE_CV_TEXT);
            setFileName("hamza_siddiqui_sample_cv.txt");
            setFileSize(SAMPLE_CV_TEXT.length);
            pushToast({
              type: "info",
              title: "Sample CV loaded",
              description: "Fictional student CV loaded for demonstration.",
            });
          }}
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="md:col-span-6">
            <InputLabel htmlFor="cv-target-role">Target role (optional)</InputLabel>
            <input
              id="cv-target-role"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className={inputClassName}
              placeholder="e.g. Junior Software Engineer, Data Analyst"
            />
          </div>
          <div className="md:col-span-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 min-h-[40px]">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              First Job Mode
            </span>
            <button
              type="button"
              onClick={() =>
                updatePreferences({ firstJobMode: !preferences.firstJobMode })
              }
              className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center cursor-pointer ${
                preferences.firstJobMode
                  ? "bg-brand justify-end"
                  : "bg-slate-300 dark:bg-slate-700 justify-start"
              }`}
              aria-label="Toggle First Job Mode"
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
            </button>
          </div>
          <div className="md:col-span-3">
            <Button
              className="w-full"
              loading={loading}
              icon={<Sparkles className="w-4 h-4" />}
              onClick={handleAnalyze}
            >
              Analyze CV
            </Button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </Card>

      {/* Results */}
      {loading && <AnalysisSkeleton label="Analyzing CV structure, skills, and ATS readiness with Gemini..." />}

      {!loading && !cvAnalysis && (
        <EmptyState
          icon={<FileSearch className="w-5 h-5" />}
          title="No CV analysis yet"
          description="Upload a PDF or DOCX resume (or load the sample demonstration CV above) and select Analyze CV to view your detailed breakdown."
        />
      )}

      {!loading && cvAnalysis && (
        <div className="space-y-5">
          {/* Score Overview + Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-4 flex flex-col items-center justify-center text-center">
              <ScoreRing score={cvAnalysis.overallScore} label="Overall CV Score" size={136} stroke={11} />
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                {cvAnalysis.summaryNote}
              </p>
              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                {cvAnalysis.fileName} · {cvAnalysis.analyzedAt}
              </p>
            </Card>

            <Card className="lg:col-span-8">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
                Category Scoring Breakdown
              </h2>
              <div className="h-56 w-full mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cvAnalysis.scoreBreakdown} margin={{ top: 4, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                    <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px" }} />
                    <Bar dataKey="score" name="Score" fill={accentHex} radius={[6, 6, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                {cvAnalysis.scoreBreakdown.map((item) => (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {item.category}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {item.score}/100
                      </span>
                    </div>
                    <ProgressBar value={item.score} color={accentHex} height="h-1.5" />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Section detection + Skills */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-5">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
                Detected CV Sections
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {Object.entries(cvAnalysis.detectedSections).map(([key, present]) => (
                  <div key={key} className="py-2 flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">
                      {SECTION_LABELS[key] || key}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        present
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {present ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Found
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Missing
                        </>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-2">
                  Extracted Skills
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {cvAnalysis.extractedSkills.length > 0
                    ? cvAnalysis.extractedSkills.join(" · ")
                    : "No explicit skills section extracted."}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                    Strengths
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {cvAnalysis.strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-2">
                    Weaknesses to Address
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {cvAnalysis.weaknesses.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          </div>

          {/* Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Card>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                ATS Readiness
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {cvAnalysis.atsSuggestions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                Formatting &amp; Layout
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {cvAnalysis.formattingRecommendations.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                Grammar &amp; Clarity
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {cvAnalysis.grammarRecommendations.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Improved Summary & Bullets */}
          <Card className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Improved Professional Summary
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-2">
                Rewritten strictly from facts already in your CV
              </p>
              <p className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {cvAnalysis.improvedSummary}
              </p>
            </div>

            {cvAnalysis.improvedBullets.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
                  Suggested Bullet Point Rewrites
                </h2>
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {cvAnalysis.improvedBullets.map((b, idx) => (
                    <div key={idx} className="py-3.5 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                          Original
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {b.original}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium text-brand mb-1">
                          Improved · {b.reason}
                        </p>
                        <p className="text-xs font-medium text-slate-900 dark:text-white">
                          {b.improved}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
