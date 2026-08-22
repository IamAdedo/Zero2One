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
    <div className="mx-auto max-w-5xl rounded-xl border border-slate-800 bg-slate-950 shadow-2xl overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3">
        <span className="size-3 rounded-full bg-red-500/80" />
        <span className="size-3 rounded-full bg-yellow-500/80" />
        <span className="size-3 rounded-full bg-green-500/80" />
        <span className="ml-3 font-mono text-xs text-slate-400">zero2one — lesson-01.go</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800">
        <div className="p-5">
          <p className="font-mono text-xs text-cyan-400 mb-2">LESSON</p>
          <p className="text-sm text-slate-300 leading-relaxed">
            Go forces explicit typing. Before opening the Go toolchain, rehearse the same discipline
            in the browser runtime. Implement <code className="font-mono text-cyan-300">sum</code> so
            it returns the total of an array of numbers.
          </p>
          <ul className="mt-4 space-y-2 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              Visible: sums a list
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              Visible: empty list is zero
            </li>
            <li className="flex items-center gap-2 text-slate-500">
              <Terminal className="size-3.5" />
              Hidden specification test
            </li>
          </ul>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs text-cyan-400 mb-2">EDITOR</p>
            <Button size="sm" onClick={handleRun} disabled={running}>
              {running ? (
                <span className="size-3.5 animate-spin rounded-full border border-current border-t-transparent" />
              ) : (
                <Play className="size-3.5" />
              )}
              {running ? "Running..." : "Run tests"}
            </Button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900/80 p-4 font-mono text-xs leading-relaxed text-slate-200">
            {DEMO_CODE}
          </pre>
        </div>
        <div className="p-5">
          <p className="font-mono text-xs text-cyan-400 mb-2">CONSOLE</p>
          {results.length === 0 && !running && (
            <p className="text-xs text-slate-500">Run the suite to see structured results.</p>
          )}
          {running && (
            <p className="text-xs text-slate-400">booting runtime...</p>
          )}
          <div className="mt-2 space-y-2">
            {results.map((r) => (
              <div key={r.name} className="flex items-start gap-2">
                {r.passed ? (
                  <CheckCircle2 className="mt-0.5 size-4 text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 size-4 text-red-400" />
                )}
                <div>
                  <p className={`text-xs font-medium ${r.passed ? "text-slate-200" : "text-red-300"}`}>
                    {r.name}
                  </p>
                  <p className="text-[11px] text-slate-500">{r.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
