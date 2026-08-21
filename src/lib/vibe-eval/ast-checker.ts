import type { RuleCheckResult, VibeEvalRequest } from "./types";

export function runStaticChecks(request: VibeEvalRequest): RuleCheckResult[] {
  const checks: RuleCheckResult[] = [];
  const files = request.generatedCodeMap ?? {};
  const combined = Object.values(files).join("\n");

  if (request.evalCriteria.forbiddenPatterns.length) {
    for (const pattern of request.evalCriteria.forbiddenPatterns) {
      const found = combined.includes(pattern);
      checks.push({
        ruleName: `forbidden: ${pattern}`,
        passed: !found,
        message: found
          ? `Forbidden pattern detected: ${pattern}`
          : `Pattern not found: ${pattern}`,
      });
    }
  }

  if (request.evalCriteria.requiredFiles?.length) {
    for (const file of request.evalCriteria.requiredFiles) {
      const exists = file in files;
      checks.push({
        ruleName: `required file: ${file}`,
        passed: exists,
        message: exists
          ? `Required file exists: ${file}`
          : `Missing required file: ${file}`,
      });
    }
  }

  const hasNamedExport = /\bexport\s+(const|function|class|default)\b/.test(combined);
  checks.push({
    ruleName: "named exports present",
    passed: hasNamedExport,
    message: hasNamedExport
      ? "At least one named export detected."
      : "No named exports found.",
  });

  const noInlineStyle = !/style=\{\{/.test(combined);
  checks.push({
    ruleName: "no inline styles",
    passed: noInlineStyle,
    message: noInlineStyle
      ? "No inline style objects detected."
      : "Inline style object usage detected.",
  });

  const noAnyType = !/\bany\b/.test(combined);
  checks.push({
    ruleName: "no any types",
    passed: noAnyType,
    message: noAnyType
      ? "No explicit any types detected."
      : "Explicit any type usage detected.",
  });

  return checks;
}
