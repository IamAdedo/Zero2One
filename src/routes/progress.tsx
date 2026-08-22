import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Award,
  BookOpen,
  Bookmark,
  ChartNoAxesCombined,
  ChevronRight,
  CircleUserRound,
  Flame,
  FlaskConical,
  Home,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  Trophy,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getLessons, getModules, tracks } from "@/data/curriculum";
import { useProfile } from "@/lib/progress";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "My Learning — Zero2One" },
      { name: "description", content: "Track your Zero2One learning progress, achievements, and bookmarks." },
    ],
  }),
  component: ProgressPage,
});

type Tab = "dashboard" | "progress" | "space" | "bookmarks" | "certificates" | "profile";

const navigation: Array<{ icon: typeof Home; label: string; tab: Tab; href?: string }> = [
  { icon: Home, label: "Dashboard", tab: "dashboard", href: "/" },
  { icon: ChartNoAxesCombined, label: "My progress", tab: "progress" },
  { icon: BookOpen, label: "My courses", tab: "dashboard", href: "/courses/javascript-fundamentals" },
  { icon: Bookmark, label: "My space", tab: "space" },
  { icon: Award, label: "Bookmarks", tab: "bookmarks" },
  { icon: Trophy, label: "Certificates", tab: "certificates" },
  { icon: CircleUserRound, label: "Profile", tab: "profile" },
];

function ProgressPage() {
  const { profile } = useProfile();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const publishedLessons = tracks.flatMap((track) =>
    getModules(track.id).flatMap((module) => getLessons(module.id)),
  );
  const completedCount = publishedLessons.filter((lesson) => profile.completed[lesson.id]).length;
  const totalDrills = completedCount;

  const courseProgress = tracks
    .filter((track) => getModules(track.id).length > 0)
    .map((track) => {
      const lessons = getModules(track.id).flatMap((module) => getLessons(module.id));
      const complete = lessons.filter((lesson) => profile.completed[lesson.id]).length;
      return {
        track,
        complete,
        total: lessons.length,
        percent: lessons.length ? Math.round((complete / lessons.length) * 100) : 0,
      };
    })
    .sort((a, b) => b.percent - a.percent);

  return (
    <div className="min-h-screen bg-muted/35 text-foreground">
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background px-4 sm:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open navigation"
          onClick={() => setMobileOpen((o) => !o)}
        >
          <Menu className="size-5" />
        </Button>
        <Link to="/" className="font-display text-lg font-bold text-primary">
          Zero2One
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link to="/" className="hover:text-primary">
            Learn
          </Link>
          <Link to="/progress" className="text-primary">
            Progress
          </Link>
          <Link
            to="/courses/$courseSlug"
            params={{ courseSlug: "javascript-fundamentals" }}
            className="hover:text-primary"
          >
            Courses
          </Link>
        </nav>
        <div className="ml-auto hidden max-w-xs flex-1 items-center rounded-full border border-border bg-muted px-3 py-2 text-sm text-muted-foreground sm:flex">
          <Search className="mr-2 size-4" />
          Search lessons
        </div>
        <Badge variant="secondary" className="font-mono">
          <Flame className="mr-1 size-3.5 text-orange-500" />
          {profile.currentStreak}
        </Badge>
      </header>

      <div className="mx-auto flex max-w-7xl">
        <aside
          className={`${
            mobileOpen ? "fixed inset-0 z-30 block bg-background/95 p-4" : "hidden"
          } md:static md:block md:w-56 md:shrink-0 md:border-r md:border-border md:bg-background md:p-0`}
        >
          <div className="md:px-3 md:py-6">
            <div className="mb-4 flex items-center justify-between md:hidden">
              <p className="font-display font-bold">Menu</p>
              <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)}>
                <Settings className="size-4" />
              </Button>
            </div>
            <nav className="space-y-1">
              {navigation.map((item) => {
                const active = tab === item.tab;
                const Comp = item.icon;
                if (item.href && item.tab !== tab) {
                  return (
                    <Link
                      key={item.label}
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Comp className="size-4" />
                      {item.label}
                    </Link>
                  );
                }
                return (
                  <button
                    key={item.label}
                    onClick={() => {
                      setTab(item.tab);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Comp className="size-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-5xl">
            {tab === "dashboard" && (
              <section className="space-y-6">
                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
                  <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Learning dashboard</p>
                  <h1 className="mt-2 text-3xl font-bold">My Dashboard</h1>
                  <p className="mt-2 text-muted-foreground">Overview of your learning momentum.</p>
                  <div className="mt-7 grid grid-cols-2 gap-5 sm:grid-cols-4">
                    <Metric label="Total XP" value={profile.xpTotal} />
                    <Metric label="Lessons completed" value={completedCount} />
                    <Metric label="Drills passed" value={totalDrills} />
                    <Metric label="Best streak" value={`${profile.maxStreak} days`} />
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
                  <h2 className="text-xl font-semibold">Continue learning</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Pick up where you left off.</p>
                  <div className="mt-4 space-y-3">
                    {courseProgress.slice(0, 3).map(({ track, complete, total, percent }) => (
                      <Link
                        key={track.id}
                        to="/tracks/$slug"
                        params={{ slug: track.slug }}
                        className="flex items-center gap-4 rounded-xl border border-border p-4 transition hover:border-primary/50 hover:shadow-sm"
                      >
                        <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 font-mono text-sm font-bold text-primary">
                          {track.primaryLanguage.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">{track.title}</p>
                          <p className="text-xs text-muted-foreground">{complete} of {total} lessons</p>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                        <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {tab === "progress" && (
              <section className="space-y-6">
                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
                  <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Detailed analytics</p>
                  <h1 className="mt-2 text-3xl font-bold">My Progress</h1>
                  <p className="mt-2 text-muted-foreground">Lesson completion across every track.</p>
                  <div className="mt-7 grid grid-cols-2 gap-5 sm:grid-cols-4">
                    <Metric label="Total XP" value={profile.xpTotal} />
                    <Metric label="Lessons completed" value={completedCount} />
                    <Metric label="Drills passed" value={totalDrills} />
                    <Metric label="Best streak" value={`${profile.maxStreak} days`} />
                  </div>
                </div>
                <div className="space-y-3">
                  {courseProgress.map(({ track, complete, total, percent }) => (
                    <Link
                      key={track.id}
                      to="/tracks/$slug"
                      params={{ slug: track.slug }}
                      className="group block rounded-xl border border-border bg-card p-4 transition hover:border-primary/50 hover:shadow-sm sm:p-5"
                    >
                      <div className="flex items-center gap-4">
                        <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 font-mono text-sm font-bold text-primary">
                          {track.primaryLanguage.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <p className="truncate font-medium">{track.title}</p>
                            <span className="shrink-0 text-sm font-semibold text-primary">{percent}%</span>
                          </div>
                          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
                          </div>
                          <p className="mt-2 text-xs text-muted-foreground">{complete} of {total} published lessons complete</p>
                        </div>
                        <ChevronRight className="size-5 shrink-0 text-muted-foreground group-hover:text-primary" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {tab === "space" && (
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
                <h1 className="text-3xl font-bold">My Space</h1>
                <p className="mt-2 text-muted-foreground">Your personal notes, bookmarks, and learning space.</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    Bookmarked lessons will appear here.
                  </div>
                  <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    Personal notes and scratchpad coming soon.
                  </div>
                </div>
              </section>
            )}

            {tab === "bookmarks" && (
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
                <h1 className="text-3xl font-bold">Bookmarks</h1>
                <p className="mt-2 text-muted-foreground">Lessons you saved for later.</p>
                <div className="mt-6 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  No bookmarks yet. Start learning and save lessons to access them here.
                </div>
              </section>
            )}

            {tab === "certificates" && (
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
                <h1 className="text-3xl font-bold">Certificates</h1>
                <p className="mt-2 text-muted-foreground">Track completion and achievement badges.</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {profile.unlockedAchievements.length === 0 && (
                    <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground sm:col-span-2 lg:col-span-3">
                      Complete lessons and drills to earn achievements.
                    </div>
                  )}
                  {profile.unlockedAchievements.map((ua) => {
                    const achievement = [
                      { id: "first_test", title: "First Test", description: "Pass your first lesson test suite.", icon: FlaskConical },
                      { id: "streak_7", title: "7-Day Streak", description: "Maintain a 7-day learning streak.", icon: Flame },
                      { id: "streak_30", title: "30-Day Streak", description: "Maintain a 30-day learning streak.", icon: Flame },
                      { id: "capstone_1", title: "Capstone Completer", description: "Complete your first capstone project.", icon: Trophy },
                      { id: "test_out", title: "Test Out Elite", description: "Test out of a track using placement diagnostics.", icon: Zap },
                    ].find((a) => a.id === ua.achievementId);
                    if (!achievement) return null;
                    const Icon = achievement.icon;
                    return (
                      <div key={ua.achievementId} className="flex items-center gap-3 rounded-xl border border-border p-4">
                        <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="size-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium">{achievement.title}</p>
                          <p className="text-xs text-muted-foreground">{achievement.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {tab === "profile" && (
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
                <h1 className="text-3xl font-bold">Profile</h1>
                <p className="mt-2 text-muted-foreground">Manage your account and preferences.</p>
                <div className="mt-6 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="grid size-16 place-items-center rounded-full bg-primary/10 font-mono text-xl font-bold text-primary">
                      {profile.xpTotal}
                    </div>
                    <div>
                      <p className="font-medium">Total XP</p>
                      <p className="text-sm text-muted-foreground">Keep learning to level up.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-border p-4">
                      <p className="text-xs font-medium text-muted-foreground">Current streak</p>
                      <p className="mt-2 text-2xl font-semibold">{profile.currentStreak} days</p>
                    </div>
                    <div className="rounded-xl border border-border p-4">
                      <p className="text-xs font-medium text-muted-foreground">Best streak</p>
                      <p className="mt-2 text-2xl font-semibold">{profile.maxStreak} days</p>
                    </div>
                    <div className="rounded-xl border border-border p-4">
                      <p className="text-xs font-medium text-muted-foreground">Freeze tokens</p>
                      <p className="mt-2 text-2xl font-semibold">{profile.freezeTokens} / 2</p>
                    </div>
                    <div className="rounded-xl border border-border p-4">
                      <p className="text-xs font-medium text-muted-foreground">Lessons completed</p>
                      <p className="mt-2 text-2xl font-semibold">{completedCount}</p>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}
