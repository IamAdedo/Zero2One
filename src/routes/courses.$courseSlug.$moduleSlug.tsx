import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getCourse, getCourseByModuleId } from "@/data/courses";
import { getLessons, getModule, tracks } from "@/data/curriculum";
import { StandardIde } from "@/components/workspace/StandardIde";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/courses/$courseSlug/$moduleSlug")({
  loader: ({ params }) => {
    const course = getCourse(params.courseSlug);
    if (!course) throw notFound();

    const module = getModule(params.moduleSlug);
    if (!module || !course.moduleIds.includes(module.id)) throw notFound();

    const lesson = getLessons(module.id)[0];
    if (!lesson) throw notFound();

    const track = tracks.find((t) => t.id === module.trackId);
    if (!track) throw notFound();

    return { lesson, module, trackSlug: track.slug, courseSlug: course.slug };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.lesson.title} — Zero2One Course` : "Course Workspace";
    const description = loaderData
      ? `Learn "${loaderData.lesson.title}" in the Zero2One in-browser IDE.`
      : "Zero2One course workspace.";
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
  errorComponent: () => <Fallback />,
  notFoundComponent: () => <Fallback />,
  component: CourseWorkspacePage,
});

function Fallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground">This module isn't available yet.</p>
      <Button asChild variant="outline">
        <Link to="/">Back to catalog</Link>
      </Button>
    </div>
  );
}

function CourseWorkspacePage() {
  const { lesson, module, trackSlug, courseSlug } = Route.useLoaderData();
  return (
    <StandardIde lesson={lesson} module={module} trackSlug={trackSlug} initialPhase="LESSON" />
  );
}
