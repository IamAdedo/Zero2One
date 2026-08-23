import { GraduationCap, FlaskConical, Trophy, Terminal, Flame, Zap } from "lucide-react";

const ITEMS = [
  {
    title: "Lesson-First",
    subtitle: "Coursera / W3Schools model",
    description:
      "Concise conceptual exposition with key takeaways, demo code, and real-world context before any graded work.",
    icon: GraduationCap,
    accent: "text-primary",
  },
  {
    title: "Drill",
    subtitle: "01Edu / freeCodeCamp model",
    description:
      "Graded hands-on application with visible and hidden specification tests. You only advance by proving skill.",
    icon: FlaskConical,
    accent: "text-primary",
  },
  {
    title: "Adaptive Placement",
    subtitle: "Duolingo + Udemy hybrid",
    description:
      "Already know the basics? Test out of repetitive modules and unlock advanced checkpoints instantly.",
    icon: Trophy,
    accent: "text-accent",
  },
  {
    title: "In-Browser Execution",
    subtitle: "WebContainers + Pyodide + WASM",
    description:
      "No local setup. Write code, run tests, and see results in a real runtime inside the browser.",
    icon: Terminal,
    accent: "text-primary",
  },
  {
    title: "Gamification",
    subtitle: "Duolingo-style retention",
    description:
      "Daily streaks, freeze tokens, XP multipliers, and achievement unlocks keep learning momentum.",
    icon: Flame,
    accent: "text-accent",
  },
  {
    title: "AI Vibe Evaluation",
    subtitle: "Prompt engineering mastery",
    description:
      "Track 7 grades prompt quality, AST compliance, and agent outputs using LLM-as-a-Judge evaluation.",
    icon: Zap,
    accent: "text-accent",
  },
];

export function LearningPedagogy() {
  return (
    <div className="mx-auto max-w-7xl px-6">
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold text-foreground">
          Lesson-First + Hands-On Drill
        </h2>
        <p className="mt-3 max-w-2xl mx-auto text-muted-foreground">
          We combined the best learning mechanics from Duolingo, Coursera, W3Schools, freeCodeCamp,
          and 01Edu into one engine.
        </p>
      </div>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((item) => (
          <div
            key={item.title}
            className="surface-panel group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
          >
            <item.icon className={`size-6 ${item.accent}`} />
            <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
              {item.title}
            </h3>
            <p className="mt-1 font-mono text-xs text-muted-foreground">{item.subtitle}</p>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
