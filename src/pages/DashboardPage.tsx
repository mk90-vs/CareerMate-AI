import React, { useMemo } from "react";
import {
  Area,
  AreaChart,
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
  ArrowRight,
  Compass,
  FileSearch,
  FileText,
  Layers,
  Map,
  Mic,
  Target,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  APP_IMAGES,
  THEME_PRESETS,
  WEEKLY_PROGRESS_SAMPLE,
} from "../data/defaults";
import { Button, Card, PageHeader, ProgressBar } from "../components/ui/Primitives";
import { NavPage } from "../types";

export function DashboardPage() {
  const {
    preferences,
    setPage,
    cvAnalysis,
    jobMatch,
    skillGap,
    interviewReports,
    roadmap,
    activities,
    cvData,
  } = useApp();

  const accentHex =
    preferences.customAccent ||
    THEME_PRESETS.find((t) => t.id === preferences.themeId)?.primary ||
    "#7655D9";

  const secondaryHex =
    THEME_PRESETS.find((t) => t.id === preferences.themeId)?.secondary ||
    "#4387F5";

  const roadmapStats = useMemo(() => {
    const allTasks = [
      ...roadmap.milestones.flatMap((m) => m.tasks),
      ...roadmap.careerPrepTasks,
    ];
    const done = allTasks.filter((t) => t.completed).length;
    return {
      done,
      total: allTasks.length,
      pct: allTasks.length ? Math.round((done / allTasks.length) * 100) : 0,
    };
  }, [roadmap]);

  const latestInterviewScore = interviewReports[0]?.overallScore ?? null;
  const cvScore = cvAnalysis?.overallScore ?? null;
  const jobScore = jobMatch?.overallScore ?? null;

  const skillProgressPct = useMemo(() => {
    if (!skillGap) return null;
    const totalMissing = skillGap.missingSkills.length;
    if (totalMissing === 0) return skillGap.currentReadinessPercent;
    const learnedCount = (skillGap.learnedSkillNames || []).length;
    return Math.min(
      100,
      Math.round(
        skillGap.currentReadinessPercent +
          (learnedCount / totalMissing) * (100 - skillGap.currentReadinessPercent)
      )
    );
  }, [skillGap]);

  const overallReadiness = useMemo(() => {
    const vals: number[] = [];
    if (cvScore !== null) vals.push(cvScore);
    if (jobScore !== null) vals.push(jobScore);
    if (latestInterviewScore !== null) vals.push(latestInterviewScore);
    if (skillProgressPct !== null) vals.push(skillProgressPct);
    vals.push(roadmapStats.pct);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [cvScore, jobScore, latestInterviewScore, skillProgressPct, roadmapStats.pct]);

  const skillDistributionData = useMemo(() => {
    return [
      { name: "Technical", count: cvData.skills.technical.length },
      { name: "Tools", count: cvData.skills.tools.length },
      { name: "Soft Skills", count: cvData.skills.soft.length },
      { name: "Languages", count: cvData.skills.languages.length },
      { name: "Projects", count: cvData.projects.length },
    ];
  }, [cvData]);

  const cvBreakdownChart = useMemo(() => {
    if (cvAnalysis?.scoreBreakdown?.length) {
      return cvAnalysis.scoreBreakdown.slice(0, 6).map((b) => ({
        name: b.category.length > 14 ? `${b.category.slice(0, 12)}…` : b.category,
        score: b.score,
      }));
    }
    return [
      { name: "Structure", score: 82 },
      { name: "Education", score: 88 },
      { name: "Projects", score: 74 },
      { name: "Skills", score: 79 },
      { name: "Clarity", score: 70 },
    ];
  }, [cvAnalysis]);

  const hasLiveData = Boolean(
    cvAnalysis || jobMatch || skillGap || interviewReports.length > 0
  );

  const recommendedActions: { title: string; desc: string; page: NavPage }[] = [
    ...(!cvAnalysis
      ? [
          {
            title: "Analyze your current CV",
            desc: "Upload a PDF or DOCX to replace the sample baseline with live scoring.",
            page: "cv-analyzer" as NavPage,
          },
        ]
      : []),
    ...(!jobMatch
      ? [
          {
            title: "Run a Job Compatibility check",
            desc: "Compare your CV against a target role description before applying.",
            page: "job-matcher" as NavPage,
          },
        ]
      : []),
    ...(interviewReports.length === 0
      ? [
          {
            title: "Complete a 5-question mock interview",
            desc: "Build confidence with real-time scoring and sample improved answers.",
            page: "interview" as NavPage,
          },
        ]
      : []),
    {
      title: "Export your designed A4 CV",
      desc: "Refine layout, fonts, and colors then download both DOCX and PDF.",
      page: "cv-builder" as NavPage,
    },
  ].slice(0, 3);

  const quickTools: { id: NavPage; label: string; desc: string; icon: React.ReactNode }[] = [
    { id: "cv-analyzer", label: "CV Analyzer", desc: "Upload PDF/DOCX & audit ATS readiness", icon: <FileSearch className="w-4 h-4" /> },
    { id: "job-matcher", label: "Job Matcher", desc: "Score CV against a job description", icon: <Target className="w-4 h-4" /> },
    { id: "skill-gap", label: "Skill Gap", desc: "Identify missing skills & exercises", icon: <Layers className="w-4 h-4" /> },
    { id: "interview", label: "Interview Practice", desc: "Live AI coaching & final report", icon: <Mic className="w-4 h-4" /> },
    { id: "project-converter", label: "Project Converter", desc: "Turn coursework into CV bullets", icon: <Compass className="w-4 h-4" /> },
    { id: "roadmap", label: "Career Roadmap", desc: "Weekly milestones & checklists", icon: <Map className="w-4 h-4" /> },
    { id: "cv-builder", label: "CV Design Studio", desc: "6 templates · DOCX & PDF export", icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${preferences.displayName || "Student"}`}
        description={`${preferences.university || "University Profile"} · Target role: ${preferences.targetRole || "Graduate Role"} · ${
          preferences.firstJobMode ? "First Job Mode active" : "Standard experience mode"
        }`}
        actions={
          <>
            <Button
              variant="outline"
              icon={<FileSearch className="w-4 h-4" />}
              onClick={() => setPage("cv-analyzer")}
            >
              Analyze CV
            </Button>
            <Button
              icon={<FileText className="w-4 h-4" />}
              onClick={() => setPage("cv-builder")}
            >
              Open CV Studio
            </Button>
          </>
        }
      />

      {!hasLiveData && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-brand-soft px-4 py-3 text-xs text-slate-700 dark:text-slate-200">
          <span>
            Charts below include clearly marked <strong>sample demonstration baselines</strong> until you run your first AI CV analysis, job match, or mock interview.
          </span>
          <button
            type="button"
            onClick={() => setPage("cv-analyzer")}
            className="font-semibold text-brand hover:underline whitespace-nowrap cursor-pointer text-left sm:text-right"
          >
            Start first analysis
          </button>
        </div>
      )}

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Overall Career Readiness
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {overallReadiness}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {hasLiveData ? "Live average" : "Based on roadmap"}
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={overallReadiness} color={accentHex} />
          </div>
        </Card>

        <Card onClick={() => setPage("cv-analyzer")}>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            CV Quality Score
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {cvScore !== null ? `${cvScore}/100` : "—"}
            </span>
            <span className="text-xs text-brand font-medium">
              {cvScore !== null ? "Analyzed" : "Run audit"}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 truncate">
            {cvAnalysis?.fileName || "Upload PDF or DOCX to calculate"}
          </p>
        </Card>

        <Card onClick={() => setPage("job-matcher")}>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Latest Job Match
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {jobScore !== null ? `${jobScore}%` : "—"}
            </span>
            <span className="text-xs text-brand font-medium">
              {jobScore !== null ? "Estimate" : "Compare role"}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 truncate">
            {jobMatch?.jobTitle || "Paste a job description to score"}
          </p>
        </Card>

        <Card onClick={() => setPage("interview")}>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Interview Performance
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {latestInterviewScore !== null ? `${latestInterviewScore}/100` : "—"}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {interviewReports.length} session{interviewReports.length === 1 ? "" : "s"}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 truncate">
            {interviewReports[0]?.readinessLevel || "Start mock practice anytime"}
          </p>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Readiness &amp; Weekly Learning Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {hasLiveData
                  ? "Weekly study hours paired with readiness progression (baseline curve)"
                  : "Sample 6-week progression curve (demonstration data)"}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              {roadmapStats.done}/{roadmapStats.total} tasks
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_PROGRESS_SAMPLE} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="readinessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentHex} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={accentHex} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #E2E8F0",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Readiness Score"
                  stroke={accentHex}
                  strokeWidth={2.5}
                  fill="url(#readinessGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  name="Study Hours"
                  stroke={secondaryHex}
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                CV Score Breakdown
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {cvAnalysis ? "From your latest Gemini CV audit" : "Sample preview · upload CV for live breakdown"}
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cvBreakdownChart} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={88} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px" }} />
                <Bar dataKey="score" name="Score" radius={[0, 6, 6, 0]} barSize={18}>
                  {cvBreakdownChart.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={idx % 2 === 0 ? accentHex : secondaryHex}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Lower row: Skill distribution + Recommended Next Actions + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Profile Skill Distribution
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            Items currently listed in your CV Builder draft
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillDistributionData} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px" }} />
                <Bar dataKey="count" name="Entries" fill={accentHex} radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              Roadmap progress
            </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
              {roadmapStats.pct}%
            </span>
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Recommended Next Actions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            Prioritized based on your workspace progress
          </p>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 flex-1">
            {recommendedActions.map((act) => (
              <button
                key={act.title}
                type="button"
                onClick={() => setPage(act.page)}
                className="w-full py-3.5 first:pt-0 text-left flex items-start justify-between gap-3 hover:opacity-80 transition-opacity cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {act.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {act.desc}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-brand shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Activity
            </h2>
            <img
              src={APP_IMAGES.defaultAvatar}
              alt="Profile"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover"
            />
          </div>
          <div className="space-y-4">
            {activities.slice(0, 5).map((item) => (
              <div
                key={item.id}
                onClick={() => setPage(item.page)}
                className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0 cursor-pointer hover:opacity-80"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {item.detail}
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    {item.timestamp}
                  </p>
                </div>
                {item.score !== undefined && (
                  <span className="font-mono text-xs font-semibold tabular-nums text-brand shrink-0">
                    {item.score}%
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Access Feature Cards */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
          Quick Access Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {quickTools.map((tool) => (
            <Card
              key={tool.id}
              padding="p-4"
              onClick={() => setPage(tool.id)}
              className="flex items-start gap-3 hover:border-brand"
            >
              <div className="w-9 h-9 rounded-lg bg-brand-soft text-brand flex items-center justify-center shrink-0">
                {tool.icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {tool.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {tool.desc}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
