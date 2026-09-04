import { createServerFn } from "@tanstack/react-start";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getLesson, getModule, getLessons, getModules, getVibeSpec } from "@/data/curriculum";

export interface LessonRecord {
  id: string;
  module_id: string;
  sequence_order: number;
  title: string;
  content_md: string;
  starter_code: string;
  test_runner_type: string;
  test_suite_json: {
    tests: Array<{
      name: string;
      code: string;
      isHidden?: boolean;
    }>;
  };
  created_at: string;
}

export interface ModuleRecord {
  id: string;
  track_id: string;
  sequence_order: number;
  title: string;
  description: string | null;
  is_capstone: boolean;
  created_at: string;
}

export const getLessonById = createServerFn({ method: "GET" })
  .validator((data: { lessonId: string }) => data)
  .handler(async ({ data }) => {
    try {
      const supabase = getSupabaseClient();
      const { data: lesson, error } = await supabase
        .from("lessons")
        .select("*")
        .eq("id", data.lessonId)
        .single();

      if (!error && lesson) {
        return lesson as LessonRecord;
      }
    } catch {
      // Fallback
    }

    const staticLesson = getLesson(data.lessonId);
    if (!staticLesson) {
      throw new Error(`Lesson not found: ${data.lessonId}`);
    }

    return {
      id: staticLesson.id,
      module_id: staticLesson.moduleId,
      sequence_order: staticLesson.order,
      title: staticLesson.title,
      content_md: staticLesson.contentMd,
      starter_code: staticLesson.starterCode,
      test_runner_type: staticLesson.runner,
      test_suite_json: {
        tests: staticLesson.tests.map((t) => ({
          name: t.name,
          code: t.assert,
          isHidden: t.hidden,
        })),
      },
      created_at: new Date().toISOString(),
    } as LessonRecord;
  });

export const getModuleById = createServerFn({ method: "GET" })
  .validator((data: { moduleId: string }) => data)
  .handler(async ({ data }) => {
    try {
      const supabase = getSupabaseClient();
      const { data: module, error } = await supabase
        .from("modules")
        .select("*")
        .eq("id", data.moduleId)
        .single();

      if (!error && module) {
        return module as ModuleRecord;
      }
    } catch {
      // Fallback
    }

    const staticModule = getModule(data.moduleId);
    if (!staticModule) {
      throw new Error(`Module not found: ${data.moduleId}`);
    }

    return {
      id: staticModule.id,
      track_id: staticModule.trackId,
      sequence_order: staticModule.order,
      title: staticModule.title,
      description: staticModule.description,
      is_capstone: Boolean(staticModule.isCapstone),
      created_at: new Date().toISOString(),
    } as ModuleRecord;
  });

export const getLessonsByModule = createServerFn({ method: "GET" })
  .validator((data: { moduleId: string }) => data)
  .handler(async ({ data }) => {
    try {
      const supabase = getSupabaseClient();
      const { data: lessons, error } = await supabase
        .from("lessons")
        .select("*")
        .eq("module_id", data.moduleId)
        .order("sequence_order", { ascending: true });

      if (!error && lessons && lessons.length > 0) {
        return lessons as LessonRecord[];
      }
    } catch {
      // Fallback
    }

    const staticLessons = getLessons(data.moduleId);
    return staticLessons.map((l) => ({
      id: l.id,
      module_id: l.moduleId,
      sequence_order: l.order,
      title: l.title,
      content_md: l.contentMd,
      starter_code: l.starterCode,
      test_runner_type: l.runner,
      test_suite_json: {
        tests: l.tests.map((t) => ({
          name: t.name,
          code: t.assert,
          isHidden: t.hidden,
        })),
      },
      created_at: new Date().toISOString(),
    })) as LessonRecord[];
  });

export const getModulesByTrack = createServerFn({ method: "GET" })
  .validator((data: { trackId: string }) => data)
  .handler(async ({ data }) => {
    try {
      const supabase = getSupabaseClient();
      const { data: modules, error } = await supabase
        .from("modules")
        .select("*")
        .eq("track_id", data.trackId)
        .order("sequence_order", { ascending: true });

      if (!error && modules && modules.length > 0) {
        return modules as ModuleRecord[];
      }
    } catch {
      // Fallback
    }

    const staticModules = getModules(data.trackId);
    return staticModules.map((m) => ({
      id: m.id,
      track_id: m.trackId,
      sequence_order: m.order,
      title: m.title,
      description: m.description,
      is_capstone: Boolean(m.isCapstone),
      created_at: new Date().toISOString(),
    })) as ModuleRecord[];
  });

export const getVibeSpecByModule = createServerFn({ method: "GET" })
  .validator((data: { moduleId: string }) => data)
  .handler(async ({ data }) => {
    try {
      const supabase = getSupabaseClient();
      const { data: spec, error } = await supabase
        .from("vibe_coding_specs")
        .select("*")
        .eq("module_id", data.moduleId)
        .single();

      if (!error && spec) {
        return spec;
      }
    } catch {
      // Fallback
    }

    return getVibeSpec(data.moduleId);
  });
