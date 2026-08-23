import { MicroModuleSchema, CareerTrackSchema, CourseSchema } from "@/lib/content/schemas";

const SAMPLE_MODULE = {
  id: "11111111-1111-1111-1111-111111111111",
  moduleSlug: "go-syntax",
  title: "Go Syntax & Types",
  lesson: {
    markdownContent: "# Lesson\n\nLearn Go types.",
    keyTakeaways: ["Go is statically typed", "Use `:=` for inference"],
    demoCode: { "main.go": "package main\n\nfunc main() {}" },
  },
  drill: {
    instructions: "Implement sum().",
    starterCode: { "main.go": "func sum(a, b int) int { return 0 }" },
    solutionCode: { "main.go": "func sum(a, b int) int { return a + b }" },
    testSuite: [
      { id: "t1", description: "sums two numbers", assertion: "sum(1,2) === 3", isHidden: false },
    ],
  },
  meta: { xpReward: 50, estimatedMinutes: 10 },
};

const SAMPLE_COURSE = {
  id: "js-fundamentals",
  slug: "javascript-fundamentals",
  title: "JavaScript Fundamentals",
  technology: "JavaScript",
  category: "FRONTEND",
  description: "Learn JS from scratch.",
  moduleIds: ["m1"],
  checkpointModuleIds: ["m1"],
  estimatedMinutes: 180,
  icon: "JS",
};

const SAMPLE_TRACK = {
  id: "22222222-2222-2222-2222-222222222222",
  slug: "backend-engineering",
  title: "Backend Engineering",
  description: "Master backend systems.",
  targetRole: "Senior Backend Engineer",
  courseIds: ["js-fundamentals"],
  estimatedHours: 40,
  totalModules: 50,
};

export async function runIntegrationTests() {
  const results: Array<{ name: string; passed: boolean; error?: string }> = [];

  results.push({
    name: "MicroModuleSchema validation",
    passed: MicroModuleSchema.safeParse(SAMPLE_MODULE).success,
  });

  results.push({
    name: "CourseSchema validation",
    passed: CourseSchema.safeParse(SAMPLE_COURSE).success,
  });

  results.push({
    name: "CareerTrackSchema validation",
    passed: CareerTrackSchema.safeParse(SAMPLE_TRACK).success,
  });

  const pyodideAvailable = typeof window !== "undefined" && "SharedArrayBuffer" in window;
  results.push({
    name: "SharedArrayBuffer available for WASM",
    passed: pyodideAvailable,
    error: pyodideAvailable
      ? undefined
      : "SharedArrayBuffer not available; COOP/COEP headers may be missing",
  });

  const moduleParse = MicroModuleSchema.safeParse(SAMPLE_MODULE);
  if (moduleParse.success) {
    const mod = moduleParse.data;
    const lessonPhaseOk = !!mod.lesson.markdownContent && Array.isArray(mod.lesson.keyTakeaways);
    const drillPhaseOk = Array.isArray(mod.drill.testSuite) && mod.drill.testSuite.length > 0;
    results.push({
      name: "Dual-phase structure: lesson + drill present",
      passed: lessonPhaseOk && drillPhaseOk,
      error: !lessonPhaseOk || !drillPhaseOk ? "Missing lesson or drill fields" : undefined,
    });
  }

  console.table(results);
  const failed = results.filter((r) => !r.passed);
  if (failed.length > 0) {
    console.error("Failed tests:", failed);
    process.exit(1);
  }
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  runIntegrationTests().catch((error) => {
    console.error("Fatal:", error);
    process.exit(1);
  });
}
