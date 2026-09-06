import { useState } from "react";
import { Play, Terminal, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const DEMO_CODE = `function sum(numbers) {
  return numbers.reduce((a, b) => a + b, 0);
}

module.exports = { sum };`;

const DEMO_OUTPUT = [
  { name: "sums a list", passed: true, message: "sum([1,2,3]) === 6" },
  { name: "empty list is zero", passed: true, message: "sum([]) === 0" },
  { name: "handles negatives", passed: true, message: "sum([-4, 2]) === -2" },
];

export function HeroTerminal() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<typeof DEMO_OUTPUT>([]);

  async function handleRun() {
    setRunning(true);
    setResults([]);
    await new Promise((r) => setTimeout(r, 1200));
    setResults(DEMO_OUTPUT);
    setRunning(false);
  }

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-xl border border-border bg-card shadow-panel">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="size-3 rounded-full bg-destructive/70" />
        <span className="size-3 rounded-full bg-accent/70" />
        <span className="size-3 rounded-full bg-primary/70" />
        <span className="ml-3 font-mono text-xs text-muted-foreground">
          zero2one — lesson-01.js
        </span>
      </div>
      <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-y-0 md:divide-x md:divide-border">
        <div className="p-5">
          <p className="mb-2 font-mono text-xs text-accent">LESSON</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Before opening the Go toolchain, rehearse the same discipline in the browser runtime.
            Implement <code className="font-mono text-primary">sum</code> so it returns the total of
            an array of numbers.
          </p>
          <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-primary" />
              Visible: sums a list
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-primary" />
              Visible: empty list is zero
            </li>
            <li className="flex items-center gap-2 text-muted-foreground/70">
              <Terminal className="size-3.5" />
              Hidden specification test
            </li>
          </ul>
        </div>
        <div className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-mono text-xs text-accent">EDITOR</p>
            <Button size="sm" onClick={handleRun} disabled={running}>
              {running ? (
                <span className="size-3.5 animate-spin rounded-full border border-current border-t-transparent" />
              ) : (
                <Play className="size-3.5" />
              )}
              {running ? "Running..." : "Run tests"}
            </Button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-background p-4 font-mono text-xs leading-relaxed text-foreground">
            {DEMO_CODE}
          </pre>
        </div>
        <div className="p-5">
          <p className="mb-2 font-mono text-xs text-accent">CONSOLE</p>
          {results.length === 0 && !running && (
            <p className="text-xs text-muted-foreground">
              Run the suite to see structured results.
            </p>
          )}
          {running && <p className="text-xs text-muted-foreground">booting runtime...</p>}
          <div className="mt-2 space-y-2">
            {results.map((r) => (
              <div key={r.name} className="flex items-start gap-2">
                {r.passed ? (
                  <CheckCircle2 className="mt-0.5 size-4 text-primary" />
                ) : (
                  <XCircle className="mt-0.5 size-4 text-destructive" />
                )}
                <div>
                  <p
                    className={`text-xs font-medium ${r.passed ? "text-foreground" : "text-destructive"}`}
                  >
                    {r.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{r.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
