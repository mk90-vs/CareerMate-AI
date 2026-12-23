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
  ArrowRight,
  Mic,
  RotateCcw,
  Send,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { THEME_PRESETS } from "../data/defaults";
import {
  evaluateInterviewAnswerApi,
  generateInterviewReportApi,
  getInterviewQuestionApi,
} from "../services/aiService";
import {
  InterviewEvaluation,
  InterviewQuestion,
  InterviewReport,
  InterviewTurn,
} from "../types";
import {
  AnalysisSkeleton,
  Button,
  Card,
  InputLabel,
  PageHeader,
  ProgressBar,
  ScoreRing,
  inputClassName,
} from "../components/ui/Primitives";

export function InterviewSimulatorPage() {
  const {
    preferences,
    interviewReports,
    addInterviewReport,
    logActivity,
    pushToast,
  } = useApp();

  const [targetRole, setTargetRole] = useState(
    preferences.targetRole || "Junior Software Developer"
  );
  const [difficulty, setDifficulty] = useState<"Beginner" | "Intermediate" | "Advanced">("Beginner");
  const [interviewType, setInterviewType] = useState<"Technical" | "Behavioral" | "Mixed">("Mixed");
  const [totalQuestions, setTotalQuestions] = useState(5);

  const [sessionActive, setSessionActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null);
  const [answer, setAnswer] = useState("");
  const [latestEval, setLatestEval] = useState<InterviewEvaluation | null>(null);
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [finalReport, setFinalReport] = useState<InterviewReport | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accentHex =
    preferences.customAccent ||
    THEME_PRESETS.find((t) => t.id === preferences.themeId)?.primary ||
    "#7655D9";

  const fetchNextQuestion = async (existingTurns: InterviewTurn[]) => {
    setLoading(true);
    setError(null);
    setLatestEval(null);
    setAnswer("");
    try {
      const q = await getInterviewQuestionApi({
        targetRole: targetRole.trim(),
        difficulty,
        interviewType,
        questionNumber: existingTurns.length + 1,
        totalQuestions,
        previousQuestions: existingTurns.map((t) => t.question.question),
      });
      setCurrentQuestion(q);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not load interview question.";
      setError(msg);
      pushToast({ type: "error", title: "Question failed", description: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    if (!targetRole.trim()) {
      setError("Please enter a target job role.");
      return;
    }
    setTurns([]);
    setFinalReport(null);
    setSessionActive(true);
    await fetchNextQuestion([]);
  };

  const handleSubmitAnswer = async () => {
    if (!currentQuestion || answer.trim().length < 5) {
      setError("Please write a short answer before submitting.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const evaluation = await evaluateInterviewAnswerApi({
        targetRole,
        difficulty,
        interviewType,
        question: currentQuestion.question,
        answer: answer.trim(),
      });
      setLatestEval(evaluation);
      setTurns((prev) => [
        ...prev,
        { question: currentQuestion, answer: answer.trim(), evaluation },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not evaluate your answer.";
      setError(msg);
      pushToast({ type: "error", title: "Evaluation failed", description: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleFinishSession = async () => {
    if (turns.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const report = await generateInterviewReportApi({
        targetRole,
        difficulty,
        interviewType,
        history: turns,
      });
      const enriched: InterviewReport = {
        ...report,
        targetRole,
        completedAt: new Date().toLocaleDateString("en-PK", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      };
      setFinalReport(enriched);
      setSessionActive(false);
      setCurrentQuestion(null);
      addInterviewReport(enriched);
      logActivity({
        title: "Mock Interview Completed",
        detail: `${targetRole} · ${difficulty} · ${enriched.overallScore}/100`,
        page: "interview",
        score: enriched.overallScore,
      });
      pushToast({
        type: "success",
        title: "Interview report generated",
        description: `Overall score: ${enriched.overallScore}/100`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not generate final report.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSessionActive(false);
    setCurrentQuestion(null);
    setLatestEval(null);
    setAnswer("");
    setTurns([]);
    setFinalReport(null);
    setError(null);
  };

  const progressChart = turns.map((t, i) => ({
    q: `Q${i + 1}`,
    score: t.evaluation.scores.overall,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Interview Simulator"
        description="Practice realistic graduate interviews one question at a time with instant criterion scoring, constructive coaching, and a downloadable performance summary."
        actions={
          (sessionActive || finalReport) && (
            <Button
              variant="outline"
              icon={<RotateCcw className="w-4 h-4" />}
              onClick={handleReset}
            >
              New Session
            </Button>
          )
        }
      />

      {/* Setup panel */}
      {!sessionActive && !finalReport && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 space-y-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Configure Your Mock Interview
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <InputLabel htmlFor="int-role" required>
                  Target job role
                </InputLabel>
                <input
                  id="int-role"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className={inputClassName}
                  placeholder="e.g. Frontend Developer, Business Analyst, QA Engineer"
                />
              </div>
              <div>
                <InputLabel htmlFor="int-diff">Difficulty level</InputLabel>
                <select
                  id="int-diff"
                  value={difficulty}
                  onChange={(e) =>
                    setDifficulty(e.target.value as typeof difficulty)
                  }
                  className={inputClassName}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
              <div>
                <InputLabel htmlFor="int-type">Interview type</InputLabel>
                <select
                  id="int-type"
                  value={interviewType}
                  onChange={(e) =>
                    setInterviewType(e.target.value as typeof interviewType)
                  }
                  className={inputClassName}
                >
                  <option>Technical</option>
                  <option>Behavioral</option>
                  <option>Mixed</option>
                </select>
              </div>
              <div>
                <InputLabel htmlFor="int-count">Number of questions</InputLabel>
                <select
                  id="int-count"
                  value={totalQuestions}
                  onChange={(e) => setTotalQuestions(Number(e.target.value))}
                  className={inputClassName}
                >
                  <option value={3}>3 questions (Quick)</option>
                  <option value={5}>5 questions (Standard)</option>
                  <option value={7}>7 questions (In-depth)</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button
              size="lg"
              loading={loading}
              icon={<Mic className="w-4 h-4" />}
              onClick={handleStart}
            >
              Start Interview Session
            </Button>
          </Card>

          <Card className="lg:col-span-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Past Session Reports
            </h2>
            {interviewReports.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Completed mock interviews will appear here with scores and key
                takeaways.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {interviewReports.map((r, i) => (
                  <div
                    key={`${r.completedAt}-${i}`}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {r.targetRole}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {r.readinessLevel} · {r.completedAt}
                      </p>
                    </div>
                    <span className="font-mono font-bold tabular-nums text-sm text-brand shrink-0">
                      {r.overallScore}/100
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Active session */}
      {sessionActive && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 space-y-5">
            {loading && !currentQuestion && (
              <AnalysisSkeleton label="Preparing your interview question..." />
            )}

            {currentQuestion && (
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Question{" "}
                    <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                      {Math.min(turns.length + (latestEval ? 0 : 1), totalQuestions)}
                    </strong>{" "}
                    of {totalQuestions} · {currentQuestion.category} ·{" "}
                    {currentQuestion.focusArea}
                  </span>
                  <span>
                    {difficulty} · {interviewType}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white leading-snug">
                  {currentQuestion.question}
                </h2>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tip: {currentQuestion.tip}
                </p>

                {!latestEval ? (
                  <div className="space-y-3 pt-2">
                    <textarea
                      rows={6}
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Write your response clearly as you would speak it in an interview..."
                      className={inputClassName}
                    />
                    {error && (
                      <p className="text-xs text-red-600 dark:text-red-400">
                        {error}
                      </p>
                    )}
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {answer.split(/\s+/).filter(Boolean).length} words
                      </span>
                      <div className="flex items-center gap-2">
                        {turns.length > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleFinishSession}
                          >
                            End &amp; View Report
                          </Button>
                        )}
                        <Button
                          loading={loading}
                          icon={<Send className="w-4 h-4" />}
                          onClick={handleSubmitAnswer}
                        >
                          Submit Answer
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-brand">
                          Answer Evaluation
                        </p>
                        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                          {latestEval.feedback}
                        </p>
                      </div>
                      <ScoreRing
                        score={latestEval.scores.overall}
                        label="Overall"
                        size={96}
                        stroke={8}
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {[
                        { label: "Relevance", val: latestEval.scores.relevance },
                        { label: "Clarity", val: latestEval.scores.clarity },
                        { label: "Accuracy", val: latestEval.scores.technicalAccuracy },
                        { label: "Complete", val: latestEval.scores.completeness },
                        { label: "Comm.", val: latestEval.scores.communication },
                      ].map((m) => (
                        <div key={m.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500 dark:text-slate-400">
                              {m.label}
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                              {m.val}
                            </span>
                          </div>
                          <ProgressBar value={m.val} color={accentHex} height="h-1.5" />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1.5">
                          Strengths
                        </p>
                        <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                          {latestEval.strengths.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-amber-700 dark:text-amber-400 mb-1.5">
                          To Improve
                        </p>
                        <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                          {latestEval.weaknesses.map((w) => (
                            <li key={w}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white mb-1">
                        Suggested Stronger Answer
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {latestEval.suggestedAnswer}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      {turns.length < totalQuestions ? (
                        <Button
                          loading={loading}
                          icon={<ArrowRight className="w-4 h-4" />}
                          onClick={() => fetchNextQuestion(turns)}
                        >
                          Next Question
                        </Button>
                      ) : (
                        <Button
                          loading={loading}
                          onClick={handleFinishSession}
                        >
                          Generate Final Report
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Session Tracker */}
          <div className="lg:col-span-4 space-y-4">
            <Card>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                Session Performance
              </h3>
              {progressChart.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Scores will chart here as you answer each question.
                </p>
              ) : (
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={progressChart} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                      <XAxis dataKey="q" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px" }} />
                      <Bar dataKey="score" name="Score" fill={accentHex} radius={[5, 5, 0, 0]} barSize={26} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                {turns.map((t, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400 truncate pr-2">
                      Q{i + 1}: {t.question.focusArea}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {t.evaluation.scores.overall}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Final report */}
      {finalReport && (
        <div className="space-y-5">
          <Card className="flex flex-col md:flex-row items-center gap-6">
            <ScoreRing score={finalReport.overallScore} label="Final Score" size={140} stroke={11} />
            <div className="flex-1 text-center md:text-left">
              <p className="text-xs font-medium text-brand">
                {finalReport.readinessLevel} · {finalReport.targetRole}
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                Mock Interview Report
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {finalReport.summary}
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Card>
              <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                Top Strengths
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {finalReport.topStrengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-2">
                Areas to Improve
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {finalReport.areasToImprove.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                Recommended Next Steps
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {finalReport.recommendedNextSteps.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
