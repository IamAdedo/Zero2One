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
    description:
      "Learn modern JS ES6+, async/await, closures, and DOM manipulation from scratch.",
    moduleIds: ["t1-m1", "t1-m2"],
    checkpointModuleIds: ["t1-m1"],
    estimatedMinutes: 180,
    icon: "JS",
  },
  {
    id: "go-syntax",
    slug: "go-syntax",
    title: "Go Syntax & Concurrency",
    technology: "Go",
    category: "BACKEND",
    description:
      "Static typing, slices, goroutines, channels, and the Go memory model.",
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
    description:
      "Server Components, actions, hooks, and production-grade state management.",
    moduleIds: ["t1-m1"],
    checkpointModuleIds: ["t1-m1"],
    estimatedMinutes: 210,
    icon: "RE",
  },
];

export function getCourse(slug: string) {
  return courses.find((c) => c.slug === slug);
}

export function getCourseByModuleId(moduleId: string) {
  return courses.find((c) => c.moduleIds.includes(moduleId));
}
