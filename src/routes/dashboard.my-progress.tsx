import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  ArrowRight,
  BookOpen,
  ChartNoAxesCombined,
  CheckCircle2,
  Flame,
  Target,
  Trophy,
} from "lucide-react";
import { useProfile } from "@/lib/progress";
import { getModules, getLessons, tracks } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { GlobalFooter } from "@/components/landing/GlobalFooter";
import { ProtectedRoute } from "@/lib/supabase/protected-route";

export const Route = createFileRoute("/dashboard/my-progress")({
  head: () => ({
    meta: [
      { title: "My Progress — Zero2One" },
      {
        name: "description",
        content: "Detailed breakdown of your learning progress across all tracks and courses.",
      },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <MyProgressPage />
    </ProtectedRoute>
  ),
});

function MyProgressPage() {
  const { profile } = useProfile();

  const allLessons = tracks.flatMap((t) => getModules(t.id).flatMap((m) => getLessons(m.id)));
  const completedLessons = allLessons.filter((l) => profile.completed[l.id]);
  const completedCount = completedLessons.length;
  const totalLessons = allLessons.length;
  const overallPercent = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;

  // Track-level progress
  const trackProgress = tracks
    .filter((track) => getModules(track.id).length > 0)
    .map((track) => {
      const trackModules = getModules(track.id);
      const lessons = trackModules.flatMap((m) => getLessons(m.id));
      const complete = lessons.filter((l) => profile.completed[l.id]).length;
      const total = lessons.length;
      const percent = total ? Math.round((complete / total) * 100) : 0;
      return { track, modules: trackModules, complete, total, percent };
    });

  // Course-level progress
  const coursesData = [
    { slug: "javascript-fundamentals", title: "JavaScript Fundamentals", trackId: "t3" },
    { slug: "go-syntax", title: "Go Syntax & Concurrency", trackId: "t1" },
    { slug: "react-19", title: "React 19 & Modern UI", trackId: "t4" },
    { slug: "python-backend-data-systems", title: "Python Backend & Data Systems", trackId: "t2" },
  ];

  const courseProgress = coursesData
    .map((course) => {
      const track = tracks.find((t) => t.id === course.trackId);
      if (!track) return null;
      const trackModules = getModules(track.id);
      const lessons = trackModules.flatMap((m) => getLessons(m.id));
      const complete = lessons.filter((l) => profile.completed[l.id]).length;
      const total = lessons.length;
      const percent = total ? Math.round((complete / total) * 100) : 0;
      return { ...course, track, complete, total, percent };
    })
    .filter((c) => c !== null);

  // Module breakdown
  const moduleProgress = tracks.flatMap((track) =>
    getModules(track.id).map((module) => {
      const lessons = getLessons(module.id);
      const complete = lessons.filter((l) => profile.completed[l.id]).length;
      const total = lessons.length;
      const percent = total ? Math.round((complete / total) * 100) : 0;
      return { module, track, lessons, complete, total, percent };
    }),
  );

  return (
    <div className="min-h-screen bg-background">
      <HeaderNav />
      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* HEADER */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold">My Progress</h1>
          <p className="mt-2 text-muted-foreground">
            Detailed breakdown of your learning across all tracks and courses.
          </p>
        </div>

        {/* OVERALL STATS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            label="Overall completion"
            value={`${overallPercent}%`}
            icon={ChartNoAxesCombined}
          />
          <StatCard
            label="Lessons done"
            value={`${completedCount} / ${totalLessons}`}
            icon={BookOpen}
          />
          <StatCard
            label="Tracks started"
            value={trackProgress.filter((t) => t.percent > 0).length}
            icon={Target}
          />
          <StatCard label="XP earned" value={profile.xpTotal} icon={Flame} />
        </section>

        {/* TRACK PROGRESS */}
        <section className="surface-panel mb-8 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-semibold">Career track progress</h2>
            <Badge variant="outline" className="font-mono text-xs">
              {trackProgress.length} tracks
            </Badge>
          </div>
          <div className="space-y-4">
            {trackProgress.map(({ track, complete, total, percent, modules }) => (
              <Link
                key={track.id}
                to="/tracks/$slug"
                params={{ slug: track.slug }}
                className="flex flex-col gap-4 p-4 rounded-xl border border-border transition hover:border-primary/50"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs text-primary">
                      {track.primaryLanguage}
                    </span>
                    <h3 className="font-medium">{track.title}</h3>
                  </div>
                  <Badge variant="secondary" className="font-mono">
                    {percent}%
                  </Badge>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="text-xs font-mono text-muted-foreground">
                  {complete} / {total} lessons � {modules.length} modules
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* COURSE PROGRESS */}
        <section className="surface-panel mb-8 rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-xl font-semibold mb-6">Micro-course progress</h2>
          <div className="space-y-4">
            {courseProgress.map(({ title, track, complete, total, percent }) => (
              <Link
                key={title}
                to="/courses/$courseSlug"
                params={{ courseSlug: title.toLowerCase().replace(/\s+/g, "-") }}
                className="flex flex-col gap-4 p-4 rounded-xl border border-border transition hover:border-primary/50"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs text-primary">
                      {track.primaryLanguage}
                    </span>
                    <h3 className="font-medium">{title}</h3>
                  </div>
                  <Badge variant="secondary" className="font-mono">
                    {percent}%
                  </Badge>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="text-xs font-mono text-muted-foreground">
                  {complete} / {total} lessons
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* MODULE BREAKDOWN */}
        <section className="surface-panel rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-semibold">Module breakdown</h2>
            <Badge variant="outline" className="font-mono text-xs">
              {moduleProgress.length} modules
            </Badge>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {moduleProgress
              .filter((m) => m.percent > 0)
              .sort((a, b) => b.percent - a.percent)
              .map(({ module, track, complete, total, percent, lessons }) => (
                <Link
                  key={module.id}
                  to="/workspace/$lessonId"
                  params={{ lessonId: lessons[0]?.id || module.id }}
                  search={{ phase: "lesson" }}
                  className="flex flex-col gap-3 p-4 rounded-xl border border-border transition hover:border-primary/50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-8 font-mono text-sm text-muted-foreground">
                        {module.order.toString().padStart(2, "0")}
                      </span>
                      <div>
                        <p className="font-medium">{module.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {track.title} � {module.order}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={percent === 100 ? "default" : "secondary"}
                      className="font-mono"
                    >
                      {percent}%
                    </Badge>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <p className="text-xs font-mono text-muted-foreground">
                    {complete} / {total} lessons
                  </p>
                </Link>
              ))}
            {moduleProgress.filter((m) => m.percent > 0).length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No module progress yet. Start a lesson to begin tracking.
              </p>
            )}
          </div>
        </section>
      </main>
      <GlobalFooter />
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: typeof ChartNoAxesCombined;
}) {
  return (
    <div className="surface-panel rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <Icon className="size-5 text-primary" />
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
    </div>
  );
}
