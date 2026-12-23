import React, { useMemo, useState } from "react";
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
  CheckSquare,
  Map,
  Square,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { THEME_PRESETS } from "../data/defaults";
import { generateRoadmapApi, normalizeRoadmapResponse } from "../services/aiService";
import {
  AnalysisSkeleton,
  Button,
  Card,
  InputLabel,
  PageHeader,
  ProgressBar,
  inputClassName,
} from "../components/ui/Primitives";

export function CareerRoadmapPage() {
  const {
    preferences,
    cvData,
    roadmap,
    setRoadmap,
    toggleRoadmapTask,
    toggleCareerPrepTask,
    logActivity,
    pushToast,
  } = useApp();

  const [targetRole, setTargetRole] = useState(
    roadmap.targetRole || preferences.targetRole || "Junior Full-Stack Developer"
  );
  const [educationLevel, setEducationLevel] = useState(
    cvData.education[0]?.degree || "BS Computer Science"
  );
  const [currentSkills, setCurrentSkills] = useState(
    cvData.skills.technical.slice(0, 6).join(", ")
  );
  const [experienceLevel, setExperienceLevel] = useState("Final-Year Student");
  const [weeklyHours, setWeeklyHours] = useState(10);
  const [interests, setInterests] = useState("Web applications, product engineering");
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accentHex =
    preferences.customAccent ||
    THEME_PRESETS.find((t) => t.id === preferences.themeId)?.primary ||
    "#7655D9";

  const stats = useMemo(() => {
    const milestoneTasks = roadmap.milestones.flatMap((m) => m.tasks);
    const allTasks = [...milestoneTasks, ...roadmap.careerPrepTasks];
    const completed = allTasks.filter((t) => t.completed).length;
    return {
      completed,
      total: allTasks.length,
      pct: allTasks.length ? Math.round((completed / allTasks.length) * 100) : 0,
      chart: roadmap.milestones.map((m) => {
        const done = m.tasks.filter((t) => t.completed).length;
        return {
          week: `Wk ${m.week}`,
          progress: m.tasks.length ? Math.round((done / m.tasks.length) * 100) : 0,
        };
      }),
    };
  }, [roadmap]);

  const handleGenerate = async () => {
    setError(null);
    if (!targetRole.trim()) {
      setError("Please enter a target role.");
      return;
    }

    setLoading(true);
    try {
      const raw = await generateRoadmapApi({
        educationLevel,
        targetRole: targetRole.trim(),
        currentSkills,
        experienceLevel,
        weeklyHours,
        interests,
      });
      const normalized = normalizeRoadmapResponse(targetRole.trim(), raw);
      setRoadmap(normalized);
      setShowForm(false);
      logActivity({
        title: "Career Roadmap Created",
        detail: `${targetRole.trim()} · ${normalized.milestones.length} weekly milestones`,
        page: "roadmap",
      });
      pushToast({
        type: "success",
        title: "New roadmap generated",
        description: `${normalized.milestones.length} weekly milestones ready.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not generate roadmap.";
      setError(msg);
      pushToast({ type: "error", title: "Roadmap error", description: msg });
    } finally {
      setLoading(false);
    }
  };

  const filteredMilestones = roadmap.milestones.filter((m) => {
    if (filter === "all") return true;
    const allDone = m.tasks.length > 0 && m.tasks.every((t) => t.completed);
    return filter === "completed" ? allDone : !allDone;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personalized Career Roadmap"
        description={`Active plan: ${roadmap.targetRole} · Check off weekly tasks as you progress toward job readiness.`}
        actions={
          <Button
            icon={<Map className="w-4 h-4" />}
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? "Hide Generator" : "Generate New Roadmap"}
          </Button>
        }
      />

      {showForm && (
        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Create Your Custom 6-Week Roadmap
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <InputLabel htmlFor="rm-role" required>
                Target job role
              </InputLabel>
              <input
                id="rm-role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <InputLabel htmlFor="rm-edu">Education level</InputLabel>
              <input
                id="rm-edu"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <InputLabel htmlFor="rm-exp">Experience level</InputLabel>
              <select
                id="rm-exp"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className={inputClassName}
              >
                <option>Undergraduate (1st–3rd Year)</option>
                <option>Final-Year Student</option>
                <option>Fresh Graduate</option>
                <option>Career Switcher / Junior</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <InputLabel htmlFor="rm-skills">Current skills</InputLabel>
              <input
                id="rm-skills"
                value={currentSkills}
                onChange={(e) => setCurrentSkills(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <InputLabel htmlFor="rm-hours">
                Learning time ({weeklyHours} hrs/week)
              </InputLabel>
              <input
                id="rm-hours"
                type="range"
                min={3}
                max={35}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="w-full accent-[var(--brand-primary)] mt-2"
              />
            </div>
            <div className="sm:col-span-3">
              <InputLabel htmlFor="rm-int">Career interests</InputLabel>
              <input
                id="rm-int"
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                className={inputClassName}
                placeholder="e.g. Fintech, cloud APIs, mobile apps, analytics"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button loading={loading} onClick={handleGenerate}>
              Build Roadmap with Gemini
            </Button>
          </div>
        </Card>
      )}

      {loading && <AnalysisSkeleton label="Building your personalized weekly milestones and tasks..." />}

      {/* Summary & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-brand">
              {roadmap.createdAt ? `Generated ${roadmap.createdAt}` : "Sample Starter Roadmap"}
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
              {roadmap.targetRole}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {roadmap.summary}
            </p>
          </div>
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Overall Completion
              </span>
              <span className="font-mono font-bold tabular-nums text-brand">
                {stats.pct}% ({stats.completed}/{stats.total})
              </span>
            </div>
            <ProgressBar value={stats.pct} height="h-2.5" />
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Completion by Week (%)
          </h3>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chart} margin={{ top: 4, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px" }} />
                <Bar dataKey="progress" name="Completed %" fill={accentHex} radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Weekly Learning Milestones
        </h2>
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {(["all", "pending", "completed"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer transition-colors ${
                filter === tab
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Milestones Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredMilestones.map((m) => {
          const doneCount = m.tasks.filter((t) => t.completed).length;
          const pct = m.tasks.length ? Math.round((doneCount / m.tasks.length) * 100) : 0;
          return (
            <Card key={m.id} className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-brand tabular-nums">
                    Week {m.week} · {m.skills.join(" / ")}
                  </p>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-1">
                    {m.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {m.description}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-500 shrink-0">
                  {pct}%
                </span>
              </div>

              <ProgressBar value={pct} height="h-1.5" />

              <div className="space-y-2">
                {m.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleRoadmapTask(m.id, task.id)}
                    className="w-full flex items-start gap-2.5 text-left text-xs cursor-pointer hover:opacity-85"
                  >
                    {task.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <span
                      className={
                        task.completed
                          ? "line-through text-slate-400"
                          : "text-slate-700 dark:text-slate-300"
                      }
                    >
                      {task.label}
                    </span>
                  </button>
                ))}
              </div>

              {m.projectIdea && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-900 dark:text-white">
                    Mini-project:
                  </strong>{" "}
                  {m.projectIdea}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Career Prep & Portfolio Advice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Career Preparation Checklist
          </h3>
          <div className="space-y-2.5">
            {roadmap.careerPrepTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => toggleCareerPrepTask(task.id)}
                className="w-full flex items-start gap-2.5 text-left text-xs cursor-pointer"
              >
                {task.completed ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                )}
                <span
                  className={
                    task.completed
                      ? "line-through text-slate-400"
                      : "text-slate-700 dark:text-slate-300"
                  }
                >
                  {task.label}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Portfolio Recommendations
          </h3>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
            {roadmap.portfolioAdvice.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
