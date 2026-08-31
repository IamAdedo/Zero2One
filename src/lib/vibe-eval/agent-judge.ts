import type { RuleCheckResult, VibeEvalRequest, VibeEvalResponse } from "./types";
import { runStaticChecks } from "./ast-checker";
import { gradePromptAndRules } from "./prompt-grader";

const DEFAULT_ENDPOINT = "/api/vibe-eval/llm-judge";

type LlmJudgeRequest = {
  model?: string;
  prompt: string;
  generatedCodeMap?: Record<string, string>;
};

type LlmJudgeResponse = {
  score: number;
  passed: boolean;
  feedback: string;
  ruleResults: Array<{ ruleName: string; passed: boolean; message: string }>;
};

async function callLlmJudge(request: LlmJudgeRequest): Promise<LlmJudgeResponse> {
  const response = await fetch(DEFAULT_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...request, model: request.model }),
  });

  if (!response.ok) {
    throw new Error(`LLM judge failed: ${response.status}`);
  }

  return response.json() as Promise<LlmJudgeResponse>;
}

export async function evaluateVibeSubmission(request: VibeEvalRequest): Promise<VibeEvalResponse> {
  const staticChecks = runStaticChecks(request);
  const promptChecks = gradePromptAndRules(request);

  const checks = [...staticChecks, ...promptChecks];

  let llmFeedback = "";
  let score = 0;
  let passed = false;

  try {
    const judgeResponse = await callLlmJudge({
      prompt: request.evalCriteria.rubricPrompt,
      generatedCodeMap: request.generatedCodeMap ?? {},
    });

    score = judgeResponse.score;
    passed = judgeResponse.passed;
    llmFeedback = judgeResponse.feedback;
    checks.push(...judgeResponse.ruleResults);
  } catch (error) {
    llmFeedback = `LLM judge unavailable: ${(error as Error).message}`;
    score = Math.round((checks.filter((c) => c.passed).length / Math.max(1, checks.length)) * 100);
    passed = score >= 70;
  }

  return {
    passed,
    score,
    tokenCount: Math.round(
      (request.promptText.length + (request.cursorRulesText?.length ?? 0)) / 4,
    ),
    checks,
    llmFeedback,
  };
}
