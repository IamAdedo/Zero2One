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

const t2Titles = [
  "Python Syntax & Type System",
  "Data Structures & Memory",
  "OOP, Classes & Dunder Methods",
  "Async/Await & Event Loop",
  "FastAPI Fundamentals",
  "SQLAlchemy 2.0 ORM Patterns",
  "Alembic Migrations & Versioning",
  "Celery Task Queues & Retries",
  "Redis Caching & Rate Limits",
  "PyTest Discipline & Fixtures",
  "Edge-Case Drill: Concurrency Bugs",
  "Capstone: Deployed Python Backend",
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
  ...buildModules("t2", t2Titles),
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
    title: "Python Syntax & Type System",
    language: "python",
    runner: "pyodide",
    contentMd: `## Python's type system\n\nPython is dynamically typed, but every value still has a type. Implement \`sum_numbers(numbers)\` that returns the total of a list of numbers and \`0\` for an empty list.`,
    starterCode: `def sum_numbers(numbers):\n    # TODO: return total or 0\n    pass\n\nprint(sum_numbers([1, 2, 3]))\n`,
    tests: [
      { name: "sums a list", assert: "sum_numbers([1,2,3]) == 6" },
      { name: "empty list is zero", assert: "sum_numbers([]) == 0" },
      { name: "handles negatives", assert: "sum_numbers([-4, 2]) == -2", hidden: true },
    ],
  },
  {
    id: "t2-m1-l2",
    moduleId: "t2-m1",
    order: 2,
    title: "Bounds & Sequence Access",
    language: "python",
    runner: "pyodide",
    contentMd: `## Safe access patterns\n\nImplement \`at(items, index)\` returning the element at \`index\`, or \`"out of range"\` for invalid indexes including negatives.`,
    starterCode: `def at(items, index):\n    # TODO\n    pass\n\nprint(at([1,2,3], 1))\n`,
    tests: [
      { name: "reads an element", assert: "at([1,2,3], 1) == 2" },
      { name: "rejects overflow", assert: "at([1], 5) == 'out of range'" },
      { name: "rejects negatives", assert: "at([1], -1) == 'out of range'", hidden: true },
    ],
  },
  {
    id: "t2-m2-l1",
    moduleId: "t2-m2",
    order: 1,
    title: "Lists, Dicts & Memory",
    language: "python",
    runner: "pyodide",
    contentMd: `## Collections in practice\n\nImplement \`unique(items)\` returning a list of unique values in the original order.`,
    starterCode: `def unique(items):\n    # TODO\n    pass\n\nprint(unique([1, 2, 2, 3]))\n`,
    tests: [
      { name: "removes duplicates", assert: "unique([1,2,2,3]) == [1,2,3]" },
      { name: "preserves order", assert: "unique([3,1,2,1]) == [3,1,2]" },
    ],
  },
  {
    id: "t2-m3-l1",
    moduleId: "t2-m3",
    order: 1,
    title: "Classes & Dunder Methods",
    language: "python",
    runner: "pyodide",
    contentMd: `## Object-oriented Python\n\nImplement a \`Counter\` class that stores a count and supports \`increment()\`, \`decrement()\`, and \`reset()\`. The string representation should show the current count.`,
    starterCode: `class Counter:\n    def __init__(self):\n        # TODO\n        pass\n\n    def increment(self):\n        pass\n\n    def decrement(self):\n        pass\n\n    def reset(self):\n        pass\n\n    def __str__(self):\n        return str(self.count)\n`,
    tests: [
      { name: "increments", assert: "c = Counter(); c.increment(); str(c) == '1'" },
      { name: "decrements", assert: "c = Counter(); c.increment(); c.decrement(); str(c) == '0'" },
      { name: "resets", assert: "c = Counter(); c.increment(); c.reset(); str(c) == '0'", hidden: true },
    ],
  },
  {
    id: "t2-m4-l1",
    moduleId: "t2-m4",
    order: 1,
    title: "Async Foundations",
    language: "python",
    runner: "pyodide",
    contentMd: `## Coroutines & await\n\nImplement \`wait_and_return(value, delay_ms)\` that awaits \`asyncio.sleep(delay_ms / 1000)\` and returns \`value\`.`,
    starterCode: `import asyncio\n\nasync def wait_and_return(value, delay_ms):\n    # TODO\n    pass\n`,
    tests: [
      { name: "returns after delay", assert: "asyncio.run(wait_and_return(42, 10)) == 42" },
    ],
  },
  {
    id: "t2-m5-l1",
    moduleId: "t2-m5",
    order: 1,
    title: "FastAPI Route & Schema",
    language: "python",
    runner: "pyodide",
    contentMd: `## Minimal API surface\n\nImplement a \`create_app()\` function that returns a FastAPI app with a single \`GET /\` route returning \`{"status": "ok"}\`.`,
    starterCode: `from fastapi import FastAPI\n\ndef create_app():\n    # TODO\n    pass\n`,
    tests: [
      { name: "returns health json", assert: "app = create_app(); route = [r for r in app.routes if getattr(r, 'path', '') == '/'][0]; route.endpoint()['status'] == 'ok'" },
    ],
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
