import { createContext, useContext } from "react";
import type { AuthState } from "./auth";

export type AuthContextValue = {
  state: AuthState;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

const fallbackAuth: AuthContextValue = {
  state: { user: null, profile: null, loading: false, error: null, roles: [] },
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
};

/**
 * Never throws: during SSR/prerender or if a component renders outside the
 * provider (error boundaries, 404 shell), we degrade to a signed-out state
 * instead of crashing the whole page.
 */
export function useAuth(): AuthContextValue {
  return useContext(AuthContext) ?? fallbackAuth;
}
