import { createServerFn } from "@tanstack/react-start";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { ProfileState, PlacementMode, UnlockedAchievement } from "@/lib/progress";

export const upsertUserProgress = createServerFn({ method: "POST" })
  .validator(
    (data: {
      userId: string;
      lessonId: string;
      firstTry: boolean;
      byPlacement: boolean;
      isCapstone?: boolean;
      xpGained: number;
      newStreak: number;
      newMaxStreak: number;
      newFreezeTokens: number;
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const supabase = getSupabaseClient();

      // Upsert user progress
      await supabase.from("user_progress").upsert(
        {
          user_id: data.userId,
          lesson_id: data.lessonId,
          is_completed: true,
          completed_at: new Date().toISOString(),
          passed_by_placement: data.byPlacement,
        },
        { onConflict: "user_id,lesson_id" },
      );

      // Update user stats
      const { data: currentUser } = await supabase
        .from("users")
        .select("xp_total")
        .eq("id", data.userId)
        .single();

      await supabase
        .from("users")
        .update({
          xp_total: (currentUser?.xp_total ?? 0) + data.xpGained,
          current_streak: data.newStreak,
          max_streak: data.newMaxStreak,
          freeze_tokens: data.newFreezeTokens,
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.userId);
    } catch {
      // Offline fallback
    }

    return { success: true };
  });

export const upsertUserAchievements = createServerFn({ method: "POST" })
  .validator((data: { userId: string; achievements: UnlockedAchievement[] }) => data)
  .handler(async ({ data }) => {
    try {
      const supabase = getSupabaseClient();

      await supabase.from("user_achievements").upsert(
        data.achievements.map((a) => ({
          user_id: data.userId,
          achievement_id: a.achievementId,
          unlocked_at: a.unlockedAt,
        })),
        { onConflict: "user_id,achievement_id" },
      );
    } catch {
      // Offline fallback
    }

    return { success: true };
  });

export const updatePlacementMode = createServerFn({ method: "POST" })
  .validator(
    (data: { userId: string; trackId: string; mode: PlacementMode; clearedLessonIds: string[] }) =>
      data,
  )
  .handler(async ({ data }) => {
    try {
      const supabase = getSupabaseClient();

      // Mark lessons as completed by placement
      const progressRecords = data.clearedLessonIds.map((lessonId) => ({
        user_id: data.userId,
        lesson_id: lessonId,
        is_completed: true,
        completed_at: new Date().toISOString(),
        passed_by_placement: true,
      }));

      await supabase
        .from("user_progress")
        .upsert(progressRecords, { onConflict: "user_id,lesson_id" });

      // Store placement mode for track
      await supabase.from("user_placements").upsert(
        {
          user_id: data.userId,
          track_id: data.trackId,
          mode: data.mode,
          created_at: new Date().toISOString(),
        },
        { onConflict: "user_id,track_id" },
      );
    } catch {
      // Offline fallback
    }

    return { success: true };
  });

export const getUserProfile = createServerFn({ method: "GET" })
  .validator((data: { userId: string }) => data)
  .handler(async ({ data }) => {
    try {
      const supabase = getSupabaseClient();

      // Fetch user
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("id", data.userId)
        .single();

      if (!userError && user) {
        // Fetch completed lessons
        const { data: progress } = await supabase
          .from("user_progress")
          .select("lesson_id, completed_at, passed_by_placement")
          .eq("user_id", data.userId);

        // Fetch achievements
        const { data: achievements } = await supabase
          .from("user_achievements")
          .select("achievement_id, unlocked_at")
          .eq("user_id", data.userId);

        // Fetch placements
        const { data: placements } = await supabase
          .from("user_placements")
          .select("track_id, mode")
          .eq("user_id", data.userId);

        const completed: Record<string, { firstTry: boolean; byPlacement: boolean }> = {};
        for (const p of progress ?? []) {
          completed[p.lesson_id] = {
            firstTry: !p.passed_by_placement,
            byPlacement: p.passed_by_placement,
          };
        }

        const placement: Record<string, PlacementMode> = {};
        for (const p of placements ?? []) {
          placement[p.track_id] = p.mode;
        }

        return {
          id: user.id,
          email: user.email,
          username: user.username,
          avatar_url: user.avatar_url,
          xpTotal: user.xp_total,
          currentStreak: user.current_streak,
          maxStreak: user.max_streak,
          freezeTokens: user.freeze_tokens,
          lastActiveDay: user.last_active_day,
          completed,
          placement,
          unlockedAchievements: (achievements ?? []).map(
            (a: { achievement_id: string; unlocked_at: string }) => ({
              achievementId: a.achievement_id,
              unlockedAt: a.unlocked_at,
            }),
          ),
          timezoneOffset: user.timezone_offset,
        } as ProfileState;
      }
    } catch {
      // Offline fallback
    }

    // Default profile fallback
    return {
      id: data.userId,
      email: `user-${data.userId}@local`,
      username: `engineer`,
      avatar_url: null,
      xpTotal: 100,
      currentStreak: 1,
      maxStreak: 1,
      freezeTokens: 1,
      lastActiveDay: new Date().toISOString().slice(0, 10),
      completed: {},
      placement: {},
      unlockedAchievements: [],
      timezoneOffset: Intl.DateTimeFormat().resolvedOptions().timeZone,
    } as ProfileState;
  });
