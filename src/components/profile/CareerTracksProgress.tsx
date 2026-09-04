import { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import type { ProfileState, TrackProgress } from "@/lib/progress";
import { calculateCareerTracksSummary } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CareerTracksProgressProps {
  profile: ProfileState;
}

type FilterMode = "all" | "in_progress" | "mastered" | "not_started";

export function CareerTracksProgress({ profile }: CareerTracksProgressProps) {
  const [filter, setFilter] = useState<FilterMode>("all");

  const summary = useMemo(() => calculateCareerTracksSummary(profile), [profile]);

  const filteredTracks = useMemo(() => {
    switch (filter) {
      case "in_progress":
        return summary.tracksProgress.filter((tp) => tp.isStarted && !tp.isCompleted);
      case "mastered":
        return summary.tracksProgress.filter((tp) => tp.isCompleted);
      case "not_started":
        return summary.tracksProgress.filter((tp) => !tp.isStarted);
      case "all":
      default:
        return summary.tracksProgress;
    }
  }, [summary.tracksProgress, filter]);

  // SVG Radial Circle metrics
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (summary.overallPercentage / 100) * circumference;

  return (
    <section id="career-tracks-progress-section" className="mt-8 space-y-6">
      {/* SECTION HEADER */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Target className="size-5 text-primary" />
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Career Tracks Mastery
            </h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Visual breakdown of your progress, completion percentage, and milestones across all
            engineering tracks.
          </p>
        </div>
        <Badge variant="outline" className="w-fit font-mono text-xs">
          {summary.completedTracksCount} of {summary.tracksProgress.length} Tracks Mastered
        </Badge>
      </div>

      {/* OVERVIEW GAUGE CARD */}
      <div
        id="career-tracks-overview-card"
        className="surface-panel rounded-2xl border border-border bg-card p-6 shadow-sm"
      >
        <div className="grid gap-6 md:grid-cols-12 md:items-center">
          {/* RADIAL PROGRESS GAUGE */}
          <div className="flex flex-col items-center justify-center text-center md:col-span-4 lg:col-span-3">
            <div className="relative flex size-32 items-center justify-center">
              <svg className="size-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                {/* Background Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  className="stroke-muted"
                  strokeWidth="8"
                  fill="transparent"
                />
                {/* Animated Progress Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  className="stroke-primary transition-all duration-700 ease-out"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              {/* Inner Center Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-extrabold tracking-tight text-foreground">
                  {summary.overallPercentage}%
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Total
                </span>
              </div>
            </div>
            <p className="mt-3 font-display text-sm font-semibold">
              {summary.overallPercentage === 100
                ? "Full Mastery Achieved"
                : summary.overallPercentage >= 50
                  ? "Advanced Engineering"
                  : summary.overallPercentage > 0
                    ? "Active Progress"
                    : "Ready to Launch"}
            </p>
          </div>

          {/* KEY METRICS & PROGRESS BAR */}
          <div className="flex flex-col justify-center space-y-4 md:col-span-8 lg:col-span-9">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border/60 bg-muted/30 p-3.5">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-medium">Mastered</span>
                  <Trophy className="size-3.5 text-emerald-400" />
                </div>
                <p className="mt-1.5 font-mono text-xl font-bold text-foreground">
                  {summary.completedTracksCount}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    / {summary.tracksProgress.length}
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-border/60 bg-muted/30 p-3.5">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-medium">In Flight</span>
                  <Flame className="size-3.5 text-accent" />
                </div>
                <p className="mt-1.5 font-mono text-xl font-bold text-foreground">
                  {summary.inProgressTracksCount}{" "}
                  <span className="text-xs font-normal text-muted-foreground">tracks</span>
                </p>
              </div>

              <div className="rounded-xl border border-border/60 bg-muted/30 p-3.5">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-medium">Lessons Done</span>
                  <CheckCircle2 className="size-3.5 text-primary" />
                </div>
                <p className="mt-1.5 font-mono text-xl font-bold text-foreground">
                  {summary.totalCompletedLessons}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    / {summary.totalLessons}
                  </span>
                </p>
              </div>
            </div>

            {/* OVERALL LINEAR BAR */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-muted-foreground">Overall Career Curriculum Progress</span>
                <span className="font-semibold text-primary">
                  {summary.totalCompletedLessons} of {summary.totalLessons} completed (
                  {summary.overallPercentage}%)
                </span>
              </div>
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-valuenow={summary.overallPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Overall Career Curriculum Progress"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${summary.overallPercentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <Button
          id="filter-all-tracks"
          variant={filter === "all" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setFilter("all")}
          className="font-mono text-xs"
        >
          All Tracks ({summary.tracksProgress.length})
        </Button>
        <Button
          id="filter-in-progress-tracks"
          variant={filter === "in_progress" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setFilter("in_progress")}
          className="font-mono text-xs"
        >
          In Progress ({summary.inProgressTracksCount})
        </Button>
        <Button
          id="filter-mastered-tracks"
          variant={filter === "mastered" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setFilter("mastered")}
          className="font-mono text-xs"
        >
          Mastered ({summary.completedTracksCount})
        </Button>
        <Button
          id="filter-not-started-tracks"
          variant={filter === "not_started" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setFilter("not_started")}
          className="font-mono text-xs"
        >
          Not Started ({summary.notStartedTracksCount})
        </Button>
      </div>

      {/* TRACKS LIST / GRID */}
      {filteredTracks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <Compass className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 font-display text-base font-semibold">No tracks match this filter</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {filter === "mastered"
              ? "Complete all lessons in a track to unlock the Mastered badge."
              : filter === "in_progress"
                ? "Start a career track to see it in your in-progress list."
                : "No tracks found."}
          </p>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setFilter("all")}
          >
            <Link to="/tracks">Browse All Tracks</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTracks.map((tp) => (
            <TrackProgressCard key={tp.track.id} trackProgress={tp} />
          ))}
        </div>
      )}
    </section>
  );
}

function TrackProgressCard({ trackProgress }: { trackProgress: TrackProgress }) {
  const {
    track,
    completedLessons,
    totalLessons,
    percentage,
    isCompleted,
    isStarted,
    isTestedOut,
    testedOutCount,
  } = trackProgress;

  const roleLabel = useMemo(() => {
    switch (track.type) {
      case "role_fullstack":
        return "Full-Stack Role";
      case "role_backend":
        return "Backend Role";
      case "role_frontend":
        return "Frontend Role";
      case "vibe_coding":
        return "AI & Vibe Coding";
      case "language":
      default:
        return "Specialized Track";
    }
  }, [track.type]);

  return (
    <div
      id={`track-progress-card-${track.id}`}
      className="surface-panel flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:border-border/90"
    >
      <div className="space-y-4">
        {/* CARD TOP META */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              {roleLabel}
            </span>
            <h3 className="font-display text-base font-bold leading-snug tracking-tight text-foreground">
              {track.title}
            </h3>
          </div>

          {/* STATUS BADGE */}
          {isCompleted ? (
            <Badge
              variant="outline"
              className="shrink-0 border-emerald-500/30 bg-emerald-500/10 font-mono text-[11px] text-emerald-400 whitespace-nowrap"
            >
              <Trophy className="mr-1 size-3" />
              100% Mastered
            </Badge>
          ) : isTestedOut ? (
            <Badge
              variant="outline"
              className="shrink-0 border-amber-500/30 bg-amber-500/10 font-mono text-[11px] text-amber-400 whitespace-nowrap"
            >
              <Zap className="mr-1 size-3" />
              Tested Out
            </Badge>
          ) : isStarted ? (
            <Badge
              variant="outline"
              className="shrink-0 border-primary/30 bg-primary/10 font-mono text-[11px] text-primary whitespace-nowrap"
            >
              <Flame className="mr-1 size-3" />
              In Progress
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="shrink-0 font-mono text-[11px] text-muted-foreground whitespace-nowrap"
            >
              Not Started
            </Badge>
          )}
        </div>

        {/* PROGRESS PERCENTAGE INDICATOR */}
        <div className="space-y-2 rounded-lg border border-border/50 bg-muted/20 p-3">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5">
              <span
                className={`font-mono text-2xl font-bold tracking-tight ${
                  isCompleted
                    ? "text-emerald-400"
                    : isStarted
                      ? "text-primary"
                      : "text-muted-foreground"
                }`}
              >
                {percentage}%
              </span>
              <span className="text-xs text-muted-foreground">completed</span>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {completedLessons} / {totalLessons} lessons
            </span>
          </div>

          {/* PROGRESS BAR */}
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${track.title} completion percentage`}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isCompleted ? "bg-emerald-500" : isStarted ? "bg-primary" : "bg-muted-foreground/30"
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          {testedOutCount > 0 && (
            <div className="flex items-center gap-1 pt-1 text-[11px] text-amber-400/90 font-mono">
              <Zap className="size-3 shrink-0" />
              <span>{testedOutCount} lessons passed via diagnostic placement</span>
            </div>
          )}
        </div>

        {/* PRIMARY STACK TAGS */}
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="font-mono text-[11px] py-0 px-2">
            {track.primaryLanguage}
          </Badge>
          {track.stack.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="rounded border border-border/40 bg-muted/20 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* ACTION CTA */}
      <div className="mt-5 pt-3 border-t border-border/50">
        <Button
          asChild
          variant={isCompleted ? "outline" : isStarted ? "default" : "secondary"}
          size="sm"
          className="w-full justify-between text-xs"
          id={`track-action-${track.id}`}
        >
          <Link to="/tracks/$slug" params={{ slug: track.slug }}>
            <span>
              {isCompleted ? "Review Track" : isStarted ? "Continue Track" : "Start Track"}
            </span>
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
