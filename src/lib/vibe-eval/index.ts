import type { VibeEvalRequest, VibeEvalResponse } from "./types";
import { evaluateVibeSubmission } from "./agent-judge";

export async function evaluateVibe(request: VibeEvalRequest): Promise<VibeEvalResponse> {
  return evaluateVibeSubmission(request);
}

export { evaluateVibeSubmission } from "./agent-judge";
