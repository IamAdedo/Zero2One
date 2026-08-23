import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Clock,
  Lock,
  Rocket,
  Search,
  Target,
  Trophy,
} from "lucide-react";
import { getCourse, courses } from "@/data/courses";
import { getModules, getLessons, modules } from "@/data/curriculum";
import { useProfile } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/courses/$courseSlug")({
  loader: ({ params }) => {
    const course = getCourse(params.courseSlug);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.course.title} — Zero2One` : "Course — Zero2One";
    const description = loaderData?.course.description ?? "A Zero2One micro-course.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: () => <Fallback />,
  component: CoursePage,
});

function Fallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground">This course isn't available yet.</p>
      <Button asChild variant="outline">
        <Link to="/">Back to catalog</Link>
      </Button>
    </div>
  );
}

type Filter = "all" | "lesson" | "drill" | "capstone";

function CoursePage() {
  const { course } = Route.useLoaderData();
  const { profile } = useProfile();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const courseModules = useMemo(() => {
    return modules.filter((m) => course.moduleIds.includes(m.id)).sort((a, b) => a.order - b.order);
  }, [course.moduleIds]);

  const stats = useMemo(() => {
    const totalLessons = courseModules.flatMap((m) => getLessons(m.id)).length;
    const completedLessons = courseModules
      .flatMap((m) => getLessons(m.id))
      .filter((l) => profile.completed[l.id]).length;
    const percent = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
    return { totalLessons, completedLessons, percent };
  }, [courseModules, profile.completed]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courseModules.filter((m) => {
      if (filter === "lesson" && (m.isCapstone || m.isDrill)) return false;
      if (filter === "drill" && !m.isDrill) return false;
      if (filter === "capstone" && !m.isCapstone) return false;
      if (q && !m.title.toLowerCase().includes(q) && !m.description.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [courseModules, filter, query]);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <Button asChild variant="ghost" size="sm" className="mb-6">
          <Link to="/courses/">
            <ArrowLeft className="size-4" /> Courses
          </Link>
        </Button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="font-mono">
                {course.category}
              </Badge>
              <Badge variant="outline" className="font-mono">
                {course.technology}
              </Badge>
            </div>
            <h1 className="mt-3 text-4xl font-bold">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-muted-foreground">{course.description}</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              ~{course.estimatedMinutes} minutes • {course.moduleIds.length} modules
            </p>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary" className="font-mono">
              <Clock className="mr-1 size-3.5" />
              {stats.percent}% complete
            </Badge>
            <Badge variant="outline" className="font-mono">
              {stats.completedLessons}/{stats.totalLessons} lessons
            </Badge>
          </div>
        </div>

        <div className="mt-6 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${stats.percent}%` }}
          />
        </div>

        <section className="mt-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold">Module map</h2>
              <p className="text-xs text-muted-foreground">{courseModules.length} modules</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search modules..."
                  className="pl-9"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="flex rounded-lg border border-border p-1">
                {(
                  [
                    { key: "all", label: "All" },
                    { key: "lesson", label: "Lessons" },
                    { key: "drill", label: "Drills" },
                    { key: "capstone", label: "Capstones" },
                  ] as Array<{ key: Filter; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilter(tab.key)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      filter === tab.key
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <ol className="mt-5 space-y-3">
            {filtered.map((m, idx) => {
              const moduleLessons = getLessons(m.id);
              const done = moduleLessons.filter((l) => profile.completed[l.id]).length;
              const nextLesson =
                moduleLessons.find((l) => !profile.completed[l.id]) ?? moduleLessons[0];
              const moduleProgress = moduleLessons.length
                ? Math.round((done / moduleLessons.length) * 100)
                : 0;

              return (
                <li
                  key={m.id}
                  className="surface-panel flex flex-col gap-4 p-4 transition hover:border-primary/50 sm:flex-row sm:items-center"
                >
                  <span className="w-8 font-mono text-sm text-muted-foreground">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-medium">
                      {m.title}
                      {m.isCapstone && <Trophy className="size-4 text-accent" />}
                      {m.isDrill && <Target className="size-4 text-destructive" />}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{m.description}</p>
                    {moduleLessons.length > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${moduleProgress}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {done}/{moduleLessons.length}
                        </span>
                      </div>
                    )}
                  </div>
                  {moduleLessons.length > 0 ? (
                    <Button asChild size="sm">
                      <Link
                        to="/courses/$courseSlug/$moduleSlug"
                        params={{
                          courseSlug: course.slug,
                          moduleSlug: m.id,
                        }}
                      >
                        {done === moduleLessons.length ? (
                          <Check className="size-3.5" />
                        ) : (
                          <Rocket className="size-3.5" />
                        )}
                        Open
                      </Link>
                    </Button>
                  ) : (
                    <Badge variant="outline" className="gap-1 font-mono text-xs">
                      <Lock className="size-3" /> locked
                    </Badge>
                  )}
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                No modules match your search or filter.
              </li>
            )}
          </ol>
        </section>
      </div>
    </main>
  );
}
