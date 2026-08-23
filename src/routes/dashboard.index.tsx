import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  ChartNoAxesCombined,
  Flame,
  Home,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { useProfile } from "@/lib/progress";
import { getModules, getLessons, tracks } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { GlobalFooter } from "@/components/landing/GlobalFooter";
import { ProtectedRoute } from "@/lib/supabase/protected-route";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "Progress Dashboard — Zero2One" },
      {
        name: "description",
        content: "Your Zero2One learning dashboard with XP, streaks, and progress overview.",
      },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <ProgressDashboardPage />
    </ProtectedRoute>
  ),
});

function ProgressDashboardPage() {
  const { profile } = useProfile();

  const allLessons = tracks.flatMap((track) =>
    getModules(track.id).flatMap((m) => getLessons(m.id)),
  );
  const completedCount = allLessons.filter((l) => profile.completed[l.id]).length;
  const totalLessons = allLessons.length;

  const courseProgress = tracks
    .filter((track) => getModules(track.id).length > 0)
    .map((track) => {
      const lessons = getModules(track.id).flatMap((m) => getLessons(m.id));
      const complete = lessons.filter((l) => profile.completed[l.id]).length;
      return {
        track,
        complete,
        total: lessons.length,
        percent: lessons.length ? Math.round((complete / lessons.length) * 100) : 0,
      };
    })
    .sort((a, b) => b.percent - a.percent);

  const level = Math.floor(profile.xpTotal / 200) + 1;
  const xpIntoLevel = profile.xpTotal % 200;
  const xpForNext = 200;

  return (
    <div className="min-h-screen bg-background">
      <HeaderNav />
      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* HEADER STATS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            label="Total XP"
            value={profile.xpTotal}
            icon={Zap}
            subtitle={`Level ${level}`}
          />
          <StatCard
            label="Current streak"
            value={`${profile.currentStreak}d`}
            icon={Flame}
            subtitle={`Best: ${profile.maxStreak}d`}
          />
          <StatCard
            label="Lessons completed"
            value={completedCount}
            icon={BookOpen}
            subtitle={`of ${totalLessons} total`}
          />
          <StatCard
            label="Freeze tokens"
            value={profile.freezeTokens}
            icon={Award}
            subtitle="Max 2"
          />
        </section>

        {/* LEVEL PROGRESS */}
        <section className="surface-panel mb-8 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold">Level {level}</h2>
              <p className="text-sm text-muted-foreground">
                {xpIntoLevel} / {xpForNext} XP to level {level + 1}
              </p>
            </div>
            <Badge variant="secondary" className="font-mono">
              <Zap className="mr-1 size-3.5" />
              {profile.xpTotal} XP
            </Badge>
          </div>
          <div className="mt-4 h-4 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${(xpIntoLevel / xpForNext) * 100}%` }}
            />
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* LEFT: COURSES IN PROGRESS */}
          <section className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Courses in progress</h2>
              <Button asChild variant="ghost" size="sm">
                <Link to="/courses">
                  View all <Home className="size-3.5" />
                </Link>
              </Button>
            </div>
            <div className="space-y-3">
              {courseProgress
                .filter((c) => c.percent > 0 && c.percent < 100)
                .slice(0, 4)
                .map(({ track, complete, total, percent }) => (
                  <CourseProgressCard
                    key={track.id}
                    track={track}
                    complete={complete}
                    total={total}
                    percent={percent}
                  />
                ))}
              {courseProgress.filter((c) => c.percent > 0 && c.percent < 100).length === 0 && (
                <div className="surface-panel rounded-xl border border-dashed border-border p-8 text-center">
                  <p className="text-muted-foreground">No courses in progress yet.</p>
                  <Button asChild className="mt-4" variant="outline">
                    <Link to="/courses">Browse courses</Link>
                  </Button>
                </div>
              )}
            </div>

            {/* RECENT ACTIVITY */}
            <div>
              <h2 className="font-display text-xl font-semibold">Recent activity</h2>
              <RecentActivity lessons={allLessons} completed={profile.completed} />
            </div>
          </section>

          {/* RIGHT: QUICK ACTIONS + ACHIEVEMENTS */}
          <section className="space-y-6">
            <div className="surface-panel rounded-2xl border border-border bg-card p-6">
              <h2 className="font-display text-xl font-semibold">Quick actions</h2>
              <div className="mt-4 space-y-3">
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link to="/tracks">
                    Continue track <Target className="size-3.5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link to="/courses">
                    Start a course <BookOpen className="size-3.5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link to="/dashboard">
                    View detailed progress <ChartNoAxesCombined className="size-3.5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link to="/certifications">
                    View certifications <Trophy className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="surface-panel rounded-2xl border border-border bg-card p-6">
              <h2 className="font-display text-xl font-semibold">Recent achievements</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {profile.unlockedAchievements.length} of 5 unlocked
              </p>
              <div className="mt-4 space-y-3">
                {profile.unlockedAchievements.slice(0, 3).map((ua) => {
                  const achievement = [
                    { id: "first_test", title: "First Test", icon: Award },
                    { id: "streak_7", title: "7-Day Streak", icon: Flame },
                    { id: "streak_30", title: "30-Day Streak", icon: Flame },
                    { id: "capstone_1", title: "Capstone Completer", icon: Trophy },
                    { id: "test_out", title: "Test Out Elite", icon: Zap },
                  ].find((a) => a.id === ua.achievementId);
                  if (!achievement) return null;
                  const Icon = achievement.icon;
                  return (
                    <div
                      key={ua.achievementId}
                      className="flex items-center gap-3 rounded-lg border border-border p-3"
                    >
                      <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-4" />
                      </div>
                      <p className="font-medium text-sm">{achievement.title}</p>
                    </div>
                  );
                })}
                {profile.unlockedAchievements.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Complete lessons to unlock achievements.
                  </p>
                )}
              </div>
              <Button asChild variant="ghost" className="mt-4 w-full">
                <Link to="/dashboard">View all achievements</Link>
              </Button>
            </div>

            <div className="surface-panel rounded-2xl border border-border bg-card p-6">
              <h2 className="font-display text-xl font-semibold">Today</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {profile.currentStreak > 0
                  ? "Streak active � keep going!"
                  : "Start a lesson to begin your streak."}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                  <Flame className="size-6" />
                </div>
                <div>
                  <p className="font-display text-3xl font-bold">{profile.currentStreak}</p>
                  <p className="text-xs text-muted-foreground">day streak</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
}

function CourseProgressCard({
  track,
  complete,
  total,
  percent,
}: {
  track: (typeof tracks)[0];
  complete: number;
  total: number;
  percent: number;
}) {
  return (
    <Link
      to="/tracks/$slug"
      params={{ slug: track.slug }}
      className="surface-panel flex flex-col gap-4 p-4 transition hover:border-primary/50"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs text-primary">
            {track.primaryLanguage}
          </span>
          <h3 className="font-medium">{track.title}</h3>
        </div>
        <Badge variant="secondary" className="font-mono">
          {percent}%
        </Badge>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs font-mono text-muted-foreground">
        {complete} / {total} lessons
      </p>
    </Link>
  );
}

function RecentActivity({
  lessons,
  completed,
}: {
  lessons: ReturnType<typeof getLessons>;
  completed: Record<string, { firstTry: boolean; byPlacement: boolean }>;
}) {
  const recent = Object.entries(completed)
    .sort(
      (a, b) =>
        ((b[1] as Record<string, { unlockedAt?: string }>).unlockedAt ?? "").localeCompare(
          (a[1] as Record<string, { unlockedAt?: string }>).unlockedAt ?? "",
        ) ?? 0,
    )
    .slice(0, 5);

  if (recent.length === 0) {
    return (
      <div className="surface-panel rounded-xl border border-dashed border-border p-6 text-center">
        <p className="text-muted-foreground">
          No activity yet. Start learning to see your history.
        </p>
      </div>
    );
  }

  return (
    <div className="surface-panel space-y-2">
      {recent.map(([lessonId]) => {
        const lesson = lessons.find((l) => l.id === lessonId);
        if (!lesson) return null;
        return (
          <Link
            key={lessonId}
            to="/workspace/$lessonId"
            params={{ lessonId }}
            search={{ phase: "lesson" }}
            className="flex items-center gap-3 rounded-lg border border-border p-3 hover:bg-card transition"
          >
            <Award className="size-4 text-accent" />
            <span className="text-sm">{lesson.title}</span>
            <span className="ml-auto font-mono text-xs text-muted-foreground">Completed</span>
          </Link>
        );
      })}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  subtitle,
}: {
  label: string;
  value: string | number;
  icon: typeof Zap;
  subtitle?: string;
}) {
  return (
    <div className="surface-panel rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <Icon className="size-5 text-primary" />
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
