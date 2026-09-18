import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Flag,
  Flame,
  Lock,
  Rocket,
  Search,
  Target,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { getLessons, getModules, getTrack, tracks } from "@/data/curriculum";
import { applyPlacement, useProfile, type PlacementMode } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { VisualBadge, MilestoneDetailModal } from "@/components/milestones";
import { getTrackMasteryBadges, getMilestoneProgress } from "@/lib/milestones";
import { TrackRadialProficiency } from "@/components/tracks/TrackRadialProficiency";
import { AnimatedTrackProgressBar } from "@/components/tracks/AnimatedTrackProgressBar";
import { DailyStreakCounter } from "@/components/gamification/DailyStreakCounter";
import { DifficultyBadge, EstimatedReadingTimeBadge } from "@/components/drills";

export const Route = createFileRoute("/tracks/$slug")({
  loader: ({ params }) => {
    const track = getTrack(params.slug);
    if (!track) throw notFound();
    return { track };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.track.title} — Zero2One` : "Track — Zero2One";
    const description = loaderData?.track.description ?? "A Zero2One engineering track.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: () => <Fallback message="This track failed to load." />,
  notFoundComponent: () => <Fallback message="No such track." />,
  component: TrackPage,
});

function Fallback({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground">{message}</p>
      <Button asChild variant="outline">
        <Link to="/">Back to tracks</Link>
      </Button>
    </div>
  );
}

type Filter = "all" | "lesson" | "drill" | "capstone";
type StatusFilter = "all" | "in_progress" | "completed";

function TrackPage() {
  const { track } = Route.useLoaderData();
  const { profile, update, setActiveTrack } = useProfile();
  const trackModules = getModules(track.id);
  const [showPlacement, setShowPlacement] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [isMilestoneDetailOpen, setIsMilestoneDetailOpen] = useState(false);
  const placement = profile.placement[track.id];
  const index = tracks.findIndex((t) => t.id === track.id) + 1;
  const isActiveTrack = profile.activeTrackId === track.id;

  const trackMasteryBadge = useMemo(() => {
    return getTrackMasteryBadges().find((b) => b.trackId === track.id) || null;
  }, [track.id]);

  const milestoneProgress = useMemo(() => {
    if (!trackMasteryBadge) return null;
    return getMilestoneProgress(trackMasteryBadge, profile);
  }, [trackMasteryBadge, profile]);

  const stats = useMemo(() => {
    const totalLessons = trackModules.flatMap((m) => getLessons(m.id)).length;
    const completedLessons = trackModules
      .flatMap((m) => getLessons(m.id))
      .filter((l) => profile.completed[l.id]).length;
    const capstones = trackModules.filter((m) => m.isCapstone).length;
    const drills = trackModules.filter((m) => m.isDrill).length;
    const percent = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
    return { totalLessons, completedLessons, capstones, drills, percent };
  }, [trackModules, profile.completed]);

  const statusCounts = useMemo(() => {
    let inProgress = 0;
    let completed = 0;
    for (const m of trackModules) {
      const mLessons = getLessons(m.id);
      if (mLessons.length === 0) continue;
      const done = mLessons.filter((l) => profile.completed[l.id]).length;
      if (done === mLessons.length) {
        completed++;
      } else if (done > 0) {
        inProgress++;
      }
    }
    return {
      all: trackModules.length,
      inProgress,
      completed,
    };
  }, [trackModules, profile.completed]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trackModules.filter((m) => {
      // Type filter
      if (filter === "lesson" && (m.isCapstone || m.isDrill)) return false;
      if (filter === "drill" && !m.isDrill) return false;
      if (filter === "capstone" && !m.isCapstone) return false;

      // Status filter
      const mLessons = getLessons(m.id);
      const done = mLessons.filter((l) => profile.completed[l.id]).length;
      const isCompleted = mLessons.length > 0 && done === mLessons.length;
      const isInProgress = done > 0 && done < mLessons.length;

      if (statusFilter === "in_progress" && !isInProgress) return false;
      if (statusFilter === "completed" && !isCompleted) return false;

      // Search query
      if (q && !m.title.toLowerCase().includes(q) && !m.description.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [trackModules, filter, statusFilter, query, profile.completed]);

  function choose(mode: PlacementMode) {
    const cleared =
      mode === "test_out"
        ? trackModules.slice(0, 3).flatMap((m) => getLessons(m.id).map((l) => l.id))
        : [];
    update(applyPlacement(profile, { trackId: track.id, mode, clearedLessonIds: cleared }));
    setShowPlacement(false);
    toast.success(
      mode === "beginner"
        ? "Starting at Module 1, Lesson 1"
        : `Placement passed — ${cleared.length} lessons cleared`,
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-6 flex items-center justify-between">
          <Button asChild variant="ghost" size="sm">
            <Link to="/tracks">
              <ArrowLeft className="size-4 mr-1.5" /> Career Tracks Dashboard
            </Link>
          </Button>

          {isActiveTrack ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/15 px-3 py-1 font-mono text-xs font-semibold text-primary">
              <CheckCircle2 className="size-3.5" />
              CURRENT ACTIVE PATH
            </span>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await setActiveTrack(track.id);
                toast.success(`Active path set to ${track.title}`, {
                  description: "Your dashboard now tracks this engineering career path.",
                });
              }}
              className="font-mono text-xs cursor-pointer"
            >
              <Target className="mr-1.5 size-3.5 text-primary" />
              Set as Active Path
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex-1">
            <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
              Track {String(index).padStart(2, "0")} · {track.primaryLanguage}
            </p>
            <h1 className="mt-3 text-4xl font-bold">{track.title}</h1>
            <p className="mt-4 max-w-2xl text-muted-foreground">{track.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {track.stack.map((s) => (
                <span
                  key={s}
                  className="rounded border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row md:flex-col items-center gap-4">
            <TrackRadialProficiency
              track={track}
              size="lg"
              showBadge={true}
              showModuleCount={true}
            />
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Published modules" value={trackModules.length} />
          <Stat label="Lessons available" value={stats.totalLessons} />
          <Stat label="Completed" value={`${stats.completedLessons} / ${stats.totalLessons}`} />
          <Stat label="Completion" value={`${stats.percent}%`} />
        </div>

        <AnimatedTrackProgressBar
          percentage={stats.percent}
          size="md"
          variant={stats.percent === 100 ? "success" : "active"}
          className="mt-6"
          ariaLabel={`${track.title} track completion progress`}
        />

        {/* Daily Streak Motivation */}
        <DailyStreakCounter variant="banner" className="mt-6" />

        {/* TRACK MASTERY MILESTONE BANNER */}
        {milestoneProgress && (
          <div
            onClick={() => setIsMilestoneDetailOpen(true)}
            className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-border/80 bg-card/60 p-4 transition-all hover:border-primary/50 hover:bg-card cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <VisualBadge
                badge={milestoneProgress.badge}
                isUnlocked={milestoneProgress.isUnlocked}
                unlockedAt={milestoneProgress.unlockedAt}
                size="md"
                showTier={false}
              />
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono text-[10px] uppercase">
                    {milestoneProgress.badge.tier} Milestone
                  </Badge>
                  <span className="font-mono text-xs text-primary font-semibold">
                    +{milestoneProgress.badge.xpReward} XP
                  </span>
                  {milestoneProgress.isUnlocked && (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                      <Check className="size-3" /> 100% Mastered
                    </span>
                  )}
                </div>
                <p className="mt-1 font-semibold text-sm text-foreground">
                  {milestoneProgress.badge.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {milestoneProgress.isUnlocked
                    ? "Congratulations! You have completed 100% of this career track."
                    : `Achieve 100% completion on this track to earn this insignia (${milestoneProgress.current}/${milestoneProgress.total} lessons).`}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="shrink-0 text-xs">
              Inspect Milestone
            </Button>
          </div>
        )}

        {(!placement || showPlacement) && (
          <section className="surface-panel mt-10 p-6">
            <h2 className="font-display text-lg font-semibold">Placement diagnostic</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose how you enter this track. Testing out flags cleared lessons as
              <code className="mx-1 font-mono text-primary">passed_by_placement</code>
              and awards partial XP.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <button
                onClick={() => choose("beginner")}
                className="rounded-lg border border-border p-5 text-left transition-colors hover:border-primary"
              >
                <Flag className="size-5 text-primary" />
                <p className="mt-3 font-display font-semibold">Absolute Beginner</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Start at Module 1, Lesson 1 and progress sequentially.
                </p>
              </button>
              <button
                onClick={() => choose("test_out")}
                className="rounded-lg border border-border p-5 text-left transition-colors hover:border-accent"
              >
                <Timer className="size-5 text-accent" />
                <p className="mt-3 font-display font-semibold">Test Out</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Three timed, test-driven trials. Clear basic and intermediate syntax modules
                  immediately.
                </p>
              </button>
            </div>
          </section>
        )}

        <section className="mt-12">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold">Module map</h2>
                <p className="text-xs text-muted-foreground">
                  {trackModules.length} published modules · {statusCounts.completed} completed
                </p>
              </div>

              {/* Status Tabs: All | In Progress | Completed */}
              <div className="flex rounded-lg border border-border bg-card/60 p-1">
                {(
                  [
                    { key: "all", label: "All", count: statusCounts.all },
                    { key: "in_progress", label: "In Progress", count: statusCounts.inProgress },
                    { key: "completed", label: "Completed", count: statusCounts.completed },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      statusFilter === tab.key
                        ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                        statusFilter === tab.key
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Secondary Search & Type Filter Bar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search modules..."
                  className="pl-9"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              <div className="flex rounded-lg border border-border p-1 bg-card/40">
                {(
                  [
                    { key: "all", label: "All Types" },
                    { key: "lesson", label: "Lessons" },
                    { key: "drill", label: "Drills" },
                    { key: "capstone", label: "Capstones" },
                  ] as Array<{ key: Filter; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilter(tab.key)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      filter === tab.key
                        ? "bg-muted text-foreground font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <ol className="mt-5 space-y-3">
            {filtered.map((m, mIdx) => {
              const moduleLessons = getLessons(m.id);
              const done = moduleLessons.filter((l) => profile.completed[l.id]).length;
              const nextLesson =
                moduleLessons.find((l) => !profile.completed[l.id]) ?? moduleLessons[0];
              const isVibe = track.type === "vibe_coding";
              const target = isVibe ? moduleLessons.length === 0 : moduleLessons.length === 0;
              const moduleProgress = moduleLessons.length
                ? Math.round((done / moduleLessons.length) * 100)
                : 0;

              return (
                <motion.li
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(mIdx * 0.04, 0.4) }}
                  className="surface-panel flex flex-col gap-4 p-4 transition hover:border-primary/50 sm:flex-row sm:items-center"
                >
                  <span className="w-8 font-mono text-sm text-muted-foreground">
                    {String(m.order).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-foreground">{m.title}</p>
                      <DifficultyBadge module={m} lesson={moduleLessons[0]} />
                      {m.isCapstone && <Trophy className="size-4 text-amber-400" />}
                      {m.isDrill && <Target className="size-4 text-destructive" />}
                      {moduleProgress === 100 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20 font-mono">
                          <Award className="size-3" />
                          Mastered
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className="truncate text-xs text-muted-foreground">{m.description}</p>
                      {moduleLessons[0]?.contentMd && (
                        <EstimatedReadingTimeBadge content={moduleLessons[0].contentMd} />
                      )}
                    </div>
                    {moduleLessons.length > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${moduleProgress}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {done}/{moduleLessons.length}
                        </span>
                      </div>
                    )}
                  </div>
                  {moduleLessons.length > 0 && (
                    <span className="hidden font-mono text-xs text-muted-foreground sm:block">
                      {done}/{moduleLessons.length}
                    </span>
                  )}
                  {isVibe ? (
                    <Button asChild size="sm" variant="outline">
                      <Link to="/vibe/$moduleId" params={{ moduleId: m.id }}>
                        <Rocket className="size-3.5" /> Open
                      </Link>
                    </Button>
                  ) : moduleLessons.length > 0 ? (
                    <Button asChild size="sm">
                      <Link
                        to="/workspace/$lessonId"
                        params={{ lessonId: nextLesson!.id }}
                        search={{ phase: "lesson" }}
                      >
                        {done === moduleLessons.length ? (
                          <Check className="size-3.5" />
                        ) : (
                          <Rocket className="size-3.5" />
                        )}
                        Open
                      </Link>
                    </Button>
                  ) : (
                    <Badge variant="outline" className="gap-1 font-mono text-xs">
                      <Lock className="size-3" /> {target ? "authoring" : "locked"}
                    </Badge>
                  )}
                </motion.li>
              );
            })}
            {filtered.length === 0 && (
              <li className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                No modules match your search or filter.
              </li>
            )}
          </ol>
        </section>
      </div>

      <MilestoneDetailModal
        progress={milestoneProgress}
        isOpen={isMilestoneDetailOpen}
        onOpenChange={setIsMilestoneDetailOpen}
      />
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="surface-panel p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}
