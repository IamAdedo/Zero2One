export type Course = {
  id: string;
  slug: string;
  title: string;
  technology: string;
  category: "BACKEND" | "FRONTEND" | "DEVOPS" | "AI_ENGINEERING" | "SYSTEMS";
  description: string;
  moduleIds: string[];
  checkpointModuleIds: string[];
  estimatedMinutes: number;
  icon: string;
};

export const courses: Course[] = [
  {
    id: "js-fundamentals",
    slug: "javascript-fundamentals",
    title: "JavaScript Fundamentals",
    technology: "JavaScript",
    category: "FRONTEND",
    description: "Learn modern JS ES6+, async/await, closures, and DOM manipulation from scratch.",
    moduleIds: [
      "t3-m1",
      "t3-m2",
      "t3-m3",
      "t3-m4",
      "t3-m5",
      "t3-m6",
      "t3-m7",
      "t3-m8",
      "t3-m9",
      "t3-m10",
    ],
    checkpointModuleIds: ["t3-m5", "t3-m10"],
    estimatedMinutes: 180,
    icon: "JS",
  },
  {
    id: "go-syntax",
    slug: "go-syntax",
    title: "Go Syntax & Concurrency",
    technology: "Go",
    category: "BACKEND",
    description: "Static typing, slices, goroutines, channels, and the Go memory model.",
    moduleIds: ["t1-m1", "t1-m2"],
    checkpointModuleIds: ["t1-m1"],
    estimatedMinutes: 240,
    icon: "GO",
  },
  {
    id: "react-19",
    slug: "react-19",
    title: "React 19 & Modern UI",
    technology: "React",
    category: "FRONTEND",
    description: "Server Components, actions, hooks, and production-grade state management.",
    moduleIds: ["t1-m1"],
    checkpointModuleIds: ["t1-m1"],
    estimatedMinutes: 210,
    icon: "RE",
  },
  {
    id: "python-backend",
    slug: "python-backend-data-systems",
    title: "Python Backend & Data Systems",
    technology: "Python",
    category: "BACKEND",
    description:
      "Python 3.12 syntax, OOP, FastAPI, async patterns, SQLAlchemy 2.0, Celery, Redis, and PyTest discipline.",
    moduleIds: [
      "t2-m1",
      "t2-m2",
      "t2-m3",
      "t2-m4",
      "t2-m5",
      "t2-m6",
      "t2-m7",
      "t2-m8",
      "t2-m9",
      "t2-m10",
    ],
    checkpointModuleIds: ["t2-m5", "t2-m10"],
    estimatedMinutes: 600,
    icon: "PY",
  },
  {
    id: "html-foundations",
    slug: "html-css-foundations",
    title: "HTML & CSS Foundations",
    technology: "HTML/CSS",
    category: "FRONTEND",
    description:
      "Semantic document structure, accessible forms, responsive layouts, Flexbox & Grid — from DOCTYPE to production-ready pages.",
    moduleIds: [
      "t8-m1",
      "t8-m2",
      "t8-m3",
      "t8-m4",
      "t8-m5",
      "t8-m6",
      "t8-m7",
      "t8-m8",
      "t8-m9",
      "t8-m10",
    ],
    checkpointModuleIds: ["t8-m5", "t8-m10"],
    estimatedMinutes: 360,
    icon: "HTML",
  },
];

export function getCourse(slug: string) {
  return courses.find((c) => c.slug === slug);
}

export function getCourseByModuleId(moduleId: string) {
  return courses.find((c) => c.moduleIds.includes(moduleId));
}

import { pythonLegacyCourses } from "./python-adapter";
courses.push(...(pythonLegacyCourses as Course[]));
