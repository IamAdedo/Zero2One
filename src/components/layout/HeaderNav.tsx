import { Link, useLocation } from "@tanstack/react-router";
import { ChartNoAxesCombined, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useProfile } from "@/lib/progress";

const NAV_LINKS = [
  { label: "Home", to: "/", matchPrefix: false },
  { label: "Courses", to: "/courses", matchPrefix: true },
  { label: "Tracks", to: "/tracks", matchPrefix: true },
  { label: "Dashboard", to: "/dashboard", matchPrefix: true },
  { label: "Profile", to: "/profile", matchPrefix: false },
] as const;

export function HeaderNav() {
  const location = useLocation();
  const { profile } = useProfile();

  function isActive(to: string, matchPrefix: boolean) {
    if (to === "/") return location.pathname === "/";
    return matchPrefix ? location.pathname.startsWith(to) : location.pathname === to;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3 no-underline">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            className="size-8 text-primary"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cyan-glow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
            <path
              d="M236 216l40 40-40 40"
              fill="none"
              stroke="url(#cyan-glow)"
              strokeWidth="20"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M340 180l28-24v200"
              fill="none"
              stroke="url(#cyan-glow)"
              strokeWidth="32"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="320"
              y1="356"
              x2="416"
              y2="356"
              stroke="url(#cyan-glow)"
              strokeWidth="28"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display text-lg font-bold">Zero2One</span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm font-medium md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`rounded-md px-3 py-2 transition-colors ${
                isActive(link.to, link.matchPrefix)
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="hidden font-mono sm:inline-flex">
            <Flame className="mr-1 size-3.5 text-orange-500" />
            {profile.currentStreak}d
          </Badge>
          <Button asChild size="sm">
            <Link to="/tracks/$slug" params={{ slug: "go-react-fullstack" }}>
              Start Learning
            </Link>
          </Button>
        </div>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-6 py-2 text-sm font-medium md:hidden">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 transition-colors ${
              isActive(link.to, link.matchPrefix)
                ? "bg-secondary text-foreground"
                : "text-muted-foreground"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
