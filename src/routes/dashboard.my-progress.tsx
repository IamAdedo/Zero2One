import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Filter, Layers, Search, Sparkles, Target } from "lucide-react";
import { ProtectedRoute } from "@/lib/supabase/protected-route";
import { TrackModuleProgressTracker } from "@/components/progress";
import { LessonDrillSearch } from "@/components/search";

export const Route = createFileRoute("/dashboard/my-progress")({
  head: () => ({
    meta: [
      { title: "Progress & Drill Explorer — Zero2One" },
      {
        name: "description",
        content:
          "Track career track and module completion percentages and find specific lessons or technical drills.",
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
  const [activeTab, setActiveTab] = useState<"tracker" | "search">("tracker");

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* PAGE HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                LEARNER ANALYTICS
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Progress & Drill Explorer
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Monitor your completion across enrolled career tracks and modules, or search for
              targeted technical drills.
            </p>
          </div>

          {/* VIEW SWITCHER TABS */}
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-1.5 shadow-xs">
            <button
              onClick={() => setActiveTab("tracker")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === "tracker"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <Layers className="size-3.5" />
              <span>Tracks & Modules</span>
            </button>
            <button
              onClick={() => setActiveTab("search")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === "search"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <Search className="size-3.5" />
              <span>Find Lessons & Drills</span>
            </button>
          </div>
        </div>

        {/* ACTIVE VIEW TAB */}
        {activeTab === "tracker" ? (
          <div>
            <TrackModuleProgressTracker />
          </div>
        ) : (
          <div>
            <LessonDrillSearch />
          </div>
        )}
      </main>
    </div>
  );
}
