import type { RuleCheckResult, VibeEvalRequest } from "./types";

export function gradePromptAndRules(request: VibeEvalRequest): RuleCheckResult[] {
  const checks: RuleCheckResult[] = [];
  const text = `${request.promptText}\n${request.cursorRulesText ?? ""}`;

  const tokens = Math.round(text.length / 4);
  checks.push({
    ruleName: "token budget",
    passed: tokens <= request.evalCriteria.maxPromptTokens,
    message: `Token count: ${tokens}. Limit: ${request.evalCriteria.maxPromptTokens}.`,
  });

  for (const keyword of request.evalCriteria.requiredKeywords) {
    const found = text.toLowerCase().includes(keyword.toLowerCase());
    checks.push({
      ruleName: `keyword: ${keyword}`,
      passed: found,
      message: found
        ? `Required keyword present: ${keyword}`
        : `Missing required keyword: ${keyword}`,
    });
  }

  return checks;
}
