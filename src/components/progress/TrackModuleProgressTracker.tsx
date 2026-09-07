import { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  ExternalLink,
  Flame,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  calculateTrackProgress,
  getNextLessonForTrack,
  useProfile,
  type TrackProgress,
} from "@/lib/progress";
import { tracks, getModules, getLessons, type Track, type Module } from "@/data/curriculum";

interface TrackModuleProgressTrackerProps {
  className?: string;
  defaultFilter?: "all" | "enrolled" | "in-progress" | "completed";
}

export function TrackModuleProgressTracker({
  className = "",
  defaultFilter = "all",
}: TrackModuleProgressTrackerProps) {
  const { profile, setActiveTrack } = useProfile();
  const [filter, setFilter] = useState<"all" | "enrolled" | "in-progress" | "completed">(
    defaultFilter,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTrackIds, setExpandedTrackIds] = useState<Record<string, boolean>>(() => {
    // Expand active track by default
    const initial: Record<string, boolean> = {};
    if (profile.activeTrackId) {
      initial[profile.activeTrackId] = true;
    } else if (tracks.length > 0) {
      initial[tracks[0].id] = true;
    }
    return initial;
  });

  // Calculate detailed progress for each track and its modules
  const tracksWithDetails = useMemo(() => {
    return tracks.map((track) => {
      const trackProgress = calculateTrackProgress(track, profile);
      const modules = getModules(track.id);

      const moduleDetails = modules.map((module) => {
        const lessons = getLessons(module.id);
        const completedLessons = lessons.filter((l) => profile.completed[l.id]);
        const lessonCount = lessons.length;
        const completedCount = completedLessons.length;
        const percentage = lessonCount > 0 ? Math.round((completedCount / lessonCount) * 100) : 0;
        const isCompleted = lessonCount > 0 && completedCount === lessonCount;
        const isStarted = completedCount > 0 && !isCompleted;

        // Next lesson in this specific module
        const nextLesson = lessons.find((l) => !profile.completed[l.id]) || lessons[0];

        return {
          module,
          lessons,
          lessonCount,
          completedCount,
          percentage,
          isCompleted,
          isStarted,
          nextLesson,
        };
      });

      const nextTrackLesson = getNextLessonForTrack(track.id, profile);
      const isEnrolled = profile.activeTrackId === track.id || trackProgress.completedCount > 0;

      return {
        track,
        trackProgress,
        moduleDetails,
        nextTrackLesson,
        isEnrolled,
      };
    });
  }, [profile]);

  // Filtered tracks
  const filteredTracks = useMemo(() => {
    return tracksWithDetails.filter(({ track, trackProgress, moduleDetails, isEnrolled }) => {
      // Status filter
      if (filter === "enrolled" && !isEnrolled) return false;
      if (filter === "in-progress" && (!trackProgress.isStarted || trackProgress.isCompleted))
        return false;
      if (filter === "completed" && !trackProgress.isCompleted) return false;

      // Keyword search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTrack =
          track.title.toLowerCase().includes(q) ||
          track.primaryLanguage.toLowerCase().includes(q) ||
          track.description.toLowerCase().includes(q);

        const matchesModule = moduleDetails.some(
          (m) =>
            m.module.title.toLowerCase().includes(q) ||
            m.module.description.toLowerCase().includes(q),
        );

        if (!matchesTrack && !matchesModule) return false;
      }

      return true;
    });
  }, [tracksWithDetails, filter, searchQuery]);

  // Overall platform statistics
  const overallStats = useMemo(() => {
    let totalLessonsCount = 0;
    let completedLessonsCount = 0;
    let totalModulesCount = 0;
    let completedModulesCount = 0;
    let enrolledTracksCount = 0;
    let masteredTracksCount = 0;

    tracksWithDetails.forEach(({ trackProgress, moduleDetails, isEnrolled }) => {
      totalLessonsCount += trackProgress.totalCount;
      completedLessonsCount += trackProgress.completedCount;
      if (isEnrolled) enrolledTracksCount++;
      if (trackProgress.isCompleted) masteredTracksCount++;

      moduleDetails.forEach((m) => {
        totalModulesCount++;
        if (m.isCompleted) completedModulesCount++;
      });
    });

    const overallPercentage =
      totalLessonsCount > 0 ? Math.round((completedLessonsCount / totalLessonsCount) * 100) : 0;

    return {
      totalLessonsCount,
      completedLessonsCount,
      totalModulesCount,
      completedModulesCount,
      enrolledTracksCount,
      masteredTracksCount,
      overallPercentage,
    };
  }, [tracksWithDetails]);

  const toggleTrackExpand = (trackId: string) => {
    setExpandedTrackIds((prev) => ({
      ...prev,
      [trackId]: !prev[trackId],
    }));
  };

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    tracks.forEach((t) => {
      all[t.id] = true;
    });
    setExpandedTrackIds(all);
  };

  const collapseAll = () => {
    setExpandedTrackIds({});
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* GLOBAL PROGRESS METRICS OVERVIEW */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border/80 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Enrolled Pathways
            </span>
            <Target className="size-4 text-primary" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold tracking-tight">
              {overallStats.enrolledTracksCount}
            </span>
            <span className="text-xs text-muted-foreground">of {tracks.length} career tracks</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            {profile.activeTrackId ? (
              <span className="text-primary font-medium">
                Active:{" "}
                {tracks.find((t) => t.id === profile.activeTrackId)?.title.split(" ")[0] ??
                  "Selected"}
              </span>
            ) : (
              "No primary focus selected"
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Modules Mastered</span>
            <Layers className="size-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold tracking-tight text-emerald-400">
              {overallStats.completedModulesCount}
            </span>
            <span className="text-xs text-muted-foreground">
              of {overallStats.totalModulesCount} total modules
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${
                  overallStats.totalModulesCount > 0
                    ? (overallStats.completedModulesCount / overallStats.totalModulesCount) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Lessons & Drills</span>
            <BookOpen className="size-4 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold tracking-tight text-cyan-400">
              {overallStats.completedLessonsCount}
            </span>
            <span className="text-xs text-muted-foreground">
              of {overallStats.totalLessonsCount} completed
            </span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground flex items-center justify-between">
            <span>Overall completion</span>
            <span className="font-semibold text-foreground font-mono">
              {overallStats.overallPercentage}%
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Track Mastery</span>
            <Trophy className="size-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold tracking-tight text-amber-400">
              {overallStats.masteredTracksCount}
            </span>
            <span className="text-xs text-muted-foreground">100% completed</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1.5">
            <Zap className="size-3.5 text-amber-400" />
            <span>{profile.xpTotal} Total XP earned</span>
          </div>
        </div>
      </div>

      {/* FILTER TABS & SEARCH BAR */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/80 pb-4">
        {/* Filter Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setFilter("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              filter === "all"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            All Tracks ({tracksWithDetails.length})
          </button>
          <button
            onClick={() => setFilter("enrolled")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              filter === "enrolled"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Enrolled & Active ({overallStats.enrolledTracksCount})
          </button>
          <button
            onClick={() => setFilter("in-progress")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              filter === "in-progress"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            In Progress
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              filter === "completed"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Mastered ({overallStats.masteredTracksCount})
          </button>
        </div>

        {/* Search & Bulk Expand Controls */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter track or module..."
              className="h-8 pl-8 text-xs"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={expandAll}
            className="h-8 px-2 text-xs"
            title="Expand all track modules"
          >
            Expand
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={collapseAll}
            className="h-8 px-2 text-xs"
            title="Collapse all track modules"
          >
            Collapse
          </Button>
        </div>
      </div>

      {/* TRACKS LIST WITH NESTED MODULE BREAKDOWNS */}
      <div className="space-y-4">
        {filteredTracks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/80 p-8 text-center">
            <BookOpen className="mx-auto size-8 text-muted-foreground/60 mb-2" />
            <h4 className="text-sm font-semibold">No pathways match your search</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              Try adjusting your filter selection or clear the keyword query.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFilter("all");
                setSearchQuery("");
              }}
              className="mt-4 text-xs"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          filteredTracks.map(
            ({ track, trackProgress, moduleDetails, nextTrackLesson, isEnrolled }) => {
              const isExpanded = !!expandedTrackIds[track.id];
              const isActiveFocus = profile.activeTrackId === track.id;

              return (
                <div
                  key={track.id}
                  className={`overflow-hidden rounded-xl border transition-all ${
                    isActiveFocus
                      ? "border-primary/60 bg-card shadow-md"
                      : "border-border/80 bg-card/70 hover:border-border"
                  }`}
                >
                  {/* TRACK ACCORDION HEADER */}
                  <div className="p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      {/* Left: Track Identity & Badges */}
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {isActiveFocus && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary border border-primary/30">
                              <Star className="size-3 fill-current" />
                              ACTIVE FOCUS
                            </span>
                          )}
                          <Badge variant="outline" className="font-mono text-xs">
                            {track.primaryLanguage}
                          </Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            {track.estimatedHours}h estimated
                          </span>
                          <span className="text-xs text-muted-foreground">·</span>
                          <span className="text-xs text-muted-foreground">
                            {moduleDetails.length} Modules
                          </span>
                          <span className="text-xs text-muted-foreground">·</span>
                          <span className="text-xs text-muted-foreground">
                            {trackProgress.totalCount} Lessons
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-lg font-bold text-foreground">
                            {track.title}
                          </h3>
                        </div>

                        <p className="text-xs text-muted-foreground line-clamp-1 max-w-2xl">
                          {track.description}
                        </p>
                      </div>

                      {/* Middle: Radial & Linear Completion Gauge */}
                      <div className="flex items-center gap-5 sm:min-w-[240px]">
                        {/* Circular Progress Gauge */}
                        <div className="relative size-12 shrink-0 flex items-center justify-center">
                          <svg className="size-12 -rotate-90">
                            <circle
                              cx="24"
                              cy="24"
                              r="19"
                              className="stroke-muted"
                              strokeWidth="3.5"
                              fill="none"
                            />
                            <circle
                              cx="24"
                              cy="24"
                              r="19"
                              className="stroke-primary transition-all duration-700"
                              strokeWidth="3.5"
                              strokeDasharray={119.38}
                              strokeDashoffset={119.38 - (119.38 * trackProgress.percentage) / 100}
                              strokeLinecap="round"
                              fill="none"
                            />
                          </svg>
                          <span className="absolute font-mono text-xs font-bold text-foreground">
                            {trackProgress.percentage}%
                          </span>
                        </div>

                        {/* Linear Progress & Fractions */}
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-foreground">
                              {trackProgress.completedCount} / {trackProgress.totalCount} Lessons
                            </span>
                            <span className="font-mono text-muted-foreground text-[11px]">
                              {moduleDetails.filter((m) => m.isCompleted).length}/
                              {moduleDetails.length} Modules
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-primary transition-all duration-500"
                              style={{ width: `${trackProgress.percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2">
                        {!isActiveFocus && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setActiveTrack(track.id)}
                            className="h-8 text-xs text-muted-foreground hover:text-foreground"
                          >
                            Set Focus
                          </Button>
                        )}

                        {nextTrackLesson && (
                          <Button asChild size="sm" className="h-8 gap-1 text-xs">
                            <Link
                              to="/workspace/$lessonId"
                              params={{ lessonId: nextTrackLesson.id }}
                              search={{ phase: "lesson" }}
                            >
                              <Play className="size-3 fill-current" />
                              {trackProgress.completedCount > 0 ? "Resume" : "Start"}
                            </Link>
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleTrackExpand(track.id)}
                          className="h-8 px-2 text-xs"
                          aria-label={isExpanded ? "Collapse modules" : "Expand modules"}
                        >
                          <span className="mr-1 hidden sm:inline">
                            {isExpanded ? "Hide Modules" : "View Modules"}
                          </span>
                          <ChevronDown
                            className={`size-4 transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* INDIVIDUAL LESSON MODULES ACCORDION BODY */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="border-t border-border/70 bg-muted/20 px-5 py-4"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Curriculum Modules & Lesson Mastery
                          </h4>
                          <Link
                            to="/tracks/$slug"
                            params={{ slug: track.slug }}
                            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            <span>Full Track Syllabus</span>
                            <ExternalLink className="size-3" />
                          </Link>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {moduleDetails.map(
                            ({
                              module,
                              lessons,
                              lessonCount,
                              completedCount,
                              percentage,
                              isCompleted,
                              isStarted,
                              nextLesson,
                            }) => {
                              return (
                                <div
                                  key={module.id}
                                  className={`flex flex-col justify-between rounded-lg border p-3.5 transition ${
                                    isCompleted
                                      ? "border-emerald-500/40 bg-emerald-500/5"
                                      : isStarted
                                        ? "border-primary/40 bg-card"
                                        : "border-border/60 bg-card/40"
                                  }`}
                                >
                                  <div>
                                    {/* Module Top Row */}
                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                      <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                                        MOD {module.order}
                                      </span>
                                      <div className="flex items-center gap-1">
                                        {module.isCapstone && (
                                          <Badge
                                            variant="secondary"
                                            className="font-mono text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                          >
                                            Capstone
                                          </Badge>
                                        )}
                                        {isCompleted ? (
                                          <Badge
                                            variant="secondary"
                                            className="font-mono text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1"
                                          >
                                            <CheckCircle2 className="size-3" />
                                            100%
                                          </Badge>
                                        ) : (
                                          <span className="font-mono text-[11px] text-muted-foreground font-medium">
                                            {percentage}%
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    {/* Module Title */}
                                    <h5 className="font-display text-sm font-semibold text-foreground line-clamp-1">
                                      {module.title}
                                    </h5>

                                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                      {module.description}
                                    </p>

                                    {/* Visual Lesson Pips Indicator */}
                                    <div className="mt-3 flex items-center gap-1">
                                      {lessons.map((lessonItem, pipIdx) => {
                                        const isLessonDone = !!profile.completed[lessonItem.id];
                                        return (
                                          <div
                                            key={lessonItem.id}
                                            title={`Lesson ${pipIdx + 1}: ${lessonItem.title} (${
                                              isLessonDone ? "Completed" : "Incomplete"
                                            })`}
                                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                                              isLessonDone
                                                ? "bg-emerald-500"
                                                : "bg-muted-foreground/20"
                                            }`}
                                          />
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Module Bottom Controls */}
                                  <div className="mt-4 flex items-center justify-between pt-2 border-t border-border/50 text-xs">
                                    <span className="font-mono text-[11px] text-muted-foreground">
                                      {completedCount}/{lessonCount} lessons
                                    </span>

                                    {nextLesson && (
                                      <Link
                                        to="/workspace/$lessonId"
                                        params={{ lessonId: nextLesson.id }}
                                        search={{ phase: "lesson" }}
                                        className="inline-flex items-center gap-1 font-medium text-primary hover:text-primary/80 transition"
                                      >
                                        <span>{isCompleted ? "Review" : "Continue"}</span>
                                        <ChevronRight className="size-3" />
                                      </Link>
                                    )}
                                  </div>
                                </div>
                              );
                            },
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            },
          )
        )}
      </div>
    </div>
  );
}
