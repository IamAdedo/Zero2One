import type { ExecutionRequest, ExecutionResponse } from "@/lib/runner/types";
import { runExecution } from "@/lib/runner";
import { evaluateVibe } from "@/lib/vibe-eval";
import type { VibeEvalRequest, VibeEvalResponse } from "@/lib/vibe-eval/types";
import { evaluatePlacementTrial, getPlacementTrials } from "@/lib/placement/engine";
import type { PlacementTrial } from "@/lib/placement/engine";

export type ApiResult =
  | { type: "execution"; data: ExecutionResponse }
  | { type: "vibe"; data: VibeEvalResponse }
  | { type: "placement"; data: { passed: boolean; score: number } };

export async function routeApiCall(request: {
  kind: "execution" | "vibe" | "placement";
  payload:
    | ExecutionRequest
    | VibeEvalRequest
    | { trial: PlacementTrial; code: string };
}): Promise<ApiResult> {
  if (request.kind === "execution") {
    const data = await runExecution(request.payload as ExecutionRequest);
    return { type: "execution", data };
  }

  if (request.kind === "vibe") {
    const data = await evaluateVibe(request.payload as VibeEvalRequest);
    return { type: "vibe", data };
  }

  const { trial, code } = request.payload as { trial: PlacementTrial; code: string };
  const data = evaluatePlacementTrial(trial, code);
  return { type: "placement", data };
}
