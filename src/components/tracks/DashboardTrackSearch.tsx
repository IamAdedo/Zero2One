import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Info,
  Play,
  RotateCcw,
  Search,
  Target,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { tracks, type Track } from "@/data/curriculum";
import { calculateTrackProgress, getNextLessonForTrack, type ProfileState } from "@/lib/progress";
import {
  CATEGORY_CHIPS,
  getCategoryBadgeStyle,
  getTrackCategory,
  matchesCategoryFilter,
  type RoleCategory,
} from "./track-data";
import { CareerTrackDetailDialog } from "./CareerTrackDetailDialog";

interface DashboardTrackSearchProps {
  profile: ProfileState;
  onSelectActiveTrack: (trackId: string) => void;
  onViewDetails?: (track: Track) => void;
  className?: string;
}

export function DashboardTrackSearch({
  profile,
  onSelectActiveTrack,
  onViewDetails,
  className = "",
}: DashboardTrackSearchProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<RoleCategory>("ALL");
  const [isExpandedManual, setIsExpandedManual] = useState<boolean | null>(null);
  const [selectedTrackForDetail, setSelectedTrackForDetail] = useState<Track | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const handleOpenDetail = (track: Track) => {
    if (onViewDetails) {
      onViewDetails(track);
    } else {
      setSelectedTrackForDetail(track);
      setIsDetailOpen(true);
    }
  };

  // Compute track count per category
  const categoryCounts = useMemo(() => {
    const counts: Record<RoleCategory, number> = {
      ALL: tracks.length,
      frontend: 0,
      backend: 0,
      fullstack: 0,
      ai_vibe: 0,
      systems: 0,
    };
    for (const track of tracks) {
      const cat = getTrackCategory(track);
      if (cat === "Frontend") counts.frontend += 1;
      else if (cat === "Backend") counts.backend += 1;
      else if (cat === "Fullstack") counts.fullstack += 1;
      else if (cat === "AI & Vibe") counts.ai_vibe += 1;
      else if (cat === "Systems") counts.systems += 1;
    }
    return counts;
  }, []);

  // Filtered tracks based on search input and active category
  const filteredTracks = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    return tracks.filter((track) => {
      if (!matchesCategoryFilter(track, selectedCategory)) return false;
      if (!cleanQuery) return true;

      const titleMatch = track.title.toLowerCase().includes(cleanQuery);
      const langMatch = track.primaryLanguage.toLowerCase().includes(cleanQuery);
      const descMatch = track.description.toLowerCase().includes(cleanQuery);
      const stackMatch = track.stack.some((s) => s.toLowerCase().includes(cleanQuery));
      const roleMatch = getTrackCategory(track).toLowerCase().includes(cleanQuery);

      return titleMatch || langMatch || descMatch || stackMatch || roleMatch;
    });
  }, [query, selectedCategory]);

  const isFiltering = query.trim().length > 0 || selectedCategory !== "ALL";

  // Auto-expand when user is actively searching or filtering
  const isExpanded = isExpandedManual !== null ? isExpandedManual : true;

  const handleClearFilters = () => {
    setQuery("");
    setSelectedCategory("ALL");
  };

  return (
    <section
      id="dashboard-track-navigator"
      className={`rounded-2xl border border-border bg-card/60 p-5 md:p-6 shadow-sm ${className}`}
      aria-label="Career Tracks Quick Finder"
    >
      {/* HEADER & SEARCH BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
              <Compass className="size-4" />
            </span>
            <h2 className="font-display text-lg md:text-xl font-bold text-foreground">
              Career Tracks Navigator
            </h2>
            <Badge variant="outline" className="font-mono text-[11px] hidden sm:inline-flex">
              {filteredTracks.length} available
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Search or filter career paths to quickly switch your active focus or jump into targeted
            drills.
          </p>
        </div>

        {/* SEARCH INPUT */}
        <div className="relative w-full md:w-80 lg:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            id="dashboard-track-search-input"
            type="text"
            placeholder="Search tracks, languages, tools (e.g. React, Go, FastAPI)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (isExpandedManual === false) setIsExpandedManual(true);
            }}
            className="pl-9 pr-9 text-xs font-mono bg-background border-border h-9"
          />
          {query && (
            <button
              id="dashboard-track-search-clear-btn"
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground rounded"
              aria-label="Clear track search"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* FILTER CHIPS ROW */}
      <div className="mt-4 pt-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-2.5">
        <div
          id="dashboard-track-filter-chips"
          role="radiogroup"
          aria-label="Filter career tracks by role"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {CATEGORY_CHIPS.map((chip) => {
            const Icon = chip.icon;
            const isSelected = selectedCategory === chip.key;
            const count = categoryCounts[chip.key];

            return (
              <button
                key={chip.key}
                id={`filter-chip-${chip.key}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  setSelectedCategory(chip.key);
                  if (isExpandedManual === false) setIsExpandedManual(true);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-all whitespace-nowrap cursor-pointer select-none border ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary shadow-sm ring-1 ring-primary/30"
                    : `bg-background/80 border-border text-muted-foreground ${chip.colorClass}`
                }`}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{chip.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* TOGGLE EXPAND / COLLAPSE & CLEAR FILTERS */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {isFiltering && (
            <Button
              id="dashboard-track-reset-filters-btn"
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="h-8 px-2 text-xs font-mono text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="size-3 mr-1" />
              Reset filters
            </Button>
          )}

          <Button
            id="dashboard-track-toggle-view-btn"
            variant="outline"
            size="sm"
            onClick={() => setIsExpandedManual(!isExpanded)}
            className="h-8 px-2.5 text-xs font-mono cursor-pointer"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="size-3.5 mr-1" />
                Collapse Tracks
              </>
            ) : (
              <>
                <ChevronDown className="size-3.5 mr-1" />
                View Tracks ({filteredTracks.length})
              </>
            )}
          </Button>
        </div>
      </div>

      {/* FILTERED RESULTS GRID */}
      {isExpanded && (
        <div className="mt-5 space-y-4">
          {filteredTracks.length === 0 ? (
            <div
              id="dashboard-track-empty-state"
              className="rounded-xl border border-dashed border-border bg-background/50 p-8 text-center space-y-3"
            >
              <Compass className="size-8 mx-auto text-muted-foreground/60" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  No career tracks found matching your criteria
                </p>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  No tracks matched &ldquo;{query}&rdquo; in the selected filter. Try searching for
                  popular technologies like React, Python, Go, Concurrency, Docker, or reset
                  filters.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {["React", "Python", "Go", "Fullstack", "AI"].map((suggest) => (
                  <button
                    key={suggest}
                    type="button"
                    onClick={() => {
                      setQuery(suggest);
                      setSelectedCategory("ALL");
                    }}
                    className="text-xs font-mono px-2.5 py-1 rounded border border-border bg-background hover:border-primary/50 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                  >
                    {suggest}
                  </button>
                ))}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleClearFilters}
                  className="font-mono text-xs cursor-pointer"
                >
                  Clear all filters
                </Button>
              </div>
            </div>
          ) : (
            <div
              id="dashboard-track-results-grid"
              className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredTracks.map((track) => {
                const roleCategory = getTrackCategory(track);
                const styles = getCategoryBadgeStyle(roleCategory);
                const progress = calculateTrackProgress(track, profile);
                const isActive = profile.activeTrackId === track.id;
                const nextLessonInfo = getNextLessonForTrack(track.id, profile);

                return (
                  <div
                    key={track.id}
                    id={`track-card-${track.id}`}
                    className={`rounded-xl border bg-card/95 p-4 flex flex-col justify-between transition-all relative overflow-hidden ${styles.border} ${
                      isActive ? "ring-2 ring-primary/40 bg-card" : ""
                    }`}
                  >
                    {/* Top Row: Category + Language + Active Pill */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${styles.badge}`}
                          >
                            {roleCategory}
                          </span>
                          <Badge variant="outline" className="font-mono text-[10px] px-1.5 py-0">
                            {track.primaryLanguage}
                          </Badge>
                        </div>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 border border-primary/40 px-2 py-0.5 font-mono text-[10px] font-bold text-primary shrink-0">
                            <CheckCircle2 className="size-2.5" />
                            ACTIVE
                          </span>
                        )}
                      </div>

                      {/* Track Title */}
                      <div>
                        <h3 className="font-display text-base font-bold text-foreground hover:text-primary transition-colors line-clamp-1">
                          <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                            {track.title}
                          </Link>
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                          {track.description}
                        </p>
                      </div>

                      {/* Stack Pills */}
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {track.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="text-[10px] font-mono bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded"
                          >
                            {tech}
                          </span>
                        ))}
                        {track.stack.length > 4 && (
                          <span className="text-[10px] font-mono text-muted-foreground/60 px-1 py-0.5">
                            +{track.stack.length - 4}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom: Progress Bar & Actions */}
                    <div className="mt-4 pt-3 border-t border-border/60 space-y-2.5">
                      {/* Progress Metrics */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-muted-foreground">
                            {progress.completedLessons} of {progress.totalLessons} lessons
                          </span>
                          <span
                            className={`font-semibold ${
                              progress.percentage > 0 ? "text-primary" : "text-muted-foreground"
                            }`}
                          >
                            {progress.percentage}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-300"
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 pt-0.5">
                        {nextLessonInfo?.lesson ? (
                          <Button
                            asChild
                            size="sm"
                            className="flex-1 h-8 text-xs font-mono font-semibold cursor-pointer"
                          >
                            <Link
                              to="/workspace/$lessonId"
                              params={{ lessonId: nextLessonInfo.lesson.id }}
                            >
                              <Play className="size-3 mr-1 fill-current" />
                              {progress.percentage > 0 ? "Resume" : "Start"}
                            </Link>
                          </Button>
                        ) : (
                          <Button
                            asChild
                            size="sm"
                            variant="secondary"
                            className="flex-1 h-8 text-xs font-mono cursor-pointer"
                          >
                            <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                              <Target className="size-3 mr-1" />
                              Explore
                            </Link>
                          </Button>
                        )}

                        {!isActive && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onSelectActiveTrack(track.id)}
                            className="h-8 px-2.5 text-xs font-mono text-muted-foreground hover:text-foreground cursor-pointer"
                            title="Set as your primary active career track"
                          >
                            Set Active
                          </Button>
                        )}

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenDetail(track)}
                          className="h-8 px-2 text-xs font-mono text-muted-foreground hover:text-foreground hover:border-primary gap-1 cursor-pointer"
                          title="Inspect track details, required skills & modules"
                        >
                          <Info className="size-3" />
                          <span>Details</span>
                        </Button>

                        <Button
                          asChild
                          size="sm"
                          variant="ghost"
                          className="h-8 px-2 text-xs font-mono cursor-pointer"
                        >
                          <Link
                            to="/tracks/$slug"
                            params={{ slug: track.slug }}
                            title="View curriculum syllabus"
                          >
                            <ArrowRight className="size-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TRACK DETAILS POPUP DIALOG */}
      <CareerTrackDetailDialog
        track={selectedTrackForDetail}
        isOpen={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        profile={profile}
        onSelectActiveTrack={onSelectActiveTrack}
      />
    </section>
  );
}
