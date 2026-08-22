import type { UserStats, CompletionReward } from "./types";

const XP = { lesson: 50, firstTry: 20, capstone: 250 };

function utcDay(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function dayDiff(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export function streakMultiplier(streak: number) {
  if (streak >= 30) return 1.5;
  if (streak >= 7) return 1.2;
  return 1;
}

export function calculateStreak(
  stats: UserStats,
  activityDate = new Date(),
): { streak: number; maxStreak: number; freezeTokens: number; incremented: boolean } {
  const today = utcDay(activityDate);
  let { currentStreak, maxStreak, freezeTokens } = stats;

  if (stats.lastActivityAt !== today) {
    const gap = stats.lastActivityAt ? dayDiff(stats.lastActivityAt, today) : 1;
    const incremented = gap === 1 || !stats.lastActivityAt;
    if (incremented) currentStreak += 1;
    else if (gap === 2 && freezeTokens > 0) {
      freezeTokens -= 1;
      currentStreak += 1;
    } else currentStreak = 1;

    maxStreak = Math.max(maxStreak, currentStreak);
    if (currentStreak % 10 === 0) freezeTokens = Math.min(2, freezeTokens + 1);
  }

  return { streak: currentStreak, maxStreak, freezeTokens, incremented: false };
}

export function calculateXp(
  isCapstone: boolean,
  firstTry: boolean,
  streak: number,
  alreadyDone: boolean,
): number {
  if (alreadyDone) return 0;
  const base = (isCapstone ? XP.capstone : XP.lesson) + (firstTry ? XP.firstTry : 0);
  return Math.round(base * streakMultiplier(streak));
}

export function buildCompletionReward(
  stats: UserStats,
  opts: { lessonId: string; firstTry: boolean; isCapstone?: boolean },
): CompletionReward {
  const streakCalc = calculateStreak(stats);
  const xpEarned = calculateXp(
    !!opts.isCapstone,
    opts.firstTry,
    streakCalc.streak,
    false,
  );

  return {
    xpEarned,
    streakIncremented: streakCalc.incremented,
    freezeTokenUsed: false,
    newStreakCount: streakCalc.streak,
    unlockedAchievements: [],
  };
}
