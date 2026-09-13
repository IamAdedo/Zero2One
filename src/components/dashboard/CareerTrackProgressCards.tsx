import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Flame,
  Layers,
  Layout,
  Play,
  Server,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { tracks, getModules, getLessons, type Track } from "@/data/curriculum";
import { calculateTrackProgress, getNextLessonForTrack, useProfile } from "@/lib/progress";
import { useUserProgress } from "@/hooks/useUserProgress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AnimatedTrackProgressBar } from "@/components/tracks/AnimatedTrackProgressBar";

export function CareerTrackProgressCards({ className = "" }: { className?: string }) {
  const { profile, setActiveTrack } = useProfile();
  const { isLessonCompleted } = useUserProgress();
  const [filter, setFilter] = useState<"all" | "in_progress" | "mastered" | "not_started">("all");

  const trackStats = useMemo(() => {
    return tracks.map((track) => {
      const trackModules = getModules(track.id);
      const trackLessons = trackModules.flatMap((m) => getLessons(m.id));
      const completedCount = trackLessons.filter(
        (l) => profile.completed[l.id] || isLessonCompleted(l.id),
      ).length;
      const totalLessons = trackLessons.length;
      const percent = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;
      const isActive = profile.activeTrackId === track.id;
      const nextLesson = getNextLessonForTrack(track.id, profile);

      return {
        track,
        modulesCount: trackModules.length,
        totalLessons,
        completedCount,
        percent,
        isActive,
        nextLesson,
        status:
          percent === 100
            ? ("mastered" as const)
            : percent > 0
              ? ("in_progress" as const)
              : ("not_started" as const),
      };
    });
  }, [profile, isLessonCompleted]);

  const filteredStats = useMemo(() => {
    if (filter === "all") return trackStats;
    return trackStats.filter((t) => t.status === filter);
  }, [trackStats, filter]);

  // Overall totals
  const totalCompleted = trackStats.reduce((acc, t) => acc + t.completedCount, 0);
  const grandTotal = trackStats.reduce((acc, t) => acc + t.totalLessons, 0);
  const overallPercent = grandTotal ? Math.round((totalCompleted / grandTotal) * 100) : 0;

  return (
    <section className={`space-y-6 ${className}`} id="career-tracks-progress-cards">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
              Career Tracks Progress
            </h2>
            <Badge variant="outline" className="font-mono text-xs text-primary border-primary/40">
              {totalCompleted} / {grandTotal} Lessons Mastered ({overallPercent}%)
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Track your progress across 8 professional engineering career pathways.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none font-mono text-xs">
          {(
            [
              { id: "all", label: "All Tracks", count: trackStats.length },
              {
                id: "in_progress",
                label: "In Progress",
                count: trackStats.filter((t) => t.status === "in_progress").length,
              },
              {
                id: "mastered",
                label: "Mastered",
                count: trackStats.filter((t) => t.status === "mastered").length,
              },
              {
                id: "not_started",
                label: "Not Started",
                count: trackStats.filter((t) => t.status === "not_started").length,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  filter === tab.id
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

      {/* Grid of Career Track Progress Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filteredStats.map(
          ({
            track,
            modulesCount,
            totalLessons,
            completedCount,
            percent,
            isActive,
            nextLesson,
            status,
          }) => {
            return (
              <TrackProgressCard
                key={track.id}
                track={track}
                modulesCount={modulesCount}
                totalLessons={totalLessons}
                completedCount={completedCount}
                percent={percent}
                isActive={isActive}
                nextLessonId={nextLesson?.lesson?.id}
                status={status}
                onSetActive={() => setActiveTrack(track.id)}
              />
            );
          },
        )}
      </div>
    </section>
  );
}

interface TrackProgressCardProps {
  track: Track;
  modulesCount: number;
  totalLessons: number;
  completedCount: number;
  percent: number;
  isActive: boolean;
  nextLessonId?: string;
  status: "mastered" | "in_progress" | "not_started";
  onSetActive: () => void;
}

function TrackProgressCard({
  track,
  modulesCount,
  totalLessons,
  completedCount,
  percent,
  isActive,
  nextLessonId,
  status,
  onSetActive,
}: TrackProgressCardProps) {
  // SVG Circular progress params
  const radius = 38;
  const strokeWidth = 6;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  // Stroke color based on status and percentage
  const strokeColor =
    percent === 100
      ? "text-emerald-400 stroke-emerald-500"
      : percent >= 50
        ? "text-primary stroke-primary"
        : percent > 0
          ? "text-cyan-400 stroke-cyan-500"
          : "text-muted-foreground/30 stroke-muted/40";

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-xl border p-5 transition-all duration-200 ${
        isActive
          ? "border-primary/60 bg-primary/5 shadow-md ring-1 ring-primary/30"
          : "border-border bg-card/60 hover:border-primary/50 hover:bg-card shadow-sm"
      }`}
      id={`track-card-${track.slug}`}
    >
      {/* Top badges */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge variant="outline" className="font-mono text-[10px] uppercase">
            {track.primaryLanguage}
          </Badge>

          {isActive ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
              <CheckCircle2 className="size-3" />
              ACTIVE
            </span>
          ) : (
            <span className="font-mono text-[10px] text-muted-foreground">
              {track.estimatedHours}h est.
            </span>
          )}
        </div>

        {/* Title & Description */}
        <h3 className="font-display text-base font-bold text-foreground group-hover:text-primary transition line-clamp-1">
          {track.title}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {track.description}
        </p>
        <div className="mt-3">
          <AnimatedTrackProgressBar
            percentage={percent}
            size="xs"
            variant={percent === 100 ? "success" : "active"}
            ariaLabel={`${track.title} progress`}
          />
        </div>
      </div>

      {/* Middle: Visual Circular Progress Bar & Stats */}
      <div className="my-5 flex items-center justify-center gap-5">
        {/* Circular Progress Gauge */}
        <div className="relative flex items-center justify-center shrink-0">
          <svg width={92} height={92} className="-rotate-90 transform transition-all duration-700">
            {/* Background Track Circle */}
            <circle
              cx={46}
              cy={46}
              r={radius}
              fill="transparent"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-muted/30"
            />
            {/* Animated Progress Circle */}
            <circle
              cx={46}
              cy={46}
              r={radius}
              fill="transparent"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={`transition-all duration-1000 ease-out ${strokeColor}`}
            />
          </svg>

          {/* Center Text inside Circle */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-lg font-bold text-foreground leading-none">
              {percent}%
            </span>
            <span className="text-[9px] font-mono text-muted-foreground mt-0.5 uppercase tracking-wider">
              Mastery
            </span>
          </div>
        </div>

        {/* Right of Circle: Lesson count breakdown */}
        <div className="space-y-1.5 font-mono text-xs">
          <div>
            <span className="text-muted-foreground block text-[10px] uppercase tracking-wider">
              Lessons Completed
            </span>
            <span className="font-bold text-foreground text-sm">
              {completedCount}{" "}
              <span className="font-normal text-muted-foreground text-xs">/ {totalLessons}</span>
            </span>
          </div>

          <div>
            <span className="text-muted-foreground block text-[10px] uppercase tracking-wider">
              Curriculum Units
            </span>
            <span className="text-muted-foreground text-xs">{modulesCount} Modules</span>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="space-y-2 pt-2 border-t border-border/60">
        <div className="flex items-center gap-2">
          {nextLessonId ? (
            <Button asChild size="sm" className="flex-1 text-xs font-mono font-semibold h-8">
              <Link to="/workspace/$lessonId" params={{ lessonId: nextLessonId }}>
                <Play className="size-3 mr-1 fill-current" />
                {percent === 0 ? "Start Track" : "Continue"}
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="outline" className="flex-1 text-xs font-mono h-8">
              <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                View Track
              </Link>
            </Button>
          )}

          {!isActive && (
            <Button
              size="sm"
              variant="outline"
              onClick={onSetActive}
              className="text-xs font-mono h-8 px-2.5 hover:border-primary hover:text-primary"
              title="Set as your active career focus"
            >
              <Target className="size-3.5" />
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground px-1">
          <Link
            to="/tracks/$slug"
            params={{ slug: track.slug }}
            className="hover:text-primary hover:underline flex items-center gap-0.5"
          >
            Syllabus & Details <ChevronRight className="size-3" />
          </Link>

          {status === "mastered" && (
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="size-3" /> Mastered
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
