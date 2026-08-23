import { useCallback, useEffect, useState } from "react";
import type { Track, Module, Lesson } from "@/data/curriculum";

export type PlacementMode = "beginner" | "test_out";

export type Achievement = {
  id: string;
  code: string;
  title: string;
  description: string;
  iconName: string;
};

export type UnlockedAchievement = {
  achievementId: string;
  unlockedAt: string;
};

export type ProfileState = {
  xpTotal: number;
  currentStreak: number;
  maxStreak: number;
  freezeTokens: number;
  lastActiveDay: string | null;
  completed: Record<string, { firstTry: boolean; byPlacement: boolean }>;
  placement: Record<string, PlacementMode>;
  unlockedAchievements: UnlockedAchievement[];
};

const STORAGE_KEY = "zero2one.profile.v1";

export const emptyProfile: ProfileState = {
  xpTotal: 0,
  currentStreak: 0,
  maxStreak: 0,
  freezeTokens: 0,
  lastActiveDay: null,
  completed: {},
  placement: {},
  unlockedAchievements: [],
};

const XP = { lesson: 50, firstTry: 20, capstone: 250 };

export function streakMultiplier(streak: number) {
  if (streak >= 30) return 1.5;
  if (streak >= 7) return 1.2;
  return 1;
}

function utcDay(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function dayDiff(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export function awardPass(
  profile: ProfileState,
  opts: { lessonId: string; firstTry: boolean; isCapstone?: boolean },
): { next: ProfileState; xpGained: number } {
  const today = utcDay();
  let { currentStreak, maxStreak, freezeTokens } = profile;

  if (profile.lastActiveDay !== today) {
    const gap = profile.lastActiveDay ? dayDiff(profile.lastActiveDay, today) : 1;
    if (gap === 1 || !profile.lastActiveDay) currentStreak += 1;
    else if (gap === 2 && freezeTokens > 0) {
      freezeTokens -= 1;
      currentStreak += 1;
    } else currentStreak = 1;

    maxStreak = Math.max(maxStreak, currentStreak);
    if (currentStreak % 10 === 0) freezeTokens = Math.min(2, freezeTokens + 1);
  }

  const alreadyDone = !!profile.completed[opts.lessonId];
  const base = (opts.isCapstone ? XP.capstone : XP.lesson) + (opts.firstTry ? XP.firstTry : 0);
  const xpGained = alreadyDone ? 0 : Math.round(base * streakMultiplier(currentStreak));

  const next = {
    ...profile,
    currentStreak,
    maxStreak,
    freezeTokens,
    lastActiveDay: today,
    xpTotal: profile.xpTotal + xpGained,
    completed: {
      ...profile.completed,
      [opts.lessonId]: { firstTry: opts.firstTry, byPlacement: false },
    },
  };

  return { next: checkAchievements(next), xpGained };
}

export function applyPlacement(
  profile: ProfileState,
  opts: { trackId: string; mode: PlacementMode; clearedLessonIds: string[] },
): ProfileState {
  const completed = { ...profile.completed };
  for (const id of opts.clearedLessonIds) {
    completed[id] = { firstTry: false, byPlacement: true };
  }
  const next = {
    ...profile,
    completed,
    xpTotal: profile.xpTotal + opts.clearedLessonIds.length * 25,
    placement: { ...profile.placement, [opts.trackId]: opts.mode },
  };
  return checkAchievements(next);
}

const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_test",
    code: "first_test",
    title: "First Test",
    description: "Pass your first lesson test suite.",
    iconName: "FlaskConical",
  },
  {
    id: "streak_7",
    code: "streak_7",
    title: "7-Day Streak",
    description: "Maintain a 7-day learning streak.",
    iconName: "Flame",
  },
  {
    id: "streak_30",
    code: "streak_30",
    title: "30-Day Streak",
    description: "Maintain a 30-day learning streak.",
    iconName: "Flame",
  },
  {
    id: "capstone_1",
    code: "capstone_1",
    title: "Capstone Completer",
    description: "Complete your first capstone project.",
    iconName: "Trophy",
  },
  {
    id: "test_out",
    code: "test_out",
    title: "Test Out Elite",
    description: "Test out of a track using placement diagnostics.",
    iconName: "Zap",
  },
];

function checkAchievements(profile: ProfileState): ProfileState {
  const unlocked = new Set(profile.unlockedAchievements.map((a) => a.achievementId));
  const newUnlocks: UnlockedAchievement[] = [];

  const completedCount = Object.keys(profile.completed).length;
  if (completedCount >= 1 && !unlocked.has("first_test")) {
    newUnlocks.push({ achievementId: "first_test", unlockedAt: new Date().toISOString() });
  }

  if (profile.currentStreak >= 7 && !unlocked.has("streak_7")) {
    newUnlocks.push({ achievementId: "streak_7", unlockedAt: new Date().toISOString() });
  }

  if (profile.currentStreak >= 30 && !unlocked.has("streak_30")) {
    newUnlocks.push({ achievementId: "streak_30", unlockedAt: new Date().toISOString() });
  }

  const capstonesCompleted = Object.entries(profile.completed).filter(
    ([_, v]) => v.byPlacement === false,
  ).length;
  if (capstonesCompleted >= 1 && !unlocked.has("capstone_1")) {
    newUnlocks.push({ achievementId: "capstone_1", unlockedAt: new Date().toISOString() });
  }

  const testOutUsed = Object.values(profile.placement).some((m) => m === "test_out");
  if (testOutUsed && !unlocked.has("test_out")) {
    newUnlocks.push({ achievementId: "test_out", unlockedAt: new Date().toISOString() });
  }

  if (newUnlocks.length === 0) return profile;

  return {
    ...profile,
    unlockedAchievements: [...profile.unlockedAchievements, ...newUnlocks],
  };
}

export function useProfile() {
  const [profile, setProfile] = useState<ProfileState>(emptyProfile);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setProfile({ ...emptyProfile, ...(JSON.parse(raw) as ProfileState) });
    } catch {
      /* ignore corrupt state */
    }
    setLoaded(true);
  }, []);

  const update = useCallback((next: ProfileState) => {
    setProfile(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  }, []);

  return { profile, update, loaded };
}
