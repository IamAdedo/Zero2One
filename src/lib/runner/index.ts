import type { ExecutionRequest, ExecutionResponse } from "./types";
import { runPythonExecution } from "./pyodide";
import { runWebContainerExecution } from "./webcontainer";

export async function runExecution(request: ExecutionRequest): Promise<ExecutionResponse> {
  if (request.language === "python") {
    return runPythonExecution(request);
  }

  return runWebContainerExecution(request);
}

export type { ExecutionRequest, ExecutionResponse, TestResult } from "./types";
