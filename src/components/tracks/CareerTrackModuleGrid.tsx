import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  Compass,
  CheckCircle2,
  Clock,
  Play,
  ArrowRight,
  Flame,
  Zap,
  Search,
  ChevronDown,
  ChevronUp,
  Layers,
  Award,
  Sparkles,
  Check,
  Info,
  Circle,
  Code2,
} from "lucide-react";
import { tracks, getModules, getLessons, type Track, type Module } from "@/data/curriculum";
import { calculateTrackProgress, getNextLessonForTrack, useProfile } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { CareerTrackDetailDialog } from "./CareerTrackDetailDialog";
import { AnimatedTrackProgressBar } from "./AnimatedTrackProgressBar";

type CategoryFilter = "ALL" | "frontend" | "backend" | "fullstack" | "ai_vibe" | "systems";

export function getTrackRoleCategory(
  track: Track,
): "Frontend" | "Backend" | "Fullstack" | "AI & Vibe" | "Systems" {
  if (track.id === "t4" || track.id === "t8" || track.type === "role_frontend") return "Frontend";
  if (track.id === "t1" || track.id === "t3" || track.type === "role_fullstack") return "Fullstack";
  if (track.id === "t7" || track.id === "t6" || track.type === "vibe_coding") return "AI & Vibe";
  if (track.id === "t5") return "Systems";
  return "Backend";
}

function matchesCategory(track: Track, category: CategoryFilter): boolean {
  if (category === "ALL") return true;
  const cat = getTrackRoleCategory(track);
  if (category === "frontend") return cat === "Frontend";
  if (category === "backend") return cat === "Backend";
  if (category === "fullstack") return cat === "Fullstack";
  if (category === "ai_vibe") return cat === "AI & Vibe";
  if (category === "systems") return cat === "Systems";
  return true;
}

export function CareerTrackModuleGrid() {
  const { profile, setActiveTrack } = useProfile();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [expandedTracks, setExpandedTracks] = useState<Record<string, boolean>>({});
  const [selectedTrackForDetail, setSelectedTrackForDetail] = useState<Track | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Active track identification
  const activeTrackId = profile.activeTrackId || tracks[0]?.id;

  const toggleTrackExpand = (trackId: string) => {
    setExpandedTracks((prev) => ({ ...prev, [trackId]: !prev[trackId] }));
  };

  const handleOpenDetails = (track: Track) => {
    setSelectedTrackForDetail(track);
    setIsDetailOpen(true);
  };

  const handleSetActive = (track: Track, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveTrack(track.id);
    toast.success(`Active Path Updated: ${track.title}`, {
      description: "Your primary career dashboard and AI coach are now focused on this curriculum.",
    });
  };

  // Filtered tracks
  const filteredTracks = useMemo(() => {
    return tracks.filter((track) => {
      const inCategory = matchesCategory(track, category);
      if (!inCategory) return false;
      if (!query.trim()) return true;

      const q = query.toLowerCase();
      return (
        track.title.toLowerCase().includes(q) ||
        track.description.toLowerCase().includes(q) ||
        track.primaryLanguage.toLowerCase().includes(q) ||
        track.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="w-full space-y-6">
      {/* Category Filter & Search Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "ALL", label: "All Tracks", count: tracks.length },
              {
                key: "frontend",
                label: "Frontend",
                count: tracks.filter((t) => matchesCategory(t, "frontend")).length,
              },
              {
                key: "backend",
                label: "Backend",
                count: tracks.filter((t) => matchesCategory(t, "backend")).length,
              },
              {
                key: "fullstack",
                label: "Fullstack",
                count: tracks.filter((t) => matchesCategory(t, "fullstack")).length,
              },
              {
                key: "ai_vibe",
                label: "AI & Vibe",
                count: tracks.filter((t) => matchesCategory(t, "ai_vibe")).length,
              },
              {
                key: "systems",
                label: "Systems",
                count: tracks.filter((t) => matchesCategory(t, "systems")).length,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setCategory(tab.key)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition cursor-pointer ${
                category === tab.key
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded px-1.5 py-0.2 text-[10px] ${
                  category === tab.key
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Real-time search query input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search tracks, stack, language..."
            className="pl-9 font-mono text-xs h-9 bg-card"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Main Responsive Grid Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {filteredTracks.map((track, idx) => {
          const progress = calculateTrackProgress(track, profile);
          const isActive = track.id === activeTrackId;
          const roleCategory = getTrackRoleCategory(track);
          const trackModules = getModules(track.id);
          const nextLesson = getNextLessonForTrack(track.id, profile);
          const isExpanded = expandedTracks[track.id] ?? false;

          // Default show top 3 modules or all if expanded
          const visibleModules = isExpanded ? trackModules : trackModules.slice(0, 3);
          const hasMoreModules = trackModules.length > 3;

          return (
            <div
              key={track.id}
              className={`group flex flex-col justify-between rounded-xl border bg-card p-5 transition-all duration-200 shadow-sm ${
                isActive
                  ? "border-primary/60 bg-primary/[0.02] ring-1 ring-primary/30 shadow-md shadow-primary/5"
                  : "border-border hover:border-primary/40 hover:shadow-md"
              }`}
            >
              {/* TOP HEADER: Index, Badges, Title & Overall Progress */}
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-muted-foreground">
                      Track {String(idx + 1).padStart(2, "0")}
                    </span>
                    <Badge variant="outline" className="font-mono text-[10px] text-foreground">
                      {roleCategory}
                    </Badge>
                    <Badge variant="secondary" className="font-mono text-[10px] uppercase">
                      {track.primaryLanguage}
                    </Badge>
                  </div>

                  {isActive ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/20 px-2 py-0.5 font-mono text-[10px] font-bold text-primary shrink-0">
                      <CheckCircle2 className="size-3" />
                      ACTIVE
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleSetActive(track, e)}
                      className="font-mono text-[10px] text-muted-foreground hover:text-primary transition cursor-pointer shrink-0 hover:underline"
                    >
                      Set Active
                    </button>
                  )}
                </div>

                {/* Track Title */}
                <h3 className="mt-3 font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                  <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                    {track.title}
                  </Link>
                </h3>

                <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {track.description}
                </p>

                {/* Overall Track Progress Bar */}
                <div className="mt-4 rounded-lg border border-border/80 bg-background/50 p-3">
                  <div className="flex items-center justify-between font-mono text-xs mb-1.5">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <Layers className="size-3.5 text-primary" />
                      Track Progress
                    </span>
                    <span className="font-bold text-foreground">
                      {progress.completedLessons} / {progress.totalLessons} lessons (
                      {progress.percentage}%)
                    </span>
                  </div>
                  <AnimatedTrackProgressBar
                    percentage={progress.percentage}
                    size="sm"
                    variant={progress.percentage === 100 ? "success" : "active"}
                    ariaLabel={`${track.title} track progress`}
                  />
                </div>

                {/* SKILL MODULES SECTION WITH INDIVIDUAL PROGRESS BARS AND STATUS INDICATORS */}
                <div className="mt-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Skill Modules ({trackModules.length})
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      Module Status & Mastery
                    </span>
                  </div>

                  <div className="space-y-2">
                    {visibleModules.map((mod: Module, modIdx: number) => {
                      const moduleLessons = getLessons(mod.id);
                      const totalInModule = moduleLessons.length;
                      const completedInModule = moduleLessons.filter(
                        (l) => profile.completed[l.id],
                      ).length;
                      const modulePercent =
                        totalInModule > 0
                          ? Math.round((completedInModule / totalInModule) * 100)
                          : 0;
                      const isMastered = totalInModule > 0 && completedInModule === totalInModule;
                      const isInProgress = completedInModule > 0 && !isMastered;

                      // Find next uncompleted lesson in this module
                      const firstIncompleteLesson =
                        moduleLessons.find((l) => !profile.completed[l.id]) || moduleLessons[0];

                      return (
                        <div
                          key={mod.id}
                          className="rounded-lg border border-border/70 bg-background/70 p-2.5 hover:border-border transition"
                        >
                          {/* Top row: Module Order, Title, Capstone badge & Status Indicator */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-mono text-[10px] font-semibold text-muted-foreground shrink-0">
                                  M{String(modIdx + 1).padStart(2, "0")}
                                </span>
                                <span className="font-sans text-xs font-medium text-foreground truncate max-w-[190px]">
                                  {mod.title}
                                </span>
                                {mod.isCapstone && (
                                  <Badge
                                    variant="outline"
                                    className="border-amber-500/40 bg-amber-500/10 text-amber-400 text-[9px] px-1 py-0 shrink-0 font-mono"
                                  >
                                    Capstone
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {/* Status Indicator Chip */}
                            <div className="shrink-0">
                              {isMastered ? (
                                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                                  <CheckCircle2 className="size-3" />
                                  Mastered
                                </span>
                              ) : isInProgress ? (
                                <span className="inline-flex items-center gap-1 rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-400 border border-cyan-500/30">
                                  <span className="size-1.5 rounded-full bg-cyan-400 animate-pulse" />
                                  {completedInModule}/{totalInModule}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground border border-border/50">
                                  <Circle className="size-2.5" />
                                  0/{totalInModule}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Individual Module Progress Bar */}
                          <div className="mt-2 flex items-center gap-2">
                            <AnimatedTrackProgressBar
                              percentage={modulePercent}
                              size="xs"
                              variant={isMastered ? "success" : "active"}
                              showBeacon={false}
                              className="flex-1"
                              ariaLabel={`${mod.title} progress`}
                            />
                            <span className="font-mono text-[10px] font-medium text-muted-foreground shrink-0 w-8 text-right">
                              {modulePercent}%
                            </span>

                            {firstIncompleteLesson && (
                              <Link
                                to="/workspace/$lessonId"
                                params={{ lessonId: firstIncompleteLesson.id }}
                                className="font-mono text-[10px] text-primary hover:underline shrink-0 flex items-center gap-0.5"
                                title={`Open Lesson: ${firstIncompleteLesson.title}`}
                              >
                                {isMastered ? "Review" : "Launch"} →
                              </Link>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Toggle more modules button */}
                  {hasMoreModules && (
                    <button
                      type="button"
                      onClick={() => toggleTrackExpand(track.id)}
                      className="w-full flex items-center justify-center gap-1.5 rounded-md border border-border/60 bg-background/40 py-1.5 font-mono text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="size-3" />
                          Show Less Modules
                        </>
                      ) : (
                        <>
                          <ChevronDown className="size-3" />
                          View All {trackModules.length} Modules (+{trackModules.length - 3} more)
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Tech Stack Chips */}
                <div className="mt-4 flex flex-wrap gap-1">
                  {track.stack.slice(0, 4).map((s) => (
                    <span
                      key={s}
                      className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {s}
                    </span>
                  ))}
                  {track.stack.length > 4 && (
                    <span className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      +{track.stack.length - 4}
                    </span>
                  )}
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="mt-5 border-t border-border pt-4 flex items-center gap-2">
                <Button
                  asChild
                  size="sm"
                  variant={isActive ? "default" : "outline"}
                  className="flex-1 font-mono text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                    Curriculum Syllabus
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>

                {nextLesson.lesson && (
                  <Button asChild size="sm" className="font-mono text-xs gap-1 cursor-pointer">
                    <Link
                      to="/workspace/$lessonId"
                      params={{ lessonId: nextLesson.lesson.id }}
                      title={`Resume Lesson: ${nextLesson.lesson.title}`}
                    >
                      <Play className="size-3 fill-current" />
                      Resume
                    </Link>
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-muted-foreground hover:text-foreground cursor-pointer"
                  onClick={() => handleOpenDetails(track)}
                  title="Inspect track details and competencies"
                >
                  <Info className="size-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Track Detail Dialog */}
      {selectedTrackForDetail && (
        <CareerTrackDetailDialog
          track={selectedTrackForDetail}
          isOpen={isDetailOpen}
          onOpenChange={setIsDetailOpen}
          profile={profile}
          onSelectActiveTrack={(trackId) => {
            const tr = tracks.find((t) => t.id === trackId);
            if (tr) handleSetActive(tr);
          }}
        />
      )}
    </div>
  );
}
