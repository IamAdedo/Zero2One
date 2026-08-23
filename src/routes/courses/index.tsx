import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ArrowRight, BookOpen, Clock, Terminal, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { courses } from "@/data/courses";
import { getModules, getLessons, getTrack } from "@/data/curriculum";
import { useProfile } from "@/lib/progress";

export const Route = createFileRoute("/courses/")({
  head: () => ({
    meta: [
      { title: "Courses � Zero2One" },
      {
        name: "description",
        content: "Browse Zero2One micro-courses for focused language and framework mastery.",
      },
    ],
  }),
  component: CoursesIndexPage,
});

type Category = "ALL" | "FRONTEND" | "BACKEND" | "DEVOPS" | "AI_ENGINEERING" | "SYSTEMS";
type Difficulty = "ALL" | "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

function CoursesIndexPage() {
  const { profile } = useProfile();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("ALL");
  const [difficulty, setDifficulty] = useState<Difficulty>("ALL");

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (category !== "ALL" && c.category !== category) return false;
      // Could add difficulty to course schema later
      if (q && !c.title.toLowerCase().includes(q) && !c.description.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [courses, query, category, difficulty]);

  const CATEGORIES: Category[] = [
    "ALL",
    "FRONTEND",
    "BACKEND",
    "DEVOPS",
    "AI_ENGINEERING",
    "SYSTEMS",
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="text-center">
          <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">Micro-courses</p>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight md:text-5xl">
            Focused learning, one technology at a time
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Short, intensive courses designed to master a specific language, framework, or
            toolchain. Each course includes hands-on drills and in-browser execution.
          </p>
        </div>

        {/* SEARCH & FILTER */}
        <div className="mt-10 surface-panel rounded-xl border border-border bg-card p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search courses..."
                className="pl-9"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    category === cat
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* COURSE GRID */}
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">
              {filteredCourses.length} course{filteredCourses.length !== 1 ? "s" : ""} found
            </h2>
            <Badge variant="outline" className="font-mono text-xs">
              {courses.length} total
            </Badge>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => {
              // Calculate progress for this course
              const modules = getModules(course.id);
              const lessons = modules.flatMap((m) => getLessons(m.id));
              const completedLessons = lessons.filter((l) => profile.completed[l.id]).length;
              const totalLessons = lessons.length;
              const percent = totalLessons
                ? Math.round((completedLessons / totalLessons) * 100)
                : 0;

              return (
                <Link
                  key={course.id}
                  to="/courses/$courseSlug"
                  params={{ courseSlug: course.slug }}
                  className="surface-panel group flex flex-col rounded-xl border border-border bg-card p-6 transition hover:border-primary/50 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="font-mono text-xs">
                      {course.category}
                    </Badge>
                    <span className="text-xs font-mono text-muted-foreground">{course.icon}</span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-semibold group-hover:text-primary">
                    {course.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">{course.description}</p>

                  <div className="mt-5 flex items-center gap-4 text-xs font-mono text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="size-3.5" />
                      {course.moduleIds.length} modules
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-3.5" />~{course.estimatedMinutes} min
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Terminal className="size-3.5" />
                      {course.technology}
                    </span>
                  </div>

                  {/* Progress bar */}
                  {totalLessons > 0 && (
                    <div className="mt-4 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {completedLessons}/{totalLessons}
                      </span>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                    <span className="text-xs text-muted-foreground">
                      {course.checkpointModuleIds.length} checkpoint
                      {course.checkpointModuleIds.length === 1 ? "" : "s"}
                    </span>
                    <span className="flex items-center gap-1 text-sm font-semibold text-primary">
                      {percent === 100 ? "Completed" : "Start"} <ArrowRight className="size-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
            {filteredCourses.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed border-border p-12 text-center">
                <p className="text-muted-foreground">No courses match your search or filter.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
