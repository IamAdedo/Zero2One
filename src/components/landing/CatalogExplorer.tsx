import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { FlaskConical, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { tracks } from "@/data/curriculum";

const COURSES = [
  {
    id: "js-fundamentals",
    slug: "javascript-fundamentals",
    title: "JavaScript Fundamentals",
    technology: "JavaScript",
    category: "FRONTEND" as const,
    description: "Learn modern JS ES6+, async/await, closures, and DOM manipulation from scratch.",
    moduleCount: 25,
    estimatedMinutes: 180,
    icon: "JS",
  },
  {
    id: "go-syntax",
    slug: "go-syntax",
    title: "Go Syntax & Concurrency",
    technology: "Go",
    category: "BACKEND" as const,
    description: "Static typing, slices, goroutines, channels, and the Go memory model.",
    moduleCount: 30,
    estimatedMinutes: 240,
    icon: "GO",
  },
  {
    id: "react-19",
    slug: "react-19",
    title: "React 19 & Modern UI",
    technology: "React",
    category: "FRONTEND" as const,
    description: "Server Components, actions, hooks, and production-grade state management.",
    moduleCount: 28,
    estimatedMinutes: 210,
    icon: "RE",
  },
];

export function CatalogExplorer() {
  const [activeTab, setActiveTab] = useState<"TRACKS" | "COURSES">("TRACKS");

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-12">
      <div className="mb-12 flex items-center justify-center gap-2">
        <button
          onClick={() => setActiveTab("TRACKS")}
          className={`rounded-lg px-6 py-3 font-mono font-bold text-sm transition-all ${
            activeTab === "TRACKS"
              ? "bg-primary text-primary-foreground"
              : "border border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          CAREER TRACKS
        </button>
        <button
          onClick={() => setActiveTab("COURSES")}
          className={`rounded-lg px-6 py-3 font-mono font-bold text-sm transition-all ${
            activeTab === "COURSES"
              ? "bg-primary text-primary-foreground"
              : "border border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          COURSES
        </button>
      </div>

      {activeTab === "TRACKS" && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {tracks.slice(0, 4).map((track, i) => (
            <Link
              key={track.id}
              to="/tracks/$slug"
              params={{ slug: track.slug }}
              className="surface-panel group flex flex-col rounded-xl border border-border bg-card p-6 transition hover:border-primary/50"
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
                <span className="text-primary">Explore ?</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {activeTab === "COURSES" && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {COURSES.map((course) => (
            <Link
              key={course.id}
              to="/courses/$courseSlug"
              params={{ courseSlug: course.slug }}
              className="surface-panel group flex flex-col rounded-xl border border-border bg-card p-6 transition hover:border-primary/50"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-accent">{course.category}</span>
                <span className="text-xs text-muted-foreground">{course.moduleCount} Modules</span>
              </div>
              <h4 className="mt-2 font-display text-lg font-semibold text-foreground group-hover:text-primary">
                {course.title}
              </h4>
              <p className="mt-2 flex-1 text-xs text-muted-foreground">{course.description}</p>
              <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
                <span>~{course.estimatedMinutes} min</span>
                <span className="text-primary">Start ?</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-10 text-center">
        <Link
          to={activeTab === "TRACKS" ? "/tracks" : "/courses"}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          View all {activeTab === "TRACKS" ? "tracks" : "courses"} ?
        </Link>
      </div>
    </div>
  );
}
