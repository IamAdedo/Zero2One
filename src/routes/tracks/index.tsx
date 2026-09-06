import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Flame,
  HelpCircle,
  Info,
  Play,
  Search,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { tracks, type Track } from "@/data/curriculum";
import {
  calculateCareerTracksSummary,
  calculateTrackProgress,
  getNextLessonForTrack,
  useProfile,
} from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ActiveTrackCockpit,
  CareerTrackCards,
  CareerTrackDetailDialog,
  TrackRadialProficiency,
} from "@/components/tracks";
import { DailyStreakCounter } from "@/components/gamification/DailyStreakCounter";

export const Route = createFileRoute("/tracks/")({
  head: () => ({
    meta: [
      { title: "Career Track Selection Dashboard — Zero2One" },
      {
        name: "description",
        content:
          "Choose your primary engineering career track (Frontend, Backend, Fullstack, AI, Systems) to track your live learning progress and resume targeted drills.",
      },
    ],
  }),
  component: CareerTrackDashboardPage,
});

type CategoryFilter = "ALL" | "frontend" | "backend" | "fullstack" | "ai_vibe" | "systems";

function getTrackRoleCategory(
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

function CareerTrackDashboardPage() {
  const { profile, setActiveTrack } = useProfile();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [showComparison, setShowComparison] = useState(true);
  const [detailTrack, setDetailTrack] = useState<Track | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const handleOpenDetails = (track: Track) => {
    setDetailTrack(track);
    setIsDetailOpen(true);
  };

  // Derive active track: explicit profile.activeTrackId or fallback to highest progress
  const activeTrack = useMemo(() => {
    if (profile.activeTrackId) {
      const found = tracks.find((t) => t.id === profile.activeTrackId);
      if (found) return found;
    }
    // Check if user has started any tracks
    const started = tracks
      .map((t) => ({ track: t, progress: calculateTrackProgress(t, profile) }))
      .filter((item) => item.progress.isStarted)
      .sort((a, b) => b.progress.percentage - a.progress.percentage);

    if (started.length > 0) return started[0].track;
    return tracks[0]; // Default to Track 1
  }, [profile]);

  const summary = useMemo(() => calculateCareerTracksSummary(profile), [profile]);

  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tracks.filter((track) => {
      if (!matchesCategory(track, category)) return false;
      if (q) {
        const inTitle = track.title.toLowerCase().includes(q);
        const inDesc = track.description.toLowerCase().includes(q);
        const inStack = track.stack.some((s) => s.toLowerCase().includes(q));
        const inLang = track.primaryLanguage.toLowerCase().includes(q);
        if (!inTitle && !inDesc && !inStack && !inLang) return false;
      }
      return true;
    });
  }, [query, category]);

  const handleSelectTrack = async (track: Track) => {
    await setActiveTrack(track.id);
    toast.success(`Active Path updated to ${track.title}`, {
      description: "Your dashboard now tracks progress for this engineering career path.",
    });
    // Smooth scroll up to cockpit
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToGrid = () => {
    const el = document.getElementById("tracks-catalog-grid");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
        {/* HERO TITLE & STATS STRIP */}
        <div className="space-y-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono text-xs tracking-[0.3em] text-primary uppercase">
                Career Track Selection Dashboard
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl text-foreground font-display">
                Choose & Track Your Engineering Path
              </h1>
              <p className="mt-3 max-w-2xl text-sm md:text-base text-muted-foreground leading-relaxed">
                Select your primary path—Frontend, Backend, Fullstack, AI, or Systems—to personalize
                your curriculum, measure real-time progress, and jump directly into your next
                hands-on drill.
              </p>
            </div>

            {/* Quick Metrics Badge Strip */}
            <div className="flex flex-wrap items-center gap-3">
              <DailyStreakCounter variant="compact" />

              <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5">
                <Target className="size-4 text-primary" />
                <div className="text-left">
                  <div className="font-mono text-xs text-muted-foreground">Overall Mastery</div>
                  <div className="font-mono text-sm font-bold text-foreground">
                    {summary.overallPercentage}% Completed
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5">
                <BookOpen className="size-4 text-emerald-500" />
                <div className="text-left">
                  <div className="font-mono text-xs text-muted-foreground">Lessons Passed</div>
                  <div className="font-mono text-sm font-bold text-foreground">
                    {summary.totalCompletedLessons} / {summary.totalLessons}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ACTIVE TRACK COCKPIT */}
        {activeTrack && (
          <ActiveTrackCockpit
            track={activeTrack}
            profile={profile}
            onBrowseTracks={scrollToGrid}
            onViewDetails={handleOpenDetails}
          />
        )}

        {/* CAREER TRACK CARDS VISUAL COMPONENT */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <HelpCircle className="size-4 text-primary" />
                <h2 className="text-base md:text-lg font-bold text-foreground font-display">
                  Core Engineering Pathways (Frontend • Backend • Fullstack)
                </h2>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Select your engineering discipline to customize your learning journey and active
                tracking dashboard.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowComparison(!showComparison)}
              className="font-mono text-xs self-start sm:self-auto cursor-pointer"
            >
              {showComparison ? "Collapse Overview" : "Expand Career Tracks"}
            </Button>
          </div>

          {showComparison && (
            <div className="pt-2">
              <CareerTrackCards
                selectedTrackId={activeTrack?.id}
                onSelectTrack={(opt) => {
                  const t = tracks.find((tr) => tr.id === opt.trackId);
                  if (t) handleSelectTrack(t);
                }}
                onViewDetails={(opt) => {
                  const t = tracks.find((tr) => tr.id === opt.trackId);
                  if (t) handleOpenDetails(t);
                }}
              />
            </div>
          )}
        </section>

        {/* SEARCH & CATEGORY FILTER BAR */}
        <div id="tracks-catalog-grid" className="space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Category tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "ALL", label: "All Pathways", count: tracks.length },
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
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setCategory(tab.key as CategoryFilter)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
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

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search tracks, stack, language..."
                className="pl-9 font-mono text-xs h-9"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {/* TRACKS GRID */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTracks.map((track, i) => {
              const progress = calculateTrackProgress(track, profile);
              const isActive = activeTrack?.id === track.id;
              const roleCategory = getTrackRoleCategory(track);
              const nextLesson = getNextLessonForTrack(track.id, profile);

              return (
                <div
                  key={track.id}
                  className={`group relative flex flex-col justify-between rounded-xl border bg-card p-6 transition-all duration-200 ${
                    isActive
                      ? "border-2 border-primary/60 bg-primary/[0.03] shadow-md shadow-primary/5 ring-1 ring-primary/20"
                      : "border-border hover:border-primary/40 hover:shadow-lg"
                  }`}
                >
                  {/* Top Bar: Index & Active/Category Badges */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-muted-foreground">
                            Track {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="rounded bg-muted px-2 py-0.5 font-mono text-[11px] text-foreground">
                            {roleCategory}
                          </span>
                        </div>
                        {isActive && (
                          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/20 px-2 py-0.5 font-mono text-[10px] font-bold text-primary">
                            <CheckCircle2 className="size-3" />
                            ACTIVE PATH
                          </span>
                        )}
                      </div>

                      <TrackRadialProficiency
                        track={track}
                        size="sm"
                        showBadge={false}
                        showModuleCount={false}
                      />
                    </div>

                    {/* Track Title */}
                    <button
                      type="button"
                      onClick={() => handleOpenDetails(track)}
                      className="mt-3 block text-left font-display text-xl font-bold text-foreground hover:text-primary transition-colors cursor-pointer"
                      title="Click to view track details, required skills & modules"
                    >
                      {track.title}
                    </button>

                    {/* Description */}
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                      {track.description}
                    </p>

                    {/* Stack Badges */}
                    <div className="mt-4 flex flex-wrap gap-1">
                      {track.stack.slice(0, 4).map((s) => (
                        <span
                          key={s}
                          className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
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

                  {/* Progress & Actions Section */}
                  <div className="mt-6 border-t border-border pt-4 space-y-4">
                    {/* Live Progress Bar */}
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs mb-1.5">
                        <span className="text-muted-foreground">
                          {progress.completedLessons} / {progress.totalLessons} lessons
                        </span>
                        <span
                          className={`font-semibold ${progress.percentage > 0 ? "text-primary" : "text-muted-foreground"}`}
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
                    <div className="flex flex-col gap-2">
                      {isActive ? (
                        <div className="flex items-center gap-2">
                          <Button
                            disabled
                            size="sm"
                            variant="secondary"
                            className="flex-1 font-mono text-xs font-semibold gap-1.5 cursor-default opacity-90"
                          >
                            <Check className="size-3.5 text-primary" />
                            Tracking Active Path
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            className="font-mono text-xs hover:border-primary hover:text-primary gap-1 cursor-pointer"
                            onClick={() => handleOpenDetails(track)}
                            title="Inspect track details, required skills & modules"
                          >
                            <Info className="size-3.5" />
                            Details
                          </Button>

                          {nextLesson.lesson && (
                            <Button asChild size="sm" className="font-mono text-xs">
                              <Link
                                to="/workspace/$lessonId"
                                params={{ lessonId: nextLesson.lesson.id }}
                              >
                                <Play className="size-3 mr-1 fill-current" />
                                Resume
                              </Link>
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 font-mono text-xs font-medium hover:border-primary hover:text-primary transition-colors cursor-pointer"
                            onClick={() => handleSelectTrack(track)}
                          >
                            <Target className="size-3.5 mr-1 text-primary" />
                            Set Active
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            className="font-mono text-xs hover:border-primary hover:text-primary gap-1 cursor-pointer"
                            onClick={() => handleOpenDetails(track)}
                            title="Inspect track details, required skills & modules"
                          >
                            <Info className="size-3.5" />
                            Details
                          </Button>

                          <Button asChild size="sm" variant="ghost" className="font-mono text-xs">
                            <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                              Syllabus →
                            </Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredTracks.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed border-border p-12 text-center">
                <Search className="mx-auto size-8 text-muted-foreground mb-3" />
                <h3 className="font-display text-base font-semibold">No career tracks found</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try clearing your search term or selecting "All Pathways" above.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setCategory("ALL");
                  }}
                  className="mt-4 font-mono text-xs"
                >
                  Reset filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* CAREER TRACK DETAIL POPUP DIALOG */}
      <CareerTrackDetailDialog
        track={detailTrack}
        isOpen={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        profile={profile}
        onSelectActiveTrack={handleSelectTrack}
      />
    </div>
  );
}
