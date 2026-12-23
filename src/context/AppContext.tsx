import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  ActivityEntry,
  CareerRoadmapResult,
  CvAnalysisResult,
  CvData,
  CvDesignConfig,
  InterviewReport,
  JobMatchResult,
  NavPage,
  ProjectConversionResult,
  SkillGapResult,
  ThemeId,
  ToastMessage,
  UserPreferences,
} from "../types";
import {
  DEFAULT_CV_DESIGN,
  DEFAULT_PREFERENCES,
  INITIAL_SAMPLE_ACTIVITIES,
  SAMPLE_CV_DATA,
  SAMPLE_CV_TEXT,
  SAMPLE_ROADMAP,
  THEME_PRESETS,
} from "../data/defaults";

const STORAGE_KEY = "careermate_ai_state_v1";

interface PersistedState {
  preferences: UserPreferences;
  cvData: CvData;
  cvDesign: CvDesignConfig;
  cvTextCache: string;
  cvAnalysis: CvAnalysisResult | null;
  jobMatch: JobMatchResult | null;
  skillGap: SkillGapResult | null;
  interviewReports: InterviewReport[];
  projectHistory: ProjectConversionResult[];
  roadmap: CareerRoadmapResult;
  activities: ActivityEntry[];
}

function loadState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

interface AppContextValue {
  page: NavPage;
  setPage: (p: NavPage) => void;
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  setTheme: (themeId: ThemeId) => void;
  cvData: CvData;
  setCvData: React.Dispatch<React.SetStateAction<CvData>>;
  cvDesign: CvDesignConfig;
  updateCvDesign: (patch: Partial<CvDesignConfig>) => void;
  setCvDesignFull: (next: CvDesignConfig) => void;
  resetCvDesign: () => void;
  undoDesign: () => void;
  redoDesign: () => void;
  canUndoDesign: boolean;
  canRedoDesign: boolean;
  cvTextCache: string;
  setCvTextCache: (txt: string) => void;
  cvAnalysis: CvAnalysisResult | null;
  setCvAnalysis: (r: CvAnalysisResult | null) => void;
  jobMatch: JobMatchResult | null;
  setJobMatch: (r: JobMatchResult | null) => void;
  skillGap: SkillGapResult | null;
  setSkillGap: (r: SkillGapResult | null) => void;
  toggleSkillLearned: (skillName: string) => void;
  interviewReports: InterviewReport[];
  addInterviewReport: (r: InterviewReport) => void;
  projectHistory: ProjectConversionResult[];
  addProjectConversion: (r: ProjectConversionResult) => void;
  roadmap: CareerRoadmapResult;
  setRoadmap: (r: CareerRoadmapResult) => void;
  toggleRoadmapTask: (milestoneId: string, taskId: string) => void;
  toggleCareerPrepTask: (taskId: string) => void;
  activities: ActivityEntry[];
  logActivity: (entry: Omit<ActivityEntry, "id" | "timestamp">) => void;
  toasts: ToastMessage[];
  pushToast: (t: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
  clearAllSavedData: () => void;
  loadSampleCvIntoBuilder: () => void;
  appendProjectToCvBuilder: (p: ProjectConversionResult, tech?: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initial = loadState();

  const [page, setPage] = useState<NavPage>("landing");
  const [preferences, setPreferences] = useState<UserPreferences>({
    ...DEFAULT_PREFERENCES,
    ...(initial.preferences || {}),
  });
  const [cvData, setCvData] = useState<CvData>(initial.cvData || SAMPLE_CV_DATA);
  const [cvDesign, setCvDesign] = useState<CvDesignConfig>({
    ...DEFAULT_CV_DESIGN,
    ...(initial.cvDesign || {}),
    visibleSections: {
      ...DEFAULT_CV_DESIGN.visibleSections,
      ...(initial.cvDesign?.visibleSections || {}),
    },
  });
  const [designPast, setDesignPast] = useState<CvDesignConfig[]>([]);
  const [designFuture, setDesignFuture] = useState<CvDesignConfig[]>([]);

  const [cvTextCache, setCvTextCache] = useState<string>(
    initial.cvTextCache ?? SAMPLE_CV_TEXT
  );
  const [cvAnalysis, setCvAnalysis] = useState<CvAnalysisResult | null>(
    initial.cvAnalysis ?? null
  );
  const [jobMatch, setJobMatch] = useState<JobMatchResult | null>(
    initial.jobMatch ?? null
  );
  const [skillGap, setSkillGap] = useState<SkillGapResult | null>(
    initial.skillGap ?? null
  );
  const [interviewReports, setInterviewReports] = useState<InterviewReport[]>(
    initial.interviewReports || []
  );
  const [projectHistory, setProjectHistory] = useState<ProjectConversionResult[]>(
    initial.projectHistory || []
  );
  const [roadmap, setRoadmap] = useState<CareerRoadmapResult>(
    initial.roadmap || SAMPLE_ROADMAP
  );
  const [activities, setActivities] = useState<ActivityEntry[]>(
    initial.activities || INITIAL_SAMPLE_ACTIVITIES
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Apply theme & dark class to documentElement immediately
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", preferences.themeId);
    if (preferences.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    if (preferences.customAccent) {
      root.style.setProperty("--brand-primary", preferences.customAccent);
      root.style.setProperty("--brand-primary-hover", preferences.customAccent);
    } else {
      const preset = THEME_PRESETS.find((t) => t.id === preferences.themeId);
      if (preset) {
        root.style.setProperty("--brand-primary", preset.primary);
        root.style.removeProperty("--brand-primary-hover");
      }
    }
  }, [preferences.themeId, preferences.darkMode, preferences.customAccent]);

  // Persist to localStorage (only when user allows local saving)
  useEffect(() => {
    if (!preferences.saveLocalProgress) return;
    try {
      const payload: PersistedState = {
        preferences,
        cvData,
        cvDesign,
        cvTextCache,
        cvAnalysis,
        jobMatch,
        skillGap,
        interviewReports,
        projectHistory,
        roadmap,
        activities,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [
    preferences,
    cvData,
    cvDesign,
    cvTextCache,
    cvAnalysis,
    jobMatch,
    skillGap,
    interviewReports,
    projectHistory,
    roadmap,
    activities,
  ]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((t: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...t, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const setTheme = useCallback((themeId: ThemeId) => {
    const preset = THEME_PRESETS.find((t) => t.id === themeId);
    setPreferences((prev) => ({
      ...prev,
      themeId,
      customAccent: null,
      darkMode: preset?.defaultDark ? true : prev.darkMode,
    }));
  }, []);

  const updateCvDesign = useCallback((patch: Partial<CvDesignConfig>) => {
    setCvDesign((prev) => {
      setDesignPast((past) => [...past.slice(-24), prev]);
      setDesignFuture([]);
      return { ...prev, ...patch };
    });
  }, []);

  const setCvDesignFull = useCallback((next: CvDesignConfig) => {
    setCvDesign((prev) => {
      setDesignPast((past) => [...past.slice(-24), prev]);
      setDesignFuture([]);
      return next;
    });
  }, []);

  const resetCvDesign = useCallback(() => {
    setCvDesign((prev) => {
      setDesignPast((past) => [...past.slice(-24), prev]);
      setDesignFuture([]);
      return DEFAULT_CV_DESIGN;
    });
  }, []);

  const undoDesign = useCallback(() => {
    setDesignPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setDesignFuture((future) => [cvDesign, ...future]);
      setCvDesign(previous);
      return past.slice(0, -1);
    });
  }, [cvDesign]);

  const redoDesign = useCallback(() => {
    setDesignFuture((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setDesignPast((past) => [...past, cvDesign]);
      setCvDesign(next);
      return future.slice(1);
    });
  }, [cvDesign]);

  const logActivity = useCallback((entry: Omit<ActivityEntry, "id" | "timestamp">) => {
    const stamp = new Date().toLocaleTimeString("en-PK", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setActivities((prev) => [
      { ...entry, id: `act-${Date.now()}`, timestamp: `Today, ${stamp}` },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const toggleSkillLearned = useCallback((skillName: string) => {
    setSkillGap((prev) => {
      if (!prev) return prev;
      const current = prev.learnedSkillNames || [];
      const exists = current.includes(skillName);
      const next = exists
        ? current.filter((n) => n !== skillName)
        : [...current, skillName];
      return { ...prev, learnedSkillNames: next };
    });
  }, []);

  const addInterviewReport = useCallback((r: InterviewReport) => {
    setInterviewReports((prev) => [r, ...prev.slice(0, 9)]);
  }, []);

  const addProjectConversion = useCallback((r: ProjectConversionResult) => {
    setProjectHistory((prev) => [r, ...prev.slice(0, 9)]);
  }, []);

  const toggleRoadmapTask = useCallback((milestoneId: string, taskId: string) => {
    setRoadmap((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              tasks: m.tasks.map((t) =>
                t.id === taskId ? { ...t, completed: !t.completed } : t
              ),
            }
          : m
      ),
    }));
  }, []);

  const toggleCareerPrepTask = useCallback((taskId: string) => {
    setRoadmap((prev) => ({
      ...prev,
      careerPrepTasks: prev.careerPrepTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const clearAllSavedData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setPreferences(DEFAULT_PREFERENCES);
    setCvData(SAMPLE_CV_DATA);
    setCvDesign(DEFAULT_CV_DESIGN);
    setDesignPast([]);
    setDesignFuture([]);
    setCvTextCache("");
    setCvAnalysis(null);
    setJobMatch(null);
    setSkillGap(null);
    setInterviewReports([]);
    setProjectHistory([]);
    setRoadmap(SAMPLE_ROADMAP);
    setActivities(INITIAL_SAMPLE_ACTIVITIES);
    pushToast({
      type: "info",
      title: "Saved data cleared",
      description: "Browser storage has been reset to clean defaults.",
    });
  }, [pushToast]);

  const loadSampleCvIntoBuilder = useCallback(() => {
    setCvData(SAMPLE_CV_DATA);
    pushToast({
      type: "success",
      title: "Sample CV loaded",
      description: "Replace the sample entries with your own details.",
    });
  }, [pushToast]);

  const appendProjectToCvBuilder = useCallback(
    (p: ProjectConversionResult, tech?: string) => {
      setCvData((prev) => ({
        ...prev,
        projects: [
          ...prev.projects,
          {
            id: `proj-${Date.now()}`,
            name: p.projectName || "New Project",
            technologies: tech || p.skillsDemonstrated.slice(0, 5).join(", "),
            description: p.shortDescription,
            contribution: p.cvBullets.join("\n"),
            outcomes: "",
          },
        ],
      }));
      pushToast({
        type: "success",
        title: "Added to CV Builder",
        description: "Open CV Builder to review or customize its layout.",
      });
    },
    [pushToast]
  );

  return (
    <AppContext.Provider
      value={{
        page,
        setPage,
        preferences,
        updatePreferences,
        setTheme,
        cvData,
        setCvData,
        cvDesign,
        updateCvDesign,
        setCvDesignFull,
        resetCvDesign,
        undoDesign,
        redoDesign,
        canUndoDesign: designPast.length > 0,
        canRedoDesign: designFuture.length > 0,
        cvTextCache,
        setCvTextCache,
        cvAnalysis,
        setCvAnalysis,
        jobMatch,
        setJobMatch,
        skillGap,
        setSkillGap,
        toggleSkillLearned,
        interviewReports,
        addInterviewReport,
        projectHistory,
        addProjectConversion,
        roadmap,
        setRoadmap,
        toggleRoadmapTask,
        toggleCareerPrepTask,
        activities,
        logActivity,
        toasts,
        pushToast,
        dismissToast,
        clearAllSavedData,
        loadSampleCvIntoBuilder,
        appendProjectToCvBuilder,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
