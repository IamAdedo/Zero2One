import { useCallback, useEffect, useState } from "react";

export type PlacementMode = "beginner" | "test_out";

export type ProfileState = {
  xpTotal: number;
  currentStreak: number;
  maxStreak: number;
  freezeTokens: number;
  lastActiveDay: string | null;
  completed: Record<string, { firstTry: boolean; byPlacement: boolean }>;
  placement: Record<string, PlacementMode>;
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

  return {
    xpGained,
    next: {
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
    },
  };
}

export function applyPlacement(
  profile: ProfileState,
  opts: { trackId: string; mode: PlacementMode; clearedLessonIds: string[] },
): ProfileState {
  const completed = { ...profile.completed };
  for (const id of opts.clearedLessonIds) {
    completed[id] = { firstTry: false, byPlacement: true };
  }
  return {
    ...profile,
    completed,
    xpTotal: profile.xpTotal + opts.clearedLessonIds.length * 25,
    placement: { ...profile.placement, [opts.trackId]: opts.mode },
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
