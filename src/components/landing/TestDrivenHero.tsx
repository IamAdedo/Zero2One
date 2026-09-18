import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Cpu,
  Flame,
  FlaskConical,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Zap,
  Layers,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DrillDemo {
  id: string;
  language: string;
  runtime: string;
  title: string;
  task: string;
  starterCode: string;
  solutionCode: string;
  tests: Array<{
    name: string;
    expected: string;
    hidden?: boolean;
  }>;
  lessonLink: string;
}

const DRILL_DEMOS: DrillDemo[] = [
  {
    id: "python",
    language: "Python 3.12",
    runtime: "Pyodide WASM",
    title: "LRU Cache / Token Bucket Rate Limiter",
    task: "Implement a memory-bounded token bucket that refills tokens per second and rejects bursts when depleted.",
    starterCode: `class TokenBucket:
    def __init__(self, capacity: int, refill_rate: float):
        self.capacity = capacity
        self.refill_rate = refill_rate
        self.tokens = float(capacity)
        self.last_timestamp = 0.0

    def consume(self, tokens: int, now: float) -> bool:
        # Refill tokens based on elapsed delta
        delta = max(0.0, now - self.last_timestamp)
        self.tokens = min(self.capacity, self.tokens + delta * self.refill_rate)
        self.last_timestamp = now
        
        if self.tokens >= tokens:
            self.tokens -= tokens
            return True
        return False`,
    solutionCode: `class TokenBucket:
    def __init__(self, capacity: int, refill_rate: float):
        self.capacity = capacity
        self.refill_rate = refill_rate
        self.tokens = float(capacity)
        self.last_timestamp = 0.0

    def consume(self, tokens: int, now: float) -> bool:
        delta = max(0.0, now - self.last_timestamp)
        self.tokens = min(self.capacity, self.tokens + delta * self.refill_rate)
        self.last_timestamp = now
        
        if self.tokens >= tokens:
            self.tokens -= tokens
            return True
        return False`,
    tests: [
      { name: "test_initial_burst_allowed", expected: "bucket.consume(5, 0.0) == True" },
      { name: "test_depleted_burst_rejected", expected: "bucket.consume(10, 0.1) == False" },
      { name: "test_refill_elapsed_rate", expected: "bucket.consume(4, 2.0) == True" },
      {
        name: "test_hidden_concurrency_jitter",
        expected: "[HIDDEN] adversarial timestamp jitter test",
        hidden: true,
      },
    ],
    lessonLink: "/workspace/pt-m1-l1?phase=drill",
  },
  {
    id: "typescript",
    language: "TypeScript",
    runtime: "Node.js WebContainer",
    title: "Event Loop & Debounce Scheduler",
    task: "Build a type-safe debounce wrapper that cancels trailing invocations and binds caller scope accurately.",
    starterCode: `export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delayMs: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  
  return function (this: any, ...args: Parameters<T>) {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delayMs);
  };
}`,
    solutionCode: `export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delayMs: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  
  return function (this: any, ...args: Parameters<T>) {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delayMs);
  };
}`,
    tests: [
      { name: "debounces_rapid_invocations", expected: "calls === 1 after 3 rapid bursts" },
      { name: "passes_latest_arguments", expected: "args === ['payload_final']" },
      { name: "handles_zero_delay_flush", expected: "immediate microtask batching" },
      {
        name: "hidden_reentrant_cancellation",
        expected: "[HIDDEN] re-entrant memory leak check",
        hidden: true,
      },
    ],
    lessonLink: "/workspace/js-drill-01?phase=drill",
  },
  {
    id: "golang",
    language: "Go 1.22",
    runtime: "Go WebAssembly",
    title: "Concurrent Pipeline & Worker Pool",
    task: "Design a fan-out worker pool pattern using channels, sync.WaitGroup, and context cancellation.",
    starterCode: `func ProcessPipeline(ctx context.Context, jobs <-chan Job, workers int) <-chan Result {
    out := make(chan Result)
    var wg sync.WaitGroup

    for i := 0; i < workers; i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for job := range jobs {
                select {
                case <-ctx.Done():
                    return
                case out <- job.Execute():
                }
            }
        }()
    }
    go func() {
        wg.Wait()
        close(out)
    }()
    return out
}`,
    solutionCode: `func ProcessPipeline(ctx context.Context, jobs <-chan Job, workers int) <-chan Result {
    out := make(chan Result)
    var wg sync.WaitGroup

    for i := 0; i < workers; i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for job := range jobs {
                select {
                case <-ctx.Done():
                    return
                case out <- job.Execute():
                }
            }
        }()
    }
    go func() {
        wg.Wait()
        close(out)
    }()
    return out
}`,
    tests: [
      { name: "TestWorkerPool_Throughput", expected: "all 50 jobs processed in parallel" },
      { name: "TestWorkerPool_NoGoroutineLeak", expected: "runtime.NumGoroutine() == baseline" },
      { name: "TestWorkerPool_ContextCancellation", expected: "clean teardown within 5ms" },
      {
        name: "TestHidden_DeadlockDetection",
        expected: "[HIDDEN] race detector & deadlock simulation",
        hidden: true,
      },
    ],
    lessonLink: "/workspace/go-react-drill-01?phase=drill",
  },
];

export function TestDrivenHero() {
  const [selectedDemoId, setSelectedDemoId] = useState<string>("python");
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [completedTests, setCompletedTests] = useState<number>(0);

  const activeDemo = DRILL_DEMOS.find((d) => d.id === selectedDemoId) ?? DRILL_DEMOS[0];

  const handleRunTests = async () => {
    setIsRunning(true);
    setHasRun(false);
    setCompletedTests(0);

    // Simulate real test execution sequence
    for (let i = 1; i <= activeDemo.tests.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 280));
      setCompletedTests(i);
    }

    setIsRunning(false);
    setHasRun(true);
  };

  const handleReset = () => {
    setHasRun(false);
    setCompletedTests(0);
    setIsRunning(false);
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-16 md:pb-28">
      {/* Background ambient accents */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[550px] w-[800px] -translate-x-1/2 rounded-full bg-primary/10 blur-[130px]" />
      <div className="pointer-events-none absolute top-1/3 -left-40 -z-10 h-[400px] w-[400px] rounded-full bg-accent/5 blur-[120px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* TOP PILL / EYEBROW */}
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 shadow-xs"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Test-Driven Engineering Academy
            </span>
            <span className="h-3 w-px bg-emerald-500/30" />
            <span className="font-mono text-xs text-muted-foreground">Red ➔ Green ➔ Refactor</span>
          </motion.div>

          {/* MAIN HEADLINE */}
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mt-6 max-w-4xl font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl md:text-6xl lg:text-7xl leading-[1.08]"
          >
            Master Real Engineering.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              One Passing Test
            </span>{" "}
            at a Time.
          </motion.h1>

          {/* SUBTITLE */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed text-balance"
          >
            Tutorial videos give you the illusion of competence. Zero2One puts you directly in the
            driver’s seat: read concept-first lessons, write code in browser runtimes, and prove
            your solution against
            <span className="text-foreground font-semibold"> automated unit test suites</span> and
            <span className="text-foreground font-semibold"> hidden adversarial edge cases</span>.
          </motion.p>

          {/* CALL TO ACTION BUTTONS */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.25 }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto"
          >
            <Button
              asChild
              size="lg"
              className="h-12 px-7 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all w-full sm:w-auto group cursor-pointer"
            >
              <Link
                to="/workspace/$lessonId"
                params={{ lessonId: "pt-m1-l1" }}
                search={{ phase: "drill" }}
              >
                <FlaskConical className="size-4 mr-2 text-primary-foreground group-hover:scale-110 transition-transform" />
                Launch Test-Driven Workspace
                <ArrowRight className="size-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>

            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 px-6 text-base font-medium border-border/80 hover:bg-muted/80 w-full sm:w-auto cursor-pointer"
            >
              <Link to="/tracks">
                <Layers className="size-4 mr-2 text-muted-foreground" />
                Explore 8 Career Pathways
              </Link>
            </Button>
          </motion.div>

          {/* CREDIBILITY MICRO-STATS STRIP */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-muted-foreground"
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              100% In-Browser Execution
            </span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              Visible & Hidden Edge-Case Grading
            </span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              No Local Setup Required
            </span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <Zap className="size-3.5" />
              XP & Daily Streaks
            </span>
          </motion.div>
        </div>

        {/* INTERACTIVE TEST RUNNER TERMINAL PREVIEW */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 mx-auto max-w-5xl rounded-xl border border-border/90 bg-card/90 shadow-2xl overflow-hidden backdrop-blur-xs"
        >
          {/* Terminal Window Chrome */}
          <div className="flex flex-wrap items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5 gap-2">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="size-3 rounded-full bg-destructive/70" />
                <span className="size-3 rounded-full bg-amber-500/70" />
                <span className="size-3 rounded-full bg-emerald-500/70" />
              </div>
              <span className="ml-2 font-mono text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
                <Terminal className="size-3.5 text-primary" />
                zero2one-tdd-runner v2.4
              </span>
            </div>

            {/* Language / Drill Selector Pills */}
            <div className="flex items-center gap-1 bg-background/80 p-0.5 rounded-lg border border-border">
              {DRILL_DEMOS.map((demo) => (
                <button
                  key={demo.id}
                  onClick={() => {
                    setSelectedDemoId(demo.id);
                    handleReset();
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-mono font-medium transition cursor-pointer ${
                    selectedDemoId === demo.id
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {demo.language}
                </button>
              ))}
            </div>
          </div>

          {/* Terminal Body: Dual Column (Drill Problem + Code Editor & Live Suite) */}
          <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-border">
            {/* Left Column: Problem & Requirements (md:col-span-5) */}
            <div className="p-5 md:col-span-5 flex flex-col justify-between space-y-4 bg-card/40">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-primary font-bold">
                    Phase 2 Drill
                  </span>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {activeDemo.runtime}
                  </Badge>
                </div>

                <h3 className="font-display text-lg font-bold text-foreground">
                  {activeDemo.title}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {activeDemo.task}
                </p>

                {/* Test assertions checklist */}
                <div className="mt-4 pt-3 border-t border-border/60">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground mb-2">
                    <span>SPECIFICATION SUITE</span>
                    <span>{activeDemo.tests.length} assertions</span>
                  </div>

                  <div className="space-y-1.5">
                    {activeDemo.tests.map((test, idx) => {
                      const isTestFinished = completedTests > idx;
                      return (
                        <div
                          key={test.name}
                          className={`flex items-start gap-2 p-1.5 rounded text-xs transition ${
                            isTestFinished
                              ? "bg-emerald-500/10 text-emerald-300"
                              : "bg-muted/40 text-muted-foreground"
                          }`}
                        >
                          {isTestFinished ? (
                            <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <span className="size-3.5 rounded-full border border-muted-foreground/40 shrink-0 mt-0.5 inline-flex items-center justify-center text-[9px] font-mono">
                              {idx + 1}
                            </span>
                          )}
                          <div className="min-w-0 flex-1 font-mono text-[11px]">
                            <p className="truncate font-medium">{test.name}</p>
                            <p className="text-[10px] text-muted-foreground truncate">
                              {test.expected}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom direct deep link */}
              <div className="pt-3 border-t border-border/60">
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between text-xs font-mono text-primary hover:text-primary"
                >
                  <Link to={activeDemo.lessonLink}>
                    <span>Open in Full IDE Workspace</span>
                    <ChevronRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right Column: Code Editor & Live Suite Execution (md:col-span-7) */}
            <div className="p-5 md:col-span-7 flex flex-col justify-between bg-card/60">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs text-muted-foreground flex items-center gap-1.5">
                    <Code2 className="size-3.5 text-primary" />
                    solution.
                    {activeDemo.id === "python" ? "py" : activeDemo.id === "golang" ? "go" : "ts"}
                  </span>

                  <div className="flex items-center gap-2">
                    {hasRun && (
                      <button
                        onClick={handleReset}
                        className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 font-mono cursor-pointer"
                        title="Reset code run"
                      >
                        <RotateCcw className="size-3" />
                        Reset
                      </button>
                    )}

                    <Button
                      size="sm"
                      onClick={handleRunTests}
                      disabled={isRunning}
                      className="h-8 px-3 font-mono text-xs cursor-pointer shadow-xs"
                    >
                      {isRunning ? (
                        <>
                          <span className="size-3 animate-spin rounded-full border border-current border-t-transparent mr-1.5" />
                          Running...
                        </>
                      ) : hasRun ? (
                        <>
                          <CheckCircle2 className="size-3 mr-1.5 text-emerald-400" />
                          Re-run Suite
                        </>
                      ) : (
                        <>
                          <Play className="size-3 mr-1.5 fill-current" />
                          Run Test Suite
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Code Window Container */}
                <pre className="overflow-x-auto rounded-lg border border-border/80 bg-background/90 p-3.5 font-mono text-[11px] leading-relaxed text-foreground max-h-56">
                  <code>{activeDemo.starterCode}</code>
                </pre>
              </div>

              {/* Live Test Feedback Banner */}
              <div className="mt-4 pt-3 border-t border-border/60">
                <AnimatePresence mode="wait">
                  {isRunning ? (
                    <motion.div
                      key="running"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-xs font-mono text-foreground flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary animate-ping" />
                        <span>Compiling and evaluating suite against {activeDemo.runtime}...</span>
                      </div>
                      <span className="text-primary font-bold">
                        {completedTests}/{activeDemo.tests.length} tests
                      </span>
                    </motion.div>
                  ) : hasRun ? (
                    <motion.div
                      key="completed"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs font-mono text-emerald-300 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                        <div>
                          <p className="font-bold text-foreground">
                            ALL {activeDemo.tests.length} TESTS PASSING
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Execution completed in 42ms · 0 memory leaks detected
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-1 rounded">
                        <Zap className="size-3.5" />
                        +50 XP
                      </div>
                    </motion.div>
                  ) : (
                    <div className="rounded-lg border border-border/60 bg-muted/20 p-2.5 text-center text-xs font-mono text-muted-foreground flex items-center justify-center gap-2">
                      <Terminal className="size-3.5 text-muted-foreground" />
                      <span>
                        Click &quot;Run Test Suite&quot; above to execute in-browser WASM tests
                      </span>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
