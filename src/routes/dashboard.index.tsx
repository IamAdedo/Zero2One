import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  ChartNoAxesCombined,
  CheckCircle2,
  Code2,
  Compass,
  Flame,
  Home,
  Info,
  Play,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { calculateTrackProgress, getNextLessonForTrack, useProfile } from "@/lib/progress";
import { getModules, getLessons, tracks } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProtectedRoute } from "@/lib/supabase/protected-route";
import { CareerTrackDetailDialog, DashboardTrackSearch } from "@/components/tracks";
import { VisualBadge } from "@/components/milestones/VisualBadge";
import { getMilestoneById } from "@/lib/milestones";
import { ActivityCalendarHeatmap } from "@/components/analytics";
import { GlobalLeaderboard } from "@/components/leaderboard";
import {
  UserDashboardCharts,
  CareerTrackProgressCards,
  HeaderStreakCounter,
} from "@/components/dashboard";
import { TrackModuleProgressTracker } from "@/components/progress";
import { LessonDrillSearch } from "@/components/search";
import { DailyStreakCounter } from "@/components/gamification/DailyStreakCounter";
import { AnimatedTrackProgressBar } from "@/components/tracks/AnimatedTrackProgressBar";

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
  const { profile, setActiveTrack } = useProfile();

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

  const activeTrack = useMemo(() => {
    if (profile.activeTrackId) {
      const found = tracks.find((t) => t.id === profile.activeTrackId);
      if (found) return found;
    }
    // Fallback to track with highest progress or track 1
    const started = tracks
      .map((t) => ({ track: t, progress: calculateTrackProgress(t, profile) }))
      .filter((item) => item.progress.isStarted)
      .sort((a, b) => b.progress.percentage - a.progress.percentage);

    return started.length > 0 ? started[0].track : tracks[0];
  }, [profile]);

  const activeProgress = useMemo(
    () => (activeTrack ? calculateTrackProgress(activeTrack, profile) : null),
    [activeTrack, profile],
  );

  const nextActiveLesson = useMemo(
    () => (activeTrack ? getNextLessonForTrack(activeTrack.id, profile) : null),
    [activeTrack, profile],
  );

  const level = Math.floor(profile.xpTotal / 200) + 1;
  const xpIntoLevel = profile.xpTotal % 200;
  const xpForNext = 200;
  const [isActiveTrackDetailOpen, setIsActiveTrackDetailOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* TOP: CAREER TRACK SEARCH & FILTER CHIPS */}
        <DashboardTrackSearch
          profile={profile}
          onSelectActiveTrack={(trackId) => setActiveTrack(trackId)}
          className="mb-8"
        />

        {/* DASHBOARD HEADER VISUAL STREAK COUNTER */}
        <HeaderStreakCounter className="mb-8" />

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

        {/* DAILY CONSECUTIVE STREAK TRACKER */}
        <DailyStreakCounter variant="dashboard" className="mb-8" />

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
          <div className="mt-4">
            <AnimatedTrackProgressBar
              percentage={Math.min(100, Math.round((xpIntoLevel / xpForNext) * 100))}
              size="md"
              variant="active"
              ariaLabel={`Level ${level} experience progress`}
            />
          </div>
        </section>

        {/* VISUAL ANALYTICS & RECHARTS METRICS */}
        <section className="mb-8">
          <UserDashboardCharts />
        </section>

        {/* ACTIVE CAREER TRACK COCKPIT */}
        {activeTrack && activeProgress && (
          <section className="mb-8 rounded-2xl border-2 border-primary/40 bg-card p-6 shadow-lg relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                    <CheckCircle2 className="size-3" />
                    ACTIVE CAREER TRACK
                  </span>
                  <Badge variant="outline" className="font-mono text-xs">
                    {activeTrack.primaryLanguage}
                  </Badge>
                </div>
                <h3 className="font-display text-2xl font-bold text-foreground">
                  {activeTrack.title}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-1 max-w-xl">
                  {activeTrack.description}
                </p>
                <div className="pt-2 flex items-center gap-3 text-xs font-mono text-muted-foreground">
                  <span>
                    {activeProgress.completedLessons} of {activeProgress.totalLessons} lessons
                    completed
                  </span>
                  <span>•</span>
                  <span className="text-primary font-bold">
                    {activeProgress.percentage}% Mastered
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsActiveTrackDetailOpen(true)}
                  className="font-mono text-xs hover:border-primary hover:text-primary gap-1 cursor-pointer"
                  title="View deeper track details, required skills & modules"
                >
                  <Info className="size-3.5" />
                  Track Details
                </Button>

                {nextActiveLesson?.lesson && (
                  <Button asChild size="sm" className="font-mono text-xs font-semibold">
                    <Link
                      to="/workspace/$lessonId"
                      params={{ lessonId: nextActiveLesson.lesson.id }}
                    >
                      <Play className="size-3.5 mr-1 fill-current" />
                      Continue Track
                    </Link>
                  </Button>
                )}
                <Button asChild variant="outline" size="sm" className="font-mono text-xs">
                  <Link to="/tracks">
                    Switch Track <ArrowRight className="size-3 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${activeProgress.percentage}%` }}
              />
            </div>
          </section>
        )}

        {/* DAILY ACTIVITY CALENDAR HEATMAP */}
        <ActivityCalendarHeatmap profile={profile} className="mb-8" />

        {/* CAREER TRACKS PROGRESS CARDS WITH CIRCULAR GAUGES */}
        <CareerTrackProgressCards className="mb-10" />

        {/* ENROLLED TRACKS & MODULE BREAKDOWN TRACKER */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-xl font-semibold">
                Enrolled Career Tracks & Module Mastery
              </h2>
              <p className="text-xs text-muted-foreground">
                Track completion percentage across career tracks and granular lesson modules.
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="text-xs font-mono">
              <Link to="/dashboard/my-progress">
                View Full Progress Hub <ArrowRight className="size-3 ml-1" />
              </Link>
            </Button>
          </div>
          <TrackModuleProgressTracker defaultFilter="enrolled" />
        </section>

        {/* LESSON & TECHNICAL DRILL SEARCH */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-xl font-semibold">
                Lesson & Technical Drill Explorer
              </h2>
              <p className="text-xs text-muted-foreground">
                Quickly discover lessons and drills by keyword, technology, and difficulty level.
              </p>
            </div>
          </div>
          <LessonDrillSearch />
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
                <Button
                  asChild
                  variant="outline"
                  className="w-full justify-start border-cyan-500/30 hover:border-cyan-500/50 hover:bg-cyan-500/5 text-foreground"
                >
                  <Link to="/snippet-tester">
                    Snippet Tester (CodeMirror) <Code2 className="size-3.5 ml-auto text-cyan-400" />
                  </Link>
                </Button>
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
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">Milestones & Badges</h2>
                <Badge variant="outline" className="font-mono text-xs">
                  {profile.unlockedAchievements.length} Unlocked
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Prestigious insignias earned from module & track completions.
              </p>
              <div className="mt-4 space-y-3">
                {profile.unlockedAchievements.slice(0, 3).map((ua) => {
                  const badge = getMilestoneById(ua.achievementId);
                  if (!badge) return null;
                  return (
                    <div
                      key={ua.achievementId}
                      className="flex items-center gap-3 rounded-xl border border-border/80 bg-background/50 p-2.5"
                    >
                      <VisualBadge badge={badge} isUnlocked={true} size="sm" showTier={false} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-xs text-foreground truncate">
                            {badge.title}
                          </p>
                          <span className="font-mono text-[10px] text-primary shrink-0">
                            +{badge.xpReward} XP
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-1">
                          {badge.criteria}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {profile.unlockedAchievements.length === 0 && (
                  <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                    Complete drills or finish 100% of a career track to unlock your first milestone
                    badge.
                  </div>
                )}
              </div>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full text-xs">
                <Link to="/profile">
                  View All Badges in Vault
                  <ArrowRight className="ml-1.5 size-3.5" />
                </Link>
              </Button>
            </div>

            <div className="surface-panel rounded-2xl border border-border bg-card p-6">
              <h2 className="font-display text-xl font-semibold">Today</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {profile.currentStreak > 0
                  ? "Streak active — keep going!"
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

        {/* GLOBAL LEADERBOARD SECTION */}
        <div className="mt-10">
          <GlobalLeaderboard profile={profile} />
        </div>
      </main>

      {/* ACTIVE TRACK DETAIL POPUP DIALOG */}
      <CareerTrackDetailDialog
        track={activeTrack}
        isOpen={isActiveTrackDetailOpen}
        onOpenChange={setIsActiveTrackDetailOpen}
        profile={profile}
        onSelectActiveTrack={(id) => setActiveTrack(id)}
      />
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
  const recent = Object.entries(completed).slice(0, 5);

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
