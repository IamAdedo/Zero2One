import type { ExecutionRequest, ExecutionResponse, TestResult } from "./types";

type WebContainerInstance = {
  mount: (files: Record<string, { file: { contents: string } }>) => Promise<void>;
  spawn: (command: string) => Promise<{
    output: (stream: { tee: (fn: (chunk: string) => void) => void }) => Promise<void>;
    exit: () => Promise<{ code: number }>;
  }>;
};

let webcontainerPromise: Promise<WebContainerInstance> | null = null;

async function getWebContainer(): Promise<WebContainerInstance> {
  if (!webcontainerPromise) {
    webcontainerPromise = import("@webcontainer/api").then((mod) => {
      const instance = mod.WebContainer as unknown as () => Promise<WebContainerInstance>;
      return instance();
    });
  }
  return webcontainerPromise;
}

function parseVitestOutput(stdout: string, hiddenSet: Set<string>): TestResult[] {
  const results: TestResult[] = [];
  const lines = stdout.split("\n");

  for (const line of lines) {
    const passMatch = line.match(/✓\s+(\S+)\s+\((\d+)\s*ms\)/);
    if (passMatch) {
      results.push({
        name: passMatch[1],
        passed: true,
        hidden: hiddenSet.has(passMatch[1]),
        durationMs: Number.parseInt(passMatch[2], 10),
      });
      continue;
    }

    const failMatch = line.match(/✗\s+(\S+)\s+\((\d+)\s*ms\)/);
    if (failMatch) {
      results.push({
        name: failMatch[1],
        passed: false,
        hidden: hiddenSet.has(failMatch[1]),
        error: "Test failed",
        durationMs: Number.parseInt(failMatch[2], 10),
      });
      continue;
    }

    const errorMatch = line.match(/Expected: (.*?)\s+Received: (.*)/);
    if (errorMatch) {
      const last = results[results.length - 1];
      if (last && !last.passed) {
        last.error = `Expected: ${errorMatch[1].trim()} | Received: ${errorMatch[2].trim()}`;
      }
    }
  }

  return results;
}

export async function runWebContainerExecution(
  request: ExecutionRequest,
): Promise<ExecutionResponse> {
  const logs: string[] = [];
  const started = performance.now();

  try {
    const wc = await getWebContainer();

    const files: Record<string, { file: { contents: string } }> = {
      "index.ts": {
        file: { contents: request.code },
      },
      "index.test.ts": {
        file: {
          contents: request.testSuiteJson.tests
            .map((t) => `test('${t.name}', () => { ${t.code} })`)
            .join("\n"),
        },
      },
      "package.json": {
        file: {
          contents: JSON.stringify({
            name: "zero2one-lesson",
            version: "1.0.0",
            type: "module",
            scripts: { test: "vitest run" },
            devDependencies: { vitest: "^3.0.0", "@webcontainer/api": "^1.0.0" },
          }),
        },
      },
      "tsconfig.json": {
        file: {
          contents: JSON.stringify({
            compilerOptions: {
              target: "ES2022",
              module: "ESNext",
              moduleResolution: "bundler",
              strict: true,
            },
          }),
        },
      },
    };

    await wc.mount(files);

    const installProcess = await wc.spawn("npm");
    logs.push("installing dependencies...");
    await installProcess.output({
      tee: (fn) => (chunk: string) => {
        logs.push(chunk);
        fn(chunk);
      },
    });
    const installExit = await installProcess.exit();
    if (installExit.code !== 0) {
      throw new Error(`npm install failed with code ${installExit.code}`);
    }

    const testProcess = await wc.spawn("npm");
    logs.push("running tests...");
    await testProcess.output({
      tee: (fn) => (chunk: string) => {
        logs.push(chunk);
        fn(chunk);
      },
    });
    const testExit = await testProcess.exit();

    const stdout = logs.join("\n");
    const hiddenSet = new Set(
      request.testSuiteJson.tests.filter((t) => t.hidden).map((t) => t.name),
    );
    const testResults = parseVitestOutput(stdout, hiddenSet);
    const executionTimeMs = Math.round(performance.now() - started);

    return {
      success: testExit.code === 0 && testResults.every((r) => r.passed),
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
