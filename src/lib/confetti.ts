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
