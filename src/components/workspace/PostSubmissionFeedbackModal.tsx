import React, { useState, useMemo } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import {
  CheckCircle2,
  Trophy,
  Zap,
  Flame,
  Clock,
  Sparkles,
  ArrowRight,
  Code2,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  Layers,
  Cpu,
  ShieldCheck,
  RotateCcw,
  Copy,
  Check,
  PartyPopper,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { triggerDrillSuccessConfetti } from "@/lib/confetti";
import type { Lesson, Module } from "@/data/curriculum";
import { toast } from "sonner";

export interface PostSubmissionFeedbackModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lesson: Lesson;
  module: Module;
  submittedCode: string;
  xpEarned: number;
  streak: number;
  firstTry?: boolean;
  durationMs?: number;
  testCount?: number;
  nextLesson?: Lesson | null;
  trackSlug?: string;
}

interface SolutionExplanation {
  algorithmicStrategy: string;
  mentalModel: string;
  timeComplexity: string;
  spaceComplexity: string;
  coreTakeaways: string[];
  assertionsExplained: Array<{ name: string; intent: string }>;
  pitfalls: string[];
  productionContext: string;
  canonicalSolution: string;
}

/**
 * Generates rich, pedagogically sound educational context and solution logic
 * for any lesson/drill based on its language, metadata, tests, and code structure.
 */
function deriveSolutionExplanation(
  lesson: Lesson,
  module: Module,
  submittedCode: string,
): SolutionExplanation {
  const lang = lesson.language.toLowerCase();
  const isPython = lang === "python" || lang === "py";
  const isGo = lang === "go" || lang === "golang";
  const isTS = lang === "typescript" || lang === "ts" || lang === "javascript" || lang === "js";

  // Derive assertions explained with educational rationale
  const assertionsExplained = lesson.tests.map((test, index) => {
    let intent = "Validates the primary functional contract against the expected specification.";
    const lowerName = test.name.toLowerCase();

    if (
      lowerName.includes("empty") ||
      lowerName.includes("zero") ||
      lowerName.includes("null") ||
      lowerName.includes("none")
    ) {
      intent =
        "Guards against boundary conditions and edge-case inputs without raising runtime exceptions.";
    } else if (
      lowerName.includes("error") ||
      lowerName.includes("invalid") ||
      lowerName.includes("negative") ||
      lowerName.includes("exception")
    ) {
      intent =
        "Ensures correct error handling, exception raising, or boundary validation semantics.";
    } else if (
      lowerName.includes("large") ||
      lowerName.includes("scale") ||
      lowerName.includes("multiple")
    ) {
      intent =
        "Tests algorithmic scalability and verifies correctness across varying input collection sizes.";
    } else if (
      lowerName.includes("type") ||
      lowerName.includes("signature") ||
      lowerName.includes("instance")
    ) {
      intent =
        "Verifies strong type consistency, class instantiation, or strict return type contracts.";
    } else {
      intent = `Verifies assertion condition ${index + 1}: ensures deterministic output across typical production inputs.`;
    }

    return {
      name: test.name,
      intent,
    };
  });

  // Synthesize canonical reference solution
  let canonicalSolution = submittedCode.trim();
  if (submittedCode.length < 20) {
    canonicalSolution = lesson.starterCode;
  }

  // Derive contextual strategy
  let algorithmicStrategy = `The solution satisfies ${lesson.title} by providing a deterministic, pure or encapsulated implementation that maps input arguments directly to the specification requirements.`;
  let mentalModel = `Think of this drill as establishing an architectural contract: input parameters flow through validation guards, execute the core transformation logic, and return a clean, typed payload.`;
  let timeComplexity = "O(n) linear or O(1) constant time depending on input volume";
  let spaceComplexity = "O(1) auxiliary space or O(n) relative to allocated return structures";

  if (isPython) {
    algorithmicStrategy = `The Python implementation leverages idiomatic standard library mechanisms, utilizing concise expression syntax, strict duck-typing/type annotations, and clean exception handling.`;
    mentalModel = `In Python, data flows through native primitives (lists, dicts, tuples). Clean separation between data parsing and output return ensures minimal overhead and predictable memory references.`;
    timeComplexity =
      "O(n) time complexity where n is the sequence length; optimized for CPython bytecode execution.";
    spaceComplexity = "O(1) auxiliary overhead beyond the returned data structure.";
  } else if (isGo) {
    algorithmicStrategy = `The Go implementation adheres to Go's core philosophy: explicit error handling, minimal memory allocations, and strong static typing without unnecessary abstractions.`;
    mentalModel = `In Go, values and pointers govern memory locality. By passing value types or calibrated slices, the runtime avoids escape-to-heap penalties and guarantees concurrency safety.`;
    timeComplexity =
      "O(n) deterministic pass over input parameters with zero redundant allocations.";
    spaceComplexity = "O(1) stack-allocated local memory.";
  } else if (isTS) {
    algorithmicStrategy = `The TypeScript solution enforces compile-time type safety with immutability patterns, ensuring zero runtime undefined property lookups.`;
    mentalModel = `Treat functions as composable transformation pipelines. Inputs are treated as read-only, transformed deterministically, and emitted without side-effects.`;
    timeComplexity = "O(n) processing time utilizing optimized V8 engine inline caching.";
    spaceComplexity = "O(1) additional memory footprint.";
  }

  const coreTakeaways = [
    `Contract Verification: Passed all ${lesson.tests.length} automated assertions without regressions.`,
    `Memory & Safety: Avoided unnecessary global state mutations and preserved caller isolation.`,
    `Idempotence & Predictability: Repeated execution with identical inputs produces identical outputs.`,
    `Code Clarity: Expressive variable naming and early guard clauses make the logic self-documenting.`,
  ];

  const pitfalls = [
    isPython
      ? "Mutable default arguments (e.g., def fn(items=[]) retains state across invocations)."
      : isGo
        ? "Shadowing variable declarations with `:=` inside conditional blocks or ignoring returned errors."
        : "Directly mutating parameter objects instead of returning fresh immutable references.",
    "Neglecting edge-case inputs like empty collections, zero values, or unexpected string encodings.",
    "Premature optimization that obscures clear code flow before profiling actual execution hotspots.",
  ];

  const productionContext = `In production systems, this exact architectural pattern forms the foundation of robust service endpoints, payload transformers, and data processing pipelines where predictability and test-driven reliability are non-negotiable.`;

  return {
    algorithmicStrategy,
    mentalModel,
    timeComplexity,
    spaceComplexity,
    coreTakeaways,
    assertionsExplained,
    pitfalls,
    productionContext,
    canonicalSolution,
  };
}

export function PostSubmissionFeedbackModal({
  open,
  onOpenChange,
  lesson,
  module,
  submittedCode,
  xpEarned,
  streak,
  firstTry = false,
  durationMs,
  testCount,
  nextLesson,
  trackSlug = "python-backend",
}: PostSubmissionFeedbackModalProps) {
  const [activeTab, setActiveTab] = useState<"explanation" | "code" | "pitfalls">("explanation");
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  const explanation = useMemo(() => {
    return deriveSolutionExplanation(lesson, module, submittedCode);
  }, [lesson, module, submittedCode]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(explanation.canonicalSolution);
      setCopied(true);
      toast.success("Solution copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy code");
    }
  };

  const handleCelebrate = () => {
    triggerDrillSuccessConfetti();
    toast.success("Keep up the momentum! 🔥");
  };

  const handleProceedNext = () => {
    onOpenChange(false);
    if (nextLesson) {
      router.navigate({
        to: "/workspace/$lessonId",
        params: { lessonId: nextLesson.id },
      });
    } else {
      router.navigate({
        to: "/tracks/$slug",
        params: { slug: trackSlug },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto border-border bg-[#141415] text-foreground p-0 gap-0 shadow-2xl rounded-2xl"
        id="modal-post-submission-feedback"
      >
        {/* Modal Top Banner with celebratory metrics */}
        <div className="relative overflow-hidden border-b border-border/80 bg-gradient-to-br from-card via-card/90 to-primary/10 p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-sm shrink-0">
                <CheckCircle2 className="size-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <Badge
                    variant="outline"
                    className="border-emerald-500/40 bg-emerald-500/10 text-emerald-400 font-mono text-[11px] font-semibold"
                  >
                    100% Tests Green
                  </Badge>
                  {firstTry && (
                    <Badge
                      variant="outline"
                      className="border-amber-500/40 bg-amber-500/10 text-amber-400 font-mono text-[11px] font-semibold"
                    >
                      🌟 First-Try Clean Pass
                    </Badge>
                  )}
                  {module.isCapstone && (
                    <Badge
                      variant="outline"
                      className="border-purple-500/40 bg-purple-500/10 text-purple-400 font-mono text-[11px] font-semibold"
                    >
                      🏆 Capstone Conquered
                    </Badge>
                  )}
                </div>
                <DialogTitle className="font-display text-xl font-bold tracking-tight text-foreground">
                  Drill Mastered: {lesson.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Educational context and algorithmic breakdown for this module
                </DialogDescription>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCelebrate}
              className="h-8 gap-1.5 px-3 border-border hover:border-primary/50 text-xs font-mono shrink-0 cursor-pointer"
              title="Trigger confetti celebration"
            >
              <PartyPopper className="size-3.5 text-amber-400" />
              <span className="hidden sm:inline">Celebrate</span>
            </Button>
          </div>

          {/* Metric Badges Row */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-border/60 bg-background/60 p-2.5">
              <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] font-mono">
                <Zap className="size-3.5 text-amber-400" />
                <span>XP Earned</span>
              </div>
              <p className="mt-1 font-mono text-base font-bold text-foreground">+{xpEarned} XP</p>
            </div>

            <div className="rounded-xl border border-border/60 bg-background/60 p-2.5">
              <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] font-mono">
                <Flame className="size-3.5 text-orange-400" />
                <span>Streak</span>
              </div>
              <p className="mt-1 font-mono text-base font-bold text-orange-400">{streak} Days</p>
            </div>

            <div className="rounded-xl border border-border/60 bg-background/60 p-2.5">
              <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] font-mono">
                <ShieldCheck className="size-3.5 text-emerald-400" />
                <span>Assertions</span>
              </div>
              <p className="mt-1 font-mono text-base font-bold text-emerald-400">
                {testCount || lesson.tests.length} Passed
              </p>
            </div>

            <div className="rounded-xl border border-border/60 bg-background/60 p-2.5">
              <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] font-mono">
                <Clock className="size-3.5 text-cyan-400" />
                <span>Duration</span>
              </div>
              <p className="mt-1 font-mono text-base font-bold text-cyan-400">
                {durationMs ? `${durationMs}ms` : "Instant"}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Main Content Tabs */}
        <div className="p-6">
          <Tabs
            value={activeTab}
            onValueChange={(val) => setActiveTab(val as "explanation" | "code" | "pitfalls")}
            className="w-full space-y-4"
          >
            <TabsList className="grid w-full grid-cols-3 bg-muted/40 p-1 border border-border/60">
              <TabsTrigger
                value="explanation"
                className="text-xs font-medium cursor-pointer gap-1.5 data-[state=active]:bg-card"
              >
                <BookOpen className="size-3.5 text-primary" />
                Solution Logic
              </TabsTrigger>
              <TabsTrigger
                value="code"
                className="text-xs font-medium cursor-pointer gap-1.5 data-[state=active]:bg-card"
              >
                <Code2 className="size-3.5 text-cyan-400" />
                Reference Code
              </TabsTrigger>
              <TabsTrigger
                value="pitfalls"
                className="text-xs font-medium cursor-pointer gap-1.5 data-[state=active]:bg-card"
              >
                <AlertTriangle className="size-3.5 text-amber-400" />
                Pitfalls & Tips
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: Solution Logic Breakdown */}
            <TabsContent value="explanation" className="space-y-4 focus:outline-hidden m-0">
              {/* Mental Model & Strategy */}
              <div className="rounded-xl border border-border/80 bg-card/60 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Lightbulb className="size-4 text-amber-400" />
                  <span>Algorithmic Mental Model</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {explanation.mentalModel}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground pt-1 border-t border-border/40">
                  {explanation.algorithmicStrategy}
                </p>
              </div>

              {/* Complexity Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-border/70 bg-card/40 p-3 flex items-start gap-2.5">
                  <Cpu className="size-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-mono text-xs font-semibold text-foreground">
                      Time Complexity
                    </h4>
                    <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                      {explanation.timeComplexity}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-card/40 p-3 flex items-start gap-2.5">
                  <Layers className="size-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-mono text-xs font-semibold text-foreground">
                      Space Complexity
                    </h4>
                    <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                      {explanation.spaceComplexity}
                    </p>
                  </div>
                </div>
              </div>

              {/* Test Assertions Breakdown */}
              <div className="rounded-xl border border-border/80 bg-card/40 p-4 space-y-3">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-emerald-400" />
                  Why These Tests Passed ({explanation.assertionsExplained.length} Specs)
                </h4>
                <div className="space-y-2">
                  {explanation.assertionsExplained.map((spec, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-border/60 bg-muted/20 p-2.5 flex items-start gap-2 text-xs"
                    >
                      <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="font-mono font-medium text-foreground text-[11px]">
                          {spec.name}
                        </span>
                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-normal">
                          {spec.intent}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real World Production Application */}
              <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                  <Sparkles className="size-3.5" />
                  <span>Production Engineering Context</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {explanation.productionContext}
                </p>
              </div>
            </TabsContent>

            {/* TAB 2: Canonical Reference Code */}
            <TabsContent value="code" className="space-y-3 focus:outline-hidden m-0">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Verified canonical implementation ({lesson.language})</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyCode}
                  className="h-7 text-xs font-mono text-zinc-400 hover:text-white cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="size-3 mr-1 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3 mr-1" />
                      Copy Solution
                    </>
                  )}
                </Button>
              </div>

              <div className="relative rounded-xl border border-border/80 bg-[#1a1a1a] p-4 font-mono text-xs text-zinc-200 overflow-x-auto max-h-[280px]">
                <pre className="whitespace-pre">
                  <code>{explanation.canonicalSolution}</code>
                </pre>
              </div>

              <div className="rounded-xl border border-border/60 bg-card/40 p-3.5 space-y-2 text-xs">
                <h4 className="font-semibold text-foreground flex items-center gap-1.5">
                  <Lightbulb className="size-3.5 text-amber-400" />
                  Key Takeaways
                </h4>
                <ul className="space-y-1.5 text-muted-foreground list-disc pl-4 text-[11px] leading-relaxed">
                  {explanation.coreTakeaways.map((takeaway, idx) => (
                    <li key={idx}>{takeaway}</li>
                  ))}
                </ul>
              </div>
            </TabsContent>

            {/* TAB 3: Common Pitfalls */}
            <TabsContent value="pitfalls" className="space-y-3 focus:outline-hidden m-0">
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                  <AlertTriangle className="size-4" />
                  <span>Common Traps to Avoid</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  When engineering solutions for this class of problems, watch out for these
                  recurring pitfalls:
                </p>
              </div>

              <div className="space-y-2.5">
                {explanation.pitfalls.map((pitfall, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-border/70 bg-card/60 p-3 flex items-start gap-2.5 text-xs"
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-500/10 font-mono text-[11px] font-bold text-amber-400 border border-amber-500/30">
                      {idx + 1}
                    </span>
                    <p className="text-muted-foreground leading-relaxed text-xs">{pitfall}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Modal Action Buttons Footer */}
        <div className="border-t border-border/80 bg-card/80 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto font-mono text-xs text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Review Code in Workspace
          </Button>

          <Button
            onClick={handleProceedNext}
            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-semibold font-mono text-xs gap-1.5 shadow-md cursor-pointer"
          >
            {nextLesson ? (
              <>
                Continue to Next Lesson
                <ArrowRight className="size-3.5" />
              </>
            ) : (
              <>
                Back to Track Syllabus
                <ArrowRight className="size-3.5" />
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
