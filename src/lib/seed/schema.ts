export type SeedTrack = {
  title: string;
  slug: string;
  type: "language" | "role_frontend" | "role_backend" | "role_fullstack" | "vibe_coding";
  primaryLanguage: string;
  description: string;
  estimatedHours: number;
};

export type SeedModule = {
  trackSlug: string;
  sequenceOrder: number;
  title: string;
  description: string;
  isCapstone: boolean;
  isDrill: boolean;
};

export type SeedLesson = {
  moduleSlug: string;
  sequenceOrder: number;
  title: string;
  contentMd: string;
  starterCode: string;
  language: "javascript" | "python" | "typescript" | "go";
  runner: "webcontainer" | "pyodide" | "wasm" | "judge0";
  tests: Array<{
    name: string;
    assert: string;
    hidden?: boolean;
  }>;
};

export type SeedVibeSpec = {
  moduleSlug: string;
  prdTemplate: string;
  systemRules?: string;
  targetPrompt: string;
  evalCriteria: string[];
  expectedOutputFiles: string[];
};

export type SeedAchievement = {
  code: string;
  title: string;
  description: string;
  iconName: string;
};

export type SeedPayload = {
  tracks: SeedTrack[];
  modules: SeedModule[];
  lessons: SeedLesson[];
  vibeSpecs: SeedVibeSpec[];
  achievements: SeedAchievement[];
};

export const PathwayTypeEnum = ["TRACK", "COURSE"] as const;
export type PathwayType = (typeof PathwayTypeEnum)[number];

export const CourseCategoryEnum = [
  "BACKEND",
  "FRONTEND",
  "DEVOPS",
  "AI_ENGINEERING",
  "SYSTEMS",
] as const;
export type CourseCategory = (typeof CourseCategoryEnum)[number];

export const CareerTrackSchema = {
  id: "",
  slug: "",
  title: "",
  description: "",
  targetRole: "",
  courseIds: [],
  estimatedHours: 0,
  totalModules: 0,
  badgeUrl: "",
};

export const CourseSchema = {
  id: "",
  slug: "",
  title: "",
  technology: "",
  category: "FRONTEND",
  description: "",
  moduleIds: [],
  checkpointModuleIds: [],
  estimatedMinutes: 0,
  icon: "",
};
