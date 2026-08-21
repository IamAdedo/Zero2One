export interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
  durationMs: number;
  hidden?: boolean;
}

export interface ExecutionResponse {
  success: boolean;
  logs: string[];
  testResults: TestResult[];
  executionTimeMs: number;
}

export interface ExecutionRequest {
  language: "typescript" | "javascript" | "python" | "go";
  code: string;
  testSuiteJson: {
    tests: Array<{ name: string; code: string; hidden?: boolean }>;
  };
}
