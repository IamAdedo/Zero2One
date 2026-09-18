import { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Code2,
  Copy,
  Flame,
  Lightbulb,
  Loader2,
  LockKeyhole,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Markdown } from "@/components/Markdown";
import { runExecution, type ExecutionResponse } from "@/lib/runner";
import { runnerLabel } from "@/lib/runners";
import { awardPass, useProfile } from "@/lib/progress";
import { useUserProgress } from "@/hooks/useUserProgress";
import {
  triggerDrillSuccessConfetti,
  notifyDrillSuccess,
  notifyCodingDrillPassed,
  notifyMilestoneUnlocked,
  notifyModuleCompletion,
  notifyLessonPhaseComplete,
} from "@/lib/confetti";
import { getLessons, type Lesson, type Module } from "@/data/curriculum";
import { getLessonGuide } from "@/data/lesson-guides";
import { toast } from "sonner";

interface SplitLessonWorkspaceProps {
  lesson: Lesson;
  module: Module;
  trackSlug: string;
  nextLesson?: Lesson | null;
  onDrillPassed?: () => void;
}

export function SplitLessonWorkspace({
  lesson,
  module,
  trackSlug,
  nextLesson,
  onDrillPassed,
}: SplitLessonWorkspaceProps) {
  const guide = getLessonGuide(lesson);
  const [code, setCode] = useState(lesson.starterCode);
  const [outcome, setOutcome] = useState<ExecutionResponse | null>(null);
  const [running, setRunning] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const [activeConsoleTab, setActiveConsoleTab] = useState<"results" | "output">("results");

  const { profile, update } = useProfile();
  const { recordDrillAttempt, isDrillCompleted } = useUserProgress();
  const isAlreadyCompleted = isDrillCompleted(lesson.id) || Boolean(profile.completed[lesson.id]);
  const checkpointPassed = answer === guide.checkpoint.answer;

  const runRef = useRef<() => void>(() => {});

  // Keyboard shortcut: Cmd/Ctrl + Enter runs test suite
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        runRef.current();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Handle checkpoint answer selection with toast feedback
  const handleSelectAnswer = (index: number) => {
    setAnswer(index);
    if (index === guide.checkpoint.answer) {
      notifyLessonPhaseComplete({
        lessonTitle: lesson.title,
        order: lesson.order,
        unlockedDrill: true,
      });
    } else {
      toast.error("Incorrect answer", {
        description: "Review the conceptual walkthrough on the left and try again.",
      });
    }
  };

  // Run Test Suite
  async function handleRunTestSuite() {
    if (running) return;
    setRunning(true);
    try {
      const result = await runExecution({
        language: lesson.language as "javascript" | "python" | "typescript" | "go",
        code,
        testSuiteJson: {
          tests: lesson.tests.map((t) => ({
            name: t.name,
            code: t.assert,
            hidden: t.hidden,
          })),
        },
      });

      setOutcome(result);
      const currentAttempts = attempts + 1;
      setAttempts(currentAttempts);
      setRunning(false);

      // Record progress
      recordDrillAttempt(lesson.id, result.success, {
        code,
        score: result.success
          ? 100
          : Math.round(((result.passed || 0) / (result.total || 1)) * 100),
        isCapstone: Boolean(module.isCapstone),
      });

      if (result.success) {
        const firstTry = currentAttempts === 1 && !isAlreadyCompleted;
        const passResult = awardPass(profile, {
          lessonId: lesson.id,
          firstTry,
          isCapstone: Boolean(module.isCapstone),
        });
        update(passResult.next);

        // Feedback toast in emerald design system color informing users of coding drill completion
        notifyCodingDrillPassed({
          drillTitle: lesson.title,
          xpEarned: passResult.xpGained,
          streak: passResult.next.currentStreak,
          firstTry,
          isCapstone: Boolean(module.isCapstone),
          testCount: result.total || lesson.tests.length,
          durationMs: result.durationMs,
        });

        // Trigger toast notifications for any newly unlocked milestones
        if (passResult.newlyUnlockedMilestones && passResult.newlyUnlockedMilestones.length > 0) {
          passResult.newlyUnlockedMilestones.forEach((milestone, idx) => {
            setTimeout(
              () => {
                notifyMilestoneUnlocked(milestone);
              },
              800 + idx * 600,
            );
          });
        }

        // Module completion check
        const moduleLessons = getLessons(module.id);
        const wasModuleCompletedBefore =
          moduleLessons.length > 0 && moduleLessons.every((l) => profile.completed[l.id]);
        const isModuleCompletedNow =
          moduleLessons.length > 0 &&
          moduleLessons.every((l) => l.id === lesson.id || passResult.next.completed[l.id]);

        if (!wasModuleCompletedBefore && isModuleCompletedNow) {
          setTimeout(() => {
            notifyModuleCompletion({
              moduleTitle: module.title,
              xpReward: module.isCapstone ? 250 : 100,
              isCapstone: Boolean(module.isCapstone),
            });
          }, 600);
        }

        if (onDrillPassed) {
          onDrillPassed();
        }
      } else {
        // Feedback toast in rose/destructive design system color
        const failedCount = (result.total || lesson.tests.length) - (result.passed || 0);
        toast.error(`Test Suite Failed (${failedCount} assertions failed)`, {
          description: "Inspect the failed assertions in the test console and refine your code.",
        });
      }
    } catch (err: unknown) {
      setRunning(false);
      const errorMessage =
        err instanceof Error ? err.message : "Execution failed due to a syntax or runtime error.";
      toast.error("Execution Error", {
        description: errorMessage,
      });
    }
  }

  runRef.current = handleRunTestSuite;

  function handleReset() {
    if (window.confirm("Reset editor to original starter code?")) {
      setCode(lesson.starterCode);
      setOutcome(null);
      toast.info("Editor reset to starter code");
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(code);
    toast.success("Code copied to clipboard");
  }

  // Derive file extension
  const fileExt =
    lesson.language === "python"
      ? "py"
      : lesson.language === "typescript"
        ? "ts"
        : lesson.language === "go"
          ? "go"
          : "js";

  const passedCount = outcome?.tests?.filter((t) => t.passed).length ?? 0;
  const totalTests = outcome?.tests?.length ?? lesson.tests.length;
  const isGreen = outcome?.success ?? false;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-background">
      <ResizablePanelGroup orientation="horizontal" className="h-full w-full flex-1">
        {/* LEFT PANEL: Markdown-based lesson content */}
        <ResizablePanel defaultSize="46%" minSize="30%" maxSize="65%">
          <div className="flex h-full flex-col overflow-hidden border-r-2 border-border bg-card/40">
            {/* Panel Header */}
            <div className="flex items-center justify-between border-b border-border bg-card/80 px-5 py-3">
              <div className="flex items-center gap-2">
                <BookOpen className="size-4 text-primary" />
                <span className="font-mono text-xs font-semibold tracking-tight text-foreground uppercase">
                  Lesson Theory & Concepts
                </span>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">
                {guide.duration}
              </Badge>
            </div>

            {/* Scrollable Markdown Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Header Title */}
              <div>
                <Badge variant="secondary" className="font-mono text-[10px] uppercase mb-2">
                  Lesson #{lesson.order}
                </Badge>
                <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {lesson.title}
                </h1>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {guide.whyItMatters}
                </p>
              </div>

              {/* Step-by-Step Concepts */}
              <div className="space-y-3 pt-2">
                <h3 className="font-display text-sm font-semibold tracking-tight text-foreground">
                  Core Engineering Principles
                </h3>
                <div className="space-y-2.5">
                  {guide.explain.map((point, stepIdx) => (
                    <article
                      key={stepIdx}
                      className="rounded-lg border border-border bg-card/70 p-3.5 transition hover:border-primary/40 shadow-xs"
                    >
                      <p className="font-mono text-[10px] text-primary font-bold">
                        STEP {stepIdx + 1}
                      </p>
                      <p className="mt-1 text-xs text-foreground leading-relaxed">{point}</p>
                    </article>
                  ))}
                </div>
              </div>

              {/* Theory Markdown Description */}
              {lesson.description && (
                <div className="rounded-lg border border-border bg-card/30 p-4">
                  <h3 className="font-mono text-xs font-semibold text-primary uppercase mb-2">
                    Architectural Deep-Dive
                  </h3>
                  <Markdown source={lesson.description} />
                </div>
              )}

              {/* Interactive Walkthrough Accordion */}
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
                    <Lightbulb className="size-3.5 text-primary" />
                    Conceptual Walkthrough
                  </div>
                  <button
                    onClick={() => setShowWalkthrough((prev) => !prev)}
                    className="font-mono text-[10px] text-primary hover:underline cursor-pointer"
                  >
                    {showWalkthrough ? "Hide Steps" : "Show Steps"}
                  </button>
                </div>
                {showWalkthrough && (
                  <ol className="list-decimal space-y-2 pl-4 pt-2 text-xs leading-relaxed text-muted-foreground font-mono">
                    {guide.walkthrough.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                )}
              </div>

              {/* Checkpoint Knowledge Check */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <CircleHelp className="size-4 text-primary" />
                  <h3 className="font-mono text-xs font-semibold uppercase text-foreground">
                    Knowledge Check
                  </h3>
                </div>
                <p className="text-xs text-foreground leading-relaxed">
                  {guide.checkpoint.question}
                </p>

                <div className="space-y-2 pt-1">
                  {guide.checkpoint.options.map((opt, optIdx) => {
                    const isSelected = answer === optIdx;
                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectAnswer(optIdx)}
                        className={`w-full flex items-center justify-start text-left p-2.5 rounded-lg border text-xs font-mono transition cursor-pointer ${
                          isSelected
                            ? checkpointPassed
                              ? "bg-emerald-600/15 border-emerald-500 text-emerald-400 font-semibold"
                              : "bg-destructive/15 border-destructive text-destructive font-semibold"
                            : "border-border bg-card/50 hover:bg-muted text-foreground"
                        }`}
                      >
                        <span className="mr-2 font-bold opacity-70">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                        {isSelected && checkpointPassed && (
                          <Check className="size-3.5 ml-auto text-emerald-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle className="bg-border hover:bg-primary transition w-1.5" />

        {/* RIGHT PANEL: Code drill prompt & Monaco in-browser test runner */}
        <ResizablePanel defaultSize="54%" minSize="35%">
          <div className="flex h-full flex-col overflow-hidden bg-background">
            {/* Right Panel Header: File tab & test controls */}
            <div className="flex items-center justify-between border-b border-border bg-card/90 px-4 py-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 font-mono text-xs font-semibold text-foreground">
                  <Code2 className="size-3.5 text-primary" />
                  <span>solution.{fileExt}</span>
                </div>
                <Badge variant="outline" className="font-mono text-[10px] uppercase">
                  {runnerLabel(lesson.runner)}
                </Badge>
              </div>

              {/* Actions: Run, Reset, Copy */}
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleReset}
                  className="h-7 px-2 text-[11px] font-mono text-muted-foreground hover:text-foreground"
                  title="Reset to starter code"
                >
                  <RotateCcw className="size-3" />
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCopy}
                  className="h-7 px-2 text-[11px] font-mono text-muted-foreground hover:text-foreground"
                  title="Copy code"
                >
                  <Copy className="size-3" />
                </Button>

                <Button
                  size="sm"
                  onClick={handleRunTestSuite}
                  disabled={running}
                  className={`h-7 px-3 text-xs font-mono font-bold transition shadow-xs ${
                    isGreen
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                      : "bg-primary hover:bg-primary/90 text-primary-foreground"
                  }`}
                  title="Run Test Suite (Cmd+Enter)"
                >
                  {running ? (
                    <>
                      <Loader2 className="size-3 mr-1 animate-spin" />
                      Running...
                    </>
                  ) : (
                    <>
                      <Play className="size-3 mr-1 fill-current" />
                      Run Tests
                      <span className="ml-1 opacity-70 text-[10px] hidden sm:inline">⌘⏎</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Drill Prompt Banner: High-contrast Zero2One theme */}
            <div className="border-b border-border bg-card/60 p-4">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-primary font-bold">
                    DRILL PROMPT
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Pass {lesson.tests.length} unit test specifications
                  </span>
                </div>

                {isGreen && (
                  <span className="flex items-center gap-1 font-mono text-[10px] font-bold text-emerald-400">
                    <CheckCircle2 className="size-3" /> PASSED
                  </span>
                )}
              </div>

              <p className="text-xs text-foreground leading-relaxed font-mono">{lesson.prompt}</p>
            </div>

            {/* Monaco Code Editor */}
            <div className="relative flex-1 min-h-[160px] overflow-hidden">
              <Editor
                height="100%"
                language={
                  lesson.language === "python"
                    ? "python"
                    : lesson.language === "typescript"
                      ? "typescript"
                      : lesson.language === "go"
                        ? "go"
                        : "javascript"
                }
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val || "")}
                options={{
                  fontSize: 13,
                  fontFamily: "JetBrains Mono, monospace",
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  lineNumbers: "on",
                  roundedSelection: false,
                  tabSize: 2,
                  automaticLayout: true,
                  padding: { top: 12, bottom: 12 },
                  renderLineHighlight: "all",
                  cursorBlinking: "smooth",
                }}
              />
            </div>

            {/* Bottom Test Runner & Console Panel */}
            <div className="border-t-2 border-border bg-card flex flex-col max-h-52 overflow-hidden">
              {/* Console Tabs & Outcome Summary */}
              <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-1.5 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveConsoleTab("results")}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono transition cursor-pointer ${
                      activeConsoleTab === "results"
                        ? "bg-primary/20 text-primary font-bold border border-primary/40"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Terminal className="size-3" />
                    Test Suite
                    {outcome && (
                      <span className="ml-1 text-[10px]">
                        ({passedCount}/{totalTests})
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setActiveConsoleTab("output")}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono transition cursor-pointer ${
                      activeConsoleTab === "output"
                        ? "bg-primary/20 text-primary font-bold border border-primary/40"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Logs
                  </button>
                </div>

                {outcome && (
                  <div className="flex items-center gap-2 text-[10px] font-mono">
                    <span className="text-muted-foreground">{outcome.durationMs}ms</span>
                    {outcome.success ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="size-3" /> ALL TESTS PASSED
                      </span>
                    ) : (
                      <span className="text-destructive font-bold flex items-center gap-1">
                        <XCircle className="size-3" /> {totalTests - passedCount} FAILED
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Console Body */}
              <div className="p-3 overflow-y-auto font-mono text-xs space-y-1.5 max-h-40 bg-background/90">
                {activeConsoleTab === "results" ? (
                  !outcome ? (
                    <p className="text-muted-foreground text-[11px]">
                      Press{" "}
                      <kbd className="bg-muted px-1 rounded border border-border">Run Tests</kbd>{" "}
                      (or ⌘+Enter) to evaluate your solution against the specification suite.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {outcome.tests?.map((t, i) => (
                        <div
                          key={i}
                          className={`flex items-start justify-between p-1.5 rounded border text-[11px] ${
                            t.passed
                              ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-300"
                              : "border-destructive/40 bg-destructive/10 text-destructive"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            {t.passed ? (
                              <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="size-3.5 text-destructive shrink-0" />
                            )}
                            <span className="font-semibold truncate">{t.name}</span>
                          </div>
                          {t.hidden && (
                            <Badge variant="outline" className="text-[9px] px-1 py-0 shrink-0">
                              HIDDEN SPEC
                            </Badge>
                          )}
                        </div>
                      ))}

                      {outcome.error && (
                        <div className="mt-2 rounded border border-destructive/50 bg-destructive/15 p-2 text-destructive text-[11px]">
                          <p className="font-bold">Execution Error:</p>
                          <pre className="mt-1 whitespace-pre-wrap font-mono">{outcome.error}</pre>
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  <div>
                    {outcome?.logs && outcome.logs.length > 0 ? (
                      outcome.logs.map((log, i) => (
                        <div key={i} className="text-foreground/90 leading-tight">
                          <span className="text-primary mr-1.5">›</span>
                          {log}
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-[11px]">
                        No console output generated.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
