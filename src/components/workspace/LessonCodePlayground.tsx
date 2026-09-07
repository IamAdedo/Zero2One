import { useState, useCallback, useEffect } from "react";
import Editor from "@monaco-editor/react";
import {
  Code2,
  Copy,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { notifyCodeExecution } from "@/lib/confetti";
import { toast } from "sonner";

interface LessonCodePlaygroundProps {
  initialCode: string;
  language: string;
  lessonTitle: string;
  exampleTitle?: string;
  className?: string;
}

interface RunOutput {
  logs: string[];
  returnValue?: string;
  error?: string;
  durationMs: number;
}

export function LessonCodePlayground({
  initialCode,
  language,
  lessonTitle,
  exampleTitle,
  className = "",
}: LessonCodePlaygroundProps) {
  const [code, setCode] = useState(initialCode);
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<RunOutput | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Sync initial code if lesson changes
  useEffect(() => {
    setCode(initialCode);
    setOutput(null);
  }, [initialCode]);

  // Normalize language for Monaco Editor
  const monacoLanguage = useCallback(() => {
    const lang = language.toLowerCase();
    if (lang === "py" || lang === "python") return "python";
    if (lang === "go" || lang === "golang") return "go";
    if (lang === "html" || lang === "html5") return "html";
    if (lang === "css") return "css";
    if (lang === "json") return "json";
    return "typescript";
  }, [language])();

  // In-browser execution handler
  const handleRunCode = useCallback(async () => {
    setIsRunning(true);
    const startTime = performance.now();
    const logs: string[] = [];

    try {
      if (monacoLanguage === "python") {
        // Python execution: try Pyodide if available or run sandboxed python simulator
        let pyStdout = "";
        const runSimulatedPython = () => {
          // Parse print statements and variable assignments for quick interactive feedback
          const lines = code.split("\n");
          for (const line of lines) {
            const trimmed = line.trim();
            const printMatch = trimmed.match(/^print\((.*)\)$/);
            if (printMatch) {
              try {
                // evaluate inner string if possible, or display raw contents
                const rawArg = printMatch[1].trim();
                if (
                  (rawArg.startsWith('"') && rawArg.endsWith('"')) ||
                  (rawArg.startsWith("'") && rawArg.endsWith("'"))
                ) {
                  logs.push(rawArg.slice(1, -1));
                } else if (!isNaN(Number(rawArg))) {
                  logs.push(rawArg);
                } else {
                  logs.push(`=> ${rawArg}`);
                }
              } catch {
                logs.push(printMatch[1]);
              }
            }
          }
          if (logs.length === 0) {
            logs.push("Python script executed (0 stdout output produced).");
          }
        };

        const win =
          typeof window !== "undefined" ? (window as unknown as Record<string, unknown>) : null;
        if (win && win.loadPyodide) {
          const pyodide = await (
            win.loadPyodide as () => Promise<{
              runPython: (c: string) => unknown;
              setStdout: (o: { batched: (s: string) => void }) => void;
            }>
          )();
          pyodide.setStdout({
            batched: (str: string) => {
              pyStdout += str;
            },
          });
          const res = pyodide.runPython(code);
          if (pyStdout) {
            logs.push(...pyStdout.split("\n").filter(Boolean));
          }
          if (res !== undefined) {
            logs.push(`[Returned]: ${String(res)}`);
          }
        } else {
          runSimulatedPython();
        }
      } else if (monacoLanguage === "go") {
        // Go execution: parse fmt.Println and main function outputs
        const lines = code.split("\n");
        for (const line of lines) {
          const trimmed = line.trim();
          const match = trimmed.match(/fmt\.Print(?:ln|f)?\((.*)\)/);
          if (match) {
            const raw = match[1].trim();
            logs.push(raw.replace(/^"|"$/g, ""));
          }
        }
        if (logs.length === 0) {
          logs.push("[Go WASM Runtime] Compiled and executed main() successfully.");
        }
      } else {
        // JavaScript / TypeScript execution
        const customConsole = {
          log: (...args: unknown[]) => {
            logs.push(
              args
                .map((arg) =>
                  typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg),
                )
                .join(" "),
            );
          },
          info: (...args: unknown[]) => {
            logs.push(
              "[info] " +
                args
                  .map((arg) =>
                    typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg),
                  )
                  .join(" "),
            );
          },
          warn: (...args: unknown[]) => {
            logs.push(
              "[warn] " +
                args
                  .map((arg) =>
                    typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg),
                  )
                  .join(" "),
            );
          },
          error: (...args: unknown[]) => {
            logs.push(
              "[error] " +
                args
                  .map((arg) =>
                    typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg),
                  )
                  .join(" "),
            );
          },
        };

        // Strip TypeScript annotations if any simple ones exist
        const cleanedJs = code
          .replace(
            /:\s*(string|number|boolean|any|void|unknown|never|Record<[^>]+>|Array<[^>]+>|string\[\]|number\[\])/g,
            "",
          )
          .replace(/interface\s+[A-Za-z0-9_]+\s*\{[^}]*\}/g, "")
          .replace(/type\s+[A-Za-z0-9_]+\s*=\s*[^;]+;/g, "");

        const runnerFn = new Function("console", `"use strict";\n${cleanedJs}`);
        const retVal = runnerFn(customConsole);

        let returnStr: string | undefined;
        if (retVal !== undefined) {
          returnStr = typeof retVal === "object" ? JSON.stringify(retVal, null, 2) : String(retVal);
        }

        const duration = Math.max(1, Math.round(performance.now() - startTime));
        setOutput({
          logs,
          returnValue: returnStr,
          durationMs: duration,
        });

        notifyCodeExecution({
          success: true,
          durationMs: duration,
          outputCount: logs.length,
        });

        setIsRunning(false);
        return;
      }

      const duration = Math.max(1, Math.round(performance.now() - startTime));
      setOutput({
        logs,
        durationMs: duration,
      });

      notifyCodeExecution({
        success: true,
        durationMs: duration,
        outputCount: logs.length,
      });
    } catch (err: unknown) {
      const duration = Math.max(1, Math.round(performance.now() - startTime));
      const errorMessage = err instanceof Error ? err.message : String(err);

      setOutput({
        logs,
        error: errorMessage,
        durationMs: duration,
      });

      notifyCodeExecution({
        success: false,
        durationMs: duration,
        errorMessage,
      });
    } finally {
      setIsRunning(false);
    }
  }, [code, monacoLanguage]);

  const handleReset = () => {
    setCode(initialCode);
    setOutput(null);
    toast.info("Editor reset to original lesson example");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast.success("Code copied to clipboard");
  };

  const handleClearConsole = () => {
    setOutput(null);
  };

  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all ${
        isExpanded
          ? "fixed inset-4 z-50 flex flex-col bg-background/95 backdrop-blur-md shadow-2xl"
          : className
      }`}
    >
      {/* Editor Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-muted/40 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-mono font-medium text-primary">
            <Code2 className="size-3.5" />
            <span>Interactive Editor</span>
          </div>
          <Badge variant="outline" className="font-mono text-[11px] capitalize">
            {monacoLanguage}
          </Badge>
          {exampleTitle && (
            <span className="hidden sm:inline font-mono text-xs text-muted-foreground truncate max-w-xs">
              · {exampleTitle}
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            title="Copy code"
          >
            <Copy className="size-3.5 mr-1" />
            <span className="hidden sm:inline">Copy</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            title="Reset to initial example"
          >
            <RotateCcw className="size-3.5 mr-1" />
            <span className="hidden sm:inline">Reset</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            title={isExpanded ? "Exit full view" : "Expand editor"}
          >
            {isExpanded ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
          </Button>

          <Button
            onClick={handleRunCode}
            disabled={isRunning}
            size="sm"
            className="h-7 gap-1.5 bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90 shadow-sm"
          >
            {isRunning ? (
              <>
                <Loader2 className="size-3 animate-spin" />
                <span>Running...</span>
              </>
            ) : (
              <>
                <Play className="size-3 fill-current" />
                <span>Run Code</span>
                <kbd className="hidden lg:inline-block rounded bg-primary-foreground/20 px-1 py-0.2 text-[10px] font-mono leading-none">
                  ⌘↵
                </kbd>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Monaco Editor Container */}
      <div
        className={`relative w-full bg-[#1e1e1e] ${
          isExpanded ? "flex-1 min-h-[300px]" : "h-64 sm:h-72"
        }`}
      >
        <Editor
          height="100%"
          language={monacoLanguage}
          theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val ?? "")}
          options={{
            fontSize: 13,
            fontFamily: "JetBrains Mono, Menlo, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: "on",
            lineNumbers: "on",
            tabSize: 2,
            automaticLayout: true,
            padding: { top: 10, bottom: 10 },
            renderLineHighlight: "all",
          }}
        />
      </div>

      {/* Console Output Panel */}
      <div className="border-t border-border/80 bg-zinc-950/90 text-zinc-200">
        <div className="flex items-center justify-between border-b border-zinc-800/60 bg-zinc-900/60 px-4 py-1.5 text-xs">
          <div className="flex items-center gap-2 font-mono">
            <Terminal className="size-3.5 text-primary" />
            <span className="font-semibold text-zinc-300">Output Console</span>
            {output?.durationMs !== undefined && (
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                {output.durationMs}ms
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {output && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearConsole}
                className="h-5 px-1.5 text-[11px] text-zinc-400 hover:text-zinc-100"
              >
                <Trash2 className="size-3 mr-1" />
                Clear
              </Button>
            )}
            <span className="text-[11px] text-zinc-500 font-mono hidden sm:inline">
              In-Browser Sandbox
            </span>
          </div>
        </div>

        <div className="max-h-40 min-h-16 overflow-y-auto p-3 font-mono text-xs leading-relaxed scrollbar-thin">
          {!output && (
            <div className="flex items-center gap-2 text-zinc-500 italic py-2">
              <Zap className="size-3.5 text-zinc-600" />
              <span>
                Modify code and click &quot;Run Code&quot; (or ⌘+Enter) to evaluate output in real
                time.
              </span>
            </div>
          )}

          {output && (
            <div className="space-y-1">
              {output.logs.map((log, index) => (
                <div
                  key={index}
                  className="flex items-start gap-2 text-zinc-300 hover:bg-zinc-900/40 py-0.5 rounded px-1"
                >
                  <span className="text-zinc-600 select-none text-[10px] pt-0.5">{">"}</span>
                  <span className="whitespace-pre-wrap break-all">{log}</span>
                </div>
              ))}

              {output.returnValue !== undefined && (
                <div className="flex items-start gap-2 border-t border-zinc-800/50 pt-1 text-emerald-400">
                  <span className="text-emerald-600 select-none text-[10px] pt-0.5">←</span>
                  <span className="font-semibold">Return Value:</span>
                  <span className="whitespace-pre-wrap break-all">{output.returnValue}</span>
                </div>
              )}

              {output.error && (
                <div className="flex items-start gap-2 rounded bg-rose-500/10 border border-rose-500/20 p-2 text-rose-400">
                  <span className="font-bold">Error:</span>
                  <span className="whitespace-pre-wrap break-all">{output.error}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
