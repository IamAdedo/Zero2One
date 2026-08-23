import { createServerFn } from "@tanstack/react-start";
import { getSupabaseClient } from "@/lib/supabase/client";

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
    const supabase = getSupabaseClient();
    
    const { data: lesson, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("id", data.lessonId)
      .single();
    
    if (error || !lesson) {
      throw new Error(`Lesson not found: ${data.lessonId}`);
    }
    
    return lesson as LessonRecord;
  });

export const getModuleById = createServerFn({ method: "GET" })
  .validator((data: { moduleId: string }) => data)
  .handler(async ({ data }) => {
    const supabase = getSupabaseClient();
    
    const { data: module, error } = await supabase
      .from("modules")
      .select("*")
      .eq("id", data.moduleId)
      .single();
    
    if (error || !module) {
      throw new Error(`Module not found: ${data.moduleId}`);
    }
    
    return module as ModuleRecord;
  });

export const getLessonsByModule = createServerFn({ method: "GET" })
  .validator((data: { moduleId: string }) => data)
  .handler(async ({ data }) => {
    const supabase = getSupabaseClient();
    
    const { data: lessons, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("module_id", data.moduleId)
      .order("sequence_order", { ascending: true });
    
    if (error) {
      throw new Error(`Failed to fetch lessons: ${error.message}`);
    }
    
    return (lessons ?? []) as LessonRecord[];
  });

export const getModulesByTrack = createServerFn({ method: "GET" })
  .validator((data: { trackId: string }) => data)
  .handler(async ({ data }) => {
    const supabase = getSupabaseClient();
    
    const { data: modules, error } = await supabase
      .from("modules")
      .select("*")
      .eq("track_id", data.trackId)
      .order("sequence_order", { ascending: true });
    
    if (error) {
      throw new Error(`Failed to fetch modules: ${error.message}`);
    }
    
    return (modules ?? []) as ModuleRecord[];
  });

export const getVibeSpecByModule = createServerFn({ method: "GET" })
  .validator((data: { moduleId: string }) => data)
  .handler(async ({ data }) => {
    const supabase = getSupabaseClient();
    
    const { data: spec, error } = await supabase
      .from("vibe_coding_specs")
      .select("*")
      .eq("module_id", data.moduleId)
      .single();
    
    if (error || !spec) {
      return null;
    }
    
    return spec;
  });
