import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  ChartNoAxesCombined,
  ChevronRight,
  CircleUserRound,
  Flame,
  LayoutDashboard,
  Menu,
  Search,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getLessons, getModules, tracks } from "@/data/curriculum";
import { useProfile } from "@/lib/progress";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "My Progress — Zero2One" },
      { name: "description", content: "Track your Zero2One learning progress." },
    ],
  }),
  component: ProgressPage,
});

const navigation = [
  [LayoutDashboard, "Dashboard", "/"],
  [ChartNoAxesCombined, "My progress", "/progress"],
  [Trophy, "Achievements", "/progress"],
  [BookOpen, "My courses", "/courses/javascript-fundamentals"],
  [Award, "Certificates", "/progress"],
  [CircleUserRound, "Profile", "/progress"],
] as const;

function ProgressPage() {
  const { profile } = useProfile();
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
          <Link to="/courses/javascript-fundamentals" className="hover:text-primary">
            Courses
          </Link>
        </nav>
        <div className="ml-auto hidden max-w-xs flex-1 items-center rounded-full border border-border bg-muted px-3 py-2 text-sm text-muted-foreground sm:flex">
          <Search className="mr-2 size-4" />
          Search lessons
        </div>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation">
          <Menu className="size-5" />
        </Button>
        <Badge variant="secondary" className="font-mono">
          <Flame className="mr-1 size-3.5 text-orange-500" />
          {profile.currentStreak}
        </Badge>
      </header>
      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden w-56 shrink-0 border-r border-border bg-background px-3 py-6 md:block">
          {navigation.map(([Icon, label, to]) => (
            <Link
              key={label}
              to={to}
              className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${label === "My progress" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </aside>
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-5xl">
            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
              <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">
                Learning dashboard
              </p>
              <h1 className="mt-2 text-3xl font-bold">My Progress</h1>
              <p className="mt-2 text-muted-foreground">
                Your practice, momentum, and course progress in one place.
              </p>
              <div className="mt-7 grid grid-cols-2 gap-5 sm:grid-cols-4">
                <Metric label="Total XP" value={profile.xpTotal} />
                <Metric label="Lessons completed" value={completedCount} />
                <Metric label="Drills passed" value={totalDrills} />
                <Metric label="Best streak" value={`${profile.maxStreak} days`} />
              </div>
            </section>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold">Course progress</h2>
              <span className="text-sm text-muted-foreground">Sorted by most progress</span>
            </div>
            <div className="mt-4 space-y-3">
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
                        <span className="shrink-0 text-sm font-semibold text-primary">
                          {percent}%
                        </span>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {complete} of {total} published lessons complete
                      </p>
                    </div>
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground group-hover:text-primary" />
                  </div>
                </Link>
              ))}
            </div>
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
