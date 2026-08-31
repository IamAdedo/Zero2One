import { useEffectiveRole, useRoles } from "@/lib/rbac";
import type { UserRole } from "@/lib/domain/types";
import { ShieldAlert } from "lucide-react";
import { Link } from "@tanstack/react-router";

type RoleGateProps = {
  allow: UserRole[];
  children: React.ReactNode;
  /** Render a fallback instead of blocking access silently. */
  fallback?: React.ReactNode;
};

/**
 * Conditionally renders children only when the effective role is in `allow`.
 * Super Admin bypasses every gate. Renders a friendly "no access" panel by
 * default when unauthenticated or lacking the role.
 */
export function RoleGate({ allow, children, fallback }: RoleGateProps) {
  const role = useEffectiveRole();

  if (allow.includes(role)) return <>{children}</>;

  if (fallback) return <>{fallback}</>;

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <ShieldAlert className="size-12 text-muted-foreground" />
      <h1 className="mt-4 text-2xl font-semibold">Restricted area</h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        This area requires one of the following roles: {allow.join(", ")}. Your current role is{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 text-sm">{role}</code>.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Go to dashboard
      </Link>
    </div>
  );
}

/** Shows the staff/authoring role if the user holds a staff role, else nothing. */
export function useStaffRole(): UserRole | null {
  const roles = useRoles();
  if (roles.includes("super_admin")) return "super_admin";
  if (roles.includes("admin")) return "admin";
  if (roles.includes("teacher")) return "teacher";
  return null;
}
