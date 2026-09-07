import { useState, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Code2,
  Flame,
  Lightbulb,
  LockKeyhole,
  Rocket,
  Sparkles,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Lesson } from "@/data/curriculum";
import type { LessonGuide } from "@/data/lesson-guides";
import { LessonCodePlayground } from "./LessonCodePlayground";
import { notifyLessonPhaseComplete, notifyPhaseTransition } from "@/lib/confetti";

export function LessonTutorial({
  lesson,
  guide,
  lessons,
  onUnlockDrill,
  canNavigateNext,
}: {
  lesson: Lesson;
  guide: LessonGuide;
  lessons: Lesson[];
  onUnlockDrill: () => void;
  canNavigateNext: boolean;
}) {
  const [answer, setAnswer] = useState<number | null>(null);
  const index = lessons.findIndex((item) => item.id === lesson.id);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const passed = answer === guide.checkpoint.answer;
  const notifiedPassRef = useRef(false);

  // Trigger phase completion celebration and feedback when check passes
  useEffect(() => {
    if (passed && !notifiedPassRef.current) {
      notifiedPassRef.current = true;
      notifyLessonPhaseComplete({
        lessonTitle: lesson.title,
        order: lesson.order,
        unlockedDrill: true,
      });
    }
  }, [passed, lesson.title, lesson.order]);

  const handleStartDrill = () => {
    notifyPhaseTransition("DRILL", lesson.title);
    onUnlockDrill();
  };

  // Stepper calculations
  const steps = [
    { id: 1, label: "Concept", completed: true },
    { id: 2, label: "Core Principles", completed: true },
    { id: 3, label: "Code Example", completed: true },
    { id: 4, label: "Knowledge Check", completed: passed },
    { id: 5, label: "Hands-On Drill", completed: canNavigateNext },
  ];
  const completedStepCount = steps.filter((s) => s.completed).length;
  const progressPercent = Math.round((completedStepCount / steps.length) * 100);

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-background">
      {/* Sticky Step-by-Step Progress Indicator */}
      <div className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md px-6 py-2.5">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none">
              {steps.map((step, idx) => (
                <div key={step.id} className="flex items-center gap-2 shrink-0">
                  <div
                    className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-mono font-medium transition ${
                      step.completed
                        ? "bg-primary/15 text-primary border border-primary/30"
                        : "bg-muted/50 text-muted-foreground border border-border"
                    }`}
                  >
                    {step.completed ? (
                      <Check className="size-3 text-primary stroke-[3]" />
                    ) : (
                      <span className="size-3 text-center text-[10px] leading-3">{step.id}</span>
                    )}
                    <span className="text-[11px]">{step.label}</span>
                  </div>
                  {idx < steps.length - 1 && <div className="h-0.5 w-3 bg-border/60" />}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0 font-mono text-xs text-muted-foreground">
              <span className="hidden sm:inline">Progress</span>
              <span className="font-semibold text-primary">{progressPercent}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-8 sm:py-12">
        <div className="mb-8 flex items-center justify-between gap-3">
          {previous ? (
            <Button asChild variant="outline" size="sm">
              <Link
                to="/workspace/$lessonId"
                params={{ lessonId: previous.id }}
                search={{ phase: "lesson" }}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button asChild={canNavigateNext} size="sm" disabled={!canNavigateNext}>
              {canNavigateNext ? (
                <Link
                  to="/workspace/$lessonId"
                  params={{ lessonId: next.id }}
                  search={{ phase: "lesson" }}
                >
                  Next
                  <ChevronRight className="size-4" />
                </Link>
              ) : (
                <span>
                  Complete drill first
                  <LockKeyhole className="size-4 ml-1" />
                </span>
              )}
            </Button>
          ) : (
            <span />
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Badge variant="secondary" className="font-mono text-xs">
            Lesson {lesson.order} · {guide.duration}
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {lesson.title}
          </h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">{guide.whyItMatters}</p>
        </motion.div>

        <motion.section
          className="mt-10"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
        >
          <h2 className="text-2xl font-semibold">In this lesson</h2>
          <div className="mt-4 space-y-3">
            {guide.explain.map((point, step) => (
              <motion.article
                key={point}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: 0.08 + step * 0.04 }}
                className="rounded-lg border border-border bg-card/40 p-4 transition hover:border-primary/40"
              >
                <p className="font-mono text-xs text-primary font-semibold">STEP {step + 1}</p>
                <p className="mt-1 leading-7 text-foreground">{point}</p>
              </motion.article>
            ))}
          </div>
        </motion.section>

        <motion.section
          className="mt-10"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Interactive Example</h2>
              <p className="mt-1 text-muted-foreground">{guide.exampleTitle}</p>
            </div>
            <Badge variant="secondary" className="font-mono text-xs hidden sm:inline-flex">
              Editable in-browser
            </Badge>
          </div>

          <div className="mt-4">
            <LessonCodePlayground
              initialCode={guide.exampleCode}
              language={lesson.language}
              lessonTitle={lesson.title}
              exampleTitle={guide.exampleTitle}
            />
          </div>

          <div className="mt-4 rounded-lg border border-primary/25 bg-primary/5 p-4">
            <div className="flex items-center gap-2 font-medium">
              <Lightbulb className="size-4 text-primary" />
              What happens here?
            </div>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              {guide.walkthrough.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </motion.section>

        <motion.section
          className="mt-10 rounded-xl border border-border bg-card p-5 sm:p-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
        >
          <div className="flex items-center gap-2">
            <CircleHelp className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">Quick check</h2>
          </div>
          <p className="mt-3 leading-7">{guide.checkpoint.question}</p>
          <div className="mt-4 grid gap-2">
            {guide.checkpoint.options.map((option, optionIndex) => (
              <Button
                key={option}
                variant={answer === optionIndex ? (passed ? "default" : "secondary") : "outline"}
                className={`h-auto justify-start whitespace-normal py-3 text-left transition ${
                  answer === optionIndex && passed
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : ""
                }`}
                onClick={() => setAnswer(optionIndex)}
              >
                <span className="mr-2 font-mono text-xs opacity-70">
                  {String.fromCharCode(65 + optionIndex)}.
                </span>
                {option}
              </Button>
            ))}
          </div>
          {answer !== null && (
            <div
              className={`mt-4 rounded-lg p-3 text-sm font-medium ${
                passed
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "bg-destructive/10 text-destructive border border-destructive/20"
              }`}
            >
              {passed ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>{guide.checkpoint.explanation}</span>
                </div>
              ) : (
                "Not quite. Review the example above, then select again."
              )}
            </div>
          )}
        </motion.section>

        <motion.section
          className={`mt-8 rounded-xl border p-5 sm:p-6 transition ${
            passed
              ? "border-primary/50 bg-primary/10 shadow-sm"
              : "border-dashed border-border bg-muted/20"
          }`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs tracking-widest text-primary uppercase font-semibold">
              Next: Phase 2 Hands-On Drill
            </p>
            {passed && (
              <span className="flex items-center gap-1 font-mono text-xs text-amber-400">
                <Zap className="size-3.5" />
                +50 XP Available
              </span>
            )}
          </div>
          <h2 className="mt-2 text-xl font-semibold">Ready to write code?</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Solve the coding challenge in the in-browser IDE with live visible and hidden
            specification tests.
          </p>

          <div className="mt-5 flex items-center gap-3">
            {passed ? (
              <Button onClick={handleStartDrill} size="default" className="gap-2 font-semibold">
                <Rocket className="size-4" />
                Start Phase 2: Hands-On Drill
              </Button>
            ) : (
              <Button variant="outline" disabled className="gap-2">
                <LockKeyhole className="size-4" />
                Pass the quick check above to unlock drill
              </Button>
            )}
          </div>
        </motion.section>

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-border pt-6">
          {previous ? (
            <Button asChild variant="outline">
              <Link
                to="/workspace/$lessonId"
                params={{ lessonId: previous.id }}
                search={{ phase: "lesson" }}
              >
                <ChevronLeft className="size-4" />
                Previous lesson
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button asChild={canNavigateNext} disabled={!canNavigateNext}>
              {canNavigateNext ? (
                <Link
                  to="/workspace/$lessonId"
                  params={{ lessonId: next.id }}
                  search={{ phase: "lesson" }}
                >
                  Next lesson
                  <ChevronRight className="size-4" />
                </Link>
              ) : (
                <span>
                  Complete drill first
                  <LockKeyhole className="size-4 ml-1" />
                </span>
              )}
            </Button>
          ) : (
            <CheckCircle2 className="size-5 text-primary" />
          )}
        </div>
      </div>
    </main>
  );
}
