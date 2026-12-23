import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-helium";

const app = express();
app.use(express.json({ limit: "4mb" }));

// Shared Gemini client initialized strictly server-side
function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    const err = new Error(
      "GEMINI_API_KEY is not configured. Please set it in Settings > Secrets."
    );
    (err as Error & { status?: number }).status = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

function clampArray(val: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .slice(0, maxItems)
    .map((item) => (typeof item === "string" ? item.trim().slice(0, maxLen) : ""))
    .filter(Boolean);
}

async function runStructuredJson<T>(
  systemInstruction: string,
  prompt: string,
  schema: Record<string, unknown>,
  thinkingLevel: "minimal" | "low" | "medium" | "high" = "low"
): Promise<T> {
  const ai = getAiClient();

  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        generation_config: { thinking_level: thinkingLevel },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema,
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        throw new Error("The AI model returned an empty response. Please try again.");
      }

      const cleaned = raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      return JSON.parse(cleaned) as T;
    } catch (err: unknown) {
      lastErr = err;
      const status = (err as { status?: number })?.status;
      if (status === 429 && attempt === 0) {
        await new Promise((r) => setTimeout(r, 1200));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

function handleApiError(res: Response, err: unknown) {
  const anyErr = err as { status?: number; message?: string; code?: string };
  const rawMsg = typeof anyErr?.message === "string" ? anyErr.message : "Unexpected AI error";
  const status = typeof anyErr?.status === "number" ? anyErr.status : 500;

  if (status === 503 || rawMsg.includes("GEMINI_API_KEY is not configured")) {
    res.status(503).json({
      error:
        "Gemini API key is not configured yet. Please check Settings > Secrets to enable AI features.",
    });
    return;
  }

  if (status === 429 || rawMsg.includes("RESOURCE_EXHAUSTED") || rawMsg.includes("quota")) {
    res.status(429).json({
      error:
        "AI rate limit or quota reached. Please wait a moment and try again, or verify your key in Settings > Secrets.",
    });
    return;
  }

  if (status === 403 || rawMsg.includes("PERMISSION_DENIED") || rawMsg.includes("API_KEY_INVALID")) {
    res.status(403).json({
      error:
        "The configured Gemini API key could not be authorized. Please verify it in Settings > Secrets.",
    });
    return;
  }

  if (err instanceof SyntaxError) {
    res.status(502).json({
      error: "The AI response could not be parsed cleanly. Please try again.",
    });
    return;
  }

  res.status(status >= 400 && status < 600 ? status : 500).json({
    error: "AI processing failed temporarily. Your input is preserved — please try again.",
  });
}

// Health check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// 1. AI CV Analyzer
app.post("/api/ai/analyze-cv", async (req: Request, res: Response) => {
  try {
    const cvText = clampString(req.body?.cvText, 28000);
    const firstJobMode = Boolean(req.body?.firstJobMode);
    const targetRole = clampString(req.body?.targetRole, 120);

    if (cvText.length < 40) {
      res.status(400).json({ error: "Please provide more CV text (at least 40 characters) to analyze." });
      return;
    }

    const systemInstruction = `You are CareerMate AI, an encouraging, strict, honest career advisor helping university students and fresh graduates in Pakistan review their CVs.
CRITICAL HONESTY RULES:
- Analyze ONLY what is actually written in the provided CV.
- NEVER invent experience, qualifications, companies, dates, achievements, skills, certifications, or metrics.
- When suggesting improved bullet points or an improved professional summary, rewrite ONLY facts present in the CV. Use bracketed placeholders like [add metric if known] ONLY if helpful, never fabricate numbers.
- If First Job Mode is enabled, evaluate fairly for a student or fresh graduate without formal employment: prioritize education, coursework, academic projects, technical skills, volunteering, and university activities.
- Keep feedback practical, actionable, encouraging, and tailored to graduate hiring norms in Pakistan and international remote roles.`;

    const prompt = `Analyze the following CV carefully.
First Job Mode: ${firstJobMode ? "ENABLED (student/fresh graduate with little or no formal experience)" : "DISABLED"}
Target Role (optional): ${targetRole || "Not specified"}

CV TEXT:
"""
${cvText}
"""`;

    const schema = {
      type: "object",
      properties: {
        overallScore: { type: "number", description: "Overall CV score from 0 to 100" },
        summaryNote: { type: "string", description: "1-2 sentence honest summary of CV quality" },
        scoreBreakdown: {
          type: "array",
          items: {
            type: "object",
            properties: {
              category: { type: "string" },
              score: { type: "number" },
              note: { type: "string" },
            },
            required: ["category", "score", "note"],
          },
        },
        detectedSections: {
          type: "object",
          properties: {
            personalInfo: { type: "boolean" },
            professionalSummary: { type: "boolean" },
            education: { type: "boolean" },
            technicalSkills: { type: "boolean" },
            softSkills: { type: "boolean" },
            projects: { type: "boolean" },
            workExperience: { type: "boolean" },
            certifications: { type: "boolean" },
            achievements: { type: "boolean" },
          },
          required: [
            "personalInfo",
            "professionalSummary",
            "education",
            "technicalSkills",
            "softSkills",
            "projects",
            "workExperience",
            "certifications",
            "achievements",
          ],
        },
        extractedSkills: { type: "array", items: { type: "string" } },
        strengths: { type: "array", items: { type: "string" } },
        weaknesses: { type: "array", items: { type: "string" } },
        missingSections: { type: "array", items: { type: "string" } },
        formattingRecommendations: { type: "array", items: { type: "string" } },
        atsSuggestions: { type: "array", items: { type: "string" } },
        grammarRecommendations: { type: "array", items: { type: "string" } },
        improvedSummary: { type: "string" },
        improvedBullets: {
          type: "array",
          items: {
            type: "object",
            properties: {
              original: { type: "string" },
              improved: { type: "string" },
              reason: { type: "string" },
            },
            required: ["original", "improved", "reason"],
          },
        },
      },
      required: [
        "overallScore",
        "summaryNote",
        "scoreBreakdown",
        "detectedSections",
        "extractedSkills",
        "strengths",
        "weaknesses",
        "missingSections",
        "formattingRecommendations",
        "atsSuggestions",
        "grammarRecommendations",
        "improvedSummary",
        "improvedBullets",
      ],
    };

    const result = await runStructuredJson(systemInstruction, prompt, schema, "low");
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

// 2. Job Compatibility Analyzer
app.post("/api/ai/job-match", async (req: Request, res: Response) => {
  try {
    const cvText = clampString(req.body?.cvText, 24000);
    const jobTitle = clampString(req.body?.jobTitle, 140);
    const jobDescription = clampString(req.body?.jobDescription, 18000);
    const firstJobMode = Boolean(req.body?.firstJobMode);

    if (cvText.length < 40 || jobDescription.length < 30 || !jobTitle) {
      res.status(400).json({
        error: "Please supply your CV text, target job title, and job description.",
      });
      return;
    }

    const systemInstruction = `You are CareerMate AI, comparing a candidate's CV strictly against a supplied job description.
CRITICAL RULES:
- Rely ONLY on the provided CV text and the provided job description.
- NEVER invent real-time job listings, salary data, or candidate credentials.
- Explain clearly how the compatibility score was calculated from skills, education, experience, and requirements.
- Remind the user that this score is an estimate and does not guarantee selection or hiring.
- If First Job Mode is on, give fair credit for academic projects and coursework toward practical skill alignment while remaining honest about formal experience gaps.`;

    const prompt = `Compare this candidate's CV against the target role.
Target Job Title: ${jobTitle}
First Job Mode: ${firstJobMode ? "ENABLED" : "DISABLED"}

CANDIDATE CV:
"""
${cvText}
"""

JOB DESCRIPTION:
"""
${jobDescription}
"""`;

    const schema = {
      type: "object",
      properties: {
        overallScore: { type: "number" },
        skillsMatchPercent: { type: "number" },
        requirementCoveragePercent: { type: "number" },
        educationAlignmentPercent: { type: "number" },
        experienceAlignmentPercent: { type: "number" },
        scoreExplanation: { type: "string" },
        matchingSkills: { type: "array", items: { type: "string" } },
        missingSkills: { type: "array", items: { type: "string" } },
        partialSkills: { type: "array", items: { type: "string" } },
        educationAlignment: { type: "string" },
        experienceAlignment: { type: "string" },
        technicalRequirements: {
          type: "array",
          items: {
            type: "object",
            properties: {
              requirement: { type: "string" },
              status: { type: "string", enum: ["Met", "Partial", "Missing"] },
              evidence: { type: "string" },
            },
            required: ["requirement", "status", "evidence"],
          },
        },
        preferredRequirements: {
          type: "array",
          items: {
            type: "object",
            properties: {
              requirement: { type: "string" },
              status: { type: "string", enum: ["Met", "Partial", "Missing"] },
            },
            required: ["requirement", "status"],
          },
        },
        unmetEssential: { type: "array", items: { type: "string" } },
        cvImprovements: { type: "array", items: { type: "string" } },
        applicationTips: { type: "array", items: { type: "string" } },
      },
      required: [
        "overallScore",
        "skillsMatchPercent",
        "requirementCoveragePercent",
        "educationAlignmentPercent",
        "experienceAlignmentPercent",
        "scoreExplanation",
        "matchingSkills",
        "missingSkills",
        "partialSkills",
        "educationAlignment",
        "experienceAlignment",
        "technicalRequirements",
        "preferredRequirements",
        "unmetEssential",
        "cvImprovements",
        "applicationTips",
      ],
    };

    const result = await runStructuredJson(systemInstruction, prompt, schema, "low");
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

// 3. Skill Gap Detector
app.post("/api/ai/skill-gap", async (req: Request, res: Response) => {
  try {
    const targetRole = clampString(req.body?.targetRole, 140);
    const existingSkills = clampString(req.body?.existingSkills, 2500);
    const educationLevel = clampString(req.body?.educationLevel, 120);
    const experienceLevel = clampString(req.body?.experienceLevel, 120);
    const cvText = clampString(req.body?.cvText, 12000);

    if (!targetRole) {
      res.status(400).json({ error: "Please enter a target career role." });
      return;
    }

    const systemInstruction = `You are CareerMate AI, creating a realistic, structured skill gap assessment and development plan for a student or fresh graduate in Pakistan.
Be honest, structured, and encouraging. Suggest free or accessible reputable learning resource types (official docs, open courses, YouTube topics, practice platforms — do not invent fake URLs). Provide concrete portfolio project ideas relevant to the target role.`;

    const prompt = `Identify skill gaps and build a practical development plan:
Target Career Role: ${targetRole}
Education Level: ${educationLevel || "Not specified"}
Experience Level: ${experienceLevel || "Fresh Graduate"}
Self-Reported Existing Skills: ${existingSkills || "None listed"}
${cvText ? `Optional CV Context:\n"""\n${cvText}\n"""` : ""}`;

    const schema = {
      type: "object",
      properties: {
        roleOverview: { type: "string" },
        currentReadinessPercent: { type: "number" },
        existingSkills: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              category: { type: "string" },
              strength: { type: "string" },
            },
            required: ["name", "category", "strength"],
          },
        },
        partialSkills: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              category: { type: "string" },
              gapNote: { type: "string" },
              priority: { type: "string", enum: ["High", "Medium", "Low"] },
            },
            required: ["name", "category", "gapNote", "priority"],
          },
        },
        missingSkills: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              category: { type: "string" },
              priority: { type: "string", enum: ["High", "Medium", "Low"] },
              whyItMatters: { type: "string" },
              learningResources: { type: "array", items: { type: "string" } },
              practicalExercise: { type: "string" },
              estimatedHours: { type: "number" },
            },
            required: [
              "name",
              "category",
              "priority",
              "whyItMatters",
              "learningResources",
              "practicalExercise",
              "estimatedHours",
            ],
          },
        },
        portfolioProjects: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              description: { type: "string" },
              skillsCovered: { type: "array", items: { type: "string" } },
              difficulty: { type: "string" },
            },
            required: ["title", "description", "skillsCovered", "difficulty"],
          },
        },
        developmentPlanSummary: { type: "array", items: { type: "string" } },
      },
      required: [
        "roleOverview",
        "currentReadinessPercent",
        "existingSkills",
        "partialSkills",
        "missingSkills",
        "portfolioProjects",
        "developmentPlanSummary",
      ],
    };

    const result = await runStructuredJson(systemInstruction, prompt, schema, "low");
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

// 4. AI Interview Simulator — Question
app.post("/api/ai/interview-question", async (req: Request, res: Response) => {
  try {
    const targetRole = clampString(req.body?.targetRole, 120);
    const difficulty = clampString(req.body?.difficulty, 40) || "Beginner";
    const interviewType = clampString(req.body?.interviewType, 40) || "Mixed";
    const questionNumber = Number(req.body?.questionNumber) || 1;
    const totalQuestions = Number(req.body?.totalQuestions) || 5;
    const previousQuestions = clampArray(req.body?.previousQuestions, 10, 400);

    if (!targetRole) {
      res.status(400).json({ error: "Please specify a target job role." });
      return;
    }

    const systemInstruction = `You are a friendly, realistic hiring interviewer for university graduates and early-career professionals in Pakistan. Ask ONE clear, well-focused interview question at a time matching the role, difficulty, and interview type. Never repeat a previous question.`;

    const prompt = `Generate interview question #${questionNumber} of ${totalQuestions}.
Target Role: ${targetRole}
Difficulty: ${difficulty}
Interview Type: ${interviewType}
Previous questions already asked: ${previousQuestions.length ? previousQuestions.join(" | ") : "None yet"}`;

    const schema = {
      type: "object",
      properties: {
        question: { type: "string" },
        focusArea: { type: "string" },
        category: { type: "string", enum: ["Technical", "Behavioral", "Situational", "Problem Solving"] },
        tip: { type: "string" },
      },
      required: ["question", "focusArea", "category", "tip"],
    };

    const result = await runStructuredJson(systemInstruction, prompt, schema, "minimal");
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

// 4b. AI Interview Simulator — Evaluate Answer
app.post("/api/ai/interview-evaluate", async (req: Request, res: Response) => {
  try {
    const targetRole = clampString(req.body?.targetRole, 120);
    const difficulty = clampString(req.body?.difficulty, 40);
    const interviewType = clampString(req.body?.interviewType, 40);
    const question = clampString(req.body?.question, 1000);
    const answer = clampString(req.body?.answer, 5000);

    if (!question || answer.length < 5) {
      res.status(400).json({ error: "Please enter a response before submitting for evaluation." });
      return;
    }

    const systemInstruction = `You are a supportive, honest interview coach evaluating a candidate's response. Score fairly out of 100 on each criterion. Give actionable constructive feedback and a strong model improved answer appropriate for the candidate's difficulty level.`;

    const prompt = `Evaluate this interview answer.
Target Role: ${targetRole}
Difficulty: ${difficulty}
Interview Type: ${interviewType}
Question: ${question}
Candidate Answer: ${answer}`;

    const schema = {
      type: "object",
      properties: {
        scores: {
          type: "object",
          properties: {
            relevance: { type: "number" },
            clarity: { type: "number" },
            technicalAccuracy: { type: "number" },
            completeness: { type: "number" },
            communication: { type: "number" },
            overall: { type: "number" },
          },
          required: ["relevance", "clarity", "technicalAccuracy", "completeness", "communication", "overall"],
        },
        strengths: { type: "array", items: { type: "string" } },
        weaknesses: { type: "array", items: { type: "string" } },
        feedback: { type: "string" },
        suggestedAnswer: { type: "string" },
      },
      required: ["scores", "strengths", "weaknesses", "feedback", "suggestedAnswer"],
    };

    const result = await runStructuredJson(systemInstruction, prompt, schema, "low");
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

// 4c. AI Interview Simulator — Final Report
app.post("/api/ai/interview-report", async (req: Request, res: Response) => {
  try {
    const targetRole = clampString(req.body?.targetRole, 120);
    const difficulty = clampString(req.body?.difficulty, 40);
    const interviewType = clampString(req.body?.interviewType, 40);
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(0, 10) : [];

    if (history.length === 0) {
      res.status(400).json({ error: "No interview responses available to summarize." });
      return;
    }

    const transcript = history
      .map(
        (h: { question?: string; answer?: string; evaluation?: { scores?: { overall?: number } } }, i: number) =>
          `Q${i + 1}: ${clampString(h?.question, 500)}\nAnswer: ${clampString(h?.answer, 1200)}\nScore: ${h?.evaluation?.scores?.overall ?? "N/A"}`
      )
      .join("\n\n");

    const systemInstruction = `You are CareerMate AI creating an end-of-interview coaching report for a graduate candidate. Be encouraging, specific, and honest based strictly on the provided transcript.`;

    const prompt = `Summarize this mock interview session:
Role: ${targetRole}
Difficulty: ${difficulty}
Type: ${interviewType}

Transcript:
${transcript}`;

    const schema = {
      type: "object",
      properties: {
        overallScore: { type: "number" },
        readinessLevel: { type: "string" },
        summary: { type: "string" },
        topStrengths: { type: "array", items: { type: "string" } },
        areasToImprove: { type: "array", items: { type: "string" } },
        recommendedNextSteps: { type: "array", items: { type: "string" } },
      },
      required: [
        "overallScore",
        "readinessLevel",
        "summary",
        "topStrengths",
        "areasToImprove",
        "recommendedNextSteps",
      ],
    };

    const result = await runStructuredJson(systemInstruction, prompt, schema, "low");
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

// 5. Project-to-Experience Converter
app.post("/api/ai/project-convert", async (req: Request, res: Response) => {
  try {
    const name = clampString(req.body?.name, 160);
    const description = clampString(req.body?.description, 2500);
    const technologies = clampString(req.body?.technologies, 600);
    const responsibilities = clampString(req.body?.responsibilities, 2000);
    const contributions = clampString(req.body?.contributions, 2000);
    const achievements = clampString(req.body?.achievements, 1500);

    if (!name || description.length < 20) {
      res.status(400).json({ error: "Please provide a project name and short description." });
      return;
    }

    const systemInstruction = `You are CareerMate AI, helping university students convert academic and personal projects into professional CV experience entries.
CRITICAL INTEGRITY RULE:
- NEVER fabricate responsibilities, technologies, user counts, percentages, awards, or outcomes.
- Use ONLY what the student supplied. Polish verbs, structure, and clarity without exaggerating or inventing metrics.`;

    const prompt = `Transform this project into polished CV-ready content using strictly the supplied facts:
Project Name: ${name}
Description: ${description}
Technologies Used: ${technologies || "Not specified"}
Actual Responsibilities: ${responsibilities || "Not specified"}
Actual Contributions: ${contributions || "Not specified"}
Real Achievements / Outcomes: ${achievements || "None provided"}`;

    const schema = {
      type: "object",
      properties: {
        cvBullets: { type: "array", items: { type: "string" } },
        shortDescription: { type: "string" },
        detailedDescription: { type: "string" },
        skillsDemonstrated: { type: "array", items: { type: "string" } },
        interviewExplanation: { type: "string" },
      },
      required: [
        "cvBullets",
        "shortDescription",
        "detailedDescription",
        "skillsDemonstrated",
        "interviewExplanation",
      ],
    };

    const result = await runStructuredJson(systemInstruction, prompt, schema, "low");
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

// 6. Personalized Career Roadmap
app.post("/api/ai/career-roadmap", async (req: Request, res: Response) => {
  try {
    const educationLevel = clampString(req.body?.educationLevel, 140);
    const targetRole = clampString(req.body?.targetRole, 140);
    const currentSkills = clampString(req.body?.currentSkills, 2000);
    const experienceLevel = clampString(req.body?.experienceLevel, 120);
    const weeklyHours = Math.max(2, Math.min(50, Number(req.body?.weeklyHours) || 10));
    const interests = clampString(req.body?.interests, 1000);

    if (!targetRole) {
      res.status(400).json({ error: "Please enter your target job role." });
      return;
    }

    const systemInstruction = `You are CareerMate AI creating a structured, realistic week-by-week career readiness roadmap for a student or fresh graduate in Pakistan. Adapt pacing to the stated weekly learning hours. Create 6 focused weekly milestones with actionable tasks, practical projects, and clear learning activities. Never invent fake URLs.`;

    const prompt = `Build a personalized 6-week career roadmap:
Education Level: ${educationLevel || "BS Computer Science / Final Year"}
Target Job Role: ${targetRole}
Current Skills: ${currentSkills || "Beginner fundamentals"}
Experience Level: ${experienceLevel || "Student / Fresh Graduate"}
Available Learning Time: ${weeklyHours} hours/week
Career Interests: ${interests || "Not specified"}`;

    const schema = {
      type: "object",
      properties: {
        summary: { type: "string" },
        estimatedWeeks: { type: "number" },
        milestones: {
          type: "array",
          items: {
            type: "object",
            properties: {
              week: { type: "number" },
              title: { type: "string" },
              description: { type: "string" },
              skills: { type: "array", items: { type: "string" } },
              projectIdea: { type: "string" },
              learningActivities: { type: "array", items: { type: "string" } },
              tasks: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: [
              "week",
              "title",
              "description",
              "skills",
              "projectIdea",
              "learningActivities",
              "tasks",
            ],
          },
        },
        portfolioAdvice: { type: "array", items: { type: "string" } },
        careerPrepTasks: { type: "array", items: { type: "string" } },
      },
      required: ["summary", "estimatedWeeks", "milestones", "portfolioAdvice", "careerPrepTasks"],
    };

    const result = await runStructuredJson(systemInstruction, prompt, schema, "low");
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

// 7. AI CV Builder Content Enhancement
app.post("/api/ai/cv-enhance", async (req: Request, res: Response) => {
  try {
    const sectionType = clampString(req.body?.sectionType, 60);
    const content = clampString(req.body?.content, 8000);
    const context = clampString(req.body?.context, 2000);
    const firstJobMode = Boolean(req.body?.firstJobMode);

    if (!sectionType || content.length < 5) {
      res.status(400).json({ error: "Please provide content to enhance." });
      return;
    }

    const systemInstruction = `You are CareerMate AI improving one section of a candidate's CV.
STRICT NO-FABRICATION RULES:
- Improve grammar, clarity, conciseness, and professional phrasing using ONLY facts present in the input.
- Do NOT invent metrics, percentages, job titles, companies, skills, tools, or degrees.
- If the section is "bullets" or "project", return concise bullet strings separated by newlines in "enhanced".
- If First Job Mode is enabled, frame student/project strengths confidently without pretending academic work was paid corporate employment.`;

    const prompt = `Enhance this CV section (${sectionType}).
First Job Mode: ${firstJobMode ? "ENABLED" : "DISABLED"}
Additional Context (target role, strengths): ${context || "None"}

ORIGINAL CONTENT:
"""
${content}
"""`;

    const schema = {
      type: "object",
      properties: {
        enhanced: { type: "string" },
        explanation: { type: "string" },
        tips: { type: "array", items: { type: "string" } },
      },
      required: ["enhanced", "explanation", "tips"],
    };

    const result = await runStructuredJson(systemInstruction, prompt, schema, "minimal");
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerMate AI server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
