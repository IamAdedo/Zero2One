import { createServerFn } from "@tanstack/react-start";
import { getSupabaseClient } from "@/lib/supabase/client";
import { runLesson } from "@/lib/runners";
import { evaluateVibeSubmission } from "@/lib/vibe-eval";
import type { LessonRecord } from "./lesson";
import type { Lesson, TestCase } from "@/data/curriculum";
import type { VibeEvalRequest } from "@/lib/vibe-eval/types";

function lessonRecordToLesson(record: LessonRecord): Lesson {
  return {
    id: record.id,
    moduleId: record.module_id,
    order: record.sequence_order,
    title: record.title,
    contentMd: record.content_md,
    starterCode: record.starter_code,
    language: "",
    runner: record.test_runner_type as Lesson["runner"],
    tests: record.test_suite_json.tests.map((t) => ({
      name: t.name,
      assert: t.code,
      hidden: t.isHidden,
    })),
  };
}

export const executeLesson = createServerFn({ method: "POST" })
  .validator((data: { lessonId: string; code: string }) => data)
  .handler(async ({ data }) => {
    const supabase = getSupabaseClient();
    
    const { data: lessonRecord, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("id", data.lessonId)
      .single();
    
    if (error || !lessonRecord) {
      throw new Error(`Lesson not found: ${data.lessonId}`);
    }
    
    const lesson = lessonRecordToLesson(lessonRecord as LessonRecord);
    const outcome = await runLesson(lesson, data.code);
    
    return outcome;
  });

export const evaluateVibe = createServerFn({ method: "POST" })
  .validator((data: VibeEvalRequest) => data)
  .handler(async ({ data }) => {
    const result = await evaluateVibeSubmission(data);
    return result;
  });

export const evaluatePlacement = createServerFn({ method: "POST" })
  .validator((data: { 
    trialId: string; 
    code: string; 
    lessonId: string; 
  }) => data)
  .handler(async ({ data }) => {
    const supabase = getSupabaseClient();
    
    const { data: lessonRecord, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("id", data.lessonId)
      .single();
    
    if (error || !lessonRecord) {
      throw new Error(`Lesson not found: ${data.lessonId}`);
    }
    
    const lesson = lessonRecordToLesson(lessonRecord as LessonRecord);
    const outcome = await runLesson(lesson, data.code);
    
    return {
      passed: outcome.passed,
      results: outcome.results,
      score: outcome.results.filter((r) => r.passed).length / Math.max(1, outcome.results.length) * 100,
    };
  });
