import React, { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { enhanceCvContentApi } from "../../services/aiService";
import { isValidEmail, sanitizeUrl } from "../../services/fileParser";
import { CvExtraItem } from "../../types";
import { Button, InputLabel, inputClassName } from "../ui/Primitives";

type SectionTab =
  | "personal"
  | "summary"
  | "education"
  | "experience"
  | "projects"
  | "skills"
  | "extras";

export function CvContentPanel() {
  const { cvData, setCvData, preferences, pushToast } = useApp();
  const [tab, setTab] = useState<SectionTab>("personal");
  const [aiLoading, setAiLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<{
    target: string;
    label: string;
    original: string;
    enhanced: string;
    explanation: string;
    onApply: (text: string) => void;
  } | null>(null);

  const [skillInputs, setSkillInputs] = useState({
    technical: "",
    tools: "",
    soft: "",
    languages: "",
  });

  const emailInvalid =
    cvData.personal.email.trim().length > 0 &&
    !isValidEmail(cvData.personal.email);

  const checkUrlWarn = (url: string) =>
    url.trim().length > 0 && !sanitizeUrl(url);

  const runAiEnhance = async (
    sectionType: "summary" | "bullets" | "project" | "skills",
    original: string,
    label: string,
    onApply: (text: string) => void
  ) => {
    if (original.trim().length < 5) {
      pushToast({
        type: "info",
        title: "Add text first",
        description: "Write a draft before requesting AI refinement.",
      });
      return;
    }
    setAiLoading(true);
    try {
      const res = await enhanceCvContentApi({
        sectionType,
        content: original,
        context: `Target role: ${cvData.summary.targetRole || preferences.targetRole}`,
        firstJobMode: preferences.firstJobMode,
      });
      setSuggestion({
        target: sectionType,
        label,
        original,
        enhanced: res.enhanced,
        explanation: res.explanation,
        onApply,
      });
    } catch (err) {
      pushToast({
        type: "error",
        title: "Enhancement failed",
        description:
          err instanceof Error ? err.message : "Could not polish content.",
      });
    } finally {
      setAiLoading(false);
    }
  };

  const addSkill = (bucket: keyof typeof cvData.skills) => {
    const val = skillInputs[bucket].trim();
    if (!val) return;
    const pieces = val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setCvData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [bucket]: Array.from(new Set([...prev.skills[bucket], ...pieces])),
      },
    }));
    setSkillInputs((prev) => ({ ...prev, [bucket]: "" }));
  };

  const removeSkill = (bucket: keyof typeof cvData.skills, skill: string) => {
    setCvData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [bucket]: prev.skills[bucket].filter((s) => s !== skill),
      },
    }));
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const next = [...arr];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return arr;
    [next[idx], next[target]] = [next[target], next[idx]];
    return next;
  };

  const tabs: { id: SectionTab; label: string }[] = [
    { id: "personal", label: "Personal" },
    { id: "summary", label: "Summary" },
    { id: "education", label: "Education" },
    { id: "projects", label: "Projects" },
    { id: "experience", label: "Experience" },
    { id: "skills", label: "Skills" },
    { id: "extras", label: "More" },
  ];

  const renderExtrasGroup = (
    key: "certifications" | "workshops" | "volunteering" | "awards" | "activities",
    title: string
  ) => {
    const list: CvExtraItem[] = cvData[key];
    return (
      <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800 first:pt-0 first:border-0">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
            {title}
          </h4>
          <button
            type="button"
            onClick={() =>
              setCvData((prev) => ({
                ...prev,
                [key]: [
                  ...prev[key],
                  {
                    id: `${key}-${Date.now()}`,
                    title: "",
                    issuerOrOrg: "",
                    date: "",
                    detail: "",
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {list.length === 0 && (
          <p className="text-[11px] text-slate-400">No entries added yet.</p>
        )}

        {list.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2 bg-slate-50/50 dark:bg-slate-800/40"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">
                #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCvData((prev) => ({
                    ...prev,
                    [key]: prev[key].filter((x) => x.id !== item.id),
                  }))
                }
                className="text-red-500 hover:text-red-700 cursor-pointer"
                aria-label="Delete item"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              value={item.title}
              onChange={(e) =>
                setCvData((prev) => ({
                  ...prev,
                  [key]: prev[key].map((x) =>
                    x.id === item.id ? { ...x, title: e.target.value } : x
                  ),
                }))
              }
              className={inputClassName}
              placeholder="Title / Certificate / Role"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={item.issuerOrOrg}
                onChange={(e) =>
                  setCvData((prev) => ({
                    ...prev,
                    [key]: prev[key].map((x) =>
                      x.id === item.id ? { ...x, issuerOrOrg: e.target.value } : x
                    ),
                  }))
                }
                className={inputClassName}
                placeholder="Issuer / Org"
              />
              <input
                value={item.date}
                onChange={(e) =>
                  setCvData((prev) => ({
                    ...prev,
                    [key]: prev[key].map((x) =>
                      x.id === item.id ? { ...x, date: e.target.value } : x
                    ),
                  }))
                }
                className={inputClassName}
                placeholder="Year / Dates"
              />
            </div>
            <input
              value={item.detail}
              onChange={(e) =>
                setCvData((prev) => ({
                  ...prev,
                  [key]: prev[key].map((x) =>
                    x.id === item.id ? { ...x, detail: e.target.value } : x
                  ),
                }))
              }
              className={inputClassName}
              placeholder="Short factual detail (optional)"
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1 pb-3 border-b border-slate-200 dark:border-slate-800 mb-3 shrink-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              tab === t.id
                ? "bg-brand text-white"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Scrollable Editor Area */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-4 pb-6">
        {/* AI Suggestion Review Box */}
        {suggestion && (
          <div className="rounded-lg border border-brand bg-brand-soft p-3 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-semibold text-brand">
                AI Suggestion · {suggestion.label}
              </p>
              <button
                type="button"
                onClick={() => setSuggestion(null)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              {suggestion.explanation}
            </p>
            <textarea
              rows={4}
              value={suggestion.enhanced}
              onChange={(e) =>
                setSuggestion((s) => (s ? { ...s, enhanced: e.target.value } : null))
              }
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs text-slate-900 dark:text-slate-100"
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSuggestion(null)}
              >
                Reject
              </Button>
              <Button
                size="sm"
                icon={<Check className="w-3.5 h-3.5" />}
                onClick={() => {
                  suggestion.onApply(suggestion.enhanced);
                  setSuggestion(null);
                  pushToast({ type: "success", title: "AI wording applied" });
                }}
              >
                Accept
              </Button>
            </div>
          </div>
        )}

        {tab === "personal" && (
          <div className="space-y-3">
            <div>
              <InputLabel required>Full name</InputLabel>
              <input
                value={cvData.personal.fullName}
                onChange={(e) =>
                  setCvData((p) => ({
                    ...p,
                    personal: { ...p.personal, fullName: e.target.value },
                  }))
                }
                className={inputClassName}
              />
            </div>
            <div>
              <InputLabel>Professional title</InputLabel>
              <input
                value={cvData.personal.professionalTitle}
                onChange={(e) =>
                  setCvData((p) => ({
                    ...p,
                    personal: { ...p.personal, professionalTitle: e.target.value },
                  }))
                }
                className={inputClassName}
                placeholder="e.g. Final-Year CS Graduate"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <InputLabel>Email address</InputLabel>
                <input
                  type="email"
                  value={cvData.personal.email}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      personal: { ...p.personal, email: e.target.value },
                    }))
                  }
                  className={inputClassName}
                />
                {emailInvalid && (
                  <p className="text-[11px] text-red-500 mt-0.5">
                    Please enter a valid email address.
                  </p>
                )}
              </div>
              <div>
                <InputLabel>Phone</InputLabel>
                <input
                  value={cvData.personal.phone}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      personal: { ...p.personal, phone: e.target.value },
                    }))
                  }
                  className={inputClassName}
                />
              </div>
              <div>
                <InputLabel>City</InputLabel>
                <input
                  value={cvData.personal.city}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      personal: { ...p.personal, city: e.target.value },
                    }))
                  }
                  className={inputClassName}
                />
              </div>
              <div>
                <InputLabel>Country</InputLabel>
                <input
                  value={cvData.personal.country}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      personal: { ...p.personal, country: e.target.value },
                    }))
                  }
                  className={inputClassName}
                />
              </div>
            </div>
            <div>
              <InputLabel>LinkedIn URL (optional)</InputLabel>
              <input
                value={cvData.personal.linkedinUrl}
                onChange={(e) =>
                  setCvData((p) => ({
                    ...p,
                    personal: { ...p.personal, linkedinUrl: e.target.value },
                  }))
                }
                className={inputClassName}
                placeholder="https://linkedin.com/in/..."
              />
              {checkUrlWarn(cvData.personal.linkedinUrl) && (
                <p className="text-[11px] text-red-500 mt-0.5">Enter a valid URL.</p>
              )}
            </div>
            <div>
              <InputLabel>GitHub URL (optional)</InputLabel>
              <input
                value={cvData.personal.githubUrl}
                onChange={(e) =>
                  setCvData((p) => ({
                    ...p,
                    personal: { ...p.personal, githubUrl: e.target.value },
                  }))
                }
                className={inputClassName}
                placeholder="https://github.com/..."
              />
            </div>
            <div>
              <InputLabel>Portfolio URL (optional)</InputLabel>
              <input
                value={cvData.personal.portfolioUrl}
                onChange={(e) =>
                  setCvData((p) => ({
                    ...p,
                    personal: { ...p.personal, portfolioUrl: e.target.value },
                  }))
                }
                className={inputClassName}
                placeholder="https://..."
              />
            </div>
            <p className="text-[11px] text-slate-400">
              No photo, religion, date of birth, or marital status required.
            </p>
          </div>
        )}

        {tab === "summary" && (
          <div className="space-y-3">
            <div>
              <InputLabel>Current status</InputLabel>
              <input
                value={cvData.summary.status}
                onChange={(e) =>
                  setCvData((p) => ({
                    ...p,
                    summary: { ...p.summary, status: e.target.value },
                  }))
                }
                className={inputClassName}
                placeholder="e.g. Final-Year BS CS Student"
              />
            </div>
            <div>
              <InputLabel>Target role</InputLabel>
              <input
                value={cvData.summary.targetRole}
                onChange={(e) =>
                  setCvData((p) => ({
                    ...p,
                    summary: { ...p.summary, targetRole: e.target.value },
                  }))
                }
                className={inputClassName}
              />
            </div>
            <div>
              <InputLabel>Key strengths</InputLabel>
              <input
                value={cvData.summary.strengths}
                onChange={(e) =>
                  setCvData((p) => ({
                    ...p,
                    summary: { ...p.summary, strengths: e.target.value },
                  }))
                }
                className={inputClassName}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <InputLabel>Professional summary text</InputLabel>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() =>
                    runAiEnhance(
                      "summary",
                      cvData.summary.summaryText,
                      "Professional Summary",
                      (text) =>
                        setCvData((p) => ({
                          ...p,
                          summary: { ...p.summary, summaryText: text },
                        }))
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {aiLoading ? "Polishing..." : "AI Improve"}
                </button>
              </div>
              <textarea
                rows={6}
                value={cvData.summary.summaryText}
                onChange={(e) =>
                  setCvData((p) => ({
                    ...p,
                    summary: { ...p.summary, summaryText: e.target.value },
                  }))
                }
                className={inputClassName}
              />
            </div>
          </div>
        )}

        {tab === "education" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Education Entries ({cvData.education.length})
              </span>
              <Button
                variant="outline"
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() =>
                  setCvData((p) => ({
                    ...p,
                    education: [
                      ...p.education,
                      {
                        id: `edu-${Date.now()}`,
                        degree: "",
                        institution: "",
                        city: "",
                        startDate: "",
                        graduationDate: "",
                        cgpa: "",
                        coursework: "",
                      },
                    ],
                  }))
                }
              >
                Add Degree
              </Button>
            </div>
            {cvData.education.map((edu, idx) => (
              <div
                key={edu.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2 bg-slate-50/50 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    Education #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setCvData((p) => ({
                          ...p,
                          education: moveItem(p.education, idx, -1),
                        }))
                      }
                      className="p-0.5 text-slate-400 hover:text-slate-800 cursor-pointer"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCvData((p) => ({
                          ...p,
                          education: moveItem(p.education, idx, 1),
                        }))
                      }
                      className="p-0.5 text-slate-400 hover:text-slate-800 cursor-pointer"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCvData((p) => ({
                          ...p,
                          education: p.education.filter((x) => x.id !== edu.id),
                        }))
                      }
                      className="p-0.5 text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <input
                  value={edu.degree}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      education: p.education.map((x) =>
                        x.id === edu.id ? { ...x, degree: e.target.value } : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Degree (e.g. BS Computer Science)"
                />
                <input
                  value={edu.institution}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      education: p.education.map((x) =>
                        x.id === edu.id ? { ...x, institution: e.target.value } : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="University / College"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={edu.city}
                    onChange={(e) =>
                      setCvData((p) => ({
                        ...p,
                        education: p.education.map((x) =>
                          x.id === edu.id ? { ...x, city: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputClassName}
                    placeholder="City"
                  />
                  <input
                    value={edu.cgpa}
                    onChange={(e) =>
                      setCvData((p) => ({
                        ...p,
                        education: p.education.map((x) =>
                          x.id === edu.id ? { ...x, cgpa: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputClassName}
                    placeholder="CGPA or %"
                  />
                  <input
                    value={edu.startDate}
                    onChange={(e) =>
                      setCvData((p) => ({
                        ...p,
                        education: p.education.map((x) =>
                          x.id === edu.id ? { ...x, startDate: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputClassName}
                    placeholder="Start year"
                  />
                  <input
                    value={edu.graduationDate}
                    onChange={(e) =>
                      setCvData((p) => ({
                        ...p,
                        education: p.education.map((x) =>
                          x.id === edu.id
                            ? { ...x, graduationDate: e.target.value }
                            : x
                        ),
                      }))
                    }
                    className={inputClassName}
                    placeholder="Graduation"
                  />
                </div>
                <textarea
                  rows={2}
                  value={edu.coursework}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      education: p.education.map((x) =>
                        x.id === edu.id ? { ...x, coursework: e.target.value } : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Relevant coursework (optional)"
                />
              </div>
            ))}
          </div>
        )}

        {tab === "projects" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Academic &amp; Personal Projects ({cvData.projects.length})
              </span>
              <Button
                variant="outline"
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() =>
                  setCvData((p) => ({
                    ...p,
                    projects: [
                      ...p.projects,
                      {
                        id: `proj-${Date.now()}`,
                        name: "",
                        technologies: "",
                        description: "",
                        contribution: "",
                        outcomes: "",
                      },
                    ],
                  }))
                }
              >
                Add Project
              </Button>
            </div>
            {cvData.projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2 bg-slate-50/50 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    Project #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() =>
                        runAiEnhance(
                          "project",
                          `${proj.description}\n${proj.contribution}`,
                          proj.name || "Project",
                          (text) =>
                            setCvData((p) => ({
                              ...p,
                              projects: p.projects.map((x) =>
                                x.id === proj.id
                                  ? { ...x, contribution: text }
                                  : x
                              ),
                            }))
                        )
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" /> AI Polish
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCvData((p) => ({
                          ...p,
                          projects: moveItem(p.projects, idx, -1),
                        }))
                      }
                      className="p-0.5 text-slate-400 hover:text-slate-800 cursor-pointer"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCvData((p) => ({
                          ...p,
                          projects: p.projects.filter((x) => x.id !== proj.id),
                        }))
                      }
                      className="p-0.5 text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <input
                  value={proj.name}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      projects: p.projects.map((x) =>
                        x.id === proj.id ? { ...x, name: e.target.value } : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Project title"
                />
                <input
                  value={proj.technologies}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      projects: p.projects.map((x) =>
                        x.id === proj.id
                          ? { ...x, technologies: e.target.value }
                          : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Technologies used"
                />
                <textarea
                  rows={2}
                  value={proj.description}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      projects: p.projects.map((x) =>
                        x.id === proj.id
                          ? { ...x, description: e.target.value }
                          : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Brief overview"
                />
                <textarea
                  rows={3}
                  value={proj.contribution}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      projects: p.projects.map((x) =>
                        x.id === proj.id
                          ? { ...x, contribution: e.target.value }
                          : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Your actual contributions (one bullet per line)"
                />
                <input
                  value={proj.outcomes}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      projects: p.projects.map((x) =>
                        x.id === proj.id ? { ...x, outcomes: e.target.value } : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Actual outcome (optional)"
                />
              </div>
            ))}
          </div>
        )}

        {tab === "experience" && (
          <div className="space-y-3">
            {preferences.firstJobMode && (
              <div className="rounded-lg bg-brand-soft px-3 py-2 text-[11px] text-slate-700 dark:text-slate-200">
                First Job Mode is on: work experience is optional and projects +
                education appear first.
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Work / Internship ({cvData.experience.length})
              </span>
              <Button
                variant="outline"
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() =>
                  setCvData((p) => ({
                    ...p,
                    experience: [
                      ...p.experience,
                      {
                        id: `exp-${Date.now()}`,
                        jobTitle: "",
                        organization: "",
                        city: "",
                        dates: "",
                        responsibilities: "",
                        achievements: "",
                      },
                    ],
                  }))
                }
              >
                Add Entry
              </Button>
            </div>
            {cvData.experience.map((exp, idx) => (
              <div
                key={exp.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2 bg-slate-50/50 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    Role #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() =>
                        runAiEnhance(
                          "bullets",
                          `${exp.responsibilities}\n${exp.achievements}`,
                          exp.jobTitle || "Experience",
                          (text) =>
                            setCvData((p) => ({
                              ...p,
                              experience: p.experience.map((x) =>
                                x.id === exp.id
                                  ? { ...x, responsibilities: text, achievements: "" }
                                  : x
                              ),
                            }))
                        )
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" /> AI Polish
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCvData((p) => ({
                          ...p,
                          experience: p.experience.filter((x) => x.id !== exp.id),
                        }))
                      }
                      className="p-0.5 text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <input
                  value={exp.jobTitle}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      experience: p.experience.map((x) =>
                        x.id === exp.id ? { ...x, jobTitle: e.target.value } : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Job title"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={exp.organization}
                    onChange={(e) =>
                      setCvData((p) => ({
                        ...p,
                        experience: p.experience.map((x) =>
                          x.id === exp.id
                            ? { ...x, organization: e.target.value }
                            : x
                        ),
                      }))
                    }
                    className={inputClassName}
                    placeholder="Organization"
                  />
                  <input
                    value={exp.dates}
                    onChange={(e) =>
                      setCvData((p) => ({
                        ...p,
                        experience: p.experience.map((x) =>
                          x.id === exp.id ? { ...x, dates: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputClassName}
                    placeholder="Dates"
                  />
                </div>
                <textarea
                  rows={3}
                  value={exp.responsibilities}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      experience: p.experience.map((x) =>
                        x.id === exp.id
                          ? { ...x, responsibilities: e.target.value }
                          : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Responsibilities (one bullet per line)"
                />
                <input
                  value={exp.achievements}
                  onChange={(e) =>
                    setCvData((p) => ({
                      ...p,
                      experience: p.experience.map((x) =>
                        x.id === exp.id
                          ? { ...x, achievements: e.target.value }
                          : x
                      ),
                    }))
                  }
                  className={inputClassName}
                  placeholder="Actual achievements (optional)"
                />
              </div>
            ))}
          </div>
        )}

        {tab === "skills" && (
          <div className="space-y-4">
            {(
              [
                { key: "technical", label: "Technical Skills", ph: "e.g. React, Python, SQL" },
                { key: "tools", label: "Software & Tools", ph: "e.g. Git, Figma, Postman" },
                { key: "soft", label: "Soft Skills", ph: "e.g. Teamwork, Communication" },
                { key: "languages", label: "Languages", ph: "e.g. English, Urdu" },
              ] as const
            ).map((group) => (
              <div key={group.key} className="space-y-2">
                <InputLabel>{group.label}</InputLabel>
                <div className="flex gap-2">
                  <input
                    value={skillInputs[group.key]}
                    onChange={(e) =>
                      setSkillInputs((p) => ({
                        ...p,
                        [group.key]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill(group.key);
                      }
                    }}
                    className={inputClassName}
                    placeholder={group.ph}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addSkill(group.key)}
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cvData.skills[group.key].map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-xs text-slate-800 dark:text-slate-200"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() => removeSkill(group.key, s)}
                        className="text-slate-400 hover:text-red-500 cursor-pointer"
                        aria-label={`Remove ${s}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "extras" && (
          <div className="space-y-4">
            {renderExtrasGroup("certifications", "Certifications")}
            {renderExtrasGroup("awards", "Awards & Honors")}
            {renderExtrasGroup("volunteering", "Volunteer Experience")}
            {renderExtrasGroup("activities", "University Activities")}
            {renderExtrasGroup("workshops", "Workshops & Training")}
          </div>
        )}
      </div>
    </div>
  );
}
