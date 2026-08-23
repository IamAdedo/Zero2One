import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, Bookmark, Code2, Search, Star, X, Filter } from "lucide-react";
import { useProfile } from "@/lib/progress";
import { getModules, getLessons, tracks } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { GlobalFooter } from "@/components/landing/GlobalFooter";
import { ProtectedRoute } from "@/lib/supabase/protected-route";

export const Route = createFileRoute("/dashboard/bookmarks")({
  head: () => ({
    meta: [
      { title: "Bookmarks — Zero2One" },
      { name: "description", content: "Your bookmarked courses, modules, and lessons." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <BookmarksPage />
    </ProtectedRoute>
  ),
});

function BookmarksPage() {
  const { profile } = useProfile();
  const [activeTab, setActiveTab] = useState<"courses" | "modules" | "lessons">("courses");
  const [query, setQuery] = useState("");

  const allLessons = tracks.flatMap((t) => getModules(t.id).flatMap((m) => getLessons(m.id)));
  const allModules = tracks.flatMap((t) => getModules(t.id));

  // In a real app, bookmarks would come from a dedicated table
  // For now, simulate with completed lessons + first-try passes as bookmarks
  const bookmarkedLessons = allLessons.filter((l) => profile.completed[l.id]?.firstTry);
  const bookmarkedModules = allModules.filter((m) =>
    getLessons(m.id).some((l) => profile.completed[l.id]?.firstTry),
  );

  const filteredLessons = useMemo(() => {
    if (!query.trim()) return bookmarkedLessons;
    const q = query.toLowerCase();
    return bookmarkedLessons.filter((l) => l.title.toLowerCase().includes(q));
  }, [bookmarkedLessons, query]);

  const filteredModules = useMemo(() => {
    if (!query.trim()) return bookmarkedModules;
    const q = query.toLowerCase();
    return bookmarkedModules.filter((m) => m.title.toLowerCase().includes(q));
  }, [bookmarkedModules, query]);

  return (
    <div className="min-h-screen bg-background">
      <HeaderNav />
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold">Bookmarks</h1>
          <p className="mt-2 text-muted-foreground">Your saved content for quick access.</p>
        </div>

        {/* TABS */}
        <div className="flex rounded-lg border border-border p-1 mb-6">
          {[
            { key: "courses", label: "Courses", icon: BookOpen },
            { key: "modules", label: "Modules", icon: Filter },
            { key: "lessons", label: "Lessons", icon: Code2 },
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
            placeholder="Search bookmarks..."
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
          {activeTab === "courses" && (
            <CoursesBookmarks emptyMessage="No bookmarked courses yet." />
          )}
          {activeTab === "modules" && (
            <ModulesBookmarks modules={filteredModules} emptyMessage="No bookmarked modules yet." />
          )}
          {activeTab === "lessons" && (
            <LessonsBookmarks lessons={filteredLessons} emptyMessage="No bookmarked lessons yet." />
          )}
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
}

function CoursesBookmarks({ emptyMessage }: { emptyMessage: string }) {
  // For courses, we show tracks that have bookmarked content
  return (
    <div className="p-12 text-center">
      <BookOpen className="mx-auto size-12 text-muted-foreground" />
      <h3 className="mt-4 font-medium">Course bookmarks coming soon</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        Bookmark entire courses to return to them easily. This feature will use a dedicated
        bookmarks table.
      </p>
    </div>
  );
}

function ModulesBookmarks({
  modules,
  emptyMessage,
}: {
  modules: ReturnType<typeof getModules>;
  emptyMessage: string;
}) {
  if (modules.length === 0) {
    return (
      <div className="p-12 text-center">
        <Filter className="mx-auto size-12 text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {modules.map((module) => (
        <Link
          key={module.id}
          to="/courses/$courseSlug/$moduleSlug"
          params={{ courseSlug: module.trackId, moduleSlug: module.id }}
          className="flex items-center gap-4 p-4 hover:bg-muted/50 transition"
        >
          <div className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
            <Filter className="size-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{module.title}</p>
            <p className="text-xs font-mono text-muted-foreground">Module {module.order}</p>
          </div>
          <Badge variant="outline" className="font-mono text-xs gap-1">
            <Bookmark className="size-3" />
            Bookmarked
          </Badge>
        </Link>
      ))}
    </div>
  );
}

function LessonsBookmarks({
  lessons,
  emptyMessage,
}: {
  lessons: ReturnType<typeof getLessons>;
  emptyMessage: string;
}) {
  if (lessons.length === 0) {
    return (
      <div className="p-12 text-center">
        <Code2 className="mx-auto size-12 text-muted-foreground" />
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
            <p className="text-xs font-mono text-muted-foreground">First-try pass � {lesson.id}</p>
          </div>
          <Badge variant="outline" className="font-mono text-xs gap-1">
            <Bookmark className="size-3" />
            Bookmarked
          </Badge>
        </Link>
      ))}
    </div>
  );
}
