export interface PlacementChallenge {
  checkpointModuleOrder: number;
  trackId: string;
  title: string;
  description: string;
  timeLimitMinutes: number;
  testRunnerType: "webcontainer" | "pyodide" | "wasm" | "vibe_eval";
  starterCode: string;
  testSuiteJson: {
    tests: Array<{ name: string; code: string; weight: number }>;
  };
  vibeEvalCriteria?: {
    maxPromptTokens: number;
    requiredKeywords: string[];
    rubricPrompt: string;
  };
}

export interface PlacementResult {
  userId: string;
  trackId: string;
  checkpointModuleOrder: number;
  passed: boolean;
  scorePercentage: number;
  unlockedModuleIds: string[];
  xpGranted: number;
}
