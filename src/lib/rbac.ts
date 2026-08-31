import { useAuth } from "@/lib/supabase/auth-context";
import { hasPermission, type UserRole } from "@/lib/domain/types";

export type { UserRole };

/** Effective highest-privilege role for the signed-in user. */
export function useEffectiveRole(): UserRole {
  const { state } = useAuth();
  const roles = state.roles ?? [];
  if (roles.includes("super_admin")) return "super_admin";
  if (roles.includes("admin")) return "admin";
  if (roles.includes("teacher")) return "teacher";
  return "learner";
}

/** All roles assigned to the signed-in user. */
export function useRoles(): UserRole[] {
  const { state } = useAuth();
  return state.roles ?? [];
}

/** True when the user is authenticated at all. */
export function useIsAuthenticated(): boolean {
  const { state } = useAuth();
  const user = state.user;
  return Boolean(user?.id) || Boolean(state.profile?.user?.id);
}

/**
 * Check the effective role against the RBAC permission matrix.
 * Optional `isOwner` enables ownership-scoped permissions ("courses:write:own").
 */
export function useCan(permission: string, isOwner?: () => boolean): boolean {
  const role = useEffectiveRole();
  if (role === "super_admin") return true;
  const owner = isOwner?.() ?? false;
  if (owner && hasPermissionFor(role, `${permission}:own`)) return true;
  return hasPermissionFor(role, permission);
}

function hasPermissionFor(role: UserRole, permission: string): boolean {
  return hasPermission(role, permission);
}
