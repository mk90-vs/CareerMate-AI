/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { AppShell } from "./components/layout/AppShell";
import { ToastContainer } from "./components/ui/Primitives";
import { LandingPage } from "./pages/LandingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { CvAnalyzerPage } from "./pages/CvAnalyzerPage";
import { JobMatcherPage } from "./pages/JobMatcherPage";
import { SkillGapPage } from "./pages/SkillGapPage";
import { InterviewSimulatorPage } from "./pages/InterviewSimulatorPage";
import { ProjectConverterPage } from "./pages/ProjectConverterPage";
import { CareerRoadmapPage } from "./pages/CareerRoadmapPage";
import { CvBuilderStudioPage } from "./pages/CvBuilderStudioPage";
import { SettingsPage } from "./pages/SettingsPage";

function AppRouter() {
  const { page } = useApp();

  if (page === "landing") {
    return (
      <>
        <LandingPage />
        <ToastContainer />
      </>
    );
  }

  let view: React.ReactNode;
  switch (page) {
    case "dashboard":
      view = <DashboardPage />;
      break;
    case "cv-analyzer":
      view = <CvAnalyzerPage />;
      break;
    case "job-matcher":
      view = <JobMatcherPage />;
      break;
    case "skill-gap":
      view = <SkillGapPage />;
      break;
    case "interview":
      view = <InterviewSimulatorPage />;
      break;
    case "project-converter":
      view = <ProjectConverterPage />;
      break;
    case "roadmap":
      view = <CareerRoadmapPage />;
      break;
    case "cv-builder":
      view = <CvBuilderStudioPage />;
      break;
    case "settings":
      view = <SettingsPage />;
      break;
    default:
      view = <DashboardPage />;
  }

  return (
    <>
      <AppShell>{view}</AppShell>
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
