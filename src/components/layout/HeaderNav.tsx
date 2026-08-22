import { Link } from "@tanstack/react-router";
import { ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeaderNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3 no-underline">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            className="size-8 text-cyan-400"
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

        <nav className="hidden space-x-8 text-sm font-medium text-muted-foreground md:flex">
          <a href="#tracks" className="hover:text-primary transition-colors">
            Tracks
          </a>
          <a href="#courses" className="hover:text-primary transition-colors">
            Courses
          </a>
          <a href="#pedagogy" className="hover:text-primary transition-colors">
            Methodology
          </a>
          <a href="#placement" className="hover:text-primary transition-colors">
            Placement Test
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link to="/progress">
              <ChartNoAxesCombined className="size-4" />
              Progress
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/tracks/$slug" params={{ slug: "go-react-fullstack" }}>
              Start Learning
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
