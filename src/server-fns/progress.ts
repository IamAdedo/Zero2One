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
    const supabase = getSupabaseClient();

    // Upsert user progress
    const { error: progressError } = await supabase.from("user_progress").upsert(
      {
        user_id: data.userId,
        lesson_id: data.lessonId,
        is_completed: true,
        completed_at: new Date().toISOString(),
        passed_by_placement: data.byPlacement,
      },
      { onConflict: "user_id,lesson_id" },
    );

    if (progressError) {
      throw new Error(`Failed to upsert progress: ${progressError.message}`);
    }

    // Update user stats
    const { data: currentUser } = await supabase
      .from("users")
      .select("xp_total")
      .eq("id", data.userId)
      .single();

    const { error: userError } = await supabase
      .from("users")
      .update({
        xp_total: (currentUser?.xp_total ?? 0) + data.xpGained,
        current_streak: data.newStreak,
        max_streak: data.newMaxStreak,
        freeze_tokens: data.newFreezeTokens,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.userId);

    if (userError) {
      throw new Error(`Failed to update user: ${userError.message}`);
    }

    return { success: true };
  });

export const upsertUserAchievements = createServerFn({ method: "POST" })
  .validator((data: { userId: string; achievements: UnlockedAchievement[] }) => data)
  .handler(async ({ data }) => {
    const supabase = getSupabaseClient();

    const { error } = await supabase.from("user_achievements").upsert(
      data.achievements.map((a) => ({
        user_id: data.userId,
        achievement_id: a.achievementId,
        unlocked_at: a.unlockedAt,
      })),
      { onConflict: "user_id,achievement_id" },
    );

    if (error) {
      throw new Error(`Failed to upsert achievements: ${error.message}`);
    }

    return { success: true };
  });

export const updatePlacementMode = createServerFn({ method: "POST" })
  .validator(
    (data: { userId: string; trackId: string; mode: PlacementMode; clearedLessonIds: string[] }) =>
      data,
  )
  .handler(async ({ data }) => {
    const supabase = getSupabaseClient();

    // Mark lessons as completed by placement
    const progressRecords = data.clearedLessonIds.map((lessonId) => ({
      user_id: data.userId,
      lesson_id: lessonId,
      is_completed: true,
      completed_at: new Date().toISOString(),
      passed_by_placement: true,
    }));

    const { error: progressError } = await supabase
      .from("user_progress")
      .upsert(progressRecords, { onConflict: "user_id,lesson_id" });

    if (progressError) {
      throw new Error(`Failed to upsert placement progress: ${progressError.message}`);
    }

    // Store placement mode for track
    const { error: placementError } = await supabase.from("user_placements").upsert(
      {
        user_id: data.userId,
        track_id: data.trackId,
        mode: data.mode,
        created_at: new Date().toISOString(),
      },
      { onConflict: "user_id,track_id" },
    );

    if (placementError) {
      throw new Error(`Failed to store placement: ${placementError.message}`);
    }

    return { success: true };
  });

export const getUserProfile = createServerFn({ method: "GET" })
  .validator((data: { userId: string }) => data)
  .handler(async ({ data }) => {
    const supabase = getSupabaseClient();

    // Fetch user
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("*")
      .eq("id", data.userId)
      .single();

    if (userError || !user) {
      throw new Error(`User not found: ${data.userId}`);
    }

    // Fetch completed lessons
    const { data: progress, error: progressError } = await supabase
      .from("user_progress")
      .select("lesson_id, completed_at, passed_by_placement")
      .eq("user_id", data.userId);

    if (progressError) {
      throw new Error(`Failed to fetch progress: ${progressError.message}`);
    }

    // Fetch achievements
    const { data: achievements, error: achError } = await supabase
      .from("user_achievements")
      .select("achievement_id, unlocked_at")
      .eq("user_id", data.userId);

    if (achError) {
      throw new Error(`Failed to fetch achievements: ${achError.message}`);
    }

    // Fetch placements
    const { data: placements, error: placeError } = await supabase
      .from("user_placements")
      .select("track_id, mode")
      .eq("user_id", data.userId);

    if (placeError) {
      throw new Error(`Failed to fetch placements: ${placeError.message}`);
    }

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
      unlockedAchievements: (achievements ?? []).map((a) => ({
        achievementId: a.achievement_id,
        unlockedAt: a.unlocked_at,
      })),
      timezoneOffset: user.timezone_offset,
    } as ProfileState;
  });
