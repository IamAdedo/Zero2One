import { z } from "zod";

export const StandardTestSchema = z.object({
  name: z.string(),
  code: z.string(),
  isHidden: z.boolean().default(false),
});

export const LessonContentSchema = z.object({
  sequenceOrder: z.number().int().min(1).max(50),
  title: z.string().min(3),
  description: z.string(),
  isCapstone: z.boolean().default(false),
  contentMd: z.string(),
  starterCode: z.string(),
  testRunnerType: z.enum(["webcontainer", "pyodide", "wasm", "judge0"]),
  testSuiteJson: z.object({
    tests: z.array(StandardTestSchema),
  }),
});

export const VibeCodingSpecSchema = z.object({
  sequenceOrder: z.number().int().min(1).max(50),
  title: z.string(),
  prdTemplate: z.string(),
  systemRules: z.string(),
  targetPrompt: z.string(),
  evalCriteria: z.object({
    maxPromptTokens: z.number().default(2000),
    requiredKeywords: z.array(z.string()),
    forbiddenPatterns: z.array(z.string()),
    rubricPrompt: z.string(),
  }),
  expectedOutputFiles: z.record(z.string(), z.string()),
});
