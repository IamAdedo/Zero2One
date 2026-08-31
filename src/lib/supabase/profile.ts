import { useEffect, useState } from "react";
import { getSupabaseAnonClient } from "@/lib/supabase/client";
import { getLocalProfile, setLocalProfile, fetchUserRoles } from "@/lib/supabase/sync";
import type { SupabaseProfile } from "@/lib/supabase/types";

export { getLocalProfile, setLocalProfile, fetchUserRoles };

export function useSupabaseProfile() {
  const [profile, setProfile] = useState<SupabaseProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      setLoading(true);

      const local = getLocalProfile();
      if (local) {
        if (!cancelled) {
          setProfile(local);
          setLoading(false);
        }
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
    setLocalProfile(merged);

    const userId = merged.user?.id;
    if (!userId) return;

    try {
      const supabase = getSupabaseAnonClient();
      await supabase
        .from("users")
        .update({
          username: merged.user?.username,
          bio: merged.user?.bio,
          timezone_offset: merged.user?.timezone_offset,
        })
        .eq("id", userId);
    } catch {
      // ignore
    }
  };

  return { profile, loading, update };
}
