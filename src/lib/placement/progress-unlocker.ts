import type { PlacementChallenge, PlacementResult } from "./types";
import { evaluatePlacementChallenge, computeUnlockReward } from "./placement-evaluator";

export async function runPlacementEvaluation(
  challenge: PlacementChallenge,
  userId: string,
  submittedCode: string,
): Promise<PlacementResult> {
  const { passed, score } = evaluatePlacementChallenge(challenge, submittedCode);
  const { unlockedModuleIds, xpGranted } = computeUnlockReward(challenge, passed);

  return {
    userId,
    trackId: challenge.trackId,
    checkpointModuleOrder: challenge.checkpointModuleOrder,
    passed,
    scorePercentage: score,
    unlockedModuleIds,
    xpGranted,
  };
}
