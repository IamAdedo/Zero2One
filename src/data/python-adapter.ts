import { pythonTrack, pythonCourses, pythonModules, pythonLessons } from "@/data/python-curriculum";
import type { Track } from "@/data/curriculum";
import type { TestCase } from "@/data/curriculum";
import type { Module as DomainModule, Lesson as DomainLesson } from "@/lib/domain/types";

const TS = "2025-01-01T00:00:00.000Z";

/** Domain Track -> legacy catalog Track shape. */
export function toLegacyTrack(track: DomainTrackLike): Track {
  return {
    id: track.id,
    slug: track.slug,
    title: track.title,
    type: track.type,
    primaryLanguage: track.primaryLanguage,
    description: track.description,
    estimatedHours: track.estimatedHours,
    stack: track.stack,
  };
}

type DomainTrackLike = {
  id: string;
  slug: string;
  title: string;
  type: Track["type"];
  primaryLanguage: string;
  description: string;
  estimatedHours: number;
  stack: string[];
};

/** Domain Module -> legacy catalog Module shape. */
function toLegacyModule(m: DomainModule) {
  return {
    id: m.id,
    trackId: m.courseId,
    order: m.sequenceOrder,
    title: m.title,
    description: m.description,
    isCapstone: m.isCapstone,
    isDrill: m.isDrill,
  };
}

/** Domain Lesson -> legacy catalog Lesson shape (workspace-compatible). */
function toLegacyLesson(l: DomainLesson) {
  return {
    id: l.id,
    moduleId: l.moduleId,
    order: l.sequenceOrder,
    title: l.title,
    language: l.language ?? "python",
    runner: "pyodide" as const,
    contentMd: l.contentMd,
    starterCode: l.starterCode ?? "",
    tests: (l.testSuiteJson?.tests ?? []).map((t: TestCase) => ({
      name: t.name,
      assert: t.assert,
      hidden: t.hidden,
    })),
  };
}

export const pythonLegacyTrack: Track = toLegacyTrack(pythonTrack);

export const pythonLegacyModules = pythonModules
  .map(toLegacyModule)
  .map((m) => ({ ...m, trackId: pythonTrack.id }));

export const pythonLegacyLessons = pythonLessons.map(toLegacyLesson);

export const pythonLegacyCourses = pythonCourses.map((c) => ({
  id: c.id,
  slug: c.slug,
  title: c.title,
  technology: c.technology,
  category: (c.category.toUpperCase() as "BACKEND") || "BACKEND",
  description: c.description,
  moduleIds: pythonModules.filter((m) => m.courseId === c.id).map((m) => m.id),
  checkpointModuleIds: pythonModules
    .filter((m) => m.courseId === c.id)
    .slice(0, 1)
    .map((m) => m.id),
  estimatedMinutes: c.estimatedMinutes,
  icon: "PY",
}));

export const pythonSeed = {
  track: pythonLegacyTrack,
  modules: pythonLegacyModules,
  lessons: pythonLegacyLessons,
  courses: pythonLegacyCourses,
  timestamps: TS,
};
