import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Flame,
  HelpCircle,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { tracks, type Track } from "@/data/curriculum";
import { calculateCareerTracksSummary, calculateTrackProgress, useProfile } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import {
  ActiveTrackCockpit,
  CareerTrackCards,
  CareerTrackDetailDialog,
  CareerTrackModuleGrid,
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

function CareerTrackDashboardPage() {
  const { profile, setActiveTrack } = useProfile();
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

        {/* RESPONSIVE GRID LAYOUT WITH SKILL MODULES, PROGRESS BARS & STATUS INDICATORS */}
        <div id="tracks-catalog-grid" className="space-y-6">
          <div className="border-b border-border pb-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Career Tracks & Skill Modules
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Comprehensive role-based paths with real-time test verification, skill module progress
              bars, and mastery status indicators.
            </p>
          </div>
          <CareerTrackModuleGrid />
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
