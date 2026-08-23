import type { ExecutionRequest, ExecutionResponse, TestResult } from "./types";

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.mjs";

type PyodideInstance = {
  runPython: (code: string) => unknown;
  setStdout: (opts: { batched: (s: string) => void }) => void;
  setStderr: (opts: { batched: (s: string) => void }) => void;
};

type PyodideModule = {
  loadPyodide: (options: { indexURL: string }) => Promise<PyodideInstance>;
};

let pyodidePromise: Promise<PyodideModule> | null = null;

async function getPyodide() {
  if (!pyodidePromise) {
    pyodidePromise = import(/* @vite-ignore */ PYODIDE_URL) as Promise<PyodideModule>;
  }
  const mod = await pyodidePromise;
  return mod.loadPyodide;
}

export async function runPythonExecution(request: ExecutionRequest): Promise<ExecutionResponse> {
  const logs: string[] = [];
  const started = performance.now();

  try {
    const loadPyodide = await getPyodide();
    const pyodide = await loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/",
    });

    pyodide.setStdout({ batched: (s: string) => logs.push(s) });
    pyodide.setStderr({ batched: (s: string) => logs.push(`stderr: ${s}`) });

    pyodide.runPython(`
import sys
from io import StringIO
sys.stdout = StringIO()
sys.stderr = StringIO()
`);

    pyodide.runPython(request.code);

    const stdout = pyodide.runPython("sys.stdout.getvalue()");
    const stderr = pyodide.runPython("sys.stderr.getvalue()");
    if (typeof stdout === "string" && stdout) logs.push(stdout);
    if (typeof stderr === "string" && stderr) logs.push(`stderr: ${stderr}`);

    const testResults: TestResult[] = request.testSuiteJson.tests.map((test) => {
      const testStarted = performance.now();
      try {
        const result = pyodide.runPython(`bool(${test.code})`);
        const passed = result === true;
        return {
          name: test.name,
          passed,
          hidden: test.hidden,
          error: passed ? undefined : "assertion returned false",
          durationMs: Math.round(performance.now() - testStarted),
        };
      } catch (error) {
        return {
          name: test.name,
          passed: false,
          hidden: test.hidden,
          error: (error as Error).message,
          durationMs: Math.round(performance.now() - testStarted),
        };
      }
    });

    const executionTimeMs = Math.round(performance.now() - started);
    return {
      success: testResults.every((r) => r.passed),
      logs,
      testResults,
      executionTimeMs,
    };
  } catch (error) {
    return {
      success: false,
      logs: [...logs, `runtime error: ${(error as Error).message}`],
      testResults: request.testSuiteJson.tests.map((t) => ({
        name: t.name,
        passed: false,
        hidden: t.hidden,
        error: "module failed to load",
        durationMs: 0,
      })),
      executionTimeMs: Math.round(performance.now() - started),
    };
  }
}
