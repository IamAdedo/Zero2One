import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  ArrowLeft,
  Check,
  Flag,
  Flame,
  Lock,
  Rocket,
  Target,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { getLessons, getModules, getTrack, tracks } from "@/data/curriculum";
import { applyPlacement, useProfile, type PlacementMode } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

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

function TrackPage() {
  const { track } = Route.useLoaderData();
  const { profile, update } = useProfile();
  const trackModules = getModules(track.id);
  const [showPlacement, setShowPlacement] = useState(true);
  const placement = profile.placement[track.id];
  const index = tracks.findIndex((t) => t.id === track.id) + 1;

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
        <Button asChild variant="ghost" size="sm" className="mb-6">
          <Link to="/">
            <ArrowLeft className="size-4" /> All tracks
          </Link>
        </Button>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
              Track {String(index).padStart(2, "0")} · {track.primaryLanguage}
            </p>
            <h1 className="mt-3 text-4xl font-bold">{track.title}</h1>
            <p className="mt-4 max-w-2xl text-muted-foreground">{track.description}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="font-mono">
              <Flame className="mr-1 size-3.5 text-orange-500" />
              {profile.currentStreak}d streak
            </Badge>
            <Badge variant="secondary" className="font-mono">
              <Zap className="mr-1 size-3.5 text-amber-500" />
              {profile.xpTotal} XP
            </Badge>
            <Badge variant="outline" className="font-mono">
              {profile.freezeTokens} freeze token{profile.freezeTokens === 1 ? "" : "s"}
            </Badge>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          <Stat label="Published modules" value={trackModules.length} />
          <Stat label="Lessons available" value={stats.totalLessons} />
          <Stat label="Completed" value={`${stats.completedLessons} / ${stats.totalLessons}`} />
          <Stat label="Completion" value={`${stats.percent}%`} />
        </div>

        <div className="mt-6 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${stats.percent}%` }}
          />
        </div>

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
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Module map</h2>
            <span className="font-mono text-xs text-muted-foreground">
              {trackModules.length} of 50 published
            </span>
          </div>
          <ol className="mt-5 space-y-3">
            {trackModules.map((m) => {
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
                <li
                  key={m.id}
                  className="surface-panel flex items-center gap-4 p-4 transition hover:border-primary/50"
                >
                  <span className="w-8 font-mono text-sm text-muted-foreground">
                    {String(m.order).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-medium">
                      {m.title}
                      {m.isCapstone && <Trophy className="size-4 text-accent" />}
                      {m.isDrill && <Target className="size-4 text-destructive" />}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{m.description}</p>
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
                </li>
              );
            })}
          </ol>
        </section>
      </div>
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
