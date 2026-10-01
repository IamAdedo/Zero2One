import { useCallback, useEffect, useMemo, useState } from "react";
import {
  tracks,
  modules,
  lessons,
  getModules,
  getLessons,
  type Track,
  type Module,
  type Lesson,
} from "@/data/curriculum";
import {
  loadProfile,
  saveProfile,
  awardPass,
  type ProfileState,
  emptyProfile,
} from "@/lib/progress";

export type DrillRecord = {
  lessonId: string;
  attempts: number;
  passed: boolean;
  passedAt?: string;
  firstTry: boolean;
  bestScore?: number;
  lastCode?: string;
};

export type LessonRecord = {
  lessonId: string;
  completed: boolean;
  completedAt?: string;
};

export type UserProgressState = {
  drills: Record<string, DrillRecord>;
  lessons: Record<string, LessonRecord>;
  activeTrackId: string;
  lastUpdated: string;
};

const PROGRESS_STORAGE_KEY = "zero2one.progress.v2";

export function loadStoredProgress(): UserProgressState {
  if (typeof window === "undefined") {
    return {
      drills: {},
      lessons: {},
      activeTrackId: "t1",
      lastUpdated: new Date().toISOString(),
    };
  }

  try {
    const raw = window.localStorage?.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProgressState> | null;
      if (parsed && typeof parsed === "object") {
        return {
          drills: parsed.drills && typeof parsed.drills === "object" ? parsed.drills : {},
          lessons: parsed.lessons && typeof parsed.lessons === "object" ? parsed.lessons : {},
          activeTrackId: typeof parsed.activeTrackId === "string" ? parsed.activeTrackId : "t1",
          lastUpdated:
            typeof parsed.lastUpdated === "string" ? parsed.lastUpdated : new Date().toISOString(),
        };
      }
    }
  } catch {
    // Ignore storage SecurityError or malformed JSON
  }

  // Fallback / seed from existing profile state if present
  const existingProfile = loadProfile();
  const initialDrills: Record<string, DrillRecord> = {};
  const initialLessons: Record<string, LessonRecord> = {};

  if (existingProfile && existingProfile.completed) {
    Object.entries(existingProfile.completed).forEach(([id, item]) => {
      initialDrills[id] = {
        lessonId: id,
        attempts: item.firstTry ? 1 : 2,
        passed: true,
        passedAt: item.completedAt || new Date().toISOString(),
        firstTry: Boolean(item.firstTry),
        bestScore: 100,
      };
      initialLessons[id] = {
        lessonId: id,
        completed: true,
        completedAt: item.completedAt || new Date().toISOString(),
      };
    });
  }

  return {
    drills: initialDrills,
    lessons: initialLessons,
    activeTrackId: existingProfile.activeTrackId || "t1",
    lastUpdated: new Date().toISOString(),
  };
}

export function saveStoredProgress(state: UserProgressState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to persist user progress to localStorage:", e);
  }
}

export function useUserProgress() {
  const [progress, setProgress] = useState<UserProgressState>(loadStoredProgress);
  const [profile, setProfileState] = useState<ProfileState>(loadProfile);

  // Sync state across window events or re-renders
  useEffect(() => {
    const handleStorageChange = () => {
      setProgress(loadStoredProgress());
      setProfileState(loadProfile());
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  /**
   * Mark Phase 1 (Concept Lesson) as completed for a given lesson
   */
  const recordLessonCompleted = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const updatedLessons: Record<string, LessonRecord> = {
        ...prev.lessons,
        [lessonId]: {
          lessonId,
          completed: true,
          completedAt: new Date().toISOString(),
        },
      };
      const nextState: UserProgressState = {
        ...prev,
        lessons: updatedLessons,
        lastUpdated: new Date().toISOString(),
      };
      saveStoredProgress(nextState);
      return nextState;
    });
  }, []);

  /**
   * Record an execution run / attempt for Phase 2 (Test-Driven Drill)
   */
  const recordDrillAttempt = useCallback(
    (
      lessonId: string,
      passed: boolean,
      opts?: {
        code?: string;
        score?: number;
        isCapstone?: boolean;
      },
    ) => {
      let xpResult = { xpGained: 0, nextProfile: profile };

      setProgress((prev) => {
        const existing = prev.drills[lessonId];
        const attempts = (existing?.attempts ?? 0) + 1;
        const firstTry = attempts === 1 && passed;
        const alreadyPassed = existing?.passed ?? false;

        const updatedDrills: Record<string, DrillRecord> = {
          ...prev.drills,
          [lessonId]: {
            lessonId,
            attempts,
            passed: alreadyPassed || passed,
            passedAt: passed ? new Date().toISOString() : existing?.passedAt,
            firstTry: existing ? existing.firstTry : firstTry,
            bestScore: Math.max(existing?.bestScore ?? 0, opts?.score ?? (passed ? 100 : 0)),
            lastCode: opts?.code ?? existing?.lastCode,
          },
        };

        // Also ensure concept lesson is marked complete when drill passes
        const updatedLessons: Record<string, LessonRecord> = {
          ...prev.lessons,
          [lessonId]: {
            lessonId,
            completed: true,
            completedAt: new Date().toISOString(),
          },
        };

        const nextProgress: UserProgressState = {
          ...prev,
          drills: updatedDrills,
          lessons: updatedLessons,
          lastUpdated: new Date().toISOString(),
        };

        saveStoredProgress(nextProgress);

        // If this is a new pass, award XP in the profile store as well
        if (passed && !alreadyPassed) {
          const currentProf = loadProfile();
          const passResult = awardPass(currentProf, {
            lessonId,
            firstTry,
            isCapstone: Boolean(opts?.isCapstone),
          });
          setProfileState(passResult.next);
          xpResult = { xpGained: passResult.xpGained, nextProfile: passResult.next };
        }

        return nextProgress;
      });

      return xpResult;
    },
    [profile],
  );

  /**
   * Set active career track
   */
  const setActiveTrack = useCallback((trackId: string) => {
    setProgress((prev) => {
      const next = { ...prev, activeTrackId: trackId, lastUpdated: new Date().toISOString() };
      saveStoredProgress(next);
      return next;
    });
    // Also sync to profile
    const currentProf = loadProfile();
    const updatedProf = { ...currentProf, activeTrackId: trackId };
    saveProfile(updatedProf);
    setProfileState(updatedProf);
  }, []);

  const isLessonCompleted = useCallback(
    (lessonId: string): boolean => {
      return Boolean(progress.lessons[lessonId]?.completed || progress.drills[lessonId]?.passed);
    },
    [progress],
  );

  const isDrillCompleted = useCallback(
    (lessonId: string): boolean => {
      return Boolean(progress.drills[lessonId]?.passed);
    },
    [progress],
  );

  const getDrillRecord = useCallback(
    (lessonId: string): DrillRecord | undefined => {
      return progress.drills[lessonId];
    },
    [progress],
  );

  /**
   * Module progress helper
   */
  const getModuleStats = useCallback(
    (moduleId: string) => {
      const moduleLessons = getLessons(moduleId);
      const total = moduleLessons.length;
      const completedLessonsCount = moduleLessons.filter((l) => isLessonCompleted(l.id)).length;
      const completedDrillsCount = moduleLessons.filter((l) => isDrillCompleted(l.id)).length;
      const percent = total > 0 ? Math.round((completedDrillsCount / total) * 100) : 0;
      return {
        total,
        completedLessonsCount,
        completedDrillsCount,
        percent,
        isCompleted: total > 0 && completedDrillsCount === total,
      };
    },
    [isLessonCompleted, isDrillCompleted],
  );

  /**
   * Track progress helper
   */
  const getTrackStats = useCallback(
    (trackId: string) => {
      const trackModules = getModules(trackId);
      const allLessons = trackModules.flatMap((m) => getLessons(m.id));
      const total = allLessons.length;
      const completedDrills = allLessons.filter((l) => isDrillCompleted(l.id)).length;
      const completedLessons = allLessons.filter((l) => isLessonCompleted(l.id)).length;
      const percent = total > 0 ? Math.round((completedDrills / total) * 100) : 0;
      return {
        total,
        completedDrills,
        completedLessons,
        percent,
        isCompleted: total > 0 && completedDrills === total,
        isStarted: completedDrills > 0 || completedLessons > 0,
      };
    },
    [isDrillCompleted, isLessonCompleted],
  );

  /**
   * Platform-wide overall progress summary
   */
  const overallStats = useMemo(() => {
    const totalLessons = lessons.length;
    const completedDrills = Object.values(progress.drills).filter((d) => d.passed).length;
    const completedLessons = Object.values(progress.lessons).filter((l) => l.completed).length;
    const completionRate =
      totalLessons > 0 ? Math.round((completedDrills / totalLessons) * 100) : 0;

    return {
      totalLessons,
      completedLessons: Math.max(completedLessons, completedDrills),
      completedDrills,
      completionRate,
      xpTotal: profile.xpTotal,
      currentStreak: profile.currentStreak,
      maxStreak: profile.maxStreak,
    };
  }, [progress, profile]);

  /**
   * Reset all progress (developer/learner fresh start)
   */
  const resetProgress = useCallback(() => {
    const fresh: UserProgressState = {
      drills: {},
      lessons: {},
      activeTrackId: "t1",
      lastUpdated: new Date().toISOString(),
    };
    saveStoredProgress(fresh);
    setProgress(fresh);
    saveProfile(emptyProfile);
    setProfileState(emptyProfile);
  }, []);

  return {
    progress,
    profile,
    activeTrackId: progress.activeTrackId,
    setActiveTrack,
    recordLessonCompleted,
    recordDrillAttempt,
    isLessonCompleted,
    isDrillCompleted,
    getDrillRecord,
    getModuleStats,
    getTrackStats,
    overallStats,
    resetProgress,
  };
}
