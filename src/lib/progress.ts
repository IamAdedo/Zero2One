import { useCallback, useEffect, useState } from "react";
import {
  tracks,
  getModules,
  getLessons,
  type Track,
  type Module,
  type Lesson,
} from "@/data/curriculum";
import { useAuth } from "@/lib/supabase/auth-context";
import { syncLocalToSupabase } from "@/lib/supabase/sync";
import { evaluateMilestones, type MilestoneBadge } from "@/lib/milestones";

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
  completed: Record<string, { firstTry: boolean; byPlacement: boolean; completedAt?: string }>;
  placement: Record<string, PlacementMode>;
  activeTrackId?: string;
  unlockedAchievements: UnlockedAchievement[];
  activityLog?: Record<string, number>;
  user?: {
    id?: string;
    email?: string;
    username?: string;
    avatar_url?: string | null;
    bio?: string | null;
    timezone_offset?: string;
  };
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
  activeTrackId: undefined,
  unlockedAchievements: [],
  activityLog: {},
};

const XP = { lesson: 50, firstTry: 20, capstone: 250 };

export function streakMultiplier(streak: number) {
  if (streak >= 30) return 1.5;
  if (streak >= 7) return 1.2;
  return 1;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function loadProfile(): ProfileState {
  if (typeof window === "undefined") return emptyProfile;
  try {
    const raw = window.localStorage?.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProfileState> | null;
      if (parsed && typeof parsed === "object") {
        return {
          ...emptyProfile,
          ...parsed,
          completed:
            parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {},
          placement:
            parsed.placement && typeof parsed.placement === "object" ? parsed.placement : {},
          unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
            ? parsed.unlockedAchievements
            : [],
          activityLog:
            parsed.activityLog && typeof parsed.activityLog === "object" ? parsed.activityLog : {},
        };
      }
    }
  } catch {
    // ignore
  }
  return emptyProfile;
}

export function saveProfile(profile: ProfileState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // storage full or unavailable
  }
}

export function awardPass(
  profile: ProfileState,
  opts: { lessonId: string; firstTry: boolean; isCapstone: boolean },
): { next: ProfileState; xpGained: number; newlyUnlockedMilestones: MilestoneBadge[] } {
  const todayStr = today();
  let streak = profile.currentStreak;
  let freezeTokens = profile.freezeTokens;
  let freezeTokenUsed = false;

  if (profile.lastActiveDay !== todayStr) {
    const gap = profile.lastActiveDay
      ? Math.round((Date.parse(todayStr) - Date.parse(profile.lastActiveDay)) / 86_400_000)
      : 1;
    if (gap === 1 || !profile.lastActiveDay) {
      streak = streak + 1;
    } else if (gap === 2 && freezeTokens > 0) {
      freezeTokens -= 1;
      freezeTokenUsed = true;
      streak = streak + 1;
    } else {
      streak = 1;
    }
  }

  if (streak > 0 && streak % 10 === 0) {
    freezeTokens = Math.min(2, freezeTokens + 1);
  }

  let xp = opts.isCapstone ? XP.capstone : XP.lesson;
  if (opts.firstTry) xp += XP.firstTry;
  xp = Math.round(xp * streakMultiplier(streak));

  const updated: ProfileState = {
    ...profile,
    xpTotal: profile.xpTotal + xp,
    currentStreak: streak,
    maxStreak: Math.max(profile.maxStreak, streak),
    freezeTokens,
    lastActiveDay: todayStr,
    completed: {
      ...profile.completed,
      [opts.lessonId]: {
        firstTry: opts.firstTry,
        byPlacement: false,
        completedAt: new Date().toISOString(),
      },
    },
    activityLog: {
      ...(profile.activityLog || {}),
      [todayStr]: ((profile.activityLog || {})[todayStr] || 0) + 1,
    },
  };

  // Evaluate any newly earned module or track mastery milestones
  const { nextProfile, newlyUnlocked, xpGainedFromMilestones } = evaluateMilestones(updated);

  saveProfile(nextProfile);
  return {
    next: nextProfile,
    xpGained: xp + xpGainedFromMilestones,
    newlyUnlockedMilestones: newlyUnlocked,
  };
}

export function applyPlacement(
  profile: ProfileState,
  opts: { trackId: string; mode: PlacementMode; clearedLessonIds: string[] },
): ProfileState {
  const updated: ProfileState = {
    ...profile,
    placement: {
      ...profile.placement,
      [opts.trackId]: opts.mode,
    },
    completed: {
      ...profile.completed,
      ...Object.fromEntries(
        opts.clearedLessonIds.map((id) => [id, { firstTry: false, byPlacement: true }]),
      ),
    },
  };

  const { nextProfile } = evaluateMilestones(updated);
  saveProfile(nextProfile);
  return nextProfile;
}

export function useProfile() {
  const { state, signOut } = useAuth();
  const [profile, setProfile] = useState<ProfileState>(emptyProfile);

  useEffect(() => {
    const local = loadProfile();
    // Re-evaluate milestones to ensure full retroactive sync
    const { nextProfile } = evaluateMilestones(local);
    if (nextProfile.unlockedAchievements.length !== local.unlockedAchievements.length) {
      saveProfile(nextProfile);
      setProfile(nextProfile);
    } else {
      setProfile(local);
    }
  }, []);

  useEffect(() => {
    if (state.profile) {
      setProfile((prev) => ({
        ...prev,
        xpTotal: state.profile!.xpTotal,
        currentStreak: state.profile!.currentStreak,
        maxStreak: state.profile!.maxStreak,
        freezeTokens: state.profile!.freezeTokens,
        lastActiveDay: state.profile!.lastActiveDay,
        completed: state.profile!.completed,
        placement: state.profile!.placement,
        activeTrackId: state.profile!.activeTrackId ?? prev.activeTrackId,
        unlockedAchievements: state.profile!.unlockedAchievements,
        activityLog: state.profile!.activityLog ?? prev.activityLog,
        user: state.profile!.user ?? prev.user,
      }));
    }
  }, [state.profile]);

  const update = useCallback(
    async (next: Partial<ProfileState>) => {
      const merged = { ...profile, ...next };
      setProfile(merged);
      saveProfile(merged);
      const userId = state.user?.id;
      if (userId) await syncLocalToSupabase(userId);
    },
    [profile, state.user?.id],
  );

  const setActiveTrack = useCallback(
    async (trackId: string) => {
      await update({ activeTrackId: trackId });
    },
    [update],
  );

  return { profile, update, setActiveTrack, signOut };
}

export function useSupabaseProfile() {
  return useProfile();
}

export type TrackProgress = {
  track: Track;
  completedLessons: number;
  totalLessons: number;
  percentage: number;
  isCompleted: boolean;
  isStarted: boolean;
  isTestedOut: boolean;
  testedOutCount: number;
};

export type CareerTracksSummary = {
  tracksProgress: TrackProgress[];
  overallPercentage: number;
  totalCompletedLessons: number;
  totalLessons: number;
  completedTracksCount: number;
  inProgressTracksCount: number;
  notStartedTracksCount: number;
  averageTrackPercentage: number;
};

export function calculateTrackProgress(track: Track, profile: ProfileState): TrackProgress {
  const modules = getModules(track.id);
  const lessons = modules.flatMap((m) => getLessons(m.id));
  const totalLessons = lessons.length;
  const completedLessons = lessons.filter((l) => Boolean(profile.completed[l.id])).length;
  const testedOutCount = lessons.filter((l) =>
    Boolean(profile.completed[l.id]?.byPlacement),
  ).length;
  const percentage =
    totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;
  const isTestedOut = profile.placement[track.id] === "test_out";
  const isStarted = percentage > 0 || Boolean(profile.placement[track.id]);
  const isCompleted = percentage === 100;

  return {
    track,
    completedLessons,
    totalLessons,
    percentage,
    isCompleted,
    isStarted,
    isTestedOut,
    testedOutCount,
  };
}

export function calculateCareerTracksSummary(profile: ProfileState): CareerTracksSummary {
  const tracksProgress = tracks.map((track) => calculateTrackProgress(track, profile));
  const totalCompletedLessons = tracksProgress.reduce((sum, tp) => sum + tp.completedLessons, 0);
  const totalLessons = tracksProgress.reduce((sum, tp) => sum + tp.totalLessons, 0);
  const overallPercentage =
    totalLessons > 0 ? Math.min(100, Math.round((totalCompletedLessons / totalLessons) * 100)) : 0;
  const completedTracksCount = tracksProgress.filter((tp) => tp.isCompleted).length;
  const inProgressTracksCount = tracksProgress.filter(
    (tp) => tp.isStarted && !tp.isCompleted,
  ).length;
  const notStartedTracksCount = tracksProgress.filter((tp) => !tp.isStarted).length;
  const averageTrackPercentage =
    tracksProgress.length > 0
      ? Math.round(
          tracksProgress.reduce((sum, tp) => sum + tp.percentage, 0) / tracksProgress.length,
        )
      : 0;

  return {
    tracksProgress,
    overallPercentage,
    totalCompletedLessons,
    totalLessons,
    completedTracksCount,
    inProgressTracksCount,
    notStartedTracksCount,
    averageTrackPercentage,
  };
}

export function getNextLessonForTrack(
  trackId: string,
  profile: ProfileState,
): {
  lesson: Lesson | null;
  module: Module | null;
  lessonIndex: number;
  totalLessons: number;
} {
  const modules = getModules(trackId);
  const allLessons = modules.flatMap((m) => getLessons(m.id));
  const totalLessons = allLessons.length;

  for (const mod of modules) {
    const lessons = getLessons(mod.id);
    for (const lesson of lessons) {
      if (!profile.completed[lesson.id]) {
        const lessonIndex = allLessons.findIndex((l) => l.id === lesson.id);
        return { lesson, module: mod, lessonIndex: lessonIndex + 1, totalLessons };
      }
    }
  }

  // If all completed or none
  if (allLessons.length > 0) {
    return {
      lesson: allLessons[0],
      module: modules[0] ?? null,
      lessonIndex: 1,
      totalLessons,
    };
  }

  return { lesson: null, module: null, lessonIndex: 0, totalLessons: 0 };
}
