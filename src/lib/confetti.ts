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
