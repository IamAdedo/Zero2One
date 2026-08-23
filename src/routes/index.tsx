import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Code2, FlaskConical, Flame, Play, Trophy, Zap } from "lucide-react";
import { tracks } from "@/data/curriculum";
import { courses } from "@/data/courses";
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
      { title: "Zero2One � From Zero Knowledge to Systems Engineering Mastery" },
      {
        name: "description",
        content:
          "Zero2One is a test-driven engineering academy: structured lessons, in-browser execution, and hidden-spec grading across seven career tracks.",
      },
      {
        property: "og:title",
        content: "Zero2One � Engineering mastery, one passing test at a time",
      },
      {
        property: "og:description",
        content:
          "Structured lessons, interactive coding, in-browser execution, and XP-driven progression.",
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

const STEPS = [
  {
    icon: BookOpen,
    title: "Learn",
    desc: "Comprehensive, concept-first lessons that explain the why before the how.",
  },
  {
    icon: Code2,
    title: "Experiment",
    desc: "Run real code in your browser. No installs, no setup, instant feedback.",
  },
  {
    icon: FlaskConical,
    title: "Practice & Get Tested",
    desc: "Solve graded drills against visible and hidden specification tests.",
  },
  {
    icon: Trophy,
    title: "Master & Progress",
    desc: "Earn XP, keep streaks, and watch your career track come together.",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <HeaderNav />
      <main>
        {/* HERO */}
        <section className="mx-auto max-w-7xl px-6 pt-20 pb-16 text-center">
          <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
            zero knowledge ? shipping engineer
          </p>
          <h1 className="mt-5 max-w-3xl text-5xl leading-[1.05] font-bold text-balance md:text-6xl">
            Learn to code by <span className="text-signal">actually coding.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Zero2One is a browser-native platform that teaches technology through structured
            lessons, hands-on drills, and automated testing � turning practice into real, visible
            progress.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button asChild size="lg">
              <Link to="/tracks/$slug" params={{ slug: "go-react-fullstack" }}>
                Start Track 01 <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/courses">Browse Micro-Courses</Link>
            </Button>
          </div>
          <div className="mt-12">
            <HeroTerminal />
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="border-t border-border bg-muted/40 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold">How Zero2One works</h2>
              <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
                A tight loop of learn, build, test, and progress keeps you moving from first concept
                to shipping engineer.
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, i) => (
                <div
                  key={step.title}
                  className="surface-panel flex flex-col rounded-xl border border-border bg-card p-6"
                >
                  <span className="font-mono text-xs text-accent">STEP {i + 1}</span>
                  <step.icon className="mt-4 size-7 text-primary" />
                  <h3 className="mt-3 font-display text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PEDAGOGY */}
        <section id="pedagogy" className="mx-auto max-w-7xl px-6 py-20">
          <LearningPedagogy />
        </section>

        {/* CATALOG PREVIEW */}
        <section id="catalog" className="border-t border-border bg-muted/40 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold">Explore the catalog</h2>
              <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
                Choose a full career track or a focused micro-course. Start where you are.
              </p>
            </div>
            <div className="mt-12">
              <CatalogExplorer />
            </div>
          </div>
        </section>

        {/* GAMIFICATION */}
        <section id="progression" className="py-20">
          <div className="mx-auto max-w-7xl px-6 text-center">
            <h2 className="font-display text-3xl font-bold">Progress you can see</h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
              XP, levels, streaks, and achievements turn consistent practice into long-term mastery.
            </p>
          </div>
          <div className="mt-12">
            <GamificationBanners />
          </div>
        </section>

        {/* WHY INTERACTIVE */}
        <section id="why" className="border-t border-border bg-muted/40 py-20">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-display text-3xl font-bold">Why interactive beats passive</h2>
              <p className="mt-4 text-muted-foreground">
                Reading about code is not the same as writing it. Zero2One puts a real runtime in
                your browser so you can experiment, break things, and fix them � the way engineers
                actually learn.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
                <li className="flex items-center gap-3">
                  <Play className="size-4 text-primary" /> Run code instantly, no environment setup.
                </li>
                <li className="flex items-center gap-3">
                  <FlaskConical className="size-4 text-primary" /> Prove understanding with graded
                  tests.
                </li>
                <li className="flex items-center gap-3">
                  <Flame className="size-4 text-accent" /> Build streaks that keep you coming back.
                </li>
                <li className="flex items-center gap-3">
                  <Zap className="size-4 text-accent" /> Track XP and level up as you go.
                </li>
              </ul>
            </div>
            <div className="surface-panel rounded-xl border border-border bg-card p-8">
              <p className="font-mono text-xs text-accent">THE LOOP</p>
              <ol className="mt-4 space-y-3 font-mono text-sm text-muted-foreground">
                <li>1 � LEARN the concept deeply</li>
                <li>2 � EXPERIMENT in the browser</li>
                <li>3 � PRACTICE with a graded drill</li>
                <li>4 � RUN code + hidden tests</li>
                <li>5 � FIX mistakes until green</li>
                <li>6 � EARN XP + advance track</li>
              </ol>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <h2 className="font-display text-3xl font-bold md:text-4xl">
              Start from zero. Ship with confidence.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Pick a track or course and write your first passing test today.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg">
                <Link to="/tracks">Explore Tracks</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/courses">Browse Courses</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <GlobalFooter />
    </div>
  );
}
