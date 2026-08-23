import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, Clock, Code2, History, Star, Search, X } from "lucide-react";
import { useProfile } from "@/lib/progress";
import { getModules, getLessons, tracks } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { GlobalFooter } from "@/components/landing/GlobalFooter";
import { ProtectedRoute } from "@/lib/supabase/protected-route";

export const Route = createFileRoute("/dashboard/my-space")({
  head: () => ({
    meta: [
      { title: "My Space — Zero2One" },
      {
        name: "description",
        content: "Your personal learning workspace with saved items, history, and notes.",
      },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <MySpacePage />
    </ProtectedRoute>
  ),
});

function MySpacePage() {
  const { profile } = useProfile();
  const [activeTab, setActiveTab] = useState<"history" | "saved" | "notes">("history");
  const [query, setQuery] = useState("");

  const allLessons = tracks.flatMap((t) => getModules(t.id).flatMap((m) => getLessons(m.id)));

  const recentHistory = useMemo(() => {
    const completedIds = Object.keys(profile.completed);
    return completedIds
      .map((id) => allLessons.find((l) => l.id === id))
      .filter(Boolean)
      .reverse()
      .slice(0, 20);
  }, [allLessons, profile.completed]);

  const savedItems = useMemo(() => {
    // In a real app, this would come from a saved/bookmarks table
    // For now, show lessons that were completed on first try as "saved"
    return allLessons.filter((l) => profile.completed[l.id]?.firstTry).slice(0, 10);
  }, [allLessons, profile.completed]);

  const filteredHistory = useMemo(() => {
    if (!query.trim()) return recentHistory;
    const q = query.toLowerCase();
    return recentHistory.filter((l) => l && l.title.toLowerCase().includes(q));
  }, [recentHistory, query]);

  const filteredSaved = useMemo(() => {
    if (!query.trim()) return savedItems;
    const q = query.toLowerCase();
    return savedItems.filter((l) => l && l.title.toLowerCase().includes(q));
  }, [savedItems, query]);

  return (
    <div className="min-h-screen bg-background">
      <HeaderNav />
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold">My Space</h1>
          <p className="mt-2 text-muted-foreground">
            Your personal learning workspace � history, saved items, and notes.
          </p>
        </div>

        {/* TABS */}
        <div className="flex rounded-lg border border-border p-1 mb-6">
          {[
            { key: "history", label: "History", icon: History },
            { key: "saved", label: "Saved", icon: Star },
            { key: "notes", label: "Notes", icon: Code2 },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* SEARCH */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search your space..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* CONTENT */}
        <div className="surface-panel rounded-2xl border border-border bg-card">
          {activeTab === "history" && (
            <HistoryView
              lessons={filteredHistory as ReturnType<typeof getLessons>}
              emptyMessage="No learning history yet. Complete a lesson to see it here."
            />
          )}
          {activeTab === "saved" && (
            <SavedView
              lessons={filteredSaved}
              emptyMessage="No saved items yet. Items you complete on first try appear here."
            />
          )}
          {activeTab === "notes" && <NotesView />}
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
}

function HistoryView({
  lessons,
  emptyMessage,
}: {
  lessons: ReturnType<typeof getLessons>;
  emptyMessage: string;
}) {
  if (lessons.length === 0) {
    return (
      <div className="p-12 text-center">
        <History className="mx-auto size-12 text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {lessons.map((lesson) => (
        <Link
          key={lesson.id}
          to="/workspace/$lessonId"
          params={{ lessonId: lesson.id }}
          search={{ phase: "lesson" }}
          className="flex items-center gap-4 p-4 hover:bg-muted/50 transition"
        >
          <div className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
            <Code2 className="size-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{lesson.title}</p>
            <p className="text-xs font-mono text-muted-foreground">{lesson.id}</p>
          </div>
          <Badge variant="secondary" className="font-mono text-xs">
            Completed
          </Badge>
        </Link>
      ))}
    </div>
  );
}

function SavedView({
  lessons,
  emptyMessage,
}: {
  lessons: ReturnType<typeof getLessons>;
  emptyMessage: string;
}) {
  if (lessons.length === 0) {
    return (
      <div className="p-12 text-center">
        <Star className="mx-auto size-12 text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {lessons.map((lesson) => (
        <Link
          key={lesson.id}
          to="/workspace/$lessonId"
          params={{ lessonId: lesson.id }}
          search={{ phase: "lesson" }}
          className="flex items-center gap-4 p-4 hover:bg-muted/50 transition"
        >
          <div className="grid size-10 place-items-center rounded-lg bg-accent/10 text-accent">
            <Star className="size-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{lesson.title}</p>
            <p className="text-xs font-mono text-muted-foreground">First-try pass</p>
          </div>
          <Badge variant="outline" className="font-mono text-xs gap-1">
            <Star className="size-3" />
            Saved
          </Badge>
        </Link>
      ))}
    </div>
  );
}

function NotesView() {
  return (
    <div className="p-12 text-center">
      <Code2 className="mx-auto size-12 text-muted-foreground" />
      <h3 className="mt-4 font-medium">Notes coming soon</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        Personal notes and code snippets will appear here. For now, use the lesson workspace to
        experiment and the browser will remember your code.
      </p>
    </div>
  );
}
