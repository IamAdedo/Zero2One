import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Code2,
  Copy,
  EyeOff,
  HelpCircle,
  Lightbulb,
  Loader2,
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
} from "@/lib/confetti";
import { getLessons, type Lesson, type Module } from "@/data/curriculum";
import { KeyboardShortcutsModal } from "@/components/workspace/KeyboardShortcutsModal";
import { InteractiveCodeEditor } from "@/components/workspace/InteractiveCodeEditor";
import { CodeMirrorEditor } from "@/components/workspace/CodeMirrorEditor";
import { PostSubmissionFeedbackModal } from "@/components/workspace/PostSubmissionFeedbackModal";
import { DifficultyBadge, EstimatedReadingTimeBadge } from "@/components/drills";
import { useGlobalShortcuts } from "@/lib/shortcuts/GlobalShortcutsProvider";
import { toast } from "sonner";

export interface DrillInterfaceProps {
  lesson: Lesson;
  module: Module;
  trackSlug?: string;
  nextLesson?: Lesson | null;
  onSuccess?: (response: ExecutionResponse) => void;
}

export function DrillInterface({
  lesson,
  module,
  trackSlug = "python-backend",
  nextLesson,
  onSuccess,
}: DrillInterfaceProps) {
  const [code, setCode] = useState(lesson.starterCode);
  const [outcome, setOutcome] = useState<ExecutionResponse | null>(null);
  const [running, setRunning] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [showHints, setShowHints] = useState(false);
  const [activeConsoleTab, setActiveConsoleTab] = useState<"results" | "output">("results");
  const [editorEngine, setEditorEngine] = useState<"interactive" | "codemirror" | "monaco">(
    "codemirror",
  );
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [lastPassDetails, setLastPassDetails] = useState<{
    xpEarned: number;
    streak: number;
    firstTry: boolean;
    durationMs?: number;
    testCount?: number;
  }>({
    xpEarned: 50,
    streak: 1,
    firstTry: false,
  });

  const { profile, update } = useProfile();
  const { recordDrillAttempt, isDrillCompleted } = useUserProgress();
  const isAlreadyCompleted = isDrillCompleted(lesson.id) || Boolean(profile.completed[lesson.id]);
  const globalShortcuts = useGlobalShortcuts();

  // Register with Global Keyboard Shortcuts Provider
  useEffect(() => {
    if (!globalShortcuts) return;
    return globalShortcuts.registerDrillSubmitHandler(() => {
      if (!running) {
        handleRun();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalShortcuts, running, code, lesson.id]);

  // Listen for custom window event "zero2one:submit-drill"
  useEffect(() => {
    const handleCustomSubmit = () => {
      if (!running) {
        handleRun();
      }
    };
    window.addEventListener("zero2one:submit-drill", handleCustomSubmit);
    return () => window.removeEventListener("zero2one:submit-drill", handleCustomSubmit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, code, lesson.id]);

  // Keyboard shortcut: Cmd/Ctrl + Enter runs the test suite; Cmd/Ctrl + ` or J toggles terminal view
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (!running) {
          handleRun();
        }
        return;
      }

      if (
        ((e.metaKey || e.ctrlKey) &&
          (e.key === "`" || e.key === "~" || e.key === "j" || e.key === "J")) ||
        (e.altKey && (e.key === "`" || e.key === "~"))
      ) {
        e.preventDefault();
        setActiveConsoleTab((prev) => (prev === "results" ? "output" : "results"));
        toast.info("Toggled Terminal Console View", { duration: 1500 });
        return;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, running]);

  // Listen for terminal view toggle shortcut from GlobalShortcutsProvider
  useEffect(() => {
    const handleToggle = () => {
      setActiveConsoleTab((prev) => (prev === "results" ? "output" : "results"));
      toast.info("Toggled Terminal Console View", { duration: 1500 });
    };

    if (globalShortcuts) {
      return globalShortcuts.registerToggleTerminalHandler(handleToggle);
    }

    window.addEventListener("zero2one:toggle-terminal-view", handleToggle);
    return () => window.removeEventListener("zero2one:toggle-terminal-view", handleToggle);
  }, [globalShortcuts]);

  async function handleRun() {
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

      // Record in user progress state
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

        setLastPassDetails({
          xpEarned: passResult.xpGained,
          streak: passResult.next.currentStreak,
          firstTry,
          durationMs: result.durationMs,
          testCount: result.total || lesson.tests.length,
        });

        // Automatically open post-submission feedback modal with educational solution breakdown
        setTimeout(() => {
          setShowFeedbackModal(true);
        }, 400);

        // Fire celebratory particle confetti and toast informing users of coding drill completion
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

        // Check if the entire module is now completed!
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

        if (onSuccess) {
          onSuccess(result);
        }
      } else {
        toast.error("Drill test suite failed", {
          description: "Check the assertion failures in the console below and try again.",
        });
      }
    } catch (err: unknown) {
      setRunning(false);
      const errorMessage =
        err instanceof Error ? err.message : "An unexpected error occurred during execution.";
      toast.error("Execution error", {
        description: errorMessage,
      });
    }
  }

  function handleReset() {
    if (window.confirm("Reset editor to original starter code? Your changes will be replaced.")) {
      setCode(lesson.starterCode);
      setOutcome(null);
      toast.info("Editor reset to starter code");
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(code);
    toast.success("Code copied to clipboard");
  }

  const passedCount = outcome?.tests?.filter((t) => t.passed).length ?? 0;
  const totalTests = outcome?.tests?.length ?? lesson.tests.length;
  const isGreen = outcome?.success ?? false;

  // Derive file extension for the tab
  const fileExt =
    lesson.language === "python"
      ? "py"
      : lesson.language === "typescript"
        ? "ts"
        : lesson.language === "go"
          ? "go"
          : "js";

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-background">
      <ResizablePanelGroup orientation="horizontal" className="h-full w-full flex-1">
        {/* LEFT PANEL: Problem Description & Test Suite Specs */}
        <ResizablePanel defaultSize="42%" minSize="28%" maxSize="60%">
          <div className="flex h-full flex-col overflow-hidden border-r border-border bg-card/40">
            {/* Panel Header */}
            <div className="flex items-center justify-between border-b border-border bg-card/80 px-5 py-3 flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant="outline"
                  className="font-mono text-xs font-semibold uppercase tracking-wider text-primary"
                >
                  Drill {lesson.order}
                </Badge>
                <DifficultyBadge lesson={lesson} module={module} showScore={true} />
                <span className="font-mono text-xs text-muted-foreground hidden sm:inline">
                  {module.title}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <EstimatedReadingTimeBadge content={lesson.contentMd} />
                <span className="flex items-center gap-1 font-mono text-xs text-amber-400">
                  <Zap className="size-3.5" />
                  +50 XP
                </span>
                {isAlreadyCompleted && (
                  <Badge
                    variant="secondary"
                    className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono text-[10px]"
                  >
                    <CheckCircle2 className="mr-1 size-3" />
                    Passed
                  </Badge>
                )}
              </div>
            </div>

            {/* Scrollable Problem Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                  {lesson.title}
                </h1>
                <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono">
                  <EstimatedReadingTimeBadge content={lesson.contentMd} detailed={true} />
                  <span>·</span>
                  <span>{runnerLabel(lesson.runner)} runtime</span>
                  <span>·</span>
                  <span>{lesson.tests.length} graded test assertions</span>
                </div>
              </div>

              {/* Status Banner */}
              {isGreen ? (
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-emerald-400">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <CheckCircle2 className="size-5 shrink-0" />
                    <span>All {totalTests} tests passing! Great job.</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowFeedbackModal(true)}
                      className="border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 text-xs font-mono cursor-pointer"
                    >
                      <BookOpen className="size-3.5 mr-1" />
                      Solution Logic
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={triggerDrillSuccessConfetti}
                      className="border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20 text-xs font-mono cursor-pointer"
                      title="Trigger confetti celebration"
                    >
                      <Sparkles className="size-3.5 mr-1" />
                      Celebrate
                    </Button>
                  </div>
                </div>
              ) : outcome && !isGreen ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3.5 text-sm font-medium text-destructive">
                  <AlertCircle className="size-5 shrink-0" />
                  <span>
                    {totalTests - passedCount} of {totalTests} test(s) failed. Check details in the
                    console.
                  </span>
                </div>
              ) : null}

              {/* Markdown Problem Statement */}
              <div className="mt-5 text-sm leading-relaxed text-muted-foreground">
                <Markdown source={lesson.contentMd} />
              </div>

              {/* Visible & Hidden Test Cases */}
              <div className="mt-8 border-t border-border/80 pt-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Graded Test Suite ({lesson.tests.length} assertions)
                  </h3>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {runnerLabel(lesson.runner)}
                  </span>
                </div>

                <div className="space-y-2">
                  {lesson.tests.map((t, idx) => (
                    <div
                      key={idx}
                      className="group flex items-center justify-between rounded-lg border border-border/70 bg-card/60 px-3.5 py-2.5 transition hover:border-primary/40"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isGreen ? (
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-400" />
                        ) : outcome && outcome.tests?.[idx] && !outcome.tests[idx].passed ? (
                          <XCircle className="size-4 shrink-0 text-destructive" />
                        ) : (
                          <div className="size-2 rounded-full bg-muted-foreground/50" />
                        )}
                        <span className="truncate font-mono text-xs text-foreground font-medium">
                          {t.name}
                        </span>
                      </div>

                      {t.hidden ? (
                        <span className="flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                          <EyeOff className="size-3" />
                          Hidden Spec
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-muted-foreground opacity-70 group-hover:opacity-100">
                          Visible
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Hints Accordion */}
              <div className="mt-6 rounded-lg border border-border/60 bg-muted/20 p-4">
                <button
                  onClick={() => setShowHints(!showHints)}
                  className="flex w-full items-center justify-between text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <span className="flex items-center gap-1.5">
                    <Lightbulb className="size-3.5 text-amber-400" />
                    Need a hint?
                  </span>
                  <span className="text-[11px] text-primary">
                    {showHints ? "Hide hints" : "Show hints"}
                  </span>
                </button>
                {showHints && (
                  <div className="mt-3 text-xs leading-relaxed text-muted-foreground border-t border-border/60 pt-3">
                    <p>
                      Inspect the required function signature and return type carefully. Remember to
                      handle edge cases such as empty inputs or zero values as required by the
                      specifications.
                    </p>
                  </div>
                )}
              </div>

              {/* Next Navigation CTA if Green */}
              {isGreen && nextLesson && (
                <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-4 text-center">
                  <p className="text-xs text-muted-foreground">Ready for the next challenge?</p>
                  <Button asChild className="mt-3 w-full" size="sm">
                    <Link
                      to="/workspace/$lessonId"
                      params={{ lessonId: nextLesson.id }}
                      search={{ phase: "lesson" }}
                    >
                      Next Lesson: {nextLesson.title}
                      <ChevronRight className="size-4 ml-1" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* RIGHT PANEL: In-Browser Editor & Output Console */}
        <ResizablePanel defaultSize="58%" minSize="35%">
          <ResizablePanelGroup orientation="vertical" className="h-full w-full">
            {/* Top Sub-Panel: Monaco Code Editor */}
            <ResizablePanel defaultSize="68%" minSize="40%">
              <div className="flex h-full flex-col overflow-hidden bg-[#1e1e1e]">
                {/* Editor Header Bar */}
                <div className="flex items-center justify-between border-b border-border/40 bg-[#181818] px-4 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded bg-[#252526] px-3 py-1 font-mono text-xs text-zinc-300 border border-zinc-700/50">
                      <Code2 className="size-3.5 text-primary" />
                      solution.{fileExt}
                    </div>
                    <span className="font-mono text-[11px] text-zinc-400 hidden sm:inline">
                      {lesson.language}
                    </span>

                    {/* Editor Engine Toggle */}
                    <div className="ml-2 hidden sm:flex items-center rounded-md bg-zinc-900/80 p-0.5 border border-zinc-800 text-[11px] font-mono">
                      <button
                        onClick={() => setEditorEngine("codemirror")}
                        className={`px-2 py-0.5 rounded transition cursor-pointer ${
                          editorEngine === "codemirror"
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                        title="CodeMirror 6 editor with syntax highlighting"
                      >
                        CodeMirror
                      </button>
                      <button
                        onClick={() => setEditorEngine("interactive")}
                        className={`px-2 py-0.5 rounded transition cursor-pointer ${
                          editorEngine === "interactive"
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                        title="In-browser interactive editor with syntax highlighting"
                      >
                        Interactive
                      </button>
                      <button
                        onClick={() => setEditorEngine("monaco")}
                        className={`px-2 py-0.5 rounded transition cursor-pointer ${
                          editorEngine === "monaco"
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                        title="Monaco IDE"
                      >
                        Monaco
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <KeyboardShortcutsModal triggerButton={true} />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopy}
                      className="h-7 text-xs text-zinc-400 hover:text-white"
                      title="Copy code to clipboard"
                    >
                      <Copy className="size-3 mr-1" />
                      Copy
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleReset}
                      className="h-7 text-xs text-zinc-400 hover:text-white"
                      title="Reset code"
                    >
                      <RotateCcw className="size-3 mr-1" />
                      Reset
                    </Button>
                    <Button
                      onClick={handleRun}
                      disabled={running}
                      size="sm"
                      className="h-7 px-3 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold cursor-pointer"
                    >
                      {running ? (
                        <>
                          <Loader2 className="size-3 mr-1.5 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        <>
                          <Play className="size-3 mr-1.5 fill-current" />
                          Run Tests (Ctrl+Enter)
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Code Editor Canvas: CodeMirror, Interactive Syntax Editor, or Monaco */}
                <div className="flex-1 overflow-hidden">
                  {editorEngine === "codemirror" ? (
                    <CodeMirrorEditor
                      value={code}
                      onChange={(val) => setCode(val)}
                      language={
                        lesson.language === "python"
                          ? "python"
                          : lesson.language === "typescript"
                            ? "typescript"
                            : "javascript"
                      }
                      height="100%"
                      onRun={handleRun}
                      className="h-full border-0 rounded-none shadow-none"
                    />
                  ) : editorEngine === "interactive" ? (
                    <InteractiveCodeEditor
                      value={code}
                      onChange={(val) => setCode(val)}
                      language={lesson.language}
                      onSubmit={handleRun}
                      onReset={handleReset}
                      isSubmitting={running}
                      fileName={`solution.${fileExt}`}
                      className="h-full border-0 rounded-none shadow-none"
                      minHeight="100%"
                      maxHeight="100%"
                      id="drill-interactive-editor"
                    />
                  ) : (
                    <Editor
                      height="100%"
                      theme="vs-dark"
                      language={
                        lesson.language === "python"
                          ? "python"
                          : lesson.language === "go"
                            ? "go"
                            : "typescript"
                      }
                      value={code}
                      onChange={(val) => setCode(val || "")}
                      options={{
                        fontSize: 13,
                        lineNumbers: "on",
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        tabSize: 2,
                        fontFamily: "var(--font-mono, Menlo, monospace)",
                        smoothScrolling: true,
                        automaticLayout: true,
                        padding: { top: 12, bottom: 12 },
                      }}
                    />
                  )}
                </div>
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Bottom Sub-Panel: Test Runner Console */}
            <ResizablePanel defaultSize="32%" minSize="20%">
              <div className="flex h-full flex-col overflow-hidden border-t border-border bg-[#141414]">
                {/* Console Navigation Tabs */}
                <div className="flex items-center justify-between border-b border-border/40 bg-[#1a1a1a] px-4 py-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveConsoleTab("results")}
                      className={`flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-xs transition ${
                        activeConsoleTab === "results"
                          ? "bg-zinc-800 text-foreground font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Award className="size-3.5" />
                      Test Results
                      {outcome && (
                        <span
                          className={`ml-1 rounded px-1.5 py-0.2 text-[10px] ${
                            isGreen
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-destructive/20 text-destructive"
                          }`}
                        >
                          {passedCount}/{totalTests}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => setActiveConsoleTab("output")}
                      className={`flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-xs transition ${
                        activeConsoleTab === "output"
                          ? "bg-zinc-800 text-foreground font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Terminal className="size-3.5" />
                      Output Log
                    </button>
                  </div>

                  <div className="font-mono text-[11px] text-zinc-500">Attempts: {attempts}</div>
                </div>

                {/* Console Body */}
                <div className="flex-1 overflow-y-auto p-4 font-mono text-xs">
                  {running ? (
                    <div className="flex h-full items-center justify-center gap-2 text-zinc-400">
                      <Loader2 className="size-4 animate-spin text-primary" />
                      <span>Executing assertions in in-browser runtime...</span>
                    </div>
                  ) : !outcome ? (
                    <div className="flex h-full flex-col items-center justify-center text-center text-zinc-500">
                      <Terminal className="size-6 mb-2 opacity-50" />
                      <p>Run your test suite to inspect pass/fail assertion output.</p>
                      <p className="text-[11px] text-zinc-600 mt-1">
                        Press ⌘+Enter or click Run Tests
                      </p>
                    </div>
                  ) : activeConsoleTab === "results" ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                        <div className="flex items-center gap-2">
                          {isGreen ? (
                            <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                              <CheckCircle2 className="size-4" />
                              PASS: All tests passed successfully
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 font-semibold text-destructive">
                              <XCircle className="size-4" />
                              FAIL: {totalTests - passedCount} assertion(s) failed
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-zinc-500">
                          Time: {outcome.durationMs ? `${outcome.durationMs}ms` : "< 1s"}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {outcome.tests?.map((t, idx) => (
                          <div
                            key={idx}
                            className={`rounded border p-2.5 ${
                              t.passed
                                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-300"
                                : "border-destructive/30 bg-destructive/5 text-destructive"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1.5 font-semibold">
                                {t.passed ? (
                                  <CheckCircle2 className="size-3.5" />
                                ) : (
                                  <XCircle className="size-3.5" />
                                )}
                                {t.name}
                              </span>
                              <span className="text-[10px] opacity-75">
                                {t.passed ? "PASSED" : "FAILED"}
                              </span>
                            </div>
                            {t.error && (
                              <pre className="mt-1.5 whitespace-pre-wrap rounded bg-black/40 p-2 text-[11px] text-red-300">
                                {t.error}
                              </pre>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {outcome.stdout && (
                        <div>
                          <p className="text-zinc-500 text-[10px] uppercase tracking-wider mb-1">
                            Standard Output (stdout):
                          </p>
                          <pre className="whitespace-pre-wrap rounded bg-black/50 p-2.5 text-zinc-300 leading-relaxed">
                            {outcome.stdout}
                          </pre>
                        </div>
                      )}
                      {outcome.stderr && (
                        <div>
                          <p className="text-red-400 text-[10px] uppercase tracking-wider mb-1">
                            Standard Error (stderr):
                          </p>
                          <pre className="whitespace-pre-wrap rounded bg-red-950/30 p-2.5 text-red-300 leading-relaxed">
                            {outcome.stderr}
                          </pre>
                        </div>
                      )}
                      {!outcome.stdout && !outcome.stderr && (
                        <p className="text-zinc-500 italic">
                          No standard output logged during this run.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>

      {/* Post-Submission Feedback Modal */}
      <PostSubmissionFeedbackModal
        open={showFeedbackModal}
        onOpenChange={setShowFeedbackModal}
        lesson={lesson}
        module={module}
        submittedCode={code}
        xpEarned={lastPassDetails.xpEarned}
        streak={lastPassDetails.streak}
        firstTry={lastPassDetails.firstTry}
        durationMs={lastPassDetails.durationMs}
        testCount={lastPassDetails.testCount}
        nextLesson={nextLesson}
        trackSlug={trackSlug}
      />
    </div>
  );
}
