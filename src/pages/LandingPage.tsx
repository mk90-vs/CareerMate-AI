import React from "react";
import {
  ArrowRight,
  Check,
  Compass,
  FileSearch,
  FileText,
  Layers,
  Map,
  Mic,
  Target,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { APP_IMAGES } from "../data/defaults";
import { NavPage } from "../types";
import { Button } from "../components/ui/Primitives";

const FEATURES: {
  num: string;
  id: NavPage;
  title: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    num: "01",
    id: "cv-analyzer",
    title: "AI CV Analyzer",
    desc: "Upload PDF or DOCX CVs to receive structured scoring, ATS recommendations, grammar refinements, and rewritten bullet points without fabricated facts.",
    icon: <FileSearch className="w-5 h-5" />,
  },
  {
    num: "02",
    id: "job-matcher",
    title: "Job Compatibility Analyzer",
    desc: "Compare your CV directly against any job description to surface matching skills, missing requirements, education alignment, and practical fixes.",
    icon: <Target className="w-5 h-5" />,
  },
  {
    num: "03",
    id: "skill-gap",
    title: "Skill Gap Detector",
    desc: "Pinpoint priority technical and soft-skill gaps for your target role with exercises, portfolio project ideas, and progress tracking.",
    icon: <Layers className="w-5 h-5" />,
  },
  {
    num: "04",
    id: "interview",
    title: "AI Interview Simulator",
    desc: "Practice technical, behavioral, or mixed interviews one question at a time with structured feedback, criterion scoring, and a closing report.",
    icon: <Mic className="w-5 h-5" />,
  },
  {
    num: "05",
    id: "project-converter",
    title: "Project-to-Experience Converter",
    desc: "Turn final-year capstones and semester assignments into honest, employer-ready CV bullet points and clear interview talking points.",
    icon: <Compass className="w-5 h-5" />,
  },
  {
    num: "06",
    id: "roadmap",
    title: "Personalized Career Roadmap",
    desc: "Generate a realistic week-by-week study and portfolio plan tailored to your degree, target role, and weekly study hours.",
    icon: <Map className="w-5 h-5" />,
  },
];

export function LandingPage() {
  const { setPage } = useApp();

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-main)] flex flex-col">
      {/* Top Bar Contract: 3 clean zones */}
      <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-6 lg:px-10 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
        >
          CareerMate AI
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <a
            href="#features"
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Features
          </a>
          <a
            href="#cv-studio"
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            CV Studio
          </a>
          <a
            href="#first-job"
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            First Job Mode
          </a>
          <button
            type="button"
            onClick={() => setPage("dashboard")}
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dashboard
          </button>
        </nav>

        <Button
          size="sm"
          onClick={() => setPage("dashboard")}
          className="shrink-0"
        >
          Get Started
        </Button>
      </header>

      <main id="top" className="flex-1">
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-brand mb-4">
                Built for university students &amp; fresh graduates in Pakistan
              </p>
              <h1 className="text-[clamp(2.4rem,4.5vw,3.9rem)] font-bold leading-[1.08] tracking-tight text-slate-900 dark:text-white max-w-xl">
                Your Career Journey Starts Here.
              </h1>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                CareerMate AI reviews your CV honestly, matches you against real
                job descriptions, maps your skill gaps, runs mock interviews, and
                helps you design downloadable Word and PDF resumes in minutes.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  icon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => setPage("dashboard")}
                >
                  Open Career Dashboard
                </Button>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[44px] whitespace-nowrap"
                >
                  Explore Features
                </a>
              </div>
              <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
                No fictional metrics · Real PDF &amp; DOCX parsing · Editable Word &amp; A4 PDF exports
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[320px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                <img
                  src={APP_IMAGES.heroStudents}
                  alt="University graduates collaborating on career portfolios with a laptop"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-2 text-white">
                  <div>
                    <p className="text-sm font-semibold">
                      7 integrated career tools
                    </p>
                    <p className="text-xs text-slate-200">
                      From first CV draft to mock interview feedback
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Grounded capability summary row */}
          <div className="mt-14 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-2xl font-bold font-[Verdana] tabular-nums text-slate-900 dark:text-white">
                06
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Distinct A4 CV templates
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold font-[Verdana] tabular-nums text-slate-900 dark:text-white">
                DOCX + PDF
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Real editable &amp; print exports
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold font-[Verdana] tabular-nums text-slate-900 dark:text-white">
                06 Themes
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Light, dark &amp; custom accents
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold font-[Verdana] tabular-nums text-slate-900 dark:text-white">
                Local-First
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Browser-saved drafts under your control
              </p>
            </div>
          </div>
        </section>

        {/* Features grid */}
        <section
          id="features"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-medium text-brand mb-2">
                Platform Capabilities
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Everything needed to move from classroom to first offer.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
              {FEATURES.map((f) => (
                <div
                  key={f.id}
                  className="flex flex-col border-t border-slate-200 dark:border-slate-800 pt-6"
                >
                  <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-4">
                    <span className="font-mono text-xs tabular-nums">
                      {f.num}.
                    </span>
                    <span className="text-brand">{f.icon}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 flex-1">
                    {f.desc}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPage(f.id)}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline cursor-pointer w-fit"
                  >
                    Open tool
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CV Design Studio Spotlight */}
        <section
          id="cv-studio"
          className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 aspect-[4/3]">
                <img
                  src={APP_IMAGES.cvStudioPreview}
                  alt="Printed modern A4 resumes beside a laptop"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2">
              <p className="text-sm font-medium text-brand mb-2">
                07. AI CV Builder &amp; Design Studio
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Six distinct templates with a live A4 studio preview.
              </h2>
              <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Switch effortlessly between Classic Professional, Modern Minimal,
                Modern Professional, Fresh Graduate, Creative Portfolio, and
                Executive Professional without losing a single line of text.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {[
                  "Customize fonts, colours, margins, line height, and section order live",
                  "Undo, redo, zoom in/out, and AI-polish individual CV sections",
                  "Export genuine editable Word (.docx) and multi-page A4 PDF documents",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button
                  size="lg"
                  icon={<FileText className="w-4 h-4" />}
                  onClick={() => setPage("cv-builder")}
                >
                  Open CV Design Studio
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* First Job Mode + Interview prep */}
        <section
          id="first-job"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <p className="text-sm font-medium text-brand mb-2">
                  Designed for Fresh Graduates
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                  First Job Mode highlights projects, not missing job titles.
                </h2>
                <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  No corporate history yet? Turn on First Job Mode across both
                  the CV Analyzer and CV Builder. CareerMate AI elevates your
                  final-year project, relevant coursework, technical tools,
                  societies, and volunteering—without ever inventing employment.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button onClick={() => setPage("interview")}>
                    Practice an Interview
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setPage("cv-analyzer")}
                  >
                    Analyze Your CV
                  </Button>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 aspect-[4/3]">
                  <img
                    src={APP_IMAGES.interviewScene}
                    alt="Young graduate practicing an online career interview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-[var(--surface-canvas)] py-10 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-900 dark:text-white text-sm">
              CareerMate AI
            </span>
            <span aria-hidden="true">·</span>
            <span>Career readiness workspace for students &amp; graduates</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setPage("dashboard")}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => setPage("cv-builder")}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              CV Builder
            </button>
            <button
              type="button"
              onClick={() => setPage("settings")}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Privacy &amp; Settings
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
