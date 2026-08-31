import type { SupabaseProfile } from "@/lib/supabase/types";
import type { UserRole } from "@/lib/domain/types";

type AuthState = {
  user: SupabaseProfile["user"] | null;
  profile: SupabaseProfile | null;
  loading: boolean;
  error: string | null;
  roles: UserRole[];
};

export type { AuthState };
