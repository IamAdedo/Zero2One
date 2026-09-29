import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/supabase/auth-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  ChartNoAxesCombined,
  Code2,
  Flame,
  LogIn,
  LogOut,
  PanelLeft,
  Trophy,
  UserRound,
} from "lucide-react";
import { GlobalSearch } from "@/components/search";
import { useSidebarNav } from "@/components/navigation";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function HeaderNav() {
  const { state, signOut } = useAuth();
  const { toggleOpen, isOpen } = useSidebarNav();
  const [mobileOpen, setMobileOpen] = useState(false);

  const roles = state.roles ?? [];
  const isSuperAdmin = roles.includes("super_admin");
  const isAdmin = roles.includes("admin");
  const isStaff = isSuperAdmin || isAdmin || roles.includes("teacher");

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleOpen}
            className="flex size-8 items-center justify-center rounded-md border border-border/70 text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
            title={isOpen ? "Collapse Navigator ([)" : "Expand Navigator ([)"}
            aria-label="Toggle Navigation Sidebar"
          >
            <PanelLeft className="size-4" />
          </button>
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
        </div>

        <nav className="hidden space-x-8 text-sm font-medium text-muted-foreground md:flex">
          <Link to="/tracks" className="hover:text-primary transition-colors">
            Tracks
          </Link>
          <Link to="/courses" className="hover:text-primary transition-colors">
            Courses
          </Link>
          <Link to="/snippet-tester" className="hover:text-primary transition-colors">
            Snippet Tester
          </Link>
          <Link to="/dashboard" className="hover:text-primary transition-colors">
            Dashboard
          </Link>
          <Link
            to="/leaderboard"
            className="hover:text-primary transition-colors flex items-center gap-1"
          >
            Leaderboard
          </Link>
          {isStaff && (
            <Link to="/studio" className="hover:text-primary transition-colors">
              Studio
            </Link>
          )}
          {(isAdmin || isSuperAdmin) && (
            <Link to="/admin" className="hover:text-primary transition-colors">
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <GlobalSearch />
          </div>
          <ThemeToggle />
          {state.loading ? (
            <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
          ) : state.user ? (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/dashboard">
                  <ChartNoAxesCombined className="size-4" />
                  Dashboard
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary/10 font-mono text-xs font-bold text-primary">
                        {state.user.username?.slice(0, 2).toUpperCase() ?? "Z1"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{state.user.username}</p>
                      <p className="text-xs text-muted-foreground">{state.user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="cursor-pointer">
                      <UserRound className="mr-2 size-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard" className="cursor-pointer">
                      <ChartNoAxesCombined className="mr-2 size-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/snippet-tester" className="cursor-pointer">
                      <Code2 className="mr-2 size-4 text-cyan-400" />
                      Snippet Tester
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/leaderboard" className="cursor-pointer">
                      <Trophy className="mr-2 size-4 text-amber-400" />
                      Leaderboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut} className="cursor-pointer text-destructive">
                    <LogOut className="mr-2 size-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/login">
                  <LogIn className="size-4" />
                  Sign in
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
