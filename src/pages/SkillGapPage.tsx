import React, { useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Layers,
  Square,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { detectSkillGapApi } from "../services/aiService";
import {
  AnalysisSkeleton,
  Button,
  Card,
  EmptyState,
  InputLabel,
  PageHeader,
  ProgressBar,
  inputClassName,
} from "../components/ui/Primitives";

export function SkillGapPage() {
  const {
    preferences,
    cvData,
    cvTextCache,
    skillGap,
    setSkillGap,
    toggleSkillLearned,
    logActivity,
    pushToast,
  } = useApp();

  const [targetRole, setTargetRole] = useState(
    skillGap?.targetRole || preferences.targetRole || "Junior Full-Stack Developer"
  );
  const [existingSkills, setExistingSkills] = useState(
    [...cvData.skills.technical, ...cvData.skills.tools].join(", ")
  );
  const [educationLevel, setEducationLevel] = useState(
    cvData.education[0]?.degree || "BS Computer Science (Final Year)"
  );
  const [experienceLevel, setExperienceLevel] = useState("Fresh Graduate / Student");
  const [includeCv, setIncludeCv] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setError(null);
    if (!targetRole.trim()) {
      setError("Please specify your target career role.");
      return;
    }

    setLoading(true);
    try {
      const result = await detectSkillGapApi({
        targetRole: targetRole.trim(),
        existingSkills,
        educationLevel,
        experienceLevel,
        cvText: includeCv ? cvTextCache : undefined,
      });
      setSkillGap({ ...result, targetRole: targetRole.trim(), learnedSkillNames: [] });
      logActivity({
        title: "Skill Gap Analyzed",
        detail: `${targetRole.trim()} · ${result.missingSkills.length} priority gaps`,
        page: "skill-gap",
        score: result.currentReadinessPercent,
      });
      pushToast({
        type: "success",
        title: "Skill gap plan created",
        description: `Identified ${result.missingSkills.length} skills to develop.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not generate skill gap plan.";
      setError(msg);
      pushToast({ type: "error", title: "Skill gap failed", description: msg });
    } finally {
      setLoading(false);
    }
  };

  const learnedNames = skillGap?.learnedSkillNames || [];

  const pieData = useMemo(() => {
    if (!skillGap) return [];
    const learned = learnedNames.length;
    const remainingMissing = Math.max(0, skillGap.missingSkills.length - learned);
    return [
      { name: "Existing", value: skillGap.existingSkills.length + learned, color: "#16A34A" },
      { name: "Partial", value: skillGap.partialSkills.length, color: "#F59E0B" },
      { name: "Missing", value: remainingMissing, color: "#DC2626" },
    ].filter((d) => d.value > 0);
  }, [skillGap, learnedNames]);

  const effectiveReadiness = useMemo(() => {
    if (!skillGap) return 0;
    const total = skillGap.missingSkills.length;
    if (!total) return skillGap.currentReadinessPercent;
    return Math.min(
      100,
      Math.round(
        skillGap.currentReadinessPercent +
          (learnedNames.length / total) * (100 - skillGap.currentReadinessPercent)
      )
    );
  }, [skillGap, learnedNames]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill Gap Detector"
        description="See exactly which skills you already have, which need sharpening, and which missing competencies to tackle next with practical exercises and projects."
      />

      <Card className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <InputLabel htmlFor="sg-role" required>
              Target career role
            </InputLabel>
            <input
              id="sg-role"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className={inputClassName}
              placeholder="e.g. Data Analyst, Backend Engineer, UI/UX Designer"
            />
          </div>
          <div>
            <InputLabel htmlFor="sg-edu">Education level</InputLabel>
            <input
              id="sg-edu"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div>
            <InputLabel htmlFor="sg-exp">Experience level</InputLabel>
            <select
              id="sg-exp"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className={inputClassName}
            >
              <option>Undergraduate Student</option>
              <option>Fresh Graduate / Student</option>
              <option>Internship Experience (0–1 yr)</option>
              <option>Junior Professional (1–2 yrs)</option>
            </select>
          </div>
        </div>

        <div>
          <InputLabel htmlFor="sg-skills">Your current skills (comma-separated)</InputLabel>
          <textarea
            id="sg-skills"
            rows={2}
            value={existingSkills}
            onChange={(e) => setExistingSkills(e.target.value)}
            className={inputClassName}
            placeholder="e.g. Python, SQL, Excel, React, Git, Communication"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={includeCv}
              onChange={(e) => setIncludeCv(e.target.checked)}
              disabled={!cvTextCache}
              className="rounded border-slate-300"
            />
            Include uploaded/cached CV text for deeper context
          </label>
          <Button
            loading={loading}
            icon={<Layers className="w-4 h-4" />}
            onClick={handleAnalyze}
          >
            Detect Skill Gaps
          </Button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </Card>

      {loading && <AnalysisSkeleton label="Mapping target role expectations against your current skillset..." />}

      {!loading && !skillGap && (
        <EmptyState
          icon={<Layers className="w-5 h-5" />}
          title="No skill gap analysis yet"
          description="Enter your target career role and current skills above to generate a prioritized learning roadmap and portfolio project ideas."
        />
      )}

      {!loading && skillGap && (
        <div className="space-y-5">
          {/* Overview + Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {skillGap.targetRole}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {skillGap.roleOverview}
                </p>
              </div>
              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Tracked Readiness Progress
                  </span>
                  <span className="font-mono font-bold tabular-nums text-brand">
                    {effectiveReadiness}%
                  </span>
                </div>
                <ProgressBar value={effectiveReadiness} height="h-2.5" />
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {learnedNames.length} of {skillGap.missingSkills.length} missing skills marked learned
                </p>
              </div>
            </Card>

            <Card className="lg:col-span-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                Skill Coverage Breakdown
              </h3>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {pieData.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-5 text-xs text-slate-600 dark:text-slate-400">
                {pieData.map((d) => (
                  <span key={d.name} className="inline-flex items-center gap-1.5 tabular-nums">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: d.color }} />
                    {d.name}: {d.value}
                  </span>
                ))}
              </div>
            </Card>
          </div>

          {/* Missing Skills checklist */}
          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
              Priority Missing Skills (check off as you learn)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Your readiness progress updates immediately as you mark skills completed.
            </p>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {skillGap.missingSkills.map((skill) => {
                const done = learnedNames.includes(skill.name);
                return (
                  <div key={skill.name} className="py-4 flex flex-col sm:flex-row sm:items-start gap-4">
                    <button
                      type="button"
                      onClick={() => toggleSkillLearned(skill.name)}
                      className="flex items-start gap-3 text-left flex-1 cursor-pointer"
                    >
                      <span className="mt-0.5 text-brand shrink-0">
                        {done ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </span>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span
                            className={`font-semibold ${
                              done
                                ? "line-through text-slate-400"
                                : "text-slate-900 dark:text-white"
                            }`}
                          >
                            {skill.name}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {skill.category}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span
                            className={`text-xs font-medium ${
                              skill.priority === "High"
                                ? "text-red-600 dark:text-red-400"
                                : skill.priority === "Medium"
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-slate-500"
                            }`}
                          >
                            {skill.priority} priority
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs font-mono tabular-nums text-slate-500">
                            ~{skill.estimatedHours}h
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {skill.whyItMatters}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <strong className="text-slate-700 dark:text-slate-200">Practice:</strong>{" "}
                          {skill.practicalExercise}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <strong className="text-slate-700 dark:text-slate-200">Resources:</strong>{" "}
                          {skill.learningResources.join(" · ")}
                        </p>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Existing & Partial Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card>
              <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-3">
                Existing Strengths ({skillGap.existingSkills.length})
              </h3>
              <div className="space-y-2.5">
                {skillGap.existingSkills.map((s) => (
                  <div key={s.name} className="flex items-start gap-2 text-xs">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {s.name}
                      </span>{" "}
                      <span className="text-slate-500 dark:text-slate-400">
                        ({s.category}) — {s.strength}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-3">
                Partially Demonstrated ({skillGap.partialSkills.length})
              </h3>
              <div className="space-y-2.5">
                {skillGap.partialSkills.map((s) => (
                  <div key={s.name} className="text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {s.name}
                    </span>{" "}
                    <span className="text-slate-500 dark:text-slate-400">
                      · {s.priority} priority — {s.gapNote}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Portfolio Project Ideas */}
          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
              Recommended Portfolio Projects
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {skillGap.portfolioProjects.map((proj) => (
                <div
                  key={proj.title}
                  className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {proj.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {proj.description}
                  </p>
                  <p className="text-[11px] text-brand font-medium pt-1">
                    {proj.difficulty} · {proj.skillsCovered.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
