import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  calculateDrillDifficulty,
  type DifficultyLevel,
  type DrillDifficultyRating,
} from "@/lib/difficulty";
import type { Lesson, Module } from "@/data/curriculum";

interface DifficultyBadgeProps {
  lesson?: Pick<Lesson, "id" | "order" | "title" | "starterCode" | "tests" | "isCapstone"> & {
    contentMd?: string;
  };
  module?: Pick<Module, "order" | "title" | "isCapstone" | "isDrill">;
  level?: DifficultyLevel;
  showScore?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function DifficultyBadge({
  lesson,
  module,
  level: explicitLevel,
  showScore = false,
  size = "sm",
  className = "",
}: DifficultyBadgeProps) {
  const rating: DrillDifficultyRating = lesson
    ? calculateDrillDifficulty(lesson, module)
    : explicitLevel === "advanced"
      ? {
          level: "advanced",
          score: 85,
          label: "Advanced",
          badgeClass: "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
          pillClass: "border-rose-500/40 bg-rose-500/15 text-rose-500",
          dotClass: "bg-rose-500",
          description: "Complex system design and concurrency constraints.",
        }
      : explicitLevel === "intermediate"
        ? {
            level: "intermediate",
            score: 60,
            label: "Intermediate",
            badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
            pillClass: "border-amber-500/40 bg-amber-500/15 text-amber-500",
            dotClass: "bg-amber-500",
            description: "Data structures and asynchronous mechanics.",
          }
        : {
            level: "beginner",
            score: 30,
            label: "Beginner",
            badgeClass:
              "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            pillClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-500",
            dotClass: "bg-emerald-500",
            description: "Foundational syntax and logic concepts.",
          };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-xs font-medium tracking-tight ${
        rating.badgeClass
      } ${size === "md" ? "text-xs px-2.5 py-1" : "text-[11px]"} ${className}`}
      title={`${rating.label} Difficulty (Complexity Score: ${rating.score}/100) — ${rating.description}`}
    >
      <span className={`size-1.5 rounded-full ${rating.dotClass} animate-pulse`} />
      <span>{rating.label}</span>
      {showScore && <span className="opacity-70 text-[10px]">({rating.score})</span>}
    </span>
  );
}
