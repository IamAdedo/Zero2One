import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { getCourse, courses } from "@/data/courses";
import { getModules, modules, getLessons } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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

function CoursePage() {
  const { course } = Route.useLoaderData();
  const courseModules = modules
    .filter((m) => course.moduleIds.includes(m.id))
    .sort((a, b) => a.order - b.order);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <Button asChild variant="ghost" size="sm" className="mb-6">
        <Link to="/">
          <ArrowLeft className="size-4" /> Catalog
        </Link>
      </Button>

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

      <section className="mt-12">
        <h2 className="font-display text-lg font-semibold">Module map</h2>
        <ol className="mt-5 space-y-3">
          {courseModules.map((m) => {
            const moduleLessons = getLessons(m.id);
            return (
              <li key={m.id} className="surface-panel flex items-center gap-4 p-4">
                <span className="w-8 font-mono text-sm text-muted-foreground">
                  {String(m.order).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{m.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{m.description}</p>
                </div>
                {moduleLessons.length > 0 && (
                  <Button asChild size="sm">
                    <Link
                      to="/courses/$courseSlug/$moduleSlug"
                      params={{ courseSlug: course.slug, moduleSlug: m.id }}
                    >
                      Open
                    </Link>
                  </Button>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
