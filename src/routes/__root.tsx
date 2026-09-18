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
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider } from "@/lib/supabase/auth-provider";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { GlobalFooter } from "@/components/landing/GlobalFooter";
import { AiCoachFloatingChat } from "@/components/coach";
import { HashRouter, PersistentSidebar, SidebarProvider } from "@/components/navigation";
import { GlobalShortcutsProvider } from "@/lib/shortcuts/GlobalShortcutsProvider";

// Shim window.fetch in environments where it is defined as a getter without a setter (e.g. sandboxed iframes)
const FETCH_SHIM_SCRIPT = `
(function() {
  if (typeof window === "undefined") return;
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
      var currentFetch = window.fetch;
      var newDesc = {
        get: function() { return currentFetch; },
        set: function(fn) { currentFetch = fn; },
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
})();
`.trim();

if (typeof window !== "undefined") {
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
      let currentFetch = window.fetch;
      const newDesc: PropertyDescriptor = {
        get() {
          return currentFetch;
        },
        set(fn: typeof fetch) {
          currentFetch = fn;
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
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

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
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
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
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "manifest", href: "/manifest.json" },
    ],
    scripts: [
      {
        children: FETCH_SHIM_SCRIPT,
      },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <script dangerouslySetInnerHTML={{ __html: FETCH_SHIM_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="flex min-h-screen flex-col">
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
              {!hideLayout && <HeaderNav />}
              <div className="flex min-h-[calc(100vh-4rem)] w-full flex-1 relative">
                {!hideLayout && <PersistentSidebar />}
                <main id="main-app-viewport" className="flex-1 min-w-0 flex flex-col">
                  <Outlet />
                  {!hideLayout && <GlobalFooter />}
                </main>
              </div>
              {!HIDDEN_LAYOUT_PATHS.includes(location.pathname) && <AiCoachFloatingChat />}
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
