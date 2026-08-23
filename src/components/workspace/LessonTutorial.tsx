import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Code2,
  Lightbulb,
  LockKeyhole,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Lesson } from "@/data/curriculum";
import type { LessonGuide } from "@/data/lesson-guides";

export function LessonTutorial({
  lesson,
  guide,
  lessons,
  onUnlockDrill: _onUnlockDrill,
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

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-background">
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
                  <LockKeyhole className="size-4" />
                </span>
              )}
            </Button>
          ) : (
            <span />
          )}
        </div>
        <Badge variant="secondary">
          Lesson {lesson.order} · {guide.duration}
        </Badge>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {lesson.title}
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">{guide.whyItMatters}</p>
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">In this lesson</h2>
          <div className="mt-4 space-y-3">
            {guide.explain.map((point, step) => (
              <article key={point} className="rounded-lg border border-border p-4">
                <p className="font-mono text-xs text-primary">STEP {step + 1}</p>
                <p className="mt-1 leading-7">{point}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Example</h2>
          <p className="mt-2 text-muted-foreground">{guide.exampleTitle}</p>
          <div className="mt-4 overflow-hidden rounded-lg border border-border bg-muted/30">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-medium">
              <Code2 className="size-4 text-primary" />
              Example
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-sm leading-6">
              <code>{guide.exampleCode}</code>
            </pre>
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
        </section>
        <section className="mt-10 rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <CircleHelp className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">Quick check</h2>
          </div>
          <p className="mt-3 leading-7">{guide.checkpoint.question}</p>
          <div className="mt-4 grid gap-2">
            {guide.checkpoint.options.map((option, optionIndex) => (
              <Button
                key={option}
                variant={answer === optionIndex ? "default" : "outline"}
                className="h-auto justify-start whitespace-normal py-3 text-left"
                onClick={() => setAnswer(optionIndex)}
              >
                {option}
              </Button>
            ))}
          </div>
          {answer !== null && (
            <p className={`mt-4 text-sm ${passed ? "text-primary" : "text-destructive"}`}>
              {passed
                ? guide.checkpoint.explanation
                : "Not quite. Re-read the example, then choose again."}
            </p>
          )}
        </section>
        <section className="mt-8 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-5 sm:p-6">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">
            Next: lesson drill
          </p>
          <h2 className="mt-2 text-xl font-semibold">Try it yourself</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Write the solution from scratch, then run the visible and hidden specification tests.
            Every lesson has its own drill.
          </p>
          <Button asChild className="mt-5" disabled={!passed}>
            <a href={`/workspace/${lesson.id}?phase=drill`}>
              <LockKeyhole className="size-4" />
              {passed ? "Start this lesson’s drill" : "Pass the quick check to unlock"}
            </a>
          </Button>
        </section>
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
                  <LockKeyhole className="size-4" />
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
