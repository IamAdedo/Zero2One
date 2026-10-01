import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { Component, useEffect, useRef, type ErrorInfo, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider } from "@/lib/supabase/auth-provider";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { GlobalFooter } from "@/components/landing/GlobalFooter";
import { AiCoachFloatingChat } from "@/components/coach";
import { HashRouter, PersistentSidebar, SidebarProvider } from "@/components/navigation";
import { GlobalShortcutsProvider } from "@/lib/shortcuts/GlobalShortcutsProvider";

// Comprehensive browser compatibility shim for Brave Browser (Shields up / cross-origin iframes)
// and sandboxed preview environments:
// 1. Provides an in-memory Storage fallback when localStorage/sessionStorage throw SecurityError.
// 2. Provides a safe document.cookie fallback when third-party cookies are blocked.
// 3. Ensures window.fetch is writable while preserving Window context binding.
// 4. Automatically retries /src/client.tsx if Vite dependency optimization interrupts initial module fetch.
const BROWSER_SHIM_SCRIPT = `
(function() {
  if (typeof window === "undefined") return;

  function createMemoryStorage() {
    var store = Object.create(null);
    return {
      get length() { return Object.keys(store).length; },
      key: function(i) { var keys = Object.keys(store); return i >= 0 && i < keys.length ? keys[i] : null; },
      getItem: function(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
      setItem: function(k, v) { store[String(k)] = String(v); },
      removeItem: function(k) { delete store[String(k)]; },
      clear: function() { store = Object.create(null); }
    };
  }

  function ensureStorage(propName) {
    try {
      var s = window[propName];
      if (!s) throw new Error("Storage missing");
      var testKey = "__z2o_storage_probe__";
      s.setItem(testKey, "1");
      s.removeItem(testKey);
    } catch (err) {
      try {
        var mem = createMemoryStorage();
        Object.defineProperty(window, propName, {
          get: function() { return mem; },
          configurable: true,
          enumerable: true
        });
      } catch (e2) {}
    }
  }

  ensureStorage("localStorage");
  ensureStorage("sessionStorage");

  try {
    void document.cookie;
  } catch (err) {
    try {
      var memCookie = "";
      Object.defineProperty(document, "cookie", {
        get: function() { return memCookie; },
        set: function(val) { memCookie = String(val || "").split(";")[0] || ""; },
        configurable: true,
        enumerable: true
      });
    } catch (e2) {}
  }

  try {
    var proto = window;
    var foundDesc = null;
    var foundTarget = null;
    while (proto) {
      var d = Object.getOwnPropertyDescriptor(proto, "fetch");
      if (d) {
        foundDesc = d;
        foundTarget = proto;
        break;
      }
      proto = Object.getPrototypeOf(proto);
    }
    if (foundDesc && ((!foundDesc.writable && !foundDesc.set) || (foundDesc.get && !foundDesc.set))) {
      var rawFetch = window.fetch;
      var currentFetch = typeof rawFetch === "function" ? rawFetch.bind(window) : rawFetch;
      var newDesc = {
        get: function() { return currentFetch; },
        set: function(fn) { currentFetch = typeof fn === "function" ? fn.bind(window) : fn; },
        configurable: true,
        enumerable: foundDesc.enumerable !== false,
      };
      try {
        Object.defineProperty(window, "fetch", newDesc);
      } catch (e1) {
        try {
          if (foundTarget && foundDesc.configurable) {
            Object.defineProperty(foundTarget, "fetch", newDesc);
          }
        } catch (e2) {}
      }
    }
  } catch (err) {}

  var clientRetryCount = 0;
  function shouldRetryDynamicImport(msg) {
    if (!msg) return false;
    return (
      msg.indexOf("Failed to fetch dynamically imported module") !== -1 ||
      msg.indexOf("Importing a module script failed") !== -1 ||
      msg.indexOf("error loading dynamically imported module") !== -1 ||
      msg.indexOf("Outdated Optimize Dep") !== -1
    );
  }

  window.addEventListener("vite:preloadError", function(event) {
    event.preventDefault();
  });

  window.addEventListener("unhandledrejection", function(event) {
    var reason = event && event.reason;
    var msg = reason && (reason.message || String(reason));
    if (shouldRetryDynamicImport(msg) && clientRetryCount < 3) {
      clientRetryCount += 1;
      event.preventDefault();
      setTimeout(function() {
        import("/src/client.tsx?retry=" + Date.now() + "-" + clientRetryCount).catch(function() {});
      }, 350 * clientRetryCount);
    }
  });
})();
`.trim();

function installClientRuntimeShims() {
  if (typeof window === "undefined") return;

  const createMemoryStorage = (): Storage => {
    let store: Record<string, string> = Object.create(null);
    return {
      get length() {
        return Object.keys(store).length;
      },
      key(i: number) {
        const keys = Object.keys(store);
        return i >= 0 && i < keys.length ? keys[i] : null;
      },
      getItem(k: string) {
        return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
      },
      setItem(k: string, v: string) {
        store[String(k)] = String(v);
      },
      removeItem(k: string) {
        delete store[String(k)];
      },
      clear() {
        store = Object.create(null);
      },
    };
  };

  for (const propName of ["localStorage", "sessionStorage"] as const) {
    try {
      const s = window[propName];
      if (!s) throw new Error("Storage missing");
      const testKey = "__z2o_storage_probe__";
      s.setItem(testKey, "1");
      s.removeItem(testKey);
    } catch {
      try {
        const mem = createMemoryStorage();
        Object.defineProperty(window, propName, {
          get: () => mem,
          configurable: true,
          enumerable: true,
        });
      } catch {
        // ignore
      }
    }
  }

  try {
    let proto: object | null = window;
    let foundDesc: PropertyDescriptor | null = null;
    let foundTarget: object | null = null;
    while (proto) {
      const d = Object.getOwnPropertyDescriptor(proto, "fetch");
      if (d) {
        foundDesc = d;
        foundTarget = proto;
        break;
      }
      proto = Object.getPrototypeOf(proto);
    }
    if (
      foundDesc &&
      ((!foundDesc.writable && !foundDesc.set) || (foundDesc.get && !foundDesc.set))
    ) {
      const rawFetch = window.fetch;
      let currentFetch = typeof rawFetch === "function" ? rawFetch.bind(window) : rawFetch;
      const newDesc: PropertyDescriptor = {
        get() {
          return currentFetch;
        },
        set(fn: typeof fetch) {
          currentFetch = typeof fn === "function" ? fn.bind(window) : fn;
        },
        configurable: true,
        enumerable: foundDesc.enumerable !== false,
      };
      try {
        Object.defineProperty(window, "fetch", newDesc);
      } catch {
        try {
          if (foundTarget && foundDesc.configurable) {
            Object.defineProperty(foundTarget, "fetch", newDesc);
          }
        } catch {
          // ignore
        }
      }
    }
  } catch {
    // ignore
  }
}

installClientRuntimeShims();

class SafeBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback?: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("[SafeBoundary] Isolated component error:", error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

const FULL_SCREEN_PATHS = ["/workspace", "/vibe"];
const HIDDEN_LAYOUT_PATHS = ["/login", "/signup"];

function shouldHideLayout(pathname: string) {
  if (FULL_SCREEN_PATHS.some((p) => pathname.startsWith(p))) return true;
  if (HIDDEN_LAYOUT_PATHS.includes(pathname)) return true;
  return false;
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  const hasAutoRetried = useRef(false);

  useEffect(() => {
    installClientRuntimeShims();
    if (!hasAutoRetried.current) {
      hasAutoRetried.current = true;
      reset();
      return;
    }
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error, reset]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              installClientRuntimeShims();
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 cursor-pointer"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => {
              installClientRuntimeShims();
              reset();
              router.navigate({ to: "/" });
            }}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent cursor-pointer"
          >
            Go home
          </button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Zero2One — Test-Driven Engineering Academy" },
      {
        name: "description",
        content:
          "Zero2One is a test-driven developer academy featuring interactive in-browser coding, dual-phase lessons and drills, and role-based career tracks.",
      },
      { property: "og:title", content: "Zero2One — Test-Driven Engineering Academy" },
      {
        property: "og:description",
        content:
          "Zero2One is a test-driven developer academy featuring interactive in-browser coding, dual-phase lessons and drills, and role-based career tracks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Inter+Tight:wght@400;500;600;700&display=swap",
        crossOrigin: "anonymous",
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "manifest", href: "/manifest.json" },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head suppressHydrationWarning>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: BROWSER_SHIM_SCRIPT }}
        />
        <HeadContent />
      </head>
      <body className="flex min-h-screen flex-col" suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const location = useLocation();
  const hideLayout = shouldHideLayout(location.pathname);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HashRouter>
          <SidebarProvider>
            <GlobalShortcutsProvider>
              {!hideLayout && (
                <SafeBoundary>
                  <HeaderNav />
                </SafeBoundary>
              )}
              <div className="flex min-h-[calc(100vh-4rem)] w-full flex-1 relative">
                {!hideLayout && (
                  <SafeBoundary>
                    <PersistentSidebar />
                  </SafeBoundary>
                )}
                <main id="main-app-viewport" className="flex-1 min-w-0 flex flex-col">
                  <Outlet />
                  {!hideLayout && (
                    <SafeBoundary>
                      <GlobalFooter />
                    </SafeBoundary>
                  )}
                </main>
              </div>
              {!HIDDEN_LAYOUT_PATHS.includes(location.pathname) && (
                <SafeBoundary>
                  <AiCoachFloatingChat />
                </SafeBoundary>
              )}
            </GlobalShortcutsProvider>
          </SidebarProvider>
        </HashRouter>
      </AuthProvider>
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          className: "font-mono text-xs border border-border bg-card text-foreground shadow-xl",
          descriptionClassName: "text-muted-foreground font-mono text-[11px]",
        }}
      />
    </QueryClientProvider>
  );
}
