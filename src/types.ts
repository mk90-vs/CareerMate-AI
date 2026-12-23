export type NavPage =
  | "landing"
  | "dashboard"
  | "cv-analyzer"
  | "job-matcher"
  | "skill-gap"
  | "interview"
  | "project-converter"
  | "roadmap"
  | "cv-builder"
  | "settings";

export type ThemeId =
  | "purple-dream"
  | "ocean-blue"
  | "emerald-green"
  | "sunset-orange"
  | "rose-pink"
  | "midnight-dark";

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  primary: string;
  secondary: string;
  soft: string;
  navy: string;
  defaultDark?: boolean;
}

export interface UserPreferences {
  themeId: ThemeId;
  darkMode: boolean;
  customAccent: string | null;
  firstJobMode: boolean;
  displayName: string;
  university: string;
  targetRole: string;
  city: string;
  saveLocalProgress: boolean;
}

export interface ActivityEntry {
  id: string;
  title: string;
  detail: string;
  page: NavPage;
  timestamp: string;
  score?: number;
}

/* Feature 1: CV Analyzer */
export interface CvScoreCategory {
  category: string;
  score: number;
  note: string;
}

export interface CvAnalysisResult {
  overallScore: number;
  summaryNote: string;
  scoreBreakdown: CvScoreCategory[];
  detectedSections: {
    personalInfo: boolean;
    professionalSummary: boolean;
    education: boolean;
    technicalSkills: boolean;
    softSkills: boolean;
    projects: boolean;
    workExperience: boolean;
    certifications: boolean;
    achievements: boolean;
  };
  extractedSkills: string[];
  strengths: string[];
  weaknesses: string[];
  missingSections: string[];
  formattingRecommendations: string[];
  atsSuggestions: string[];
  grammarRecommendations: string[];
  improvedSummary: string;
  improvedBullets: {
    original: string;
    improved: string;
    reason: string;
  }[];
  analyzedAt?: string;
  fileName?: string;
}

/* Feature 2: Job Matcher */
export interface JobMatchResult {
  overallScore: number;
  skillsMatchPercent: number;
  requirementCoveragePercent: number;
  educationAlignmentPercent: number;
  experienceAlignmentPercent: number;
  scoreExplanation: string;
  matchingSkills: string[];
  missingSkills: string[];
  partialSkills: string[];
  educationAlignment: string;
  experienceAlignment: string;
  technicalRequirements: {
    requirement: string;
    status: "Met" | "Partial" | "Missing";
    evidence: string;
  }[];
  preferredRequirements: {
    requirement: string;
    status: "Met" | "Partial" | "Missing";
  }[];
  unmetEssential: string[];
  cvImprovements: string[];
  applicationTips: string[];
  jobTitle?: string;
  analyzedAt?: string;
}

/* Feature 3: Skill Gap */
export interface SkillGapResult {
  roleOverview: string;
  currentReadinessPercent: number;
  existingSkills: { name: string; category: string; strength: string }[];
  partialSkills: {
    name: string;
    category: string;
    gapNote: string;
    priority: "High" | "Medium" | "Low";
  }[];
  missingSkills: {
    name: string;
    category: string;
    priority: "High" | "Medium" | "Low";
    whyItMatters: string;
    learningResources: string[];
    practicalExercise: string;
    estimatedHours: number;
  }[];
  portfolioProjects: {
    title: string;
    description: string;
    skillsCovered: string[];
    difficulty: string;
  }[];
  developmentPlanSummary: string[];
  targetRole?: string;
  learnedSkillNames?: string[];
}

/* Feature 4: Interview Simulator */
export interface InterviewQuestion {
  question: string;
  focusArea: string;
  category: "Technical" | "Behavioral" | "Situational" | "Problem Solving";
  tip: string;
}

export interface InterviewEvaluation {
  scores: {
    relevance: number;
    clarity: number;
    technicalAccuracy: number;
    completeness: number;
    communication: number;
    overall: number;
  };
  strengths: string[];
  weaknesses: string[];
  feedback: string;
  suggestedAnswer: string;
}

export interface InterviewTurn {
  question: InterviewQuestion;
  answer: string;
  evaluation: InterviewEvaluation;
}

export interface InterviewReport {
  overallScore: number;
  readinessLevel: string;
  summary: string;
  topStrengths: string[];
  areasToImprove: string[];
  recommendedNextSteps: string[];
  targetRole?: string;
  completedAt?: string;
}

/* Feature 5: Project Converter */
export interface ProjectConversionResult {
  cvBullets: string[];
  shortDescription: string;
  detailedDescription: string;
  skillsDemonstrated: string[];
  interviewExplanation: string;
  projectName?: string;
}

/* Feature 6: Career Roadmap */
export interface RoadmapTask {
  id: string;
  label: string;
  completed: boolean;
}

export interface RoadmapMilestone {
  id: string;
  week: number;
  title: string;
  description: string;
  skills: string[];
  projectIdea: string;
  learningActivities: string[];
  tasks: RoadmapTask[];
}

export interface CareerRoadmapResult {
  summary: string;
  estimatedWeeks: number;
  targetRole: string;
  milestones: RoadmapMilestone[];
  portfolioAdvice: string[];
  careerPrepTasks: RoadmapTask[];
  createdAt?: string;
}

/* Feature 7: CV Builder & Design Studio */
export interface CvPersonalInfo {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
}

export interface CvSummaryInfo {
  status: string;
  targetRole: string;
  strengths: string;
  summaryText: string;
}

export interface CvEducationEntry {
  id: string;
  degree: string;
  institution: string;
  city: string;
  startDate: string;
  graduationDate: string;
  cgpa: string;
  coursework: string;
}

export interface CvExperienceEntry {
  id: string;
  jobTitle: string;
  organization: string;
  city: string;
  dates: string;
  responsibilities: string;
  achievements: string;
}

export interface CvProjectEntry {
  id: string;
  name: string;
  technologies: string;
  description: string;
  contribution: string;
  outcomes: string;
  link?: string;
}

export interface CvExtraItem {
  id: string;
  title: string;
  issuerOrOrg: string;
  date: string;
  detail: string;
}

export interface CvData {
  personal: CvPersonalInfo;
  summary: CvSummaryInfo;
  education: CvEducationEntry[];
  experience: CvExperienceEntry[];
  projects: CvProjectEntry[];
  skills: {
    technical: string[];
    tools: string[];
    soft: string[];
    languages: string[];
  };
  certifications: CvExtraItem[];
  workshops: CvExtraItem[];
  volunteering: CvExtraItem[];
  awards: CvExtraItem[];
  activities: CvExtraItem[];
}

export type CvTemplateId =
  | "classic-professional"
  | "modern-minimal"
  | "modern-professional"
  | "fresh-graduate"
  | "creative-portfolio"
  | "executive-professional";

export type CvFontFamily = "Inter" | "Lato" | "Georgia" | "Arial" | "Calibri";

export type CvSectionKey =
  | "summary"
  | "education"
  | "experience"
  | "projects"
  | "skills"
  | "certifications"
  | "workshops"
  | "volunteering"
  | "awards"
  | "activities";

export interface CvDesignConfig {
  templateId: CvTemplateId;
  accentColor: string;
  sidebarColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: CvFontFamily;
  fontSize: number; // pt: 9.5 - 12
  headingSize: number; // pt: 11 - 16
  lineHeight: number; // 1.2 - 1.65
  sectionSpacing: number; // px: 10 - 26
  marginMm: number; // mm: 10 - 22
  pagePreference: "1-page" | "2-page";
  layoutColumns: "single" | "two-column";
  headerAlignment: "left" | "center";
  sectionOrder: CvSectionKey[];
  visibleSections: Record<CvSectionKey, boolean>;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  description?: string;
}
