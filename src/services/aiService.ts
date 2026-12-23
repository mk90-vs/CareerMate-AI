import {
  CareerRoadmapResult,
  CvAnalysisResult,
  InterviewEvaluation,
  InterviewQuestion,
  InterviewReport,
  InterviewTurn,
  JobMatchResult,
  ProjectConversionResult,
  SkillGapResult,
} from "../types";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new Error("Received an unreadable response from the server. Please try again.");
  }

  if (!res.ok) {
    const msg =
      (data as { error?: string })?.error ||
      `Request failed (${res.status}). Please try again.`;
    throw new Error(msg);
  }

  return data as T;
}

export async function analyzeCvApi(payload: {
  cvText: string;
  firstJobMode: boolean;
  targetRole?: string;
}): Promise<CvAnalysisResult> {
  return postJson<CvAnalysisResult>("/api/ai/analyze-cv", payload);
}

export async function matchJobApi(payload: {
  cvText: string;
  jobTitle: string;
  jobDescription: string;
  firstJobMode: boolean;
}): Promise<JobMatchResult> {
  return postJson<JobMatchResult>("/api/ai/job-match", payload);
}

export async function detectSkillGapApi(payload: {
  targetRole: string;
  existingSkills: string;
  educationLevel: string;
  experienceLevel: string;
  cvText?: string;
}): Promise<SkillGapResult> {
  return postJson<SkillGapResult>("/api/ai/skill-gap", payload);
}

export async function getInterviewQuestionApi(payload: {
  targetRole: string;
  difficulty: string;
  interviewType: string;
  questionNumber: number;
  totalQuestions: number;
  previousQuestions: string[];
}): Promise<InterviewQuestion> {
  return postJson<InterviewQuestion>("/api/ai/interview-question", payload);
}

export async function evaluateInterviewAnswerApi(payload: {
  targetRole: string;
  difficulty: string;
  interviewType: string;
  question: string;
  answer: string;
}): Promise<InterviewEvaluation> {
  return postJson<InterviewEvaluation>("/api/ai/interview-evaluate", payload);
}

export async function generateInterviewReportApi(payload: {
  targetRole: string;
  difficulty: string;
  interviewType: string;
  history: InterviewTurn[];
}): Promise<InterviewReport> {
  return postJson<InterviewReport>("/api/ai/interview-report", payload);
}

export async function convertProjectApi(payload: {
  name: string;
  description: string;
  technologies: string;
  responsibilities: string;
  contributions: string;
  achievements: string;
}): Promise<ProjectConversionResult> {
  return postJson<ProjectConversionResult>("/api/ai/project-convert", payload);
}

export async function generateRoadmapApi(payload: {
  educationLevel: string;
  targetRole: string;
  currentSkills: string;
  experienceLevel: string;
  weeklyHours: number;
  interests: string;
}): Promise<{
  summary: string;
  estimatedWeeks: number;
  milestones: {
    week: number;
    title: string;
    description: string;
    skills: string[];
    projectIdea: string;
    learningActivities: string[];
    tasks: string[];
  }[];
  portfolioAdvice: string[];
  careerPrepTasks: string[];
}> {
  return postJson("/api/ai/career-roadmap", payload);
}

export async function enhanceCvContentApi(payload: {
  sectionType: "summary" | "bullets" | "project" | "skills" | "ordering";
  content: string;
  context?: string;
  firstJobMode: boolean;
}): Promise<{ enhanced: string; explanation: string; tips: string[] }> {
  return postJson("/api/ai/cv-enhance", payload);
}

export function normalizeRoadmapResponse(
  targetRole: string,
  raw: Awaited<ReturnType<typeof generateRoadmapApi>>
): CareerRoadmapResult {
  const stamp = Date.now();
  return {
    summary: raw.summary,
    estimatedWeeks: raw.estimatedWeeks || raw.milestones.length,
    targetRole,
    createdAt: new Date().toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    milestones: (raw.milestones || []).map((m, idx) => ({
      id: `ms-${stamp}-${idx}`,
      week: m.week || idx + 1,
      title: m.title,
      description: m.description,
      skills: m.skills || [],
      projectIdea: m.projectIdea || "",
      learningActivities: m.learningActivities || [],
      tasks: (m.tasks || []).map((label, tIdx) => ({
        id: `t-${stamp}-${idx}-${tIdx}`,
        label,
        completed: false,
      })),
    })),
    portfolioAdvice: raw.portfolioAdvice || [],
    careerPrepTasks: (raw.careerPrepTasks || []).map((label, cIdx) => ({
      id: `cp-${stamp}-${cIdx}`,
      label,
      completed: false,
    })),
  };
}
