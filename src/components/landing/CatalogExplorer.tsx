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
      <div className="flex items-center justify-center space-x-4 mb-12">
        <button
          onClick={() => setActiveTab("TRACKS")}
          className={`px-6 py-3 rounded-lg font-mono font-bold text-sm transition-all ${
            activeTab === "TRACKS"
              ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20"
              : "bg-slate-900 text-slate-400 hover:text-slate-100 border border-slate-800"
          }`}
        >
          CAREER TRACKS
        </button>
        <button
          onClick={() => setActiveTab("COURSES")}
          className={`px-6 py-3 rounded-lg font-mono font-bold text-sm transition-all ${
            activeTab === "COURSES"
              ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20"
              : "bg-slate-900 text-slate-400 hover:text-slate-100 border border-slate-800"
          }`}
        >
          COURSES
        </button>
      </div>

      {activeTab === "TRACKS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {tracks.map((track, i) => (
            <Link
              key={track.id}
              to="/tracks/$slug"
              params={{ slug: track.slug }}
              className="surface-panel group flex flex-col rounded-xl border border-slate-800 bg-slate-950/60 p-6 transition-all hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/10"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-3 py-1 rounded-full">
                  Full Career Path
                </span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {track.primaryLanguage}
                </Badge>
              </div>
              <h3 className="text-2xl font-bold text-slate-50 mt-4">{track.title}</h3>
              <p className="text-slate-400 text-sm mt-2">{track.description}</p>
              <div className="mt-6 flex items-center space-x-4 text-xs font-mono text-slate-500">
                <span>• {track.stack.length} Technologies</span>
                <span>• 50 Modules</span>
                <span>• ~{track.estimatedHours}h</span>
              </div>
              <div className="mt-6 pt-6 border-t border-slate-800 flex items-center justify-between">
                <div className="flex space-x-2">
                  {track.stack.slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-xs"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <span className="text-cyan-400 font-bold text-sm group-hover:underline">
                  View Path →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {activeTab === "COURSES" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {COURSES.map((course) => (
            <Link
              key={course.id}
              to="/courses/$courseSlug/$moduleSlug"
              params={{ courseSlug: course.slug, moduleSlug: "module-01" }}
              className="surface-panel group rounded-xl border border-slate-800 bg-slate-950/60 p-6 transition-all hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-cyan-400">{course.category}</span>
                <span className="text-xs text-slate-500">{course.moduleCount} Modules</span>
              </div>
              <h4 className="text-xl font-bold text-slate-100 mt-2">{course.title}</h4>
              <p className="text-slate-400 text-xs mt-2">{course.description}</p>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-xs text-slate-500">~{course.estimatedMinutes} min</span>
                <span className="text-cyan-400 font-bold text-sm group-hover:underline">
                  Start Course →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
