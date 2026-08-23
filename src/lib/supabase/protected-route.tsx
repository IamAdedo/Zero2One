import { useAuth } from "@/lib/supabase/auth-context";
import { useEffect } from "react";
import { redirect } from "@tanstack/react-router";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { state, signOut } = useAuth();

  useEffect(() => {
    if (!state.loading && !state.user) {
      signOut();
      throw redirect({ to: "/login" });
    }
  }, [state.loading, state.user, signOut]);

  if (state.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!state.user) {
    return null;
  }

  return <>{children}</>;
}
