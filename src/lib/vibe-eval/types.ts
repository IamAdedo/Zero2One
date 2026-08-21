export interface RuleCheckResult {
  ruleName: string;
  passed: boolean;
  message: string;
}

export interface VibeEvalRequest {
  moduleId: string;
  promptText: string;
  cursorRulesText?: string;
  generatedCodeMap?: Record<string, string>;
  evalCriteria: {
    maxPromptTokens: number;
    requiredKeywords: string[];
    forbiddenPatterns: string[];
    requiredFiles?: string[];
    rubricPrompt: string;
  };
}

export interface VibeEvalResponse {
  passed: boolean;
  score: number;
  tokenCount: number;
  checks: RuleCheckResult[];
  llmFeedback: string;
}
