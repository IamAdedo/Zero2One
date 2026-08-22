import { z } from "zod";
import type { PathwayType, CourseCategory } from "@/lib/seed/schema";

export const PathwayTypeEnum = z.enum(["TRACK", "COURSE"]);
export const CourseCategoryEnum = z.enum([
  "BACKEND",
  "FRONTEND",
  "DEVOPS",
  "AI_ENGINEERING",
  "SYSTEMS",
]);

export const CareerTrackSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  targetRole: z.string(),
  courseIds: z.array(z.string()),
  estimatedHours: z.number(),
  totalModules: z.number(),
  badgeUrl: z.string().optional(),
});

export const CourseSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  technology: z.string(),
  category: CourseCategoryEnum,
  description: z.string(),
  moduleIds: z.array(z.string()),
  checkpointModuleIds: z.array(z.string()),
  estimatedMinutes: z.number(),
  icon: z.string(),
});

export type CareerTrack = z.infer<typeof CareerTrackSchema>;
export type Course = z.infer<typeof CourseSchema>;

export type MicroModule = {
  id: string;
  slug: string;
  title: string;
  lesson: {
    contentMd: string;
    demoCode?: Record<string, string>;
  };
  drill: {
    starterCode: Record<string, string>;
  };
};
