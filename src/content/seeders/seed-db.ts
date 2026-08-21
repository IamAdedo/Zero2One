import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { getSupabaseClient } from "@/lib/supabase/client";
import { LessonContentSchema, VibeCodingSpecSchema } from "@/content/schema/module-schema";
import type { LessonContentSchema as LessonContentSchemaType } from "@/content/schema/module-schema";
import type { VibeCodingSpecSchema as VibeCodingSpecSchemaType } from "@/content/schema/module-schema";

const __dirname = dirname(fileURLToPath(import.meta.url));

type TrackDir = {
  dir: string;
  slug: string;
};

function findTrackDirs(contentRoot: string): TrackDir[] {
  const tracksDir = join(contentRoot, "tracks");
  const entries = readdirSync(tracksDir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory())
    .map((e) => ({
      dir: join(tracksDir, e.name),
      slug: e.name,
    }));
}

function findJsonFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(".json"))
    .map((e) => join(dir, e.name));
}

function readJsonFile(path: string) {
  const raw = readFileSync(path, "utf-8");
  return JSON.parse(raw);
}

async function seedTrack(supabase: ReturnType<typeof getSupabaseClient>, trackSlug: string) {
  const trackDir = join(__dirname, "..", "content", "tracks", trackSlug);
  const files = findJsonFiles(trackDir);

  let lessonsCreated = 0;
  let vibeSpecsCreated = 0;
  let errors = 0;

  for (const file of files) {
    const raw = readJsonFile(file);

    if (raw.testRunnerType) {
      const parsed = LessonContentSchema.safeParse(raw);
      if (!parsed.success) {
        console.error(`\nValidation failed for ${file}:`);
        console.error(parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n"));
        errors++;
        continue;
      }

      const lesson = parsed.data as LessonContentSchemaType;
      console.log(`  - ${lesson.title} (${lesson.testRunnerType})`);

      const { error: lessonError } = await supabase
        .from("lessons")
        .upsert(
          {
            module_id: raw.moduleId,
            sequence_order: lesson.sequenceOrder,
            title: lesson.title,
            content_md: lesson.contentMd,
            starter_code: lesson.starterCode,
            test_runner_type: lesson.testRunnerType,
            test_suite_json: lesson.testSuiteJson,
          },
          { onConflict: "module_id,sequence_order" },
        );

      if (lessonError) {
        console.error(`    Error upserting lesson: ${lessonError.message}`);
        errors++;
      } else {
        lessonsCreated++;
      }
    } else {
      const parsed = VibeCodingSpecSchema.safeParse(raw);
      if (!parsed.success) {
        console.error(`\nValidation failed for ${file}:`);
        console.error(parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n"));
        errors++;
        continue;
      }

      const spec = parsed.data as VibeCodingSpecSchemaType;
      console.log(`  - ${spec.title} (vibe coding)`);

      const { error: specError } = await supabase
        .from("vibe_coding_specs")
        .upsert(
          {
            module_id: raw.moduleId,
            prd_template: spec.prdTemplate,
            system_rules: spec.systemRules,
            target_prompt: spec.targetPrompt,
            eval_criteria: spec.evalCriteria,
            expected_output_files: spec.expectedOutputFiles,
          },
          { onConflict: "module_id" },
        );

      if (specError) {
        console.error(`    Error upserting vibe spec: ${specError.message}`);
        errors++;
      } else {
        vibeSpecsCreated++;
      }
    }
  }

  return { lessonsCreated, vibeSpecsCreated, errors };
}

async function main() {
  console.log("Seeding Zero2One content...\n");

  const supabase = getSupabaseClient();
  const contentRoot = join(__dirname, "..", "content");
  const trackDirs = findTrackDirs(contentRoot);

  let totalLessons = 0;
  let totalVibeSpecs = 0;
  let totalErrors = 0;

  for (const { dir, slug } of trackDirs) {
    console.log(`Track: ${slug}`);
    const result = await seedTrack(supabase, slug);
    totalLessons += result.lessonsCreated;
    totalVibeSpecs += result.vibeSpecsCreated;
    totalErrors += result.errors;
    console.log("");
  }

  console.log("--- Summary ---");
  console.log(`Lessons created/updated: ${totalLessons}`);
  console.log(`Vibe specs created/updated: ${totalVibeSpecs}`);
  console.log(`Errors: ${totalErrors}`);

  if (totalErrors > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
