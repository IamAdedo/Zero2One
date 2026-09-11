import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  Columns2,
  LockKeyhole,
  Rocket,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LessonTutorial } from "@/components/workspace/LessonTutorial";
import { DrillInterface } from "@/components/workspace/DrillInterface";
import { SplitLessonWorkspace } from "@/components/workspace/SplitLessonWorkspace";
import { KeyboardShortcutsModal } from "@/components/workspace/KeyboardShortcutsModal";
import { runnerLabel } from "@/lib/runners";
import { useProfile } from "@/lib/progress";
import { getCourseByModuleId } from "@/data/courses";
import { getLessons, modules, type Lesson, type Module } from "@/data/curriculum";
import { getLessonGuide } from "@/data/lesson-guides";
import { MilestoneCelebrationModal } from "@/components/milestones";
import type { MilestoneBadge } from "@/lib/milestones";

export type ModulePhase = "SPLIT" | "LESSON" | "DRILL";

export function StandardIde({
  lesson,
  module,
  trackSlug,
  initialPhase = "SPLIT",
}: {
  lesson: Lesson;
  module: Module;
  trackSlug: string;
  initialPhase?: ModulePhase;
}) {
  const [phase, setPhase] = useState<ModulePhase>(initialPhase);
  const [unlockedMilestones, setUnlockedMilestones] = useState<MilestoneBadge[]>([]);
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);
  const { profile } = useProfile();
  const guide = getLessonGuide(lesson);

  const isSplit = phase === "SPLIT";
  const isLesson = phase === "LESSON";
  const isDrill = phase === "DRILL";
  const moduleLessons = getLessons(module.id);
  const lessonIndex = moduleLessons.findIndex((item) => item.id === lesson.id);
  const nextLesson = moduleLessons[lessonIndex + 1] ?? null;
  const drillCompleted = Boolean(profile.completed[lesson.id]);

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
    setPhase("DRILL");
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <WorkspaceBar
        trackSlug={trackSlug}
        title={lesson.title}
        subtitle={module.title}
        runner={runnerLabel(lesson.runner)}
        xp={profile.xpTotal}
        streak={profile.currentStreak}
      />

      {/* Phase Selector & Top Controls */}
      <div className="flex items-center justify-between border-b border-border bg-card/60 px-4 py-2">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={isSplit ? "default" : "ghost"}
            onClick={() => setPhase("SPLIT")}
            className="text-xs font-mono gap-1.5"
          >
            <Columns2 className="size-3" />
            Split View
          </Button>

          <Button
            size="sm"
            variant={isLesson ? "default" : "ghost"}
            onClick={() => setPhase("LESSON")}
            className="text-xs font-mono gap-1.5"
          >
            <BookOpen className="size-3" />
            Lesson Guide
          </Button>

          <Button
            size="sm"
            variant={isDrill ? "default" : "ghost"}
            onClick={() => setPhase("DRILL")}
            className="text-xs font-mono gap-1.5"
          >
            <Rocket className="size-3" />
            Drill IDE
            {drillCompleted && <CheckCircle2 className="size-3 text-emerald-400" />}
          </Button>

          {isSplit && (
            <span className="hidden md:inline text-xs text-muted-foreground ml-2 font-mono">
              Theory & markdown on left · Code drill prompt & test runner on right.
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {prevLessonId && (
            <Button size="sm" variant="outline" className="h-7 text-xs" asChild>
              <Link
                to="/workspace/$lessonId"
                params={{ lessonId: prevLessonId }}
                search={{ phase: "lesson" }}
              >
                ← {prevModule?.title || "Previous"}
              </Link>
            </Button>
          )}

          {nextLesson && (
            <Button
              size="sm"
              variant="outline"
              disabled={!drillCompleted}
              className="h-7 text-xs"
              asChild={drillCompleted}
            >
              {drillCompleted ? (
                <Link
                  to="/workspace/$lessonId"
                  params={{ lessonId: nextLesson.id }}
                  search={{ phase: "lesson" }}
                >
                  Next Lesson →
                </Link>
              ) : (
                <span className="flex items-center gap-1 opacity-70">
                  <LockKeyhole className="size-3" /> Pass Drill First
                </span>
              )}
            </Button>
          )}

          {!nextLesson && nextLessonId && (
            <Button
              size="sm"
              variant="outline"
              disabled={!drillCompleted}
              className="h-7 text-xs"
              asChild={drillCompleted}
            >
              {drillCompleted ? (
                <Link
                  to="/workspace/$lessonId"
                  params={{ lessonId: nextLessonId }}
                  search={{ phase: "lesson" }}
                >
                  Next Module →
                </Link>
              ) : (
                <span className="flex items-center gap-1 opacity-70">
                  <LockKeyhole className="size-3" /> Pass Drill First
                </span>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Area with Animated Phase Transition */}
      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {isSplit ? (
            <motion.div
              key="split-view"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2 }}
              className="h-full w-full flex flex-col"
            >
              <SplitLessonWorkspace
                lesson={lesson}
                module={module}
                trackSlug={trackSlug}
                nextLesson={nextLesson}
              />
            </motion.div>
          ) : isLesson ? (
            <motion.div
              key="lesson-view"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.25 }}
              className="h-full w-full flex flex-col"
            >
              <LessonTutorial
                lesson={lesson}
                guide={guide}
                lessons={moduleLessons}
                onUnlockDrill={moveToDrill}
                canNavigateNext={drillCompleted}
              />
            </motion.div>
          ) : (
            <motion.div
              key="drill-view"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
              className="h-full w-full flex flex-col"
            >
              <DrillInterface
                lesson={lesson}
                module={module}
                trackSlug={trackSlug}
                nextLesson={nextLesson}
              />
            </motion.div>
          )}
        </AnimatePresence>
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
        <KeyboardShortcutsModal triggerButton={true} />
        <Badge variant="outline" className="font-mono text-xs">
          {runner}
        </Badge>
        <Badge variant="secondary" className="font-mono text-xs text-amber-400">
          {xp} XP
        </Badge>
        <Badge variant="secondary" className="font-mono text-xs text-primary">
          {streak}d streak
        </Badge>
      </div>
    </header>
  );
}
