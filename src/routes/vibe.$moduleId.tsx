import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getModule, getVibeSpec, tracks } from "@/data/curriculum";
import { VibeIde } from "@/components/workspace/VibeIde";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/vibe/$moduleId")({
  loader: ({ params }) => {
    const module = getModule(params.moduleId);
    const track = module ? tracks.find((t) => t.id === module.trackId) : undefined;
    if (!module || !track) throw notFound();
    return { module, spec: getVibeSpec(module.id), trackSlug: track.slug };
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.module.title} — Vibe Coding Playground`
      : "Vibe Coding Playground";
    const description =
      "Draft PRDs, tune system rules and orchestrate coding agents against hidden acceptance criteria.";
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
  component: VibePage,
});

function Fallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground">This module isn't available yet.</p>
      <Button asChild variant="outline">
        <Link to="/">Back to tracks</Link>
      </Button>
    </div>
  );
}

function VibePage() {
  const { module, spec, trackSlug } = Route.useLoaderData();
  return <VibeIde module={module} spec={spec} trackSlug={trackSlug} />;
}
