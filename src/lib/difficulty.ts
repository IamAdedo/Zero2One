import type { Lesson, Module } from "@/data/curriculum";

export type DifficultyLevel = "beginner" | "intermediate" | "advanced";

export interface DrillDifficultyRating {
  level: DifficultyLevel;
  score: number; // 1 - 100
  label: "Beginner" | "Intermediate" | "Advanced";
  badgeClass: string;
  pillClass: string;
  dotClass: string;
  description: string;
}

/**
 * Calculates a complexity score (1-100) and maps it to a difficulty rating tier:
 * - 1 to 45: Beginner
 * - 46 to 75: Intermediate
 * - 76 to 100: Advanced
 */
export function calculateDrillDifficulty(
  lesson: Pick<Lesson, "id" | "order" | "title" | "starterCode" | "tests" | "isCapstone"> & {
    contentMd?: string;
  },
  module?: Pick<Module, "order" | "title" | "isCapstone" | "isDrill">,
): DrillDifficultyRating {
  let score = 25; // baseline

  // 1. Capstone drills are automatically high complexity
  if (lesson.isCapstone || module?.isCapstone) {
    score = 90;
  } else {
    // 2. Module and lesson sequence order
    const modOrder = module?.order ?? 1;
    const lessonOrder = lesson.order ?? 1;

    if (modOrder <= 2) {
      score = 20 + lessonOrder * 3;
    } else if (modOrder <= 5) {
      score = 45 + (modOrder - 2) * 5 + lessonOrder * 2;
    } else if (modOrder <= 8) {
      score = 65 + (modOrder - 5) * 4 + lessonOrder * 2;
    } else {
      score = 80 + Math.min(15, (modOrder - 8) * 3 + lessonOrder);
    }

    // 3. Test assertions complexity factor
    const testCount = lesson.tests?.length ?? 1;
    if (testCount > 4) {
      score += (testCount - 4) * 3;
    }

    // 4. Code complexity heuristics (keywords and code length)
    const code = (lesson.starterCode || "").toLowerCase();
    const title = (lesson.title || "").toLowerCase();
    const content = (lesson.contentMd || "").toLowerCase();

    const advancedKeywords = [
      "concurrency",
      "mutex",
      "channel",
      "goroutine",
      "asyncio",
      "thread",
      "worker",
      "distributed",
      "algorithm",
      "tree",
      "graph",
      "pointer",
      "memory",
      "deadlock",
      "race condition",
      "streaming",
      "socket",
      "crypto",
    ];

    const beginnerKeywords = [
      "syntax",
      "variables",
      "types",
      "hello",
      "basic",
      "introduction",
      "operators",
      "strings",
      "numbers",
      "functions 101",
      "arrays",
      "loops",
    ];

    for (const kw of advancedKeywords) {
      if (title.includes(kw) || code.includes(kw) || content.includes(kw)) {
        score += 8;
        break;
      }
    }

    for (const kw of beginnerKeywords) {
      if (title.includes(kw)) {
        score -= 10;
        break;
      }
    }
  }

  // Bound score between 10 and 99
  const finalScore = Math.max(12, Math.min(98, score));

  // Determine tier
  if (finalScore <= 45) {
    return {
      level: "beginner",
      score: finalScore,
      label: "Beginner",
      badgeClass:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15",
      pillClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-500",
      dotClass: "bg-emerald-500",
      description: "Foundational syntax and logic concepts suitable for newcomers.",
    };
  }

  if (finalScore <= 75) {
    return {
      level: "intermediate",
      score: finalScore,
      label: "Intermediate",
      badgeClass:
        "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/15",
      pillClass: "border-amber-500/40 bg-amber-500/15 text-amber-500",
      dotClass: "bg-amber-500",
      description: "Data structures, asynchronous workflows, and functional mechanics.",
    };
  }

  return {
    level: "advanced",
    score: finalScore,
    label: "Advanced",
    badgeClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15",
    pillClass: "border-rose-500/40 bg-rose-500/15 text-rose-500",
    dotClass: "bg-rose-500",
    description: "Complex system design, concurrency constraints, and edge-case drills.",
  };
}
