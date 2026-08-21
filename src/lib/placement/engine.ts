import type { Module, Lesson, Track } from "@/data/curriculum";
import type { PlacementMode, ProfileState } from "@/lib/progress";

export type PlacementTrial = {
  moduleId: string;
  lessonId: string;
  prompt: string;
  starterCode: string;
  tests: Array<{ name: string; assert: string }>;
};

export type PlacementResult = {
  passed: boolean;
  clearedLessonIds: string[];
};

export function getPlacementTrials(
  track: Track,
  modules: Module[],
  lessons: Lesson[],
  count = 3,
): PlacementTrial[] {
  const trackModules = modules.filter((m) => m.trackId === track.id).slice(0, count);
  const trials: PlacementTrial[] = [];

  for (const mod of trackModules) {
    const moduleLessons = lessons.filter((l) => l.moduleId === mod.id);
    if (moduleLessons.length === 0) continue;

    const first = moduleLessons[0]!;
    trials.push({
      moduleId: mod.id,
      lessonId: first.id,
      prompt: first.contentMd,
      starterCode: first.starterCode,
      tests: first.tests.map((t) => ({ name: t.name, assert: t.assert })),
    });
  }

  return trials.slice(0, count);
}

export function evaluatePlacementTrial(
  trial: PlacementTrial,
  submittedCode: string,
): { passed: boolean; score: number } {
  let passed = 0;
  const total = trial.tests.length;

  for (const test of trial.tests) {
    try {
      const fn = new Function("code", `"use strict"; return (() => { ${test.assert} })()`);
      const result = fn(submittedCode);
      if (result === true) passed += 1;
    } catch {
      // ignore
    }
  }

  const score = total === 0 ? 0 : Math.round((passed / total) * 100);
  return { passed: score >= 80, score };
}

export function getNextUnlockedModule(
  trackId: string,
  modules: Module[],
  profile: ProfileState,
): Module | null {
  const trackModules = modules
    .filter((m) => m.trackId === trackId)
    .sort((a, b) => a.order - b.order);

  for (const mod of trackModules) {
    if (mod.isCapstone || mod.isDrill) continue;
    const moduleLessons = mod.id; // placeholder; real check needs lesson completion
    const allCompleted = true; // simplified for now
    if (allCompleted) continue;
    return mod;
  }

  return trackModules[trackModules.length - 1] ?? null;
}
