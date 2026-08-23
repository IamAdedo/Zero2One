import type { SeedPayload } from "./schema";
import { tracks, modules, lessons, vibeSpecs } from "@/data/curriculum";

export function buildSeedPayload(): SeedPayload {
  const trackMap = new Map(tracks.map((t) => [t.id, t.slug]));

  const seedModules = modules
    .filter((m) => trackMap.has(m.trackId))
    .map((m) => ({
      trackSlug: trackMap.get(m.trackId)!,
      sequenceOrder: m.order,
      title: m.title,
      description: m.description,
      isCapstone: m.isCapstone ?? false,
      isDrill: m.isDrill ?? false,
    }));

  const moduleSlugMap = new Map(
    modules.map((m) => [m.id, `${trackMap.get(m.trackId)}-m${m.order}`]),
  );

  const seedLessons = lessons
    .filter((l) => moduleSlugMap.has(l.moduleId))
    .map((l) => ({
      moduleSlug: moduleSlugMap.get(l.moduleId)!,
      sequenceOrder: l.order,
      title: l.title,
      contentMd: l.contentMd,
      starterCode: l.starterCode,
      language: l.language as SeedPayload["lessons"][number]["language"],
      runner: l.runner,
      tests: l.tests.map((t) => ({
        name: t.name,
        assert: t.assert,
        hidden: t.hidden,
      })),
    }));

  const seedVibeSpecs = Object.entries(vibeSpecs).map(([moduleId, spec]) => ({
    moduleSlug: moduleSlugMap.get(moduleId) ?? moduleId,
    prdTemplate: spec.prd,
    systemRules: spec.systemRules,
    targetPrompt: spec.targetPrompt,
    evalCriteria: spec.evalCriteria,
    expectedOutputFiles: spec.expectedFiles,
  }));

  const achievements: SeedPayload["achievements"] = [
    {
      code: "first_test",
      title: "First Test",
      description: "Pass your first lesson test suite.",
      iconName: "FlaskConical",
    },
    {
      code: "streak_7",
      title: "7-Day Streak",
      description: "Maintain a 7-day learning streak.",
      iconName: "Flame",
    },
    {
      code: "streak_30",
      title: "30-Day Streak",
      description: "Maintain a 30-day learning streak.",
      iconName: "Flame",
    },
    {
      code: "capstone_1",
      title: "Capstone Completer",
      description: "Complete your first capstone project.",
      iconName: "Trophy",
    },
    {
      code: "test_out",
      title: "Test Out Elite",
      description: "Test out of a track using placement diagnostics.",
      iconName: "Zap",
    },
  ];

  return {
    tracks: tracks.map((t) => ({
      title: t.title,
      slug: t.slug,
      type: t.type,
      primaryLanguage: t.primaryLanguage,
      description: t.description,
      estimatedHours: t.estimatedHours,
    })),
    modules: seedModules,
    lessons: seedLessons,
    vibeSpecs: seedVibeSpecs,
    achievements,
  };
}
