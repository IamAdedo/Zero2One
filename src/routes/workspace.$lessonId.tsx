import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getLesson, getModule, tracks } from "@/data/curriculum";
import { StandardIde } from "@/components/workspace/StandardIde";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/workspace/$lessonId")({
  validateSearch: (search: Record<string, unknown>) => ({
    phase: search.phase === "drill" ? "drill" : "lesson",
  }),
  loader: ({ params }) => {
    const lesson = getLesson(params.lessonId);
    const module = lesson ? getModule(lesson.moduleId) : undefined;
    const track = module ? tracks.find((t) => t.id === module.trackId) : undefined;
    if (!lesson || !module || !track) throw notFound();
    return { lesson, module, trackSlug: track.slug };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.lesson.title} — Zero2One Workspace` : "Workspace";
    const description = loaderData
      ? `Solve "${loaderData.lesson.title}" in the Zero2One in-browser IDE and pass the graded test suite.`
      : "Zero2One in-browser coding workspace.";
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
  component: WorkspacePage,
});

function Fallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground">This lesson isn't available yet.</p>
      <Button asChild variant="outline">
        <Link to="/">Back to tracks</Link>
      </Button>
    </div>
  );
}

function WorkspacePage() {
  const { lesson, module, trackSlug } = Route.useLoaderData();
  const { phase } = Route.useSearch();
  return (
    <StandardIde
      lesson={lesson}
      module={module}
      trackSlug={trackSlug}
      initialPhase={phase === "drill" ? "DRILL" : "LESSON"}
    />
  );
}
