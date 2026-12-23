import {
  ActivityEntry,
  CareerRoadmapResult,
  CvData,
  CvDesignConfig,
  CvSectionKey,
  CvTemplateId,
  ThemeConfig,
  UserPreferences,
} from "../types";

export const APP_IMAGES = {
  heroStudents: "/src/assets/images/hero_careermate_students_1798044293701.jpg",
  cvStudioPreview: "/src/assets/images/cv_studio_preview_1798044294114.jpg",
  interviewScene: "/src/assets/images/interview_prep_scene_1798044294562.jpg",
  defaultAvatar: "/src/assets/images/regenerated_image_1798045777155.png",
};

export const THEME_PRESETS: ThemeConfig[] = [
  {
    id: "purple-dream",
    name: "Purple Dream",
    primary: "#7655D9",
    secondary: "#4387F5",
    soft: "#F0EDFF",
    navy: "#172554",
  },
  {
    id: "ocean-blue",
    name: "Ocean Blue",
    primary: "#2563EB",
    secondary: "#0891B2",
    soft: "#EFF6FF",
    navy: "#0F2942",
  },
  {
    id: "emerald-green",
    name: "Emerald Green",
    primary: "#059669",
    secondary: "#0D9488",
    soft: "#ECFDF5",
    navy: "#064E3B",
  },
  {
    id: "sunset-orange",
    name: "Sunset Orange",
    primary: "#EA580C",
    secondary: "#D97706",
    soft: "#FFF7ED",
    navy: "#431407",
  },
  {
    id: "rose-pink",
    name: "Rose Pink",
    primary: "#E11D48",
    secondary: "#DB2777",
    soft: "#FFF1F2",
    navy: "#4C0519",
  },
  {
    id: "midnight-dark",
    name: "Midnight Dark",
    primary: "#6366F1",
    secondary: "#38BDF8",
    soft: "#1E1B4B",
    navy: "#0F172A",
    defaultDark: true,
  },
];

export const CV_COLOR_PRESETS = [
  { name: "Navy Blue", hex: "#172554" },
  { name: "Royal Purple", hex: "#7655D9" },
  { name: "Emerald", hex: "#047857" },
  { name: "Burgundy", hex: "#881337" },
  { name: "Teal", hex: "#0F766E" },
  { name: "Charcoal", hex: "#334155" },
  { name: "Rose", hex: "#BE123C" },
  { name: "Minimal Black", hex: "#111827" },
];

export const CV_TEMPLATES: {
  id: CvTemplateId;
  name: string;
  tagline: string;
  recommendedFor: string;
  defaultColumns: "single" | "two-column";
}[] = [
  {
    id: "classic-professional",
    name: "Classic Professional",
    tagline: "Traditional single-column layout",
    recommendedFor: "ATS-friendly corporate roles",
    defaultColumns: "single",
  },
  {
    id: "modern-minimal",
    name: "Modern Minimal",
    tagline: "Generous whitespace & crisp hairlines",
    recommendedFor: "Product, consulting & startups",
    defaultColumns: "single",
  },
  {
    id: "modern-professional",
    name: "Modern Professional",
    tagline: "Two-column layout with tinted sidebar",
    recommendedFor: "Tech & software engineering",
    defaultColumns: "two-column",
  },
  {
    id: "fresh-graduate",
    name: "Fresh Graduate",
    tagline: "Education & projects front-and-center",
    recommendedFor: "Students & first-job applicants",
    defaultColumns: "single",
  },
  {
    id: "creative-portfolio",
    name: "Creative Portfolio",
    tagline: "Bold typographic header & grid",
    recommendedFor: "UI/UX, design & frontend roles",
    defaultColumns: "two-column",
  },
  {
    id: "executive-professional",
    name: "Executive Professional",
    tagline: "Refined dark header band & serif hierarchy",
    recommendedFor: "Experienced leads & analysts",
    defaultColumns: "single",
  },
];

export const CV_SECTION_LABELS: Record<CvSectionKey, string> = {
  summary: "Professional Summary",
  education: "Education",
  experience: "Work Experience",
  projects: "Projects",
  skills: "Skills",
  certifications: "Certifications",
  workshops: "Workshops & Training",
  volunteering: "Volunteer Experience",
  awards: "Awards & Honors",
  activities: "University Activities",
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  themeId: "purple-dream",
  darkMode: false,
  customAccent: null,
  firstJobMode: true,
  displayName: "Ayesha Tariq",
  university: "FAST-NUCES, Lahore",
  targetRole: "Junior Full-Stack Developer",
  city: "Lahore",
  saveLocalProgress: true,
};

export const DEFAULT_CV_DESIGN: CvDesignConfig = {
  templateId: "fresh-graduate",
  accentColor: "#172554",
  sidebarColor: "#172554",
  backgroundColor: "#FFFFFF",
  textColor: "#1E293B",
  fontFamily: "Lato",
  fontSize: 10,
  headingSize: 12,
  lineHeight: 1.42,
  sectionSpacing: 14,
  marginMm: 14,
  pagePreference: "1-page",
  layoutColumns: "single",
  headerAlignment: "left",
  sectionOrder: [
    "summary",
    "education",
    "projects",
    "skills",
    "experience",
    "certifications",
    "volunteering",
    "awards",
    "activities",
    "workshops",
  ],
  visibleSections: {
    summary: true,
    education: true,
    experience: true,
    projects: true,
    skills: true,
    certifications: true,
    workshops: false,
    volunteering: true,
    awards: true,
    activities: true,
  },
};

export const SAMPLE_CV_DATA: CvData = {
  personal: {
    fullName: "Hamza Siddiqui",
    professionalTitle: "Final-Year Computer Science Graduate",
    email: "hamza.siddiqui@example.pk",
    phone: "+92 300 5550194",
    city: "Lahore",
    country: "Pakistan",
    linkedinUrl: "https://linkedin.com/in/hamzasiddiqui-demo",
    githubUrl: "https://github.com/hamzasiddiqui-demo",
    portfolioUrl: "",
  },
  summary: {
    status: "Final-Year BS CS Student",
    targetRole: "Junior Frontend & Full-Stack Developer",
    strengths: "React, TypeScript, REST APIs, database modeling, and team collaboration",
    summaryText:
      "Detail-oriented final-year Computer Science student at FAST-NUCES Lahore with hands-on academic project experience building full-stack web applications using React, TypeScript, Node.js, and PostgreSQL. Seeking a junior software engineering role to contribute clean, maintainable code and grow within an agile product team.",
  },
  education: [
    {
      id: "edu-1",
      degree: "BS Computer Science",
      institution: "National University of Computer & Emerging Sciences (FAST-NUCES)",
      city: "Lahore",
      startDate: "2022",
      graduationDate: "Expected June 2026",
      cgpa: "3.48 / 4.00",
      coursework: "Data Structures, Databases, Operating Systems, Software Engineering, Web Programming",
    },
    {
      id: "edu-2",
      degree: "FSc Pre-Engineering",
      institution: "Government College University",
      city: "Lahore",
      startDate: "2020",
      graduationDate: "2022",
      cgpa: "91.4%",
      coursework: "Mathematics, Physics, Computer Science",
    },
  ],
  experience: [
    {
      id: "exp-1",
      jobTitle: "Software Engineering Intern",
      organization: "NexBridge Solutions (Sample Entry)",
      city: "Lahore",
      dates: "Jun 2025 – Aug 2025",
      responsibilities:
        "Assisted senior developers in building internal dashboard views using React and Tailwind CSS.\nWrote unit tests and fixed UI responsiveness bugs across desktop and mobile viewports.",
      achievements:
        "Delivered a reusable filterable table module adopted across two internal reporting screens.",
    },
  ],
  projects: [
    {
      id: "proj-1",
      name: "CampusBazaar — University Textbook Exchange",
      technologies: "React, TypeScript, Node.js, Express, PostgreSQL",
      description:
        "Final-year semester web platform enabling university students to list, search, and reserve used textbooks and lab manuals on campus.",
      contribution:
        "Designed the relational schema, implemented REST endpoints for listings and search filters, and built the responsive frontend interface.",
      outcomes: "Demonstrated live to faculty panel with 40+ peer-entered sample listings during project exhibition.",
      link: "https://github.com/hamzasiddiqui-demo/campusbazaar",
    },
    {
      id: "proj-2",
      name: "StudyPulse — Coursework & Exam Planner",
      technologies: "React, Tailwind CSS, Recharts, localStorage",
      description:
        "Lightweight browser planner helping students track assignment deadlines, credit-hour progress, and weekly study streaks.",
      contribution:
        "Built interactive calendar filters, progress visualization charts, and offline persistence with keyboard-accessible forms.",
      outcomes: "Shared with 18 classmates during finals week for course scheduling.",
    },
  ],
  skills: {
    technical: ["JavaScript (ES6+)", "TypeScript", "React", "Node.js", "SQL", "Python", "HTML5 & CSS3"],
    tools: ["Git & GitHub", "Tailwind CSS", "PostgreSQL", "Postman", "VS Code", "Figma"],
    soft: ["Problem Solving", "Clear Written Communication", "Team Collaboration", "Time Management"],
    languages: ["English (Fluent)", "Urdu (Native)"],
  },
  certifications: [
    {
      id: "cert-1",
      title: "Meta Front-End Developer Specialization",
      issuerOrOrg: "Coursera",
      date: "2025",
      detail: "Completed coursework covering React components, hooks, accessibility, and responsive layouts.",
    },
  ],
  workshops: [],
  volunteering: [
    {
      id: "vol-1",
      title: "Peer Programming Mentor",
      issuerOrOrg: "ACM Student Chapter, FAST-NUCES",
      date: "2024 – 2025",
      detail: "Conducted weekly C++ and Data Structures lab review sessions for first-year students.",
    },
  ],
  awards: [
    {
      id: "awd-1",
      title: "Dean's List of Honors",
      issuerOrOrg: "FAST-NUCES Lahore",
      date: "Spring 2024, Fall 2024",
      detail: "Recognized for maintaining SGPA above 3.50 across two consecutive semesters.",
    },
  ],
  activities: [
    {
      id: "act-1",
      title: "Logistics Coordinator",
      issuerOrOrg: "SOFTEC Annual Tech Competition",
      date: "2025",
      detail: "Coordinated scheduling and registration desks for student programming tracks.",
    },
  ],
};

export const SAMPLE_CV_TEXT = `HAMZA SIDDIQUI
Final-Year Computer Science Graduate
Lahore, Pakistan | hamza.siddiqui@example.pk | +92 300 5550194
LinkedIn: linkedin.com/in/hamzasiddiqui-demo | GitHub: github.com/hamzasiddiqui-demo

PROFESSIONAL SUMMARY
Detail-oriented final-year Computer Science student at FAST-NUCES Lahore with academic project experience building full-stack web applications using React, TypeScript, Node.js, and PostgreSQL. Looking for a junior software developer role.

EDUCATION
BS Computer Science — FAST-NUCES, Lahore (2022 – Expected June 2026) | CGPA: 3.48/4.00
Relevant Coursework: Data Structures, Databases, Operating Systems, Software Engineering, Web Programming

EXPERIENCE
Software Engineering Intern — NexBridge Solutions, Lahore (Jun 2025 – Aug 2025)
- Built dashboard UI components using React and Tailwind CSS.
- Fixed responsiveness bugs and helped write tests.
- Created a reusable filterable table module for two internal views.

PROJECTS
CampusBazaar — React, TypeScript, Node.js, Express, PostgreSQL
- Built a campus textbook listing and search platform for university students.
- Designed database schema and REST API endpoints for search and filtering.
- Presented at faculty exhibition with 40+ peer-entered sample listings.

StudyPulse — React, Tailwind CSS, Recharts
- Created a coursework deadline tracker with interactive charts and local persistence.

SKILLS
Technical: JavaScript, TypeScript, React, Node.js, SQL, Python, HTML, CSS
Tools: Git, GitHub, PostgreSQL, Postman, Figma, VS Code
Soft Skills: Problem Solving, Communication, Team Collaboration
Languages: English, Urdu

CERTIFICATIONS
Meta Front-End Developer Specialization — Coursera (2025)

ACTIVITIES & VOLUNTEERING
Peer Programming Mentor — ACM Student Chapter (2024 – 2025)
Logistics Coordinator — SOFTEC (2025)
Dean's List of Honors — Spring 2024, Fall 2024`;

export const SAMPLE_JOB_DESCRIPTION = `Junior Full-Stack Software Engineer — Lahore (Hybrid)
We are looking for a fresh Computer Science or Software Engineering graduate to join our product engineering team.

Essential Requirements:
- BS in Computer Science, Software Engineering, or related discipline.
- Solid foundations in JavaScript/TypeScript and React.
- Understanding of REST APIs with Node.js/Express and relational databases (PostgreSQL or MySQL).
- Familiarity with Git version control and clean pull request workflows.
- Good written and verbal communication skills.

Preferred Requirements:
- Exposure to automated testing (Jest, Vitest, or Playwright).
- Experience deploying applications on Docker or cloud platforms.
- Personal or academic projects demonstrating end-to-end problem solving.
- Familiarity with Next.js or state management libraries.`;

export const SAMPLE_ROADMAP: CareerRoadmapResult = {
  summary:
    "Sample 6-week starter roadmap tailored for a final-year CS student targeting Junior Full-Stack Developer roles in Pakistan. Replace it anytime with your own Gemini-generated roadmap.",
  estimatedWeeks: 6,
  targetRole: "Junior Full-Stack Developer",
  milestones: [
    {
      id: "m-1",
      week: 1,
      title: "TypeScript & React Foundations Audit",
      description: "Solidify core hooks, typed props, component composition, and accessible forms.",
      skills: ["TypeScript", "React Hooks", "Accessibility"],
      projectIdea: "Refactor an older React assignment to strict TypeScript types.",
      learningActivities: [
        "Review React docs on state patterns and custom hooks",
        "Practice discriminated unions and generics in TypeScript",
      ],
      tasks: [
        { id: "t-1-1", label: "Refactor 3 components with strict TypeScript interfaces", completed: true },
        { id: "t-1-2", label: "Build a validated multi-step form with error states", completed: true },
        { id: "t-1-3", label: "Push clean commits with descriptive messages to GitHub", completed: false },
      ],
    },
    {
      id: "m-2",
      week: 2,
      title: "Backend APIs & Relational Data Modeling",
      description: "Design clean REST endpoints, input validation, and normalized PostgreSQL tables.",
      skills: ["Node.js", "Express", "PostgreSQL", "SQL"],
      projectIdea: "Build a small authenticated task API with pagination and filtering.",
      learningActivities: [
        "Practice SQL joins, indexing basics, and parameterized queries",
        "Test endpoints systematically with Postman collections",
      ],
      tasks: [
        { id: "t-2-1", label: "Design schema with foreign keys for a portfolio backend", completed: true },
        { id: "t-2-2", label: "Add structured request validation and error responses", completed: false },
        { id: "t-2-3", label: "Document endpoints in a clear README", completed: false },
      ],
    },
    {
      id: "m-3",
      week: 3,
      title: "Testing & Code Quality Habits",
      description: "Add automated tests and linting so employers trust your engineering workflow.",
      skills: ["Vitest / Jest", "Unit Testing", "Git PRs"],
      projectIdea: "Write unit tests for your API validation helpers and key UI components.",
      learningActivities: [
        "Study testing pyramid basics for junior engineers",
        "Configure ESLint and TypeScript strict checks",
      ],
      tasks: [
        { id: "t-3-1", label: "Write 8–10 focused unit tests for core logic", completed: false },
        { id: "t-3-2", label: "Run type-check and build checks locally", completed: false },
      ],
    },
    {
      id: "m-4",
      week: 4,
      title: "CV Polish & Portfolio Deployment",
      description: "Present academic projects as measurable engineering achievements without exaggeration.",
      skills: ["CV Writing", "GitHub Portfolio", "Deployment"],
      projectIdea: "Polish READMEs with screenshots and clear setup instructions for 2 top projects.",
      learningActivities: [
        "Run your draft through the CareerMate AI CV Analyzer",
        "Tailor project bullets with the Project-to-Experience Converter",
      ],
      tasks: [
        { id: "t-4-1", label: "Export clean 1-page Fresh Graduate CV in PDF & DOCX", completed: false },
        { id: "t-4-2", label: "Update LinkedIn headline and GitHub pinned repos", completed: false },
      ],
    },
    {
      id: "m-5",
      week: 5,
      title: "Data Structures & Technical Interview Drills",
      description: "Strengthen problem-solving speed and practice explaining trade-offs clearly aloud.",
      skills: ["Arrays & Maps", "Recursion", "SQL Queries", "System Basics"],
      projectIdea: "Solve 2 medium/easy coding exercises per study session with complexity notes.",
      learningActivities: [
        "Complete one Technical mock session in AI Interview Simulator",
        "Review HTTP lifecycle, REST vs GraphQL, and browser rendering basics",
      ],
      tasks: [
        { id: "t-5-1", label: "Practice 10 core array, string, and hash map problems", completed: false },
        { id: "t-5-2", label: "Finish a 5-question technical mock interview", completed: false },
      ],
    },
    {
      id: "m-6",
      week: 6,
      title: "Behavioral Stories & Application Readiness",
      description: "Prepare authentic stories from university teamwork and internships for HR panels.",
      skills: ["STAR Method", "Job Matching", "Communication"],
      projectIdea: "Write 4 concise stories covering conflict, debugging, deadlines, and teamwork.",
      learningActivities: [
        "Compare target job descriptions in the Job Compatibility Analyzer",
        "Run a Mixed mock interview focusing on clarity and pacing",
      ],
      tasks: [
        { id: "t-6-1", label: "Draft 4 STAR stories based on real academic projects", completed: false },
        { id: "t-6-2", label: "Complete a final Mixed mock interview", completed: false },
      ],
    },
  ],
  portfolioAdvice: [
    "Pin 2–3 complete projects with clean READMEs instead of 10 unfinished experiments.",
    "Include an architecture diagram or API overview so reviewers grasp your contribution quickly.",
    "State honestly which parts you built individually vs with a team.",
  ],
  careerPrepTasks: [
    { id: "cp-1", label: "Verify email, LinkedIn, and GitHub links work on your exported CV", completed: true },
    { id: "cp-2", label: "Prepare a crisp 60-second self-introduction for recruiter calls", completed: false },
    { id: "cp-3", label: "Customize your CV summary for each target role before applying", completed: false },
  ],
};

export const INITIAL_SAMPLE_ACTIVITIES: ActivityEntry[] = [
  {
    id: "act-init-1",
    title: "Sample CV Draft Loaded",
    detail: "Hamza Siddiqui — Fresh Graduate template (demonstration data)",
    page: "cv-builder",
    timestamp: "Sample entry",
    score: 78,
  },
  {
    id: "act-init-2",
    title: "Sample Roadmap Active",
    detail: "Junior Full-Stack Developer — 3 of 14 tasks checked",
    page: "roadmap",
    timestamp: "Sample entry",
  },
];

export const WEEKLY_PROGRESS_SAMPLE = [
  { week: "Wk 1", hours: 6, score: 62 },
  { week: "Wk 2", hours: 8, score: 68 },
  { week: "Wk 3", hours: 7, score: 71 },
  { week: "Wk 4", hours: 10, score: 76 },
  { week: "Wk 5", hours: 9, score: 80 },
  { week: "Wk 6", hours: 11, score: 84 },
];
