import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FlaskConical, Flame, Terminal, Trophy, Zap } from "lucide-react";
import { tracks } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { HeroTerminal } from "@/components/landing/HeroTerminal";
import { LearningPedagogy } from "@/components/landing/LearningPedagogy";
import { CatalogExplorer } from "@/components/landing/CatalogExplorer";
import { GamificationBanners } from "@/components/landing/GamificationBanners";
import { GlobalFooter } from "@/components/landing/GlobalFooter";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zero2One — From Zero Knowledge to Systems Engineering Mastery" },
      {
        name: "description",
        content:
          "Zero2One is a test-driven engineering academy: seven tracks, 50 micro-modules each, hidden-spec grading and an in-browser IDE for Go, Python, TypeScript and AI-driven product work.",
      },
      { property: "og:title", content: "Zero2One — Engineering mastery, one passing test at a time" },
      {
        property: "og:description",
        content:
          "Seven engineering tracks, 350 micro-modules, in-browser execution and hidden-specification grading.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "manifest", href: "/manifest.json" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <HeaderNav />
      <main>
        <section className="mx-auto max-w-7xl px-6 pt-20 pb-16 text-center">
          <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
            zero knowledge → shipping engineer
          </p>
          <h1 className="mt-5 max-w-3xl text-5xl leading-[1.05] font-bold text-balance md:text-6xl">
            Master Technical Systems <br />
            <span className="text-signal">Lesson-First, Browser-Native.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Combine structured concepts from Udemy & Coursera, daily habit mechanics from Duolingo,
            instant in-browser execution from freeCodeCamp, and AI evaluations from 01Edu.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button asChild size="lg">
              <Link to="/tracks/$slug" params={{ slug: "go-react-fullstack" }}>
                Start Track 01 <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#placement">Test Out & Skip Ahead</a>
            </Button>
          </div>
          <div className="mt-12">
            <HeroTerminal />
          </div>
        </section>

        <section id="pedagogy" className="border-t border-border bg-muted/40 py-20">
          <LearningPedagogy />
        </section>

        <section id="tracks" className="mx-auto max-w-7xl px-6 py-20">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold">Explore the Catalog</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Choose a full career track or a focused micro-course.
            </p>
          </div>
          <CatalogExplorer />
        </section>

        <section id="placement" className="border-t border-border bg-gradient-to-b from-background to-accent/10 py-20 text-center">
          <div className="mx-auto max-w-3xl px-6">
            <h2 className="text-3xl font-bold">Already Know the Basics?</h2>
            <p className="mt-4 text-muted-foreground">
              Skip repetitive modules with our adaptive Diagnostic Placement Engine. Pass with an 85%+ score
              to auto-unlock module checkpoints and instantly collect 50% XP credit.
            </p>
            <Button asChild className="mt-8" size="lg">
              <Link to="/tracks/$slug" params={{ slug: "go-react-fullstack" }}>
                Launch Diagnostic Placement
              </Link>
            </Button>
          </div>
        </section>

        <section className="py-20">
          <GamificationBanners />
        </section>
      </main>

      <GlobalFooter />
    </div>
  );
}
