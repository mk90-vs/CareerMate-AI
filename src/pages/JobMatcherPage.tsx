import React, { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Info,
  Target,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  SAMPLE_CV_TEXT,
  SAMPLE_JOB_DESCRIPTION,
  THEME_PRESETS,
} from "../data/defaults";
import { matchJobApi } from "../services/aiService";
import { exportJobMatchReportPdf } from "../services/cvExporter";
import { UploadZone } from "../components/ui/UploadZone";
import {
  AnalysisSkeleton,
  Button,
  Card,
  EmptyState,
  InputLabel,
  PageHeader,
  ScoreRing,
  inputClassName,
} from "../components/ui/Primitives";

export function JobMatcherPage() {
  const {
    preferences,
    cvTextCache,
    setCvTextCache,
    jobMatch,
    setJobMatch,
    logActivity,
    pushToast,
  } = useApp();

  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | undefined>(undefined);
  const [jobTitle, setJobTitle] = useState(
    jobMatch?.jobTitle || preferences.targetRole || "Junior Full-Stack Software Engineer"
  );
  const [jobDescription, setJobDescription] = useState(SAMPLE_JOB_DESCRIPTION);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accentHex =
    preferences.customAccent ||
    THEME_PRESETS.find((t) => t.id === preferences.themeId)?.primary ||
    "#7655D9";

  const secondaryHex =
    THEME_PRESETS.find((t) => t.id === preferences.themeId)?.secondary ||
    "#4387F5";

  const handleAnalyze = async () => {
    setError(null);
    if (!jobTitle.trim() || jobDescription.trim().length < 30 || cvTextCache.trim().length < 40) {
      setError("Please provide your CV, a target job title, and the job description.");
      return;
    }

    setLoading(true);
    try {
      const result = await matchJobApi({
        cvText: cvTextCache,
        jobTitle: jobTitle.trim(),
        jobDescription: jobDescription.trim(),
        firstJobMode: preferences.firstJobMode,
      });
      const enriched = {
        ...result,
        jobTitle: jobTitle.trim(),
        analyzedAt: new Date().toLocaleDateString("en-PK", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      };
      setJobMatch(enriched);
      logActivity({
        title: "Job Match Completed",
        detail: `${enriched.jobTitle} · Est. ${enriched.overallScore}%`,
        page: "job-matcher",
        score: enriched.overallScore,
      });
      pushToast({
        type: "success",
        title: "Compatibility report ready",
        description: `Estimated alignment: ${enriched.overallScore}%`,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not complete job compatibility analysis.";
      setError(msg);
      pushToast({ type: "error", title: "Match failed", description: msg });
    } finally {
      setLoading(false);
    }
  };

  const chartData = jobMatch
    ? [
        { name: "Skills Match", value: jobMatch.skillsMatchPercent, fill: accentHex },
        { name: "Requirements", value: jobMatch.requirementCoveragePercent, fill: secondaryHex },
        { name: "Education", value: jobMatch.educationAlignmentPercent, fill: "#16A34A" },
        { name: "Experience", value: jobMatch.experienceAlignmentPercent, fill: "#F59E0B" },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Compatibility Analyzer"
        description="Compare your CV directly against a pasted job description to uncover skill alignment, unmet essentials, and targeted CV adjustments."
        actions={
          jobMatch && (
            <Button
              variant="outline"
              icon={<Download className="w-4 h-4" />}
              onClick={() => exportJobMatchReportPdf(jobMatch)}
            >
              Download Report PDF
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            1. Candidate CV
          </h2>
          <UploadZone
            compact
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
            }}
          />
        </Card>

        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              2. Target Job Description
            </h2>
            <button
              type="button"
              onClick={() => {
                setJobTitle("Junior Full-Stack Software Engineer");
                setJobDescription(SAMPLE_JOB_DESCRIPTION);
              }}
              className="text-xs font-medium text-brand hover:underline cursor-pointer"
            >
              Use sample JD
            </button>
          </div>
          <div>
            <InputLabel htmlFor="jm-title" required>
              Target job title
            </InputLabel>
            <input
              id="jm-title"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className={inputClassName}
              placeholder="e.g. Associate Product Designer"
            />
          </div>
          <div>
            <InputLabel htmlFor="jm-desc" required>
              Paste job description
            </InputLabel>
            <textarea
              id="jm-desc"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={8}
              className={`${inputClassName} font-mono text-xs leading-relaxed`}
              placeholder="Paste the complete job requirements, responsibilities, and qualifications..."
            />
          </div>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0" />
          Scores are AI-generated estimates based solely on supplied text and do not guarantee selection.
        </p>
        <Button
          size="lg"
          loading={loading}
          icon={<Target className="w-4 h-4" />}
          onClick={handleAnalyze}
        >
          Analyze Compatibility
        </Button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs text-red-700 dark:text-red-300">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && <AnalysisSkeleton label="Comparing your CV line-by-line against job requirements..." />}

      {!loading && !jobMatch && (
        <EmptyState
          icon={<Target className="w-5 h-5" />}
          title="Ready to measure role compatibility"
          description="Supply your CV and paste a target job description above to generate your skills match, requirements matrix, and action tips."
        />
      )}

      {!loading && jobMatch && (
        <div className="space-y-5">
          {/* Score & Alignment Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-4 flex flex-col items-center justify-center text-center">
              <ScoreRing score={jobMatch.overallScore} label="Estimated Compatibility" size={140} stroke={11} />
              <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
                {jobMatch.jobTitle}
              </h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {jobMatch.scoreExplanation}
              </p>
            </Card>

            <Card className="lg:col-span-8">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
                Alignment Breakdown
              </h2>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 6, right: 16, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px" }} />
                    <Bar dataKey="value" name="Alignment %" radius={[6, 6, 0, 0]} barSize={44}>
                      {chartData.map((c) => (
                        <Cell key={c.name} fill={c.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white mb-1">
                    Education Alignment
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">
                    {jobMatch.educationAlignment}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white mb-1">
                    Experience Alignment
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">
                    {jobMatch.experienceAlignment}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Skills Tri-column */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Card>
              <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                Matching Skills ({jobMatch.matchingSkills.length})
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {jobMatch.matchingSkills.join(" · ") || "None directly matched."}
              </p>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-2">
                Partially Matching ({jobMatch.partialSkills.length})
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {jobMatch.partialSkills.join(" · ") || "None flagged as partial."}
              </p>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-2">
                Missing Skills ({jobMatch.missingSkills.length})
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {jobMatch.missingSkills.join(" · ") || "No critical skill gaps detected."}
              </p>
            </Card>
          </div>

          {/* Technical Requirements Table */}
          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
              Technical Requirements Matrix
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Requirement</th>
                    <th className="py-2.5 px-4 font-medium">Status</th>
                    <th className="py-2.5 pl-4 font-medium">Evidence from CV</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {jobMatch.technicalRequirements.map((req, idx) => (
                    <tr key={idx}>
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                        {req.requirement}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            req.status === "Met"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : req.status === "Partial"
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {req.status === "Met" ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : req.status === "Partial" ? (
                            <AlertTriangle className="w-3.5 h-3.5" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3 pl-4 text-xs text-slate-600 dark:text-slate-400">
                        {req.evidence}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Improvements & Application tips */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Card>
              <h3 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-2.5">
                Unmet Essential Items
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {jobMatch.unmetEssential.length > 0 ? (
                  jobMatch.unmetEssential.map((u) => <li key={u}>{u}</li>)
                ) : (
                  <li>All core essential criteria appear addressed.</li>
                )}
              </ul>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                Recommended CV Improvements
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {jobMatch.cvImprovements.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                Application Preparation Tips
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {jobMatch.applicationTips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
