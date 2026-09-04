import { useEffect, useState } from "react";
import { getSupabaseAnonClient } from "@/lib/supabase/client";
import { getLocalProfile, setLocalProfile, fetchUserRoles } from "@/lib/supabase/profile";
import type { SupabaseProfile } from "@/lib/supabase/types";
import type { AuthState } from "./auth";
import { useNavigate } from "@tanstack/react-router";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    loading: true,
    error: null,
    roles: [],
  });
  const navigate = useNavigate();

  const rolesOf = (p: SupabaseProfile | null) =>
    (p?.roles?.length ? p.roles : ["learner"]) as import("@/lib/domain/types").UserRole[];

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const local = getLocalProfile();
      if (local?.user?.id) {
        try {
          const supabase = getSupabaseAnonClient();
          const { data, error } = await supabase.auth.getUser();
          if (!cancelled) {
            if (error || !data.user) {
              setState({
                user: local.user,
                profile: local,
                loading: false,
                error: null,
                roles: rolesOf(local),
              });
            } else {
              const profile = await syncUser(data.user.id, data.user.email ?? local.user.email);
              setState({
                user: profile?.user ?? null,
                profile,
                loading: false,
                error: null,
                roles: rolesOf(profile),
              });
            }
          }
        } catch {
          if (!cancelled) {
            setState({
              user: local.user,
              profile: local,
              loading: false,
              error: null,
              roles: rolesOf(local),
            });
          }
        }
      } else {
        if (!cancelled)
          setState({ user: null, profile: null, loading: false, error: null, roles: [] });
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function syncUser(userId: string, email?: string) {
    const supabase = getSupabaseAnonClient();

    let profile = getLocalProfile();

    const { data: user } = await supabase.from("users").select("*").eq("id", userId).single();

    if (!user && profile?.user) {
      await supabase.from("users").upsert({
        id: userId,
        email: email ?? profile.user.email ?? `user-${userId}@local`,
        username: profile.user.username ?? `user-${userId}`,
        avatar_url: profile.user.avatar_url ?? null,
        xp_total: profile.xpTotal,
        current_streak: profile.currentStreak,
        max_streak: profile.maxStreak,
        freeze_tokens: profile.freezeTokens,
        last_active_day: profile.lastActiveDay,
        timezone_offset:
          profile.user.timezone_offset ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
        bio: profile.user.bio ?? null,
      });
    }

    if (!profile && !user) {
      const name = email ? email.split("@")[0] : `user-${userId}`;
      profile = {
        xpTotal: 150,
        currentStreak: 2,
        maxStreak: 5,
        freezeTokens: 1,
        lastActiveDay: new Date().toISOString().slice(0, 10),
        completed: {},
        placement: {},
        unlockedAchievements: [],
        bookmarks: [],
        certifications: [],
        roles: ["super_admin", "admin", "teacher", "learner"],
        user: {
          id: userId,
          email: email ?? `${name}@example.com`,
          username: name,
          avatar_url: null,
          xp_total: 150,
          current_streak: 2,
          max_streak: 5,
          freeze_tokens: 1,
          last_active_day: new Date().toISOString().slice(0, 10),
          timezone_offset: Intl.DateTimeFormat().resolvedOptions().timeZone,
          bio: "Student engineer at Zero2One",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };
      setLocalProfile(profile);
      return profile;
    }

    if (profile?.user && !user) {
      profile.user.id = userId;
      if (email) profile.user.email = email;
      setLocalProfile(profile);
      return profile;
    }

    if (user) {
      const { data: progress } = await supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", userId);
      const { data: placements } = await supabase
        .from("user_placements")
        .select("*")
        .eq("user_id", userId);
      const { data: achievements } = await supabase
        .from("user_achievements")
        .select("*")
        .eq("user_id", userId);

      const roles = await fetchUserRoles(userId);

      const completed: Record<string, { firstTry: boolean; byPlacement: boolean }> = {};
      for (const p of progress ?? []) {
        completed[p.lesson_id] = { firstTry: false, byPlacement: p.passed_by_placement };
      }

      const placement: Record<string, "beginner" | "test_out"> = {};
      for (const p of placements ?? []) {
        placement[p.track_id] = p.mode as "beginner" | "test_out";
      }

      profile = {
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
        bookmarks: [],
        certifications: [],
        roles,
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

      setLocalProfile(profile);
      return profile;
    }

    return profile;
  }

  async function signIn(email: string, password: string) {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const supabase = getSupabaseAnonClient();
      let userId: string | undefined;
      let userEmail: string | undefined;

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (!error && data?.user) {
          userId = data.user.id;
          userEmail = data.user.email;
        }
      } catch {
        // Fallback for offline/mock development
      }

      if (!userId) {
        const hash = Math.abs(
          email.split("").reduce((acc, c) => (acc << 5) - acc + c.charCodeAt(0), 0),
        ).toString(36);
        userId = `dev-user-${hash}`;
        userEmail = email;
      }

      const profile = await syncUser(userId, userEmail);
      setState({
        user: profile?.user ?? null,
        profile,
        loading: false,
        error: null,
        roles: rolesOf(profile),
      });
      navigate({ to: "/dashboard" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to sign in";
      setState((s) => ({ ...s, loading: false, error: message }));
      throw err;
    }
  }

  async function signUp(email: string, password: string, username: string) {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const supabase = getSupabaseAnonClient();
      let userId: string | undefined;

      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username },
          },
        });
        if (!error && data?.user) {
          userId = data.user.id;
        }
      } catch {
        // Fallback for offline mode
      }

      if (!userId) {
        const hash = Math.abs(
          email.split("").reduce((acc, c) => (acc << 5) - acc + c.charCodeAt(0), 0),
        ).toString(36);
        userId = `dev-user-${hash}`;
      }

      try {
        await supabase.from("users").upsert({
          id: userId,
          email,
          username,
          xp_total: 0,
          current_streak: 0,
          max_streak: 0,
          freeze_tokens: 0,
          timezone_offset: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
      } catch {
        // In-memory mode
      }

      const profile: SupabaseProfile = {
        xpTotal: 0,
        currentStreak: 0,
        maxStreak: 0,
        freezeTokens: 0,
        lastActiveDay: null,
        completed: {},
        placement: {},
        unlockedAchievements: [],
        bookmarks: [],
        certifications: [],
        roles: ["super_admin", "admin", "teacher", "learner"],
        user: {
          id: userId,
          email,
          username,
          avatar_url: null,
          xp_total: 0,
          current_streak: 0,
          max_streak: 0,
          freeze_tokens: 0,
          last_active_day: null,
          timezone_offset: Intl.DateTimeFormat().resolvedOptions().timeZone,
          bio: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      setLocalProfile(profile);
      setState({
        user: profile.user,
        profile,
        loading: false,
        error: null,
        roles: ["super_admin", "admin", "teacher", "learner"],
      });
      navigate({ to: "/dashboard" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create account";
      setState((s) => ({ ...s, loading: false, error: message }));
      throw err;
    }
  }

  async function signOut() {
    try {
      const supabase = getSupabaseAnonClient();
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    setState({ user: null, profile: null, loading: false, error: null, roles: [] });
    navigate({ to: "/" });
  }

  return (
    <AuthContext.Provider value={{ state, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
