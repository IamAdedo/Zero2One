import { useEffect, useState } from "react";
import { getSupabaseAnonClient } from "@/lib/supabase/client";
import type { SupabaseProfile } from "@/lib/supabase/types";

const STORAGE_KEY = "zero2one.profile.v1";

export function getLocalProfile(): SupabaseProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as SupabaseProfile;
  } catch {
    /* ignore */
  }
  return null;
}

export function setLocalProfile(profile: SupabaseProfile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    /* ignore */
  }
}

export function useSupabaseProfile() {
  const [profile, setProfile] = useState<SupabaseProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      setLoading(true);

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const local = JSON.parse(raw) as SupabaseProfile;
          if (!cancelled) {
            setProfile(local);
            setLoading(false);
          }
        }
      } catch {
        // ignore
      }

      setLoading(false);
    }

    init();

    return () => {
      cancelled = true;
    };
  }, []);

  const update = async (next: Partial<SupabaseProfile>) => {
    if (!profile) return;
    const merged: SupabaseProfile = { ...profile, ...next };

    setProfile(merged);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));

    const userId = merged.user?.id;
    if (!userId) return;

    setSyncing(true);
    try {
      const supabase = getSupabaseAnonClient();
      await supabase.from("users").upsert({
        id: userId,
        email: merged.user?.email ?? `user-${userId}@local`,
        username: merged.user?.username ?? `user-${userId}`,
        avatar_url: merged.user?.avatar_url ?? null,
        xp_total: merged.xpTotal,
        current_streak: merged.currentStreak,
        max_streak: merged.maxStreak,
        freeze_tokens: merged.freezeTokens,
        last_active_day: merged.lastActiveDay,
        timezone_offset: Intl.DateTimeFormat().resolvedOptions().timeZone,
        bio: merged.user?.bio ?? null,
      });
    } catch {
      // sync failed, but local state is updated
    } finally {
      setSyncing(false);
    }
  };

  return { profile, loading, syncing, update };
}
