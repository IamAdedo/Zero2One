import confetti from "canvas-confetti";
import { toast } from "sonner";

/**
 * Triggers a dual-burst celebratory confetti animation on drill success.
 */
export function triggerDrillSuccessConfetti() {
  if (typeof window === "undefined") return;

  // Primary burst from center-bottom
  confetti({
    particleCount: 60,
    spread: 70,
    origin: { y: 0.65 },
    colors: ["#22c55e", "#06b6d4", "#eab308", "#3b82f6", "#a855f7"],
    disableForReducedMotion: true,
  });

  // Secondary side cannons for enhanced celebration
  setTimeout(() => {
    confetti({
      particleCount: 35,
      angle: 60,
      spread: 55,
      origin: { x: 0.1, y: 0.7 },
      colors: ["#22c55e", "#06b6d4", "#f59e0b"],
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: 35,
      angle: 120,
      spread: 55,
      origin: { x: 0.9, y: 0.7 },
      colors: ["#22c55e", "#06b6d4", "#a855f7"],
      disableForReducedMotion: true,
    });
  }, 180);
}

/**
 * Dispatches an elevated celebration toast notification with bonus XP and streak stats.
 */
export function notifyDrillSuccess(opts: {
  title: string;
  xpGained: number;
  firstTry?: boolean;
  streakDays?: number;
}) {
  triggerDrillSuccessConfetti();

  const firstTryText = opts.firstTry ? " • 🌟 First-Try Clean Pass (+20 XP Bonus)" : "";
  const streakText = opts.streakDays ? `🔥 ${opts.streakDays}-day streak active` : "Drill mastered";

  toast.success(`🎉 Test Suite Passed: ${opts.title}`, {
    description: `+${opts.xpGained} XP earned${firstTryText}. ${streakText}!`,
    duration: 4500,
  });
}

/**
 * Triggers an expansive, multi-stage particle confetti celebration
 * specifically when a user successfully completes a technical module.
 */
export function triggerModuleCompletionConfetti() {
  if (typeof window === "undefined") return;

  const count = 180;
  const defaults = {
    origin: { y: 0.7 },
    disableForReducedMotion: true,
  };

  function fire(particleRatio: number, opts: confetti.Options) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  }

  fire(0.25, {
    spread: 35,
    startVelocity: 60,
    colors: ["#6366f1", "#10b981", "#f59e0b", "#ec4899"],
  });
  fire(0.2, {
    spread: 60,
    colors: ["#3b82f6", "#a855f7", "#06b6d4"],
  });
  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
    colors: ["#22c55e", "#eab308", "#f97316"],
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 30,
    decay: 0.92,
    scalar: 1.2,
  });
  fire(0.1, {
    spread: 130,
    startVelocity: 50,
  });
}

/**
 * Dispatches an elevated celebration toast notification and triggers the particle confetti
 * effect when a user completes all units within a curriculum module.
 */
export function notifyModuleCompletion(opts: {
  moduleTitle: string;
  xpReward?: number;
  isCapstone?: boolean;
}) {
  triggerModuleCompletionConfetti();

  const xpText = opts.xpReward ? ` • +${opts.xpReward} XP awarded` : "";
  const header = opts.isCapstone ? "🏆 Capstone Conquered!" : "🎉 Module Completed!";

  toast.success(`${header} ${opts.moduleTitle}`, {
    description: `All lessons and drills in this module are now 100% completed${xpText}!`,
    duration: 6000,
  });
}

/**
 * Dispatches feedback toast when a user completes a lesson tutorial phase (knowledge check passed, drill unlocked).
 */
export function notifyLessonPhaseComplete(opts: {
  lessonTitle: string;
  order: number;
  unlockedDrill?: boolean;
}) {
  toast.success(`💡 Concept Phase Completed: Lesson ${opts.order}`, {
    description: opts.unlockedDrill
      ? `Knowledge check verified for "${opts.lessonTitle}". Hands-on drill is now unlocked!`
      : `Concept mastered for "${opts.lessonTitle}". Proceed to Phase 2 to write code.`,
    duration: 5000,
  });
}

/**
 * Dispatches feedback when switching between lesson and drill phases.
 */
export function notifyPhaseTransition(phase: "LESSON" | "DRILL", lessonTitle: string) {
  if (phase === "DRILL") {
    toast.info("Switched to Phase 2: Hands-On Drill", {
      description: `Implement solution and satisfy specification tests for "${lessonTitle}".`,
      duration: 3500,
    });
  } else {
    toast.info("Switched to Phase 1: Concept Lesson", {
      description: `Reviewing technical concepts and interactive code examples for "${lessonTitle}".`,
      duration: 3000,
    });
  }
}

/**
 * Dispatches feedback for in-browser interactive code editor executions.
 */
export function notifyCodeExecution(opts: {
  success: boolean;
  durationMs: number;
  outputCount?: number;
  errorMessage?: string;
}) {
  if (opts.success) {
    toast.success("Code executed successfully", {
      description: `Output rendered in ${opts.durationMs}ms${opts.outputCount ? ` (${opts.outputCount} log statement${opts.outputCount > 1 ? "s" : ""})` : ""}.`,
      duration: 3000,
    });
  } else {
    toast.error("Execution encountered an issue", {
      description: opts.errorMessage || "Check the console output below for error details.",
      duration: 4500,
    });
  }
}
