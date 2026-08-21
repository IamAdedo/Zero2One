import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FlaskConical, Flame, Terminal, Trophy, Zap } from "lucide-react";
import { tracks } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zero2One — From Zero Knowledge to Systems Engineering Mastery" },
      {
        name: "description",
        content:
          "Zero2One is a test-driven engineering academy: seven tracks, 50 micro-modules each, hidden-spec grading and an in-browser IDE for Go, Python, TypeScript and AI-driven product work.",
      },
      { property: "og:title", content: "Zero2One — Engineering mastery, one passing test at a time" },
      {
        property: "og:description",
        content:
          "Seven engineering tracks, 350 micro-modules, in-browser execution and hidden-specification grading.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          <Terminal className="size-5 text-primary" />
          Zero2One
        </div>
        <Badge variant="outline" className="font-mono text-xs">
          v1 · hidden-spec grading
        </Badge>
      </header>

      <section className="py-20">
        <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
          zero knowledge → shipping engineer
        </p>
        <h1 className="mt-5 max-w-3xl text-5xl leading-[1.05] font-bold text-balance md:text-6xl">
          Learn by <span className="text-signal">passing the test suite</span>, not by watching
          videos.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          Seven engineering tracks. Fifty micro-modules each, structured as ten bite-sized lessons,
          one adversarial edge-case drill and one graded capstone. Your code runs in the browser and
          is graded against a specification you cannot see.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/tracks/$slug" params={{ slug: "go-react-fullstack" }}>
              Start Track 1 <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/tracks/$slug" params={{ slug: "vibe-coding" }}>
              Try Vibe Coding
            </Link>
          </Button>
        </div>
        <dl className="mt-14 grid gap-6 sm:grid-cols-3">
          {[
            { icon: Zap, k: "+50 XP", v: "per passing lesson, +20 first-try clean" },
            { icon: Flame, k: "Streaks", v: "1.2× at 7 days, 1.5× at 30, 2 freeze tokens" },
            { icon: Trophy, k: "+250 XP", v: "per graded capstone project" },
          ].map(({ icon: Icon, k, v }) => (
            <div key={k} className="surface-panel p-5">
              <Icon className="size-5 text-accent" />
              <dt className="mt-3 font-display text-xl font-bold">{k}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="tracks">
        <h2 className="font-display text-2xl font-bold">Seven core engineering tracks</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Pick a track, then choose Absolute Beginner or a timed Test Out placement trial.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {tracks.map((track, i) => (
            <Link
              key={track.id}
              to="/tracks/$slug"
              params={{ slug: track.slug }}
              className="surface-panel group flex flex-col p-6 transition-shadow hover:glow-ring"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground">
                  TRACK {String(i + 1).padStart(2, "0")}
                </span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {track.primaryLanguage}
                </Badge>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold group-hover:text-primary">
                {track.title}
              </h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{track.description}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {track.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                  >
                    {s}
                  </span>
                ))}
              </div>
              <p className="mt-4 flex items-center gap-2 font-mono text-xs text-accent">
                <FlaskConical className="size-3.5" />
                50 modules · ~{track.estimatedHours}h
              </p>
            </Link>
          ))}
        </div>
      </section>

      <footer className="mt-24 border-t border-border pt-8 font-mono text-xs text-muted-foreground">
        Zero2One — test-driven progression, in-browser execution, hidden-spec evaluation.
      </footer>
    </main>
  );
}
