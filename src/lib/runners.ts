import type { Lesson, TestCase } from "@/data/curriculum";

export type TestResult = {
  name: string;
  hidden: boolean;
  passed: boolean;
  message?: string | undefined;
};

export type RunOutcome = {
  logs: string[];
  results: TestResult[];
  passed: boolean;
  durationMs: number;
};

/**
 * JS/TS harness. In production this boots the WebContainer service-worker
 * runtime; in the browser sandbox we evaluate the CommonJS module in an
 * isolated function scope with a captured console.
 */
function runJsHarness(code: string, tests: TestCase[]): Omit<RunOutcome, "durationMs"> {
  const logs: string[] = [];
  const sandboxConsole = {
    log: (...args: unknown[]) => logs.push(args.map(stringify).join(" ")),
    error: (...args: unknown[]) => logs.push(`error: ${args.map(stringify).join(" ")}`),
  };

  let exports: Record<string, unknown> = {};
  try {
    const moduleObj = { exports: {} as Record<string, unknown> };
    // eslint-disable-next-line no-new-func
    const factory = new Function("module", "exports", "console", `"use strict";\n${code}`);
    factory(moduleObj, moduleObj.exports, sandboxConsole);
    exports = moduleObj.exports;
  } catch (error) {
    logs.push(`compile error: ${(error as Error).message}`);
    return {
      logs,
      results: tests.map((t) => ({
        name: t.name,
        hidden: !!t.hidden,
        passed: false,
        message: "module failed to load",
      })),
      passed: false,
    };
  }

  const names = Object.keys(exports);
  const values = names.map((n) => exports[n]);

  const results = tests.map((test) => {
    try {
      // eslint-disable-next-line no-new-func
      const fn = new Function(...names, `"use strict"; return (${test.assert});`);
      const ok = fn(...values) === true;
      return {
        name: test.name,
        hidden: !!test.hidden,
        passed: ok,
        message: ok ? undefined : "assertion returned false",
      };
    } catch (error) {
      return {
        name: test.name,
        hidden: !!test.hidden,
        passed: false,
        message: (error as Error).message,
      };
    }
  });

  return { logs, results, passed: results.every((r) => r.passed) };
}

type PyodideRuntime = {
  runPython: (code: string) => unknown;
  setStdout: (opts: { batched: (s: string) => void }) => void;
};

let pyodidePromise: Promise<PyodideRuntime> | null = null;

async function loadPyodide(): Promise<PyodideRuntime> {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = new Promise<PyodideRuntime>((resolve, reject) => {
    const src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    const script = existing ?? document.createElement("script");
    const boot = async () => {
      try {
        const factory = (window as unknown as { loadPyodide: (o: object) => Promise<PyodideRuntime> })
          .loadPyodide;
        resolve(
          await factory({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" }),
        );
      } catch (error) {
        reject(error as Error);
      }
    };
    if (existing) {
      void boot();
      return;
    }
    script.src = src;
    script.onload = boot;
    script.onerror = () => reject(new Error("Failed to load the Python runtime"));
    document.head.appendChild(script);
  });
  return pyodidePromise;
}

async function runPythonHarness(
  code: string,
  tests: TestCase[],
): Promise<Omit<RunOutcome, "durationMs">> {
  const logs: string[] = [];
  let py: PyodideRuntime;
  try {
    py = await loadPyodide();
    py.setStdout({ batched: (s) => logs.push(s) });
    py.runPython(code);
  } catch (error) {
    logs.push(`runtime error: ${(error as Error).message}`);
    return {
      logs,
      results: tests.map((t) => ({
        name: t.name,
        hidden: !!t.hidden,
        passed: false,
        message: "module failed to load",
      })),
      passed: false,
    };
  }

  const results = tests.map((test) => {
    try {
      const ok = py.runPython(`bool(${test.assert})`) === true;
      return { name: test.name, hidden: !!test.hidden, passed: ok };
    } catch (error) {
      return {
        name: test.name,
        hidden: !!test.hidden,
        passed: false,
        message: (error as Error).message,
      };
    }
  });

  return { logs, results, passed: results.every((r) => r.passed) };
}

export async function runLesson(lesson: Lesson, code: string): Promise<RunOutcome> {
  const started = performance.now();
  const outcome =
    lesson.runner === "pyodide"
      ? await runPythonHarness(code, lesson.tests)
      : runJsHarness(code, lesson.tests);
  return { ...outcome, durationMs: Math.round(performance.now() - started) };
}

export function runnerLabel(runner: Lesson["runner"]) {
  return {
    webcontainer: "WebContainer",
    pyodide: "Pyodide WASM",
    wasm: "WASM worker",
    judge0: "Judge0 container",
  }[runner];
}

function stringify(value: unknown) {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
