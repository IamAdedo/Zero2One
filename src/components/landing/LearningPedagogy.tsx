import { GraduationCap, FlaskConical, Trophy, Terminal, Flame, Zap } from "lucide-react";

const ITEMS = [
  {
    title: "Lesson-First",
    subtitle: "Coursera / W3Schools model",
    description:
      "Concise conceptual exposition with key takeaways, demo code, and real-world context before any graded work.",
    icon: GraduationCap,
    accent: "text-cyan-400",
  },
  {
    title: "Drill",
    subtitle: "01Edu / freeCodeCamp model",
    description:
      "Graded hands-on application with visible and hidden specification tests. You only advance by proving skill.",
    icon: FlaskConical,
    accent: "text-emerald-400",
  },
  {
    title: "Adaptive Placement",
    subtitle: "Duolingo + Udemy hybrid",
    description:
      "Already know the basics? Test out of repetitive modules and unlock advanced checkpoints instantly.",
    icon: Trophy,
    accent: "text-amber-400",
  },
  {
    title: "In-Browser Execution",
    subtitle: "WebContainers + Pyodide + WASM",
    description:
      "No local setup. Write code, run tests, and see results in a real runtime inside the browser.",
    icon: Terminal,
    accent: "text-indigo-400",
  },
  {
    title: "Gamification",
    subtitle: "Duolingo-style retention",
    description:
      "Daily streaks, freeze tokens, XP multipliers, and achievement unlocks keep learning momentum.",
    icon: Flame,
    accent: "text-orange-400",
  },
  {
    title: "AI Vibe Evaluation",
    subtitle: "Prompt engineering mastery",
    description:
      "Track 7 grades prompt quality, AST compliance, and agent outputs using LLM-as-a-Judge evaluation.",
    icon: Zap,
    accent: "text-fuchsia-400",
  },
];

export function LearningPedagogy() {
  return (
    <div className="mx-auto max-w-7xl px-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-100">Lesson-First + Hands-On Drill</h2>
        <p className="mt-3 max-w-2xl mx-auto text-slate-400">
          We combined the best learning mechanics from Duolingo, Coursera, W3Schools, freeCodeCamp, and 01Edu into one engine.
        </p>
      </div>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((item) => (
          <div
            key={item.title}
            className="surface-panel group rounded-xl border border-slate-800 bg-slate-950/60 p-6 transition-colors hover:border-slate-700"
          >
            <item.icon className={`size-6 ${item.accent}`} />
            <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">
              {item.title}
            </h3>
            <p className="mt-1 font-mono text-xs text-slate-500">{item.subtitle}</p>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
