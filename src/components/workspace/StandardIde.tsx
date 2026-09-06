import { useState } from "react";
import Editor from "@monaco-editor/react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  EyeOff,
  FastForward,
  Loader2,
  LockKeyhole,
  Play,
  XCircle,
} from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Markdown } from "@/components/Markdown";
import { LessonTutorial } from "@/components/workspace/LessonTutorial";
import { runExecution, type ExecutionResponse, type TestResult } from "@/lib/runner";
import { runnerLabel } from "@/lib/runners";
import { awardPass, useProfile } from "@/lib/progress";
import { getCourseByModuleId } from "@/data/courses";
import { getLessons, modules, type Lesson, type Module } from "@/data/curriculum";
import { getLessonGuide } from "@/data/lesson-guides";
import { toast } from "sonner";
import { MilestoneCelebrationModal } from "@/components/milestones";
import type { MilestoneBadge } from "@/lib/milestones";

export type ModulePhase = "LESSON" | "DRILL";

export function StandardIde({
  lesson,
  module,
  trackSlug,
  initialPhase = "LESSON",
}: {
  lesson: Lesson;
  module: Module;
  trackSlug: string;
  initialPhase?: ModulePhase;
}) {
  const [phase, setPhase] = useState<ModulePhase>(initialPhase);
  const [code, setCode] = useState(lesson.starterCode);
  const [outcome, setOutcome] = useState<ExecutionResponse | null>(null);
  const [running, setRunning] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [checkpointAnswer, setCheckpointAnswer] = useState<number | null>(null);
  const [lessonUnlocked, setLessonUnlocked] = useState(false);
  const [unlockedMilestones, setUnlockedMilestones] = useState<MilestoneBadge[]>([]);
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);
  const { profile, update } = useProfile();
  const guide = getLessonGuide(lesson);

  async function handleRun() {
    setRunning(true);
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
    const attempt = attempts + 1;
    setAttempts(attempt);
    setRunning(false);

    if (result.success) {
      const { next, xpGained, newlyUnlockedMilestones } = awardPass(profile, {
        lessonId: lesson.id,
        firstTry: attempt === 1,
        isCapstone: !!module.isCapstone,
      });
      update(next);

      if (newlyUnlockedMilestones && newlyUnlockedMilestones.length > 0) {
        setUnlockedMilestones(newlyUnlockedMilestones);
        setIsCelebrationOpen(true);
        toast.success(`🎉 Milestone Unlocked: ${newlyUnlockedMilestones[0].title}!`, {
          description: `+${newlyUnlockedMilestones.reduce((s, m) => s + m.xpReward, 0)} Bonus XP earned!`,
        });
      } else {
        toast.success(`Suite green — +${xpGained} XP`, {
          description: `Streak ${next.currentStreak} day${next.currentStreak === 1 ? "" : "s"}`,
        });
      }
    }
  }

  const isLesson = phase === "LESSON";
  const checkpointPassed = checkpointAnswer === guide.checkpoint.answer;
  const moduleLessons = getLessons(module.id);
  const lessonIndex = moduleLessons.findIndex((item) => item.id === lesson.id);
  const nextLesson = moduleLessons[lessonIndex + 1];
  const drillCompleted = !!profile.completed[lesson.id];

  const course = getCourseByModuleId(module.id);
  const courseModules = course
    ? course.moduleIds
        .map((id) => modules.find((m) => m.id === id))
        .filter((m): m is Module => m !== undefined)
    : [];
  const moduleIndex = courseModules.findIndex((m) => m.id === module.id);
  const prevModule = moduleIndex > 0 ? courseModules[moduleIndex - 1] : null;
  const nextModule = moduleIndex < courseModules.length - 1 ? courseModules[moduleIndex + 1] : null;
  const prevLessonId = prevModule ? getLessons(prevModule.id)[0]?.id : null;
  const nextLessonId = nextModule ? getLessons(nextModule.id)[0]?.id : null;

  function moveToDrill() {
    if (!checkpointPassed) return;
    setLessonUnlocked(true);
    setPhase("DRILL");
  }

  if (isLesson) {
    return (
      <div className="flex h-screen flex-col bg-background">
        <WorkspaceBar
          trackSlug={trackSlug}
          title={lesson.title}
          subtitle={module.title}
          runner={runnerLabel(lesson.runner)}
          xp={profile.xpTotal}
          streak={profile.currentStreak}
        />
        <div className="flex items-center justify-center gap-2 border-b border-border bg-muted/40 px-4 py-2">
          <Button size="sm" variant="default">
            Phase 1: Lesson
          </Button>
          <Button size="sm" variant="ghost" disabled>
            Phase 2: Drill
          </Button>
          <span className="ml-2 text-xs text-muted-foreground">
            Finish the lesson, then unlock its drill.
          </span>
        </div>
        <LessonTutorial
          lesson={lesson}
          guide={guide}
          lessons={moduleLessons}
          onUnlockDrill={moveToDrill}
          canNavigateNext={drillCompleted}
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <WorkspaceBar
        trackSlug={trackSlug}
        title={lesson.title}
        subtitle={module.title}
        runner={runnerLabel(lesson.runner)}
        xp={profile.xpTotal}
        streak={profile.currentStreak}
      />
      <div className="flex items-center justify-center gap-2 border-b border-border bg-muted/40 px-4 py-2">
        <Button
          size="sm"
          variant={isLesson ? "default" : "ghost"}
          onClick={() => setPhase("LESSON")}
        >
          Phase 1: Lesson
        </Button>
        <Button
          size="sm"
          variant={!isLesson ? "default" : "ghost"}
          onClick={() => setPhase("DRILL")}
          disabled={!lessonUnlocked}
        >
          Phase 2: Drill
        </Button>
        {isLesson && (
          <span className="ml-2 text-xs text-muted-foreground">
            Complete the checkpoint to unlock the drill.
          </span>
        )}
        {!isLesson && (
          <div className="ml-auto flex items-center gap-2">
            <Button size="sm" variant="outline" disabled={!prevLessonId} asChild={!!prevLessonId}>
              {prevLessonId ? (
                <Link
                  to="/workspace/$lessonId"
                  params={{ lessonId: prevLessonId }}
                  search={{ phase: "lesson" }}
                >
                  ← {prevModule?.title}
                </Link>
              ) : (
                <span>First module</span>
              )}
            </Button>
            <Button size="sm" variant="outline" disabled={!nextLessonId} asChild={!!nextLessonId}>
              {nextLessonId ? (
                <Link
                  to="/workspace/$lessonId"
                  params={{ lessonId: nextLessonId }}
                  search={{ phase: "lesson" }}
                >
                  {nextModule?.title} →
                </Link>
              ) : (
                <span>Last module</span>
              )}
            </Button>
          </div>
        )}
        {!isLesson && nextLesson && !nextModule && (
          <Button asChild={drillCompleted} size="sm" disabled={!drillCompleted}>
            {drillCompleted ? (
              <Link
                to="/workspace/$lessonId"
                params={{ lessonId: nextLesson.id }}
                search={{ phase: "lesson" }}
              >
                Next lesson →
              </Link>
            ) : (
              <span>Pass drill to continue</span>
            )}
          </Button>
        )}
      </div>
      <ResizablePanelGroup orientation="horizontal" className="flex-1">
        <ResizablePanel defaultSize="40%" minSize="25%">
          <div className="h-full overflow-y-auto p-6">
            <>
              <Markdown source={lesson.contentMd} />
              <h3 className="mt-8 mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Test suite
              </h3>
              <ul className="space-y-2">
                {lesson.tests.map((t) => (
                  <li
                    key={t.name}
                    className="flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 font-mono text-xs"
                  >
                    {t.hidden ? (
                      <EyeOff className="size-3.5 text-accent" />
                    ) : (
                      <Circle className="size-3.5 text-muted-foreground" />
                    )}
                    <span className={t.hidden ? "text-muted-foreground italic" : ""}>
                      {t.hidden ? "hidden specification test" : t.assert}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="60%" minSize="25%">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize="60%" minSize="25%">
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-border px-4 py-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    solution.{lesson.language === "python" ? "py" : "js"}
                  </span>
                  <Button size="sm" onClick={handleRun} disabled={running}>
                    {running ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Play className="size-4" />
                    )}
                    Run tests
                  </Button>
                </div>
                <div className="min-h-0 flex-1">
                  <Editor
                    height="100%"
                    theme="vs-dark"
                    language={lesson.language}
                    value={code}
                    onChange={(v) => setCode(v ?? "")}
                    options={{
                      fontSize: 13,
                      fontFamily: "JetBrains Mono, monospace",
                      minimap: { enabled: false },
                      smoothScrolling: true,
                      padding: { top: 16 },
                      scrollBeyondLastLine: false,
                      readOnly: false,
                    }}
                  />
                </div>
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize="40%" minSize="25%">
              <ConsolePane
                outcome={outcome}
                running={running}
                label="execution console"
                emptyMessage="Run the suite to see structured results. Hidden specification tests are graded too."
              />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function ConsolePane({
  outcome,
  running,
  label,
  emptyMessage,
}: {
  outcome: ExecutionResponse | null;
  running: boolean;
  label?: string;
  emptyMessage?: string;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <span className="font-mono text-xs text-muted-foreground">
          {label ?? "execution console"}
        </span>
        {outcome && !running && (
          <Badge variant={outcome.success ? "default" : "destructive"}>
            {outcome.success ? "PASS" : "FAIL"} · {outcome.executionTimeMs}ms
          </Badge>
        )}
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4 font-mono text-xs">
        {running && <p className="text-muted-foreground">booting runtime…</p>}
        {!running && !outcome && <p className="text-muted-foreground">{emptyMessage}</p>}
        {outcome?.logs.length ? (
          <pre className="rounded-md border border-border bg-muted/40 p-3 whitespace-pre-wrap text-muted-foreground">
            {outcome.logs.join("\n")}
          </pre>
        ) : null}
        {outcome?.testResults.map((r: TestResult) => (
          <div key={r.name} className="flex items-start gap-2">
            {r.passed ? (
              <CheckCircle2 className="mt-0.5 size-4 text-primary" />
            ) : (
              <XCircle className="mt-0.5 size-4 text-destructive" />
            )}
            <div>
              <p className={r.passed ? "text-foreground" : "text-destructive"}>
                {r.name}
                {r.hidden ? " (hidden)" : ""}
              </p>
              {r.error && <p className="text-muted-foreground">{r.error}</p>}
            </div>
          </div>
        ))}
      </div>

      <MilestoneCelebrationModal
        badges={unlockedMilestones}
        isOpen={isCelebrationOpen}
        onOpenChange={setIsCelebrationOpen}
      />
    </div>
  );
}

export function WorkspaceBar({
  trackSlug,
  title,
  subtitle,
  runner,
  xp,
  streak,
}: {
  trackSlug: string;
  title: string;
  subtitle: string;
  runner: string;
  xp: number;
  streak: number;
}) {
  return (
    <header className="flex items-center gap-4 border-b border-border bg-card px-4 py-3">
      <Button asChild variant="ghost" size="sm">
        <Link to="/tracks/$slug" params={{ slug: trackSlug }}>
          <ArrowLeft className="size-4" />
          Track
        </Link>
      </Button>
      <div className="min-w-0">
        <p className="truncate font-display text-sm font-semibold">{title}</p>
        <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Badge variant="outline" className="font-mono">
          {runner}
        </Badge>
        <Badge variant="secondary" className="font-mono">
          {xp} XP
        </Badge>
        <Badge variant="secondary" className="font-mono">
          {streak}d streak
        </Badge>
      </div>
    </header>
  );
}
