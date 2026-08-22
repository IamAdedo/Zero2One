import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FlaskConical, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { tracks } from "@/data/curriculum";

export const Route = createFileRoute("/tracks/")({
  head: () => ({
    meta: [
      { title: "Career Tracks — Zero2One" },
      { name: "description", content: "Explore all Zero2One career tracks and learning paths." },
    ],
  }),
  component: TracksIndexPage,
});

function TracksIndexPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="text-center">
          <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">Career tracks</p>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight md:text-5xl">
            Choose your path to mastery
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Each track is a structured, role-based curriculum with 50 micro-modules, hidden-spec grading,
            and an in-browser execution environment.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {tracks.map((track, i) => (
            <Link
              key={track.id}
              to="/tracks/$slug"
              params={{ slug: track.slug }}
              className="surface-panel group flex flex-col rounded-xl border border-border bg-card p-6 transition hover:border-primary/50 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-muted-foreground">
                  TRACK {String(i + 1).padStart(2, "0")}
                </span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {track.primaryLanguage}
                </Badge>
              </div>

              <h3 className="mt-3 font-display text-xl font-semibold group-hover:text-primary">
                {track.title}
              </h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{track.description}</p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {track.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                  >
                    {s}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <FlaskConical className="size-3.5" />
                    50 modules
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Terminal className="size-3.5" />
                    ~{track.estimatedHours}h
                  </span>
                </div>
                <span className="flex items-center gap-1 text-sm font-semibold text-primary">
                  Explore <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
