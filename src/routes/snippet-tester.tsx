import { createFileRoute, Link } from "@tanstack/react-router";
import { Code2, ArrowLeft, Sparkles, Terminal, BookOpen, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CodeMirrorSnippetTester } from "@/components/workspace/CodeMirrorSnippetTester";

export const Route = createFileRoute("/snippet-tester")({
  head: () => ({
    meta: [
      { title: "CodeMirror Snippet Tester — Zero2One" },
      {
        name: "description",
        content:
          "Interactive in-browser code editor using CodeMirror. Test and verify JavaScript, TypeScript, and Python snippets against defined test cases in real-time.",
      },
      { property: "og:title", content: "CodeMirror Snippet Tester — Zero2One" },
      {
        property: "og:description",
        content:
          "Interactive in-browser code editor using CodeMirror. Test and verify code snippets against defined unit test cases with console logs and live assertions.",
      },
    ],
  }),
  component: SnippetTesterPage,
});

function SnippetTesterPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top Banner Header */}
      <div className="border-b border-border/80 bg-muted/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 font-mono text-xs gap-1"
                >
                  <Link to="/dashboard">
                    <ArrowLeft className="size-3.5" />
                    Back to Dashboard
                  </Link>
                </Button>
                <Badge
                  variant="outline"
                  className="font-mono text-[10px] text-primary border-primary/20 bg-primary/5"
                >
                  Interactive Sandbox
                </Badge>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
                  <Code2 className="size-5" />
                </div>
                CodeMirror Snippet Tester
              </h1>
              <p className="mt-1 text-sm text-muted-foreground max-w-2xl leading-relaxed">
                A lightweight, in-browser code editor powered by CodeMirror. Write algorithmic code,
                inspect execution output, and test snippets against defined test cases and custom
                assertions.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className="font-mono text-xs gap-1.5">
                <Link to="/tracks">
                  <Layers className="size-3.5" />
                  Explore Tracks
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="font-mono text-xs gap-1.5 bg-primary text-primary-foreground"
              >
                <Link to="/dashboard/my-progress">
                  <BookOpen className="size-3.5" />
                  My Progress
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Snippet Tester Section */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-6 sm:py-8">
        <CodeMirrorSnippetTester height="450px" className="shadow-2xl border-border" />

        {/* Feature Highlights Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-border/70 bg-card/60 p-4 font-mono">
            <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-1.5">
              <Terminal className="size-4" />
              Lightweight In-Browser Runtime
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Powered by CodeMirror 6 with syntax highlighting, automatic indentation, bracket
              matching, and fast browser execution.
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-card/60 p-4 font-mono">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs mb-1.5">
              <Sparkles className="size-4" />
              Defined Test Cases & Custom Assertions
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Evaluate algorithms against multiple inputs and expected outputs. Add your own custom
              test cases on the fly.
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-card/60 p-4 font-mono">
            <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs mb-1.5">
              <Layers className="size-4" />
              Instant Feedback & Audio-Visual Toasts
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Review line-by-line test execution status, duration timings, console outputs, and
              confetti celebrations upon completion.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
