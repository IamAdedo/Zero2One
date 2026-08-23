import type { PlacementChallenge, PlacementResult } from "./types";

export function evaluatePlacementChallenge(
  challenge: PlacementChallenge,
  submittedCode: string,
): { passed: boolean; score: number } {
  let weightedScore = 0;
  let totalWeight = 0;

  for (const test of challenge.testSuiteJson.tests) {
    totalWeight += test.weight;
    try {
      const fn = new Function("code", `"use strict"; return (() => { ${test.code} })()`);
      const result = fn(submittedCode);
      if (result === true) weightedScore += test.weight;
    } catch {
      // ignore
    }
  }

  const score = totalWeight === 0 ? 0 : Math.round((weightedScore / totalWeight) * 100);
  return { passed: score >= 85, score };
}

export function computeUnlockReward(
  challenge: PlacementChallenge,
  passed: boolean,
): Pick<PlacementResult, "unlockedModuleIds" | "xpGranted"> {
  if (!passed) return { unlockedModuleIds: [], xpGranted: 0 };

  const skippedCount = challenge.checkpointModuleOrder;
  const xpGranted = skippedCount * 25;
  const unlockedModuleIds = Array.from(
    { length: skippedCount },
    (_, i) => `${challenge.trackId}-m${i + 1}`,
  );

  return { unlockedModuleIds, xpGranted };
}
