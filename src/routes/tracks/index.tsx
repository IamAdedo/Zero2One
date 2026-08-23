import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Flame, Search, Trophy, Zap, Rocket, Target, Timer } from "lucide-react";
import { getTrack, tracks } from "@/data/curriculum";
import { useProfile } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { GlobalFooter } from "@/components/landing/GlobalFooter";

export const Route = createFileRoute("/tracks/")({
  head: () => ({
    meta: [
      { title: "Career Tracks — Zero2One" },
      {
        name: "description",
        content:
          "Explore Zero2One career tracks and find your path from zero to systems engineering mastery.",
      },
    ],
  }),
  component: TracksCatalogPage,
});

type TrackTypeFilter =
  "ALL" | "language" | "role_frontend" | "role_backend" | "role_fullstack" | "vibe_coding";

function TracksCatalogPage() {
  const { profile } = useProfile();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TrackTypeFilter>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tracks.filter((track) => {
      if (typeFilter !== "ALL" && track.type !== typeFilter) return false;
      if (
        q &&
        !track.title.toLowerCase().includes(q) &&
        !track.description.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [tracks, query, typeFilter]);

  const trackStats = (trackId: string) => {
    const modules = getTrack(trackId);
    return { modules: 12, lessons: 24 };
  };

  return (
    <div className="min-h-screen bg-background">
      <HeaderNav />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="text-center mb-12">
          <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">Career tracks</p>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight md:text-5xl">
            Choose your engineering path
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Seven role-based tracks designed to take you from zero knowledge to production-ready
            engineer. Each track combines deep lessons with hands-on drills and hidden-spec grading.
          </p>
        </div>

        {/* SEARCH & FILTER */}
        <div className="mb-10 surface-panel rounded-xl border border-border bg-card p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search tracks..."
                className="pl-9"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: "ALL", label: "All" },
                  { key: "language", label: "Language" },
                  { key: "role_frontend", label: "Frontend" },
                  { key: "role_backend", label: "Backend" },
                  { key: "role_fullstack", label: "Fullstack" },
                  { key: "vibe_coding", label: "Vibe Coding" },
                ] as Array<{ key: TrackTypeFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setTypeFilter(tab.key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    typeFilter === tab.key
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* TRACKS GRID */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">
              {filtered.length} track{filtered.length !== 1 ? "s" : ""} found
            </h2>
            <Badge variant="outline" className="font-mono text-xs">
              {tracks.length} total
            </Badge>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((track, i) => {
              const modules = trackStats(track.id);
              const placement = profile.placement[track.id];
              const isStarted = !!placement;

              return (
                <Link
                  key={track.id}
                  to="/tracks/$slug"
                  params={{ slug: track.slug }}
                  className="surface-panel group flex flex-col rounded-xl border border-border bg-card p-6 transition hover:border-primary/50 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs text-primary">
                      Track {String(i + 1).padStart(2, "0")}
                    </span>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {track.primaryLanguage}
                    </Badge>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-semibold text-foreground group-hover:text-primary">
                    {track.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">{track.description}</p>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {track.stack.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="rounded border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs font-mono text-muted-foreground">
                    <span>~{track.estimatedHours}h</span>
                    <span className="text-primary">Explore →</span>
                  </div>
                </Link>
              );
            })}
            {filtered.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed border-border p-12 text-center">
                <p className="text-muted-foreground">No tracks match your search or filter.</p>
              </div>
            )}
          </div>
        </section>
      </main>
      <GlobalFooter />
    </div>
  );
}
