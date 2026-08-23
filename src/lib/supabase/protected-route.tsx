import { useAuth } from "@/lib/supabase/auth-context";
import { useEffect } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { state } = useAuth();
  const navigate = useNavigate();
  const redirectTo = useRouterState({ select: (s) => s.location.href });

  const unauthenticated = !state.loading && !state.user;

  useEffect(() => {
    if (unauthenticated) {
      navigate({ to: "/login", search: { redirect: redirectTo }, replace: true });
    }
  }, [unauthenticated, navigate, redirectTo]);

  if (state.loading || unauthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
