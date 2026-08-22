import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Clock, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { courses } from "@/data/courses";

export const Route = createFileRoute("/courses/")({
  head: () => ({
    meta: [
      { title: "Courses — Zero2One" },
      { name: "description", content: "Browse Zero2One micro-courses for focused language and framework mastery." },
    ],
  }),
  component: CoursesIndexPage,
});

function CoursesIndexPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="text-center">
          <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">Micro-courses</p>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight md:text-5xl">
            Focused learning, one technology at a time
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Short, intensive courses designed to master a specific language, framework, or toolchain.
            Each course includes hands-on drills and in-browser execution.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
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
                  <Clock className="size-3.5" />
                  ~{course.estimatedMinutes} min
                </span>
                <span className="flex items-center gap-1.5">
                  <Terminal className="size-3.5" />
                  {course.technology}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <span className="text-xs text-muted-foreground">
                  {course.checkpointModuleIds.length} checkpoint{course.checkpointModuleIds.length === 1 ? "" : "s"}
                </span>
                <span className="flex items-center gap-1 text-sm font-semibold text-primary">
                  Start <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
