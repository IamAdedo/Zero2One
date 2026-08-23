import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, CheckCircle2, Clock, ExternalLink, Shield, Trophy } from "lucide-react";
import { useProfile } from "@/lib/progress";
import { getModules, getLessons, tracks } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { GlobalFooter } from "@/components/landing/GlobalFooter";
import { ProtectedRoute } from "@/lib/supabase/protected-route";

export const Route = createFileRoute("/dashboard/certifications")({
  head: () => ({
    meta: [
      { title: "Certifications — Zero2One" },
      { name: "description", content: "Your Zero2One certifications and completion certificates." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <CertificationsPage />
    </ProtectedRoute>
  ),
});

function CertificationsPage() {
  const { profile } = useProfile();

  const allLessons = tracks.flatMap((t) => getModules(t.id).flatMap((m) => getLessons(m.id)));
  const completedLessons = allLessons.filter((l) => profile.completed[l.id]);
  const completedCount = completedLessons.length;

  // Determine which tracks have enough completion for a certificate
  const trackCertificates = tracks
    .filter((track) => getModules(track.id).length > 0)
    .map((track) => {
      const trackModules = getModules(track.id);
      const lessons = trackModules.flatMap((m) => getLessons(m.id));
      const complete = lessons.filter((l) => profile.completed[l.id]).length;
      const total = lessons.length;
      const percent = total ? Math.round((complete / total) * 100) : 0;
      const isComplete = percent === 100;
      return { track, complete, total, percent, isComplete };
    });

  return (
    <div className="min-h-screen bg-background">
      <HeaderNav />
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold">Certifications</h1>
          <p className="mt-2 text-muted-foreground">
            Official Zero2One certificates for completing tracks and capstone projects.
          </p>
        </div>

        {/* OVERALL STATS */}
        <section className="grid gap-4 sm:grid-cols-3 mb-8">
          <StatCard
            label="Earned certificates"
            value={trackCertificates.filter((c) => c.isComplete).length}
            icon={Trophy}
          />
          <StatCard
            label="Tracks in progress"
            value={trackCertificates.filter((c) => c.percent > 0 && !c.isComplete).length}
            icon={Clock}
          />
          <StatCard label="Total completions" value={completedCount} icon={CheckCircle2} />
        </section>

        {/* CERTIFICATE GRID */}
        <section>
          <h2 className="font-display text-xl font-semibold mb-6">Track certificates</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trackCertificates.map(({ track, complete, total, percent, isComplete }) => (
              <CertificateCard
                key={track.id}
                track={track}
                complete={complete}
                total={total}
                percent={percent}
                isComplete={isComplete}
              />
            ))}
          </div>
        </section>

        {/* CAPSTONE CERTIFICATES */}
        <section className="mt-12">
          <h2 className="font-display text-xl font-semibold mb-6">Capstone completions</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {tracks
              .filter((t) => getModules(t.id).some((m) => m.isCapstone))
              .map((track) => {
                const capstoneModules = getModules(track.id).filter((m) => m.isCapstone);
                return capstoneModules.map((module) => {
                  const lessons = getLessons(module.id);
                  const complete = lessons.filter((l) => profile.completed[l.id]).length;
                  const isComplete = complete > 0;
                  return (
                    <CapstoneCard
                      key={module.id}
                      track={track}
                      module={module}
                      isComplete={isComplete}
                    />
                  );
                });
              })}
          </div>
        </section>

        {/* VERIFICATION INFO */}
        <section className="mt-12 surface-panel rounded-2xl border border-border bg-card p-6">
          <div className="flex items-start gap-4">
            <Shield className="size-6 text-primary mt-0.5" />
            <div>
              <h3 className="font-medium">Certificate verification</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                All Zero2One certificates include a unique verification ID. Employers and peers can
                verify your achievements at <code className="font-mono">verify.zero2one.dev</code>.
              </p>
              <div className="mt-4 flex gap-3">
                <Button asChild variant="outline" size="sm">
                  <a href="#" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-3.5" /> Verification portal
                  </a>
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <a href="#" target="_blank" rel="noopener noreferrer">
                    Learn about verification
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <GlobalFooter />
    </div>
  );
}

function CertificateCard({
  track,
  complete,
  total,
  percent,
  isComplete,
}: {
  track: (typeof tracks)[0];
  complete: number;
  total: number;
  percent: number;
  isComplete: boolean;
}) {
  return (
    <div
      className={`surface-panel rounded-2xl border border-border bg-card p-6 transition ${
        isComplete ? "border-primary/30" : "opacity-60"
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary">
            {track.primaryLanguage}
          </span>
          <h3 className="mt-2 font-display font-semibold">{track.title}</h3>
        </div>
        <Badge variant={isComplete ? "default" : "outline"} className="font-mono">
          {isComplete ? "Earned" : `${percent}%`}
        </Badge>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 text-xs font-mono text-muted-foreground">
        {complete} / {total} lessons
      </p>

      {isComplete && (
        <div className="mt-5 pt-5 border-t border-border flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Certificate ready</span>
          <Button asChild variant="outline" size="sm">
            <a href="#" target="_blank" rel="noopener noreferrer">
              <Award className="size-3.5" /> View
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}

function CapstoneCard({
  track,
  module,
  isComplete,
}: {
  track: (typeof tracks)[0];
  module: ReturnType<typeof getModules>[0];
  isComplete: boolean;
}) {
  return (
    <div
      className={`surface-panel rounded-2xl border border-border bg-card p-6 transition ${
        isComplete ? "border-accent/30" : "opacity-60"
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-xs text-accent">
            Capstone
          </span>
          <h3 className="mt-2 font-display font-semibold">{module.title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{track.title}</p>
        </div>
        <Badge variant={isComplete ? "default" : "outline"} className="font-mono">
          {isComplete ? "Completed" : "Locked"}
        </Badge>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{module.description}</p>

      {isComplete && (
        <div className="mt-5 pt-5 border-t border-border flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Capstone verified</span>
          <Button asChild variant="outline" size="sm">
            <a href="#" target="_blank" rel="noopener noreferrer">
              <Trophy className="size-3.5" /> View certificate
            </a>
          </Button>
        </div>
      )}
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
  icon: typeof Trophy;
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
