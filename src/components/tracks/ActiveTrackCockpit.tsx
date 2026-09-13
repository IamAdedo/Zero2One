import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Info,
  Play,
  Sparkles,
} from "lucide-react";
import type { Track } from "@/data/curriculum";
import { calculateTrackProgress, getNextLessonForTrack, type ProfileState } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AnimatedTrackProgressBar } from "./AnimatedTrackProgressBar";

interface ActiveTrackCockpitProps {
  track: Track;
  profile: ProfileState;
  onBrowseTracks?: () => void;
  onViewDetails?: (track: Track) => void;
}

export function ActiveTrackCockpit({
  track,
  profile,
  onBrowseTracks,
  onViewDetails,
}: ActiveTrackCockpitProps) {
  const trackProgress = calculateTrackProgress(track, profile);
  const nextItem = getNextLessonForTrack(track.id, profile);

  return (
    <div
      id="active-track-cockpit"
      className="relative overflow-hidden rounded-2xl border-2 border-primary/40 bg-card p-6 md:p-8 shadow-xl"
    >
      {/* Subtle background accent glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        {/* Left Column: Track Info */}
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/15 px-3 py-1 font-mono text-xs font-semibold text-primary">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              ACTIVE TRACKING PATH
            </span>
            <Badge variant="secondary" className="font-mono text-xs">
              {track.primaryLanguage}
            </Badge>
            <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
              ~{track.estimatedHours} Hours
            </Badge>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              {track.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground max-w-2xl">
              {track.description}
            </p>
          </div>

          {/* Stack pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs font-mono text-muted-foreground mr-1">Stack:</span>
            {track.stack.map((item) => (
              <span
                key={item}
                className="rounded border border-border bg-background px-2.5 py-0.5 font-mono text-xs text-muted-foreground"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Right Column: Progress metrics & next lesson CTA */}
        <div className="w-full lg:w-96 flex flex-col gap-4 rounded-xl border border-border bg-background/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
              Path Progress
            </span>
            <span className="font-mono text-sm font-bold text-primary">
              {trackProgress.percentage}% Complete
            </span>
          </div>

          {/* Animated Progress Bar */}
          <AnimatedTrackProgressBar
            percentage={trackProgress.percentage}
            size="md"
            variant={trackProgress.percentage === 100 ? "success" : "active"}
            ariaLabel={`${track.title} path progress`}
          />

          <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
            <span>
              {trackProgress.completedLessons} of {trackProgress.totalLessons} lessons mastered
            </span>
            {trackProgress.testedOutCount > 0 && (
              <span className="text-emerald-500">{trackProgress.testedOutCount} tested out</span>
            )}
          </div>

          {/* Next Lesson Box */}
          <div className="border-t border-border pt-4">
            {nextItem.lesson ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                    <Compass className="size-3.5 text-primary" />
                    <span>Next Up: Module {nextItem.module?.order ?? 1}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground line-clamp-1">
                    {nextItem.lesson.title}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    asChild
                    size="sm"
                    className="flex-1 font-mono text-xs font-semibold gap-1.5"
                  >
                    <Link to="/workspace/$lessonId" params={{ lessonId: nextItem.lesson.id }}>
                      <Play className="size-3.5 fill-current" />
                      Resume Drill
                    </Link>
                  </Button>

                  {onViewDetails && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="font-mono text-xs hover:border-primary hover:text-primary gap-1 cursor-pointer"
                      onClick={() => onViewDetails(track)}
                      title="Inspect Track Details & Modules"
                    >
                      <Info className="size-3.5" />
                      Details
                    </Button>
                  )}

                  <Button asChild variant="outline" size="sm" className="font-mono text-xs">
                    <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                      Syllabus
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-500">
                  <CheckCircle2 className="size-4" />
                  <span className="text-xs font-medium">Track 100% Completed!</span>
                </div>
                <div className="flex items-center gap-2">
                  {onViewDetails && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="font-mono text-xs hover:border-primary hover:text-primary gap-1 cursor-pointer"
                      onClick={() => onViewDetails(track)}
                    >
                      <Info className="size-3.5" />
                      Details
                    </Button>
                  )}
                  <Button asChild variant="outline" size="sm" className="font-mono text-xs">
                    <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                      Review Syllabus
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </div>

          {onBrowseTracks && (
            <button
              onClick={onBrowseTracks}
              className="mt-1 text-center font-mono text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer"
            >
              Switch Active Track ↓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
