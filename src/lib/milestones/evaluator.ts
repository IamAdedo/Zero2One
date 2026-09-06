import {
  tracks,
  modules,
  getModules,
  getLessons,
  type Track,
  type Module,
} from "@/data/curriculum";
import type { ProfileState, UnlockedAchievement } from "@/lib/progress";
import type { MilestoneBadge, MilestoneProgress } from "./types";
import {
  getAllMilestones,
  getTrackMasteryBadges,
  TRACK_VOLUME_MILESTONES,
  MODULE_VOLUME_MILESTONES,
  PRACTICE_MILESTONES,
  createModuleMilestoneBadge,
  getMilestoneById,
} from "./catalog";

export interface MilestoneEvaluationResult {
  nextProfile: ProfileState;
  newlyUnlocked: MilestoneBadge[];
  xpGainedFromMilestones: number;
}

/**
 * Helper to check if a specific module is 100% completed
 */
export function isModuleCompleted(moduleId: string, profile: ProfileState): boolean {
  const moduleLessons = getLessons(moduleId);
  if (moduleLessons.length === 0) return false;
  return moduleLessons.every((l) => Boolean(profile.completed[l.id]));
}

/**
 * Helper to check if a specific track is 100% completed
 */
export function isTrackCompleted(trackId: string, profile: ProfileState): boolean {
  const trackModules = getModules(trackId);
  if (trackModules.length === 0) return false;
  const allLessons = trackModules.flatMap((m) => getLessons(m.id));
  if (allLessons.length === 0) return false;
  return allLessons.every((l) => Boolean(profile.completed[l.id]));
}

/**
 * Get all completed module IDs
 */
export function getCompletedModuleIds(profile: ProfileState): string[] {
  return modules.filter((m) => isModuleCompleted(m.id, profile)).map((m) => m.id);
}

/**
 * Get all completed track IDs
 */
export function getCompletedTrackIds(profile: ProfileState): string[] {
  return tracks.filter((t) => isTrackCompleted(t.id, profile)).map((t) => t.id);
}

/**
 * Evaluates all milestones against the profile and unlocks any newly earned badges
 */
export function evaluateMilestones(profile: ProfileState): MilestoneEvaluationResult {
  const existingUnlockedIds = new Set(profile.unlockedAchievements.map((ua) => ua.achievementId));

  const completedModuleIds = new Set(getCompletedModuleIds(profile));
  const completedTrackIds = new Set(getCompletedTrackIds(profile));
  const completedModuleCount = completedModuleIds.size;
  const completedTrackCount = completedTrackIds.size;

  const totalLessonsCompleted = Object.keys(profile.completed).length;
  const firstTryCount = Object.values(profile.completed).filter((c) => c.firstTry).length;
  const placementCount = Object.values(profile.completed).filter((c) => c.byPlacement).length;

  const hasPassedCapstone = modules
    .filter((m) => m.isCapstone)
    .some((m) => completedModuleIds.has(m.id));

  const newlyUnlocked: MilestoneBadge[] = [];
  const now = new Date().toISOString();
  const nextUnlockedAchievements = [...profile.unlockedAchievements];
  let xpBonus = 0;

  function awardIfEligible(badge: MilestoneBadge, isEligible: boolean) {
    if (isEligible && !existingUnlockedIds.has(badge.id) && !existingUnlockedIds.has(badge.code)) {
      newlyUnlocked.push(badge);
      existingUnlockedIds.add(badge.id);
      existingUnlockedIds.add(badge.code);
      nextUnlockedAchievements.push({
        achievementId: badge.id,
        unlockedAt: now,
      });
      xpBonus += badge.xpReward;
    }
  }

  // 1. Evaluate 100% Track Mastery Badges
  const trackBadges = getTrackMasteryBadges();
  for (const badge of trackBadges) {
    if (badge.trackId) {
      awardIfEligible(badge, completedTrackIds.has(badge.trackId));
    }
  }

  // 2. Evaluate Track Volume Milestones
  awardIfEligible(TRACK_VOLUME_MILESTONES[0], completedTrackCount >= 1); // First track
  awardIfEligible(TRACK_VOLUME_MILESTONES[1], completedTrackCount >= 3); // 3 tracks

  // 3. Evaluate Module Volume Milestones
  awardIfEligible(MODULE_VOLUME_MILESTONES[0], completedModuleCount >= 1); // First module
  awardIfEligible(MODULE_VOLUME_MILESTONES[1], completedModuleCount >= 3); // 3 modules
  awardIfEligible(MODULE_VOLUME_MILESTONES[2], completedModuleCount >= 5); // 5 modules
  awardIfEligible(MODULE_VOLUME_MILESTONES[3], completedModuleCount >= 10); // 10 modules
  awardIfEligible(MODULE_VOLUME_MILESTONES[4], hasPassedCapstone); // Capstone victor

  // 4. Evaluate Specific Module Mastery Badges
  for (const modId of completedModuleIds) {
    const mod = modules.find((m) => m.id === modId);
    if (mod) {
      const badge = createModuleMilestoneBadge(mod);
      awardIfEligible(badge, true);
    }
  }

  // 5. Evaluate Practice Milestones
  awardIfEligible(PRACTICE_MILESTONES[0], totalLessonsCompleted >= 1); // first_test
  awardIfEligible(PRACTICE_MILESTONES[1], firstTryCount >= 5); // clean_code_5
  awardIfEligible(PRACTICE_MILESTONES[2], placementCount >= 1); // test_out
  awardIfEligible(PRACTICE_MILESTONES[3], profile.currentStreak >= 7 || profile.maxStreak >= 7); // streak_7
  awardIfEligible(PRACTICE_MILESTONES[4], profile.currentStreak >= 30 || profile.maxStreak >= 30); // streak_30

  const nextProfile: ProfileState = {
    ...profile,
    xpTotal: profile.xpTotal + xpBonus,
    unlockedAchievements: nextUnlockedAchievements,
  };

  return {
    nextProfile,
    newlyUnlocked,
    xpGainedFromMilestones: xpBonus,
  };
}

/**
 * Calculates real-time progress toward any milestone badge
 */
export function getMilestoneProgress(
  badge: MilestoneBadge,
  profile: ProfileState,
): MilestoneProgress {
  const unlockedRecord = profile.unlockedAchievements.find(
    (ua) => ua.achievementId === badge.id || ua.achievementId === badge.code,
  );
  const isUnlocked = Boolean(unlockedRecord);

  // If already unlocked, return 100%
  if (isUnlocked) {
    return {
      badge,
      isUnlocked: true,
      unlockedAt: unlockedRecord?.unlockedAt,
      current: 100,
      total: 100,
      percentage: 100,
    };
  }

  // Otherwise compute partial progress
  switch (badge.type) {
    case "track_mastery": {
      if (badge.id === "track_first_100") {
        const completed = getCompletedTrackIds(profile).length;
        return {
          badge,
          isUnlocked: false,
          current: Math.min(1, completed),
          total: 1,
          percentage: completed >= 1 ? 100 : 0,
        };
      }
      if (badge.id === "track_triple_100") {
        const completed = getCompletedTrackIds(profile).length;
        return {
          badge,
          isUnlocked: false,
          current: completed,
          total: 3,
          percentage: Math.min(100, Math.round((completed / 3) * 100)),
        };
      }
      if (badge.trackId) {
        const trackModules = getModules(badge.trackId);
        const lessons = trackModules.flatMap((m) => getLessons(m.id));
        const total = lessons.length;
        const current = lessons.filter((l) => Boolean(profile.completed[l.id])).length;
        const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
        return { badge, isUnlocked: false, current, total, percentage };
      }
      return { badge, isUnlocked: false, current: 0, total: 100, percentage: 0 };
    }

    case "module_completion": {
      if (badge.moduleId) {
        const lessons = getLessons(badge.moduleId);
        const total = lessons.length;
        const current = lessons.filter((l) => Boolean(profile.completed[l.id])).length;
        const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
        return { badge, isUnlocked: false, current, total, percentage };
      }
      return { badge, isUnlocked: false, current: 0, total: 1, percentage: 0 };
    }

    case "module_threshold": {
      const completedModules = getCompletedModuleIds(profile).length;
      if (badge.id === "module_first") {
        return {
          badge,
          isUnlocked: false,
          current: Math.min(1, completedModules),
          total: 1,
          percentage: completedModules >= 1 ? 100 : 0,
        };
      }
      if (badge.id === "module_three") {
        return {
          badge,
          isUnlocked: false,
          current: Math.min(3, completedModules),
          total: 3,
          percentage: Math.min(100, Math.round((completedModules / 3) * 100)),
        };
      }
      if (badge.id === "module_five") {
        return {
          badge,
          isUnlocked: false,
          current: Math.min(5, completedModules),
          total: 5,
          percentage: Math.min(100, Math.round((completedModules / 5) * 100)),
        };
      }
      if (badge.id === "module_ten") {
        return {
          badge,
          isUnlocked: false,
          current: Math.min(10, completedModules),
          total: 10,
          percentage: Math.min(100, Math.round((completedModules / 10) * 100)),
        };
      }
      if (badge.id === "capstone_1") {
        const capstoneDone = modules
          .filter((m) => m.isCapstone)
          .some((m) => isModuleCompleted(m.id, profile));
        return {
          badge,
          isUnlocked: false,
          current: capstoneDone ? 1 : 0,
          total: 1,
          percentage: capstoneDone ? 100 : 0,
        };
      }
      return { badge, isUnlocked: false, current: 0, total: 1, percentage: 0 };
    }

    case "special": {
      if (badge.id === "first_test") {
        const count = Object.keys(profile.completed).length;
        return {
          badge,
          isUnlocked: false,
          current: Math.min(1, count),
          total: 1,
          percentage: count >= 1 ? 100 : 0,
        };
      }
      if (badge.id === "clean_code_5") {
        const firstTries = Object.values(profile.completed).filter((c) => c.firstTry).length;
        return {
          badge,
          isUnlocked: false,
          current: Math.min(5, firstTries),
          total: 5,
          percentage: Math.min(100, Math.round((firstTries / 5) * 100)),
        };
      }
      if (badge.id === "test_out") {
        const placements = Object.values(profile.completed).filter((c) => c.byPlacement).length;
        return {
          badge,
          isUnlocked: false,
          current: placements > 0 ? 1 : 0,
          total: 1,
          percentage: placements > 0 ? 100 : 0,
        };
      }
      if (badge.id === "streak_7") {
        const streak = Math.max(profile.currentStreak, profile.maxStreak);
        return {
          badge,
          isUnlocked: false,
          current: Math.min(7, streak),
          total: 7,
          percentage: Math.min(100, Math.round((streak / 7) * 100)),
        };
      }
      if (badge.id === "streak_30") {
        const streak = Math.max(profile.currentStreak, profile.maxStreak);
        return {
          badge,
          isUnlocked: false,
          current: Math.min(30, streak),
          total: 30,
          percentage: Math.min(100, Math.round((streak / 30) * 100)),
        };
      }
      return { badge, isUnlocked: false, current: 0, total: 1, percentage: 0 };
    }

    default:
      return { badge, isUnlocked: false, current: 0, total: 100, percentage: 0 };
  }
}
