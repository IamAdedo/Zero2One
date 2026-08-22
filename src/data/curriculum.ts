export type TrackType =
  | "language"
  | "role_frontend"
  | "role_backend"
  | "role_fullstack"
  | "vibe_coding";

export type RunnerType = "webcontainer" | "pyodide" | "wasm" | "judge0";

export type TestCase = {
  name: string;
  /** JS expression evaluated with the learner's module in scope. Must return true. */
  assert: string;
  hidden?: boolean;
};

export type Lesson = {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  contentMd: string;
  starterCode: string;
  language: string;
  runner: RunnerType;
  tests: TestCase[];
};

export type VibeSpec = {
  prd: string;
  systemRules: string;
  targetPrompt: string;
  evalCriteria: string[];
  expectedFiles: string[];
};

export type Module = {
  id: string;
  trackId: string;
  order: number;
  title: string;
  description: string;
  isCapstone?: boolean;
  isDrill?: boolean;
  vibe?: VibeSpec;
};

export type Track = {
  id: string;
  slug: string;
  title: string;
  type: TrackType;
  primaryLanguage: string;
  description: string;
  estimatedHours: number;
  stack: string[];
};

export const tracks: Track[] = [
  {
    id: "t1",
    slug: "go-react-fullstack",
    title: "Full-Stack Go & React Architecture",
    type: "role_fullstack",
    primaryLanguage: "Go",
    description:
      "Memory, goroutines and net/http on the server; React 19 and streaming UI on the client. Ends with a containerised, CI-deployed product.",
    estimatedHours: 120,
    stack: ["Go", "Concurrency", "PostgreSQL", "Redis", "React 19", "Docker", "CI/CD"],
  },
  {
    id: "t2",
    slug: "python-backend-data",
    title: "Python Backend & Data Systems",
    type: "role_backend",
    primaryLanguage: "Python",
    description:
      "Python 3.12 internals through async FastAPI services, SQLAlchemy 2.0 modelling, Celery pipelines and PyTest discipline.",
    estimatedHours: 110,
    stack: ["Python 3.12", "FastAPI", "Asyncio", "SQLAlchemy", "Celery", "PyTest"],
  },
  {
    id: "t3",
    slug: "node-typescript",
    title: "Node.js Full-Stack TypeScript",
    type: "language",
    primaryLanguage: "TypeScript",
    description:
      "Event loop internals, advanced generics, Fastify and Express services, Drizzle/Prisma data access and realtime sockets.",
    estimatedHours: 100,
    stack: ["ES6+", "TypeScript", "Fastify", "Drizzle", "Next.js", "WebSockets"],
  },
  {
    id: "t4",
    slug: "modern-frontend",
    title: "Modern Frontend Engineering",
    type: "role_frontend",
    primaryLanguage: "TypeScript",
    description:
      "Semantic HTML and CSS architecture, Tailwind systems, React 19 patterns, Zustand and TanStack Query, motion and Core Web Vitals.",
    estimatedHours: 90,
    stack: ["HTML5", "Tailwind", "Vite", "React 19", "Zustand", "TanStack Query"],
  },
  {
    id: "t5",
    slug: "devops-cloud",
    title: "DevOps, Cloud & Systems Infrastructure",
    type: "role_backend",
    primaryLanguage: "Bash",
    description:
      "Shell fluency, multi-stage Docker builds, Kubernetes workloads, Terraform state and observability with Prometheus and Grafana.",
    estimatedHours: 105,
    stack: ["Bash", "Docker", "Kubernetes", "Terraform", "GitHub Actions", "Grafana"],
  },
  {
    id: "t6",
    slug: "ai-applied-ml",
    title: "AI & Applied Machine Learning",
    type: "language",
    primaryLanguage: "Python",
    description:
      "Numerical Python, model APIs, LangChain orchestration, pgvector and Pinecone retrieval, and production RAG workflows.",
    estimatedHours: 115,
    stack: ["NumPy", "OpenAI", "LangChain", "pgvector", "Pinecone", "RAG"],
  },
  {
    id: "t7",
    slug: "vibe-coding",
    title: "Vibe Coding & AI-Driven Product Engineering",
    type: "vibe_coding",
    primaryLanguage: "Prompt",
    description:
      "Context window economics, rules files, MCP tooling, PRD drafting and agent orchestration — culminating in a 48-hour SaaS launch.",
    estimatedHours: 80,
    stack: ["Context", ".cursorrules", "MCP", "PRD", "Agents", "Ship in 48h"],
  },
];

/** [10 micro-lessons] -> [1 edge-case drill] -> [1 capstone] repeated to 50 modules. */
export function moduleShape(order: number) {
  const slot = order % 12;
  if (slot === 11) return "drill" as const;
  if (slot === 0) return "capstone" as const;
  return "lesson" as const;
}

const t1Titles = [
  "Go Syntax & The Type System",
  "Memory, Pointers & Allocation",
  "Goroutines, Channels & Select",
  "net/http From First Principles",
  "PostgreSQL Access Patterns",
  "Redis Caching & Rate Limits",
  "React 19 Rendering Model",
  "App Router & Server Components",
  "WebSockets & Realtime State",
  "Docker Multi-Stage Builds",
  "Edge-Case Drill: Race Conditions",
  "Capstone: Deployed Go + React Product",
];

const t7Titles = [
  "Context Window Management",
  "Writing .cursorrules / .clauderules",
  "Model Context Protocol (MCP)",
  "PRD Drafting for Agents",
  "Decomposing Work Into Agent Tasks",
  "Prompt Diff Verification",
  "Agent Orchestration in Cursor",
  "Claude Code Multi-File Refactors",
  "Evals & Acceptance Criteria",
  "Shipping Guardrails",
  "Edge-Case Drill: Hallucinated APIs",
  "Capstone: 48-Hour SaaS Launch",
];

function buildModules(trackId: string, titles: string[]): Module[] {
  return titles.map((title, i) => {
    const order = i + 1;
    const shape = moduleShape(order);
    return {
      id: `${trackId}-m${order}`,
      trackId,
      order,
      title,
      description:
        shape === "capstone"
          ? "Ship a graded project against a hidden specification."
          : shape === "drill"
            ? "Timed edge-case drill against adversarial hidden tests."
            : "Ten bite-sized lessons with instant test feedback.",
      isCapstone: shape === "capstone",
      isDrill: shape === "drill",
    };
  });
}

export const modules: Module[] = [
  ...buildModules("t1", t1Titles),
  ...buildModules("t7", t7Titles),
];

export const vibeSpecs: Record<string, VibeSpec> = {
  "t7-m1": {
    prd: `# PRD — Pricing Section\n\n**Goal:** a responsive pricing section for a developer tool.\n\n## Requirements\n1. Three tiers: Hobby, Pro, Team.\n2. Monthly/annual toggle, annual shows a 20% discount.\n3. The Pro tier is visually highlighted as recommended.\n4. Fully keyboard accessible and responsive at 375px and 1440px.`,
    systemRules: `# .cursorrules\n- TypeScript strict, no \`any\`.\n- Tailwind utility classes only; no inline style objects.\n- No new dependencies.\n- Components are pure and exported by name.\n- Never invent an API that is not in the PRD.`,
    targetPrompt: `Build the pricing section described in the PRD as a single React component.`,
    evalCriteria: [
      "Three tiers rendered with correct names",
      "Billing toggle changes displayed prices",
      "Recommended tier is visually distinguished",
      "No hardcoded colors outside the design tokens",
    ],
    expectedFiles: ["src/components/Pricing.tsx"],
  },
};

export const lessons: Lesson[] = [
  {
    id: "t1-m1-l1",
    moduleId: "t1-m1",
    order: 1,
    title: "Values, Types & Pure Functions",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Typed thinking, before the compiler\n\nGo forces you to be explicit about what a value *is*. Before we open the Go toolchain we rehearse the same discipline in the browser runtime.\n\n### Task\nImplement \`sum(numbers)\` so that it returns the total of an array of numbers, and \`0\` for an empty array.\n\n### Visible tests\n- \`sum([1,2,3]) === 6\`\n- \`sum([]) === 0\`\n\nA hidden test also checks negative values. Passing every visible test is not enough — the suite is graded on the hidden spec too.`,
    starterCode: `function sum(numbers) {\n  // TODO: return the total\n}\n\nmodule.exports = { sum };\n`,
    tests: [
      { name: "sums a list", assert: "sum([1,2,3]) === 6" },
      { name: "empty list is zero", assert: "sum([]) === 0" },
      { name: "handles negatives", assert: "sum([-4, 2]) === -2", hidden: true },
    ],
  },
  {
    id: "t1-m1-l2",
    moduleId: "t1-m1",
    order: 2,
    title: "Slices & Bounds",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Bounds are a contract\n\nGo panics on out-of-range access. Write code that never relies on silent \`undefined\`.\n\n### Task\nImplement \`at(list, index)\` returning the element, or the string \`"out of range"\` when the index is invalid (including negatives).`,
    starterCode: `function at(list, index) {\n  // TODO\n}\n\nmodule.exports = { at };\n`,
    tests: [
      { name: "reads an element", assert: "at([1,2,3], 1) === 2" },
      { name: "rejects overflow", assert: "at([1], 5) === 'out of range'" },
      { name: "rejects negatives", assert: "at([1], -1) === 'out of range'", hidden: true },
    ],
  },
  {
    id: "t1-m2-l1",
    moduleId: "t1-m2",
    order: 1,
    title: "Reference Semantics",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Copy or share?\n\nPassing a pointer shares memory; passing a value copies it. Implement \`clone(obj)\` returning a **deep** copy so mutating the copy never touches the original.`,
    starterCode: `function clone(obj) {\n  // TODO: deep copy\n}\n\nmodule.exports = { clone };\n`,
    tests: [
      {
        name: "copies nested data",
        assert: "(() => { const a = { x: { y: 1 } }; const b = clone(a); b.x.y = 9; return a.x.y === 1 && b.x.y === 9; })()",
      },
    ],
  },
  {
    id: "t2-m1-l1",
    moduleId: "t2-m1",
    order: 1,
    title: "Python: Comprehensions",
    language: "python",
    runner: "pyodide",
    contentMd: `## Comprehensions\n\nImplement \`squares(n)\` returning a list of squares of \`0..n-1\`.`,
    starterCode: `def squares(n):\n    # TODO\n    pass\n\nprint(squares(4))\n`,
    tests: [{ name: "squares of 0..3", assert: "squares(4) == [0, 1, 4, 9]" }],
  },
];

export function getTrack(slug: string) {
  return tracks.find((t) => t.slug === slug);
}

export function getModules(trackId: string) {
  return modules.filter((m) => m.trackId === trackId);
}

export function getModule(id: string) {
  return modules.find((m) => m.id === id);
}

export function getLessons(moduleId: string) {
  return lessons.filter((l) => l.moduleId === moduleId);
}

export function getLesson(id: string) {
  return lessons.find((l) => l.id === id);
}

export function getVibeSpec(moduleId: string) {
  return (vibeSpecs[moduleId] ?? vibeSpecs["t7-m1"]) as VibeSpec;
}
