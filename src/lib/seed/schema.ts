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
