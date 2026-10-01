import { getSupabaseAnonClient } from "./client";

export type SupabaseUser = {
  id: string;
  email: string;
  username: string;
  avatar_url: string | null;
  xp_total: number;
  current_streak: number;
  max_streak: number;
  freeze_tokens: number;
  last_active_day: string | null;
  timezone_offset: string;
  bio: string | null;
  created_at: string;
  updated_at: string;
};

export type SupabaseProfile = {
  xpTotal: number;
  currentStreak: number;
  maxStreak: number;
  freezeTokens: number;
  lastActiveDay: string | null;
  completed: Record<string, { firstTry: boolean; byPlacement: boolean }>;
  placement: Record<string, "beginner" | "test_out">;
  activeTrackId?: string;
  activityLog?: Record<string, number>;
  unlockedAchievements: Array<{ achievementId: string; unlockedAt: string }>;
  bookmarks: Array<{
    id: string;
    lessonId?: string;
    moduleId?: string;
    trackId?: string;
    createdAt: string;
  }>;
  certifications: Array<{ id: string; title: string; description: string; issuedAt: string }>;
  roles: string[];
  user: SupabaseUser;
};

const STORAGE_KEY = "zero2one.profile.v1";

export function getLocalProfile(): SupabaseProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage?.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SupabaseProfile | null;
      if (parsed && typeof parsed === "object") {
        return {
          ...parsed,
          completed:
            parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {},
          placement:
            parsed.placement && typeof parsed.placement === "object" ? parsed.placement : {},
          unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
            ? parsed.unlockedAchievements
            : [],
          bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
          certifications: Array.isArray(parsed.certifications) ? parsed.certifications : [],
          roles: Array.isArray(parsed.roles) ? parsed.roles : ["learner"],
        };
      }
    }
  } catch {
    /* ignore corrupt state or SecurityError */
  }
  return null;
}

export function setLocalProfile(profile: SupabaseProfile) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    /* storage unavailable */
  }
}

export async function fetchUserRoles(userId: string): Promise<string[]> {
  try {
    const supabase = getSupabaseAnonClient();
    const { data } = await supabase
      .from("user_roles")
      .select("roles ( name )")
      .eq("user_id", userId);
    const roles = (data ?? [])
      .map((row) => (row.roles as { name?: string } | null)?.name)
      .filter((name): name is string => Boolean(name));
    return roles.length > 0 ? roles : ["learner"];
  } catch {
    return ["learner"];
  }
}

export async function fetchProfile(userId: string): Promise<SupabaseProfile | null> {
  const supabase = getSupabaseAnonClient();

  const { data: user, error: userError } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (userError || !user) return null;

  const { data: progress } = await supabase
    .from("user_progress")
    .select("lesson_id, is_completed, passed_by_placement, completed_at")
    .eq("user_id", userId);

  const { data: placements } = await supabase
    .from("user_placements")
    .select("track_id, mode")
    .eq("user_id", userId);

  const { data: achievements } = await supabase
    .from("user_achievements")
    .select("achievement_id, unlocked_at")
    .eq("user_id", userId);

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("id, lesson_id, module_id, track_id, created_at")
    .eq("user_id", userId);

  const { data: certifications } = await supabase
    .from("certifications")
    .select("id, title, description, issued_at")
    .eq("user_id", userId);

  const completed: Record<string, { firstTry: boolean; byPlacement: boolean }> = {};
  for (const p of progress ?? []) {
    completed[p.lesson_id] = {
      firstTry: false,
      byPlacement: p.passed_by_placement,
    };
  }

  const placement: Record<string, "beginner" | "test_out"> = {};
  for (const p of placements ?? []) {
    placement[p.track_id] = p.mode as "beginner" | "test_out";
  }

  return {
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
    bookmarks: (bookmarks ?? []).map((b) => ({
      id: b.id,
      lessonId: b.lesson_id ?? undefined,
      moduleId: b.module_id ?? undefined,
      trackId: b.track_id ?? undefined,
      createdAt: b.created_at,
    })),
    certifications: (certifications ?? []).map((c) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      issuedAt: c.issued_at,
    })),
    roles: await fetchUserRoles(userId),
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      avatar_url: user.avatar_url,
      xp_total: user.xp_total,
      current_streak: user.current_streak,
      max_streak: user.max_streak,
      freeze_tokens: user.freeze_tokens,
      last_active_day: user.last_active_day,
      timezone_offset: user.timezone_offset,
      bio: user.bio,
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
  };
}

export async function syncLocalToSupabase(userId: string) {
  const local = getLocalProfile();
  if (!local) return;

  const supabase = getSupabaseAnonClient();

  await supabase.from("users").upsert({
    id: userId,
    email: local.user?.email ?? `user-${userId}@local`,
    username: local.user?.username ?? `user-${userId}`,
    avatar_url: local.user?.avatar_url ?? null,
    xp_total: local.xpTotal,
    current_streak: local.currentStreak,
    max_streak: local.maxStreak,
    freeze_tokens: local.freezeTokens,
    last_active_day: local.lastActiveDay,
    timezone_offset: Intl.DateTimeFormat().resolvedOptions().timeZone,
    bio: local.user?.bio ?? null,
  });

  for (const [lessonId, status] of Object.entries(local.completed)) {
    await supabase.from("user_progress").upsert({
      user_id: userId,
      lesson_id: lessonId,
      is_completed: true,
      passed_by_placement: status.byPlacement,
    });
  }

  for (const [trackId, mode] of Object.entries(local.placement)) {
    await supabase.from("user_placements").upsert({
      user_id: userId,
      track_id: trackId,
      mode,
    });
  }

  for (const ua of local.unlockedAchievements) {
    await supabase.from("user_achievements").upsert({
      user_id: userId,
      achievement_id: ua.achievementId,
    });
  }
}
