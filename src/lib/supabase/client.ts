import { createClient } from "@supabase/supabase-js";

export type SupabaseClient = ReturnType<typeof createClient>;

function getEnv(name: string): string | undefined {
  if (typeof process !== "undefined" && process.env?.[name]) {
    return process.env[name];
  }
  return undefined;
}

export function isSupabaseConfigured(): boolean {
  const url = getEnv("SUPABASE_URL");
  const key = getEnv("SUPABASE_ANON_KEY") || getEnv("SUPABASE_SERVICE_ROLE_KEY");
  return Boolean(url && key);
}

type MockResult = { data: unknown; error: unknown };

interface MockChainable {
  select: () => MockChainable;
  insert: () => MockChainable;
  update: () => MockChainable;
  upsert: () => MockChainable;
  delete: () => MockChainable;
  eq: () => MockChainable;
  neq: () => MockChainable;
  order: () => MockChainable;
  limit: () => MockChainable;
  single: () => Promise<MockResult>;
  maybeSingle: () => Promise<MockResult>;
  then: (resolve: (val: MockResult) => void) => void;
}

function createMockSupabaseClient(): SupabaseClient {
  const chainable = (): MockChainable => {
    const handler: MockChainable = {
      select: () => handler,
      insert: () => handler,
      update: () => handler,
      upsert: () => handler,
      delete: () => handler,
      eq: () => handler,
      neq: () => handler,
      order: () => handler,
      limit: () => handler,
      single: async () => ({ data: null, error: null }),
      maybeSingle: async () => ({ data: null, error: null }),
      then: (resolve) => resolve({ data: [], error: null }),
    };
    return handler;
  };

  return {
    from: () => chainable(),
    auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
      getSession: async () => ({ data: { session: null }, error: null }),
      signInWithPassword: async () => ({ data: { user: null, session: null }, error: null }),
      signUp: async () => ({ data: { user: null, session: null }, error: null }),
      signOut: async () => ({ error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  } as unknown as SupabaseClient;
}

export function getSupabaseClient() {
  const url = getEnv("SUPABASE_URL");
  const key = getEnv("SUPABASE_SERVICE_ROLE_KEY") || getEnv("SUPABASE_ANON_KEY");

  if (!url || !key) {
    return createMockSupabaseClient();
  }

  return createClient(url, key);
}

export function getSupabaseAnonClient() {
  const url = getEnv("SUPABASE_URL");
  const key = getEnv("SUPABASE_ANON_KEY") || getEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (!url || !key) {
    return createMockSupabaseClient();
  }

  return createClient(url, key);
}
