import { useEffect, useState } from "react";
import { getSupabaseAnonClient } from "@/lib/supabase/client";
import type { SupabaseProfile } from "@/lib/supabase/types";

type AuthState = {
  user: SupabaseProfile["user"] | null;
  profile: SupabaseProfile | null;
  loading: boolean;
  error: string | null;
};

export type { AuthState };
