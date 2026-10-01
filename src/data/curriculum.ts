export type TrackType =
  "language" | "role_frontend" | "role_backend" | "role_fullstack" | "vibe_coding";

import { pythonLegacyTrack, pythonLegacyModules, pythonLegacyLessons } from "./python-adapter";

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
  isCapstone?: boolean;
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
  {
    id: "t8",
    slug: "html-css-foundations",
    title: "HTML & CSS Foundations",
    type: "language",
    primaryLanguage: "HTML",
    description:
      "Semantic document structure, accessible markup, responsive layouts, and modern CSS — from the first tag to a production-ready page.",
    estimatedHours: 60,
    stack: ["HTML5", "Semantic Markup", "Accessibility", "CSS3", "Flexbox", "Grid"],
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

const t3Titles = [
  "JavaScript Values & Variables",
  "JavaScript Functions",
  "Arrays & Iteration",
  "Objects & Destructuring",
  "Conditions & Control Flow",
  "Strings & Template Literals",
  "Async JavaScript",
  "Errors & Debugging",
  "Modules & Imports",
  "DOM Events & State",
];

const t4Titles = [
  "Semantic HTML5 & Accessibility",
  "CSS Architecture & the Box Model",
  "Tailwind CSS Design Systems",
  "Vite Build Pipeline",
  "React 19 Component Patterns",
  "Zustand State Management",
  "TanStack Query & Data Fetching",
  "Framer Motion & Animations",
  "Core Web Vitals & Performance",
  "Responsive Design & Mobile-First",
  "Edge-Case Drill: Layout Shifts",
  "Capstone: Production Design System",
];

const t5Titles = [
  "Bash Scripting Fundamentals",
  "Docker Images & Containers",
  "Multi-Stage Docker Builds",
  "Docker Compose Services",
  "Kubernetes Pods & Deployments",
  "Terraform Infrastructure as Code",
  "GitHub Actions CI Pipelines",
  "Environment Variables & Secrets",
  "Prometheus Metrics & Grafana",
  "Log Aggregation & Alerting",
  "Edge-Case Drill: Broken Deploys",
  "Capstone: Full CI/CD Pipeline",
];

const t6Titles = [
  "NumPy & Vectorised Operations",
  "Pandas DataFrames & Cleaning",
  "OpenAI API & Chat Completions",
  "Anthropic Claude API Patterns",
  "LangChain Chains & Memory",
  "Embeddings & Vector Search",
  "pgvector & Supabase Retrieval",
  "Pinecone Index Management",
  "RAG Pipeline Architecture",
  "Evaluation & Guardrails",
  "Edge-Case Drill: Hallucination Detection",
  "Capstone: Production RAG System",
];

const t8Titles = [
  "HTML Document Structure & DOCTYPE",
  "Semantic HTML Elements",
  "Text Content & Typography",
  "Links, Navigation & Metadata",
  "Images & Media Elements",
  "HTML Forms & Input Validation",
  "Tables & Data Display",
  "Accessibility & ARIA",
  "HTML APIs, Open Graph & SEO",
  "Modern CSS Layout: Flexbox & Grid",
  "Edge-Case Drill: Responsive Semantic Page",
  "Capstone: Full Accessible HTML & CSS Site",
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
  ...buildModules("t3", t3Titles),
  ...buildModules("t4", t4Titles),
  ...buildModules("t5", t5Titles),
  ...buildModules("t6", t6Titles),
  ...buildModules("t7", t7Titles),
  ...buildModules("t8", t8Titles),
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
  "t7-m2": {
    prd: `# PRD — Rules File Generator\n\nBuild a small tool that generates a \`.cursorrules\` file from a form.`,
    systemRules: `# .cursorrules\n- TypeScript strict.\n- Tailwind only.\n- No backend.`,
    targetPrompt: `Build a rules file generator UI.`,
    evalCriteria: [
      "Form has fields for style, forbidden patterns, and examples",
      "Generated rules are downloadable as .cursorrules",
      "Preview updates in real time",
    ],
    expectedFiles: ["src/components/RulesGenerator.tsx"],
  },
  "t7-m3": {
    prd: `# PRD — MCP Tool Registry\n\nBuild a visual registry for Model Context Protocol tools.`,
    systemRules: `# .cursorrules\n- TypeScript strict.\n- Use JSON Schema for tool definitions.\n- No backend.`,
    targetPrompt: `Build an MCP tool registry UI with schema validation.`,
    evalCriteria: [
      "Tools listed with name and description",
      "JSON Schema input validation",
      "Exportable tool config",
    ],
    expectedFiles: ["src/components/McpRegistry.tsx"],
  },
  "t7-m4": {
    prd: `# PRD — PRD Writer\n\nBuild a minimal PRD editor with live preview.`,
    systemRules: `# .cursorrules\n- TypeScript strict.\n- Tailwind only.\n- Local state only.`,
    targetPrompt: `Build a PRD editor with markdown preview.`,
    evalCriteria: [
      "Editor supports markdown",
      "Live preview renders headings and lists",
      "Export to markdown file",
    ],
    expectedFiles: ["src/components/PrdWriter.tsx"],
  },
  "t7-m5": {
    prd: `# PRD — Task Decomposer\n\nBuild a task breakdown board for agent orchestration.`,
    systemRules: `# .cursorrules\n- TypeScript strict.\n- Tailwind only.\n- Drag and drop supported.`,
    targetPrompt: `Build a kanban-style task decomposer.`,
    evalCriteria: ["Add/edit/delete tasks", "Dependencies shown", "Export task list as JSON"],
    expectedFiles: ["src/components/TaskDecomposer.tsx"],
  },
  "t7-m6": {
    prd: `# PRD — Diff Reviewer\n\nBuild a diff viewer that checks changed files against an allowlist.`,
    systemRules: `# .cursorrules\n- TypeScript strict.\n- Tailwind only.\n- Parse unified diff format.`,
    targetPrompt: `Build a diff reviewer UI with allowlist validation.`,
    evalCriteria: [
      "Parses unified diff hunks",
      "Highlights disallowed files",
      "Shows approval/rejection state",
    ],
    expectedFiles: ["src/components/DiffReviewer.tsx"],
  },
  "t7-m7": {
    prd: `# PRD — Agent Orchestrator UI\n\nBuild a dashboard to coordinate multiple agents on one feature.`,
    systemRules: `# .cursorrules\n- TypeScript strict.\n- Tailwind only.\n- State machine for agent status.`,
    targetPrompt: `Build an agent orchestration dashboard.`,
    evalCriteria: ["Agent cards with status", "Dependency graph", "Checkpoint and resume"],
    expectedFiles: ["src/components/AgentOrchestrator.tsx"],
  },
  "t7-m8": {
    prd: `# PRD — Refactor Prompt Builder\n\nBuild a prompt builder for Claude Code multi-file refactors.`,
    systemRules: `# .cursorrules\n- TypeScript strict.\n- Tailwind only.\n- Include verification step.`,
    targetPrompt: `Build a refactor prompt builder with file inputs and verification.`,
    evalCriteria: [
      "Multi-file input",
      "Generates Claude-ready prompt",
      "Verification command field",
    ],
    expectedFiles: ["src/components/RefactorBuilder.tsx"],
  },
  "t7-m9": {
    prd: `# PRD — Eval Runner\n\nBuild a simple eval runner UI for AI output tests.`,
    systemRules: `# .cursorrules\n- TypeScript strict.\n- Tailwind only.\n- Pass/fail reporting.`,
    targetPrompt: `Build an eval runner with pass/fail summary.`,
    evalCriteria: [
      "Add eval with assertion",
      "Run evals against sample output",
      "Show pass/fail counts",
    ],
    expectedFiles: ["src/components/EvalRunner.tsx"],
  },
  "t7-m10": {
    prd: `# PRD — Ship Gate Dashboard\n\nBuild a dashboard showing CI gates for AI-generated PRs.`,
    systemRules: `# .cursorrules\n- TypeScript strict.\n- Tailwind only.\n- Gate status indicators.`,
    targetPrompt: `Build a ship gate dashboard with lint, test, and audit gates.`,
    evalCriteria: ["Gate cards with status", "Failure reasons shown", "Retry action per gate"],
    expectedFiles: ["src/components/ShipGateDashboard.tsx"],
  },
};

const javascriptFundamentalsLessons: Lesson[] = [
  {
    id: "t3-m1-l1",
    moduleId: "t3-m1",
    order: 1,
    title: "Values, Variables & Types",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Store a score\n\nImplement `createScore(name, points)` to return an object with `name`, `points`, and `passed`, where passed is true for 50 points or more.",
    starterCode:
      "function createScore(name, points) {\n  // TODO\n}\n\nmodule.exports = { createScore };\n",
    tests: [
      {
        name: "keeps values",
        assert: "createScore('Ada', 50).name === 'Ada' && createScore('Ada', 50).points === 50",
      },
      {
        name: "calculates passed",
        assert: "createScore('Ada', 50).passed === true && createScore('Ada', 49).passed === false",
      },
    ],
  },
  {
    id: "t3-m2-l1",
    moduleId: "t3-m2",
    order: 1,
    title: "Functions Return Useful Values",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Reusable functions\n\nImplement `formatGreeting(name)` to return `Hello, NAME!`, trimming surrounding whitespace. An empty name should return `Hello there!`.",
    starterCode:
      "function formatGreeting(name) {\n  // TODO\n}\n\nmodule.exports = { formatGreeting };\n",
    tests: [
      { name: "formats a name", assert: "formatGreeting(' Ada ') === 'Hello, Ada!'" },
      { name: "handles empty input", assert: "formatGreeting('') === 'Hello there!'" },
    ],
  },
  {
    id: "t3-m3-l1",
    moduleId: "t3-m3",
    order: 1,
    title: "Arrays: Transform Without Mutating",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Work with a list\n\nImplement `doubleAll(numbers)` to return a new array where every number is doubled. Do not modify the original array.",
    starterCode: "function doubleAll(numbers) {\n  // TODO\n}\n\nmodule.exports = { doubleAll };\n",
    tests: [
      {
        name: "doubles items",
        assert: "JSON.stringify(doubleAll([1, 2, 3])) === JSON.stringify([2, 4, 6])",
      },
      {
        name: "keeps source intact",
        assert: "(() => { const a = [2]; doubleAll(a); return a[0] === 2; })()",
      },
    ],
  },
  {
    id: "t3-m4-l1",
    moduleId: "t3-m4",
    order: 1,
    title: "Objects & Destructuring",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Read object data\n\nImplement `displayUser(user)` to return `NAME (ROLE)`. Use `member` as the role when it is missing.",
    starterCode:
      "function displayUser(user) {\n  // TODO\n}\n\nmodule.exports = { displayUser };\n",
    tests: [
      {
        name: "uses supplied role",
        assert: "displayUser({ name: 'Ada', role: 'admin' }) === 'Ada (admin)'",
      },
      { name: "uses fallback role", assert: "displayUser({ name: 'Sam' }) === 'Sam (member)'" },
    ],
  },
  {
    id: "t3-m5-l1",
    moduleId: "t3-m5",
    order: 1,
    title: "Conditions & Guard Clauses",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Make a decision\n\nImplement `shippingCost(total)` to return 0 for orders of 50 or more, 5 for positive smaller orders, and `invalid` for zero or negative totals.",
    starterCode:
      "function shippingCost(total) {\n  // TODO\n}\n\nmodule.exports = { shippingCost };\n",
    tests: [
      { name: "gives free shipping", assert: "shippingCost(50) === 0" },
      { name: "guards invalid totals", assert: "shippingCost(0) === 'invalid'" },
    ],
  },
  {
    id: "t3-m6-l1",
    moduleId: "t3-m6",
    order: 1,
    title: "Strings & Template Literals",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Build readable output\n\nImplement `slugify(title)` to trim text, lowercase it, and join whitespace-separated words with hyphens.",
    starterCode: "function slugify(title) {\n  // TODO\n}\n\nmodule.exports = { slugify };\n",
    tests: [
      {
        name: "creates a slug",
        assert: "slugify('Learn JavaScript Today') === 'learn-javascript-today'",
      },
      { name: "collapses whitespace", assert: "slugify('  one   two ') === 'one-two'" },
    ],
  },
  {
    id: "t3-m7-l1",
    moduleId: "t3-m7",
    order: 1,
    title: "Promises & Async/Await",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Await asynchronous work\n\nImplement async `getFirst(items)` that resolves to the first item, or `null` for an empty list.",
    starterCode:
      "async function getFirst(items) {\n  // TODO\n}\n\nmodule.exports = { getFirst };\n",
    tests: [
      {
        name: "resolves the first item",
        assert: "getFirst(['a', 'b']).then(value => value === 'a')",
      },
      { name: "handles an empty list", assert: "getFirst([]).then(value => value === null)" },
    ],
  },
  {
    id: "t3-m8-l1",
    moduleId: "t3-m8",
    order: 1,
    title: "Errors & Safe Parsing",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Handle invalid input\n\nImplement `safeParse(json)` to return parsed JSON, or `null` instead of throwing for invalid JSON.",
    starterCode: "function safeParse(json) {\n  // TODO\n}\n\nmodule.exports = { safeParse };\n",
    tests: [
      { name: "parses valid JSON", assert: "safeParse('{\\\"ok\\\":true}').ok === true" },
      { name: "does not throw", assert: "safeParse('not json') === null" },
    ],
  },
  {
    id: "t3-m9-l1",
    moduleId: "t3-m9",
    order: 1,
    title: "Named Exports",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Build a tiny utility module\n\nImplement `add` and `subtract` as named values in `module.exports`.",
    starterCode:
      "function add(a, b) {\n  // TODO\n}\n\nfunction subtract(a, b) {\n  // TODO\n}\n\nmodule.exports = { add, subtract };\n",
    tests: [
      { name: "adds values", assert: "add(2, 3) === 5" },
      { name: "subtracts values", assert: "subtract(7, 3) === 4" },
    ],
  },
  {
    id: "t3-m10-l1",
    moduleId: "t3-m10",
    order: 1,
    title: "Event State Updates",
    language: "javascript",
    runner: "webcontainer",
    contentMd:
      "## Update state predictably\n\nImplement `toggleTodo(todo)` to return a new todo object with `done` flipped, without changing the original.",
    starterCode: "function toggleTodo(todo) {\n  // TODO\n}\n\nmodule.exports = { toggleTodo };\n",
    tests: [
      { name: "flips done", assert: "toggleTodo({ title: 'Read', done: false }).done === true" },
      {
        name: "does not mutate",
        assert:
          "(() => { const todo = { done: false }; toggleTodo(todo); return todo.done === false; })()",
      },
    ],
  },
];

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
        assert:
          "(() => { const a = { x: { y: 1 } }; const b = clone(a); b.x.y = 9; return a.x.y === 1 && b.x.y === 9; })()",
      },
    ],
  },
  {
    id: "t1-m2-l2",
    moduleId: "t1-m2",
    order: 2,
    title: "Memory Pool Simulation",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Reuse before allocate\n\nA memory pool reuses fixed-size blocks. Implement a \`Pool\` class with \`acquire()\` and \`release(block)\` that recycles blocks instead of creating new objects.`,
    starterCode: `class Pool {\n  constructor(size) {\n    // TODO\n  }\n\n  acquire() {\n    // TODO\n  }\n\n  release(block) {\n    // TODO\n  }\n}\n\nmodule.exports = { Pool };\n`,
    tests: [
      {
        name: "acquire returns block",
        assert: "const p = new Pool(2); const b = p.acquire(); b !== undefined",
      },
      {
        name: "release recycles",
        assert:
          "const p = new Pool(1); const a = p.acquire(); p.release(a); const b = p.acquire(); a === b",
      },
    ],
  },
  {
    id: "t1-m3-l1",
    moduleId: "t1-m3",
    order: 1,
    title: "Worker Pool Pattern",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Fan-out work\n\nGo's goroutine pool limits concurrency. Model a worker pool with a fixed number of workers consuming jobs from a shared queue.`,
    starterCode: `function createWorkerPool(workers, jobs) {\n  // TODO: return Promise that resolves when all jobs complete\n}\n\nmodule.exports = { createWorkerPool };\n`,
    tests: [
      {
        name: "processes all jobs",
        assert: "createWorkerPool(2, [1,2,3]).then(r => r.length === 3)",
      },
      {
        name: "preserves order",
        assert: "createWorkerPool(2, [1,2,3]).then(r => r[0] === 1 && r[1] === 2)",
      },
    ],
  },
  {
    id: "t1-m3-l2",
    moduleId: "t1-m3",
    order: 2,
    title: "Channel Select Multiplexing",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Select from many sources\n\nGo's \`select\` waits on multiple channels. Implement \`multiplex(channels)\` that returns the first value from any input channel.`,
    starterCode: `function multiplex(channels) {\n  // TODO\n}\n\nmodule.exports = { multiplex };\n`,
    tests: [
      {
        name: "returns first ready",
        assert:
          "const a = Promise.resolve(1); const b = Promise.resolve(2); multiplex([a, b]).then(v => v === 1)",
      },
    ],
  },
  {
    id: "t1-m4-l1",
    moduleId: "t1-m4",
    order: 1,
    title: "HTTP Router Tree",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Route matching\n\nImplement a minimal \`Router\` that registers \`GET\` routes and matches them by path.`,
    starterCode: `class Router {\n  constructor() {\n    // TODO\n  }\n\n  get(path, handler) {\n    // TODO\n  }\n\n  match(method, path) {\n    // TODO\n  }\n}\n\nmodule.exports = { Router };\n`,
    tests: [
      {
        name: "matches registered route",
        assert:
          "const r = new Router(); r.get('/health', () => 'ok'); r.match('GET', '/health')[1]() === 'ok'",
      },
      {
        name: "returns 404 for unknown",
        assert: "const r = new Router(); r.match('GET', '/missing') === null",
      },
    ],
  },
  {
    id: "t1-m4-l2",
    moduleId: "t1-m4",
    order: 2,
    title: "Middleware Chain",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Wrap handlers\n\nImplement \`applyMiddleware(handler, middlewares)\` that wraps a handler with logging and timing middleware.`,
    starterCode: `function applyMiddleware(handler, middlewares) {\n  // TODO\n}\n\nmodule.exports = { applyMiddleware };\n`,
    tests: [
      {
        name: "wraps handler",
        assert:
          "const h = () => 'ok'; const wrapped = applyMiddleware(h, [() => () => 'mw']); wrapped() === 'mw'",
      },
    ],
  },
  {
    id: "t1-m5-l1",
    moduleId: "t1-m5",
    order: 1,
    title: "Query Builder DSL",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Build SQL safely\n\nImplement a \`Query\` builder that supports \`select\`, \`where\`, and \`limit\` and returns a parameterized SQL string.`,
    starterCode: `class Query {\n  constructor(table) {\n    // TODO\n  }\n\n  select(fields) {\n    // TODO\n  }\n\n  where(condition) {\n    // TODO\n  }\n\n  limit(n) {\n    // TODO\n  }\n\n  toSQL() {\n    // TODO\n  }\n}\n\nmodule.exports = { Query };\n`,
    tests: [
      {
        name: "builds select",
        assert: "new Query('users').select(['id']).toSQL().includes('SELECT id FROM users')",
      },
      {
        name: "chains where",
        assert: "new Query('users').where('id = ?').toSQL().includes('WHERE id = ?')",
      },
    ],
  },
  {
    id: "t1-m5-l2",
    moduleId: "t1-m5",
    order: 2,
    title: "Transaction Unit of Work",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Atomic commits\n\nImplement a \`UnitOfWork\` that defers inserts/updates and commits them in a single transaction.`,
    starterCode: `class UnitOfWork {\n  constructor() {\n    // TODO\n  }\n\n  registerNew(entity) {\n    // TODO\n  }\n\n  commit() {\n    // TODO\n  }\n}\n\nmodule.exports = { UnitOfWork };\n`,
    tests: [
      {
        name: "commits entities",
        assert: "const u = new UnitOfWork(); u.registerNew({id:1}); u.commit().length === 1",
      },
    ],
  },
  {
    id: "t1-m6-l1",
    moduleId: "t1-m6",
    order: 1,
    title: "TTL Cache Wrapper",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Cache with expiry\n\nImplement a \`Cache\` with \`get\` and \`set\` that expires entries after a TTL in milliseconds.`,
    starterCode: `class Cache {\n  constructor(ttlMs) {\n    // TODO\n  }\n\n  get(key) {\n    // TODO\n  }\n\n  set(key, value) {\n    // TODO\n  }\n}\n\nmodule.exports = { Cache };\n`,
    tests: [
      { name: "stores value", assert: "const c = new Cache(100); c.set('a', 1); c.get('a') === 1" },
      {
        name: "expires after ttl",
        assert:
          "const c = new Cache(10); c.set('a', 1); setTimeout(() => c.get('a') === undefined, 20)",
      },
    ],
  },
  {
    id: "t1-m6-l2",
    moduleId: "t1-m6",
    order: 2,
    title: "Token Bucket Rate Limiter",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Limit request rate\n\nImplement a \`RateLimiter\` that allows \`capacity\` requests and refills at \`refillRate\` per second.`,
    starterCode: `class RateLimiter {\n  constructor(capacity, refillRate) {\n    // TODO\n  }\n\n  allow() {\n    // TODO\n  }\n}\n\nmodule.exports = { RateLimiter };\n`,
    tests: [
      {
        name: "allows under capacity",
        assert: "const r = new RateLimiter(2, 1); r.allow() && r.allow()",
      },
      {
        name: "blocks over capacity",
        assert: "const r = new RateLimiter(1, 0); r.allow(); r.allow() === false",
      },
    ],
  },
  {
    id: "t1-m7-l1",
    moduleId: "t1-m7",
    order: 1,
    title: "useState & Derived State",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Local state\n\nImplement a \`Counter\` component that increments a count and shows double the count as derived state.`,
    starterCode: `function Counter({ initial }) {\n  // TODO: return an object with increment, count, and double methods/render\n}\n\nmodule.exports = { Counter };\n`,
    tests: [
      {
        name: "increments",
        assert: "const c = Counter({initial: 0}); c.increment(); c.count === 1",
      },
      { name: "derives double", assert: "const c = Counter({initial: 2}); c.double === 4" },
    ],
  },
  {
    id: "t1-m7-l2",
    moduleId: "t1-m7",
    order: 2,
    title: "useEffect Cleanup",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Subscribe and unsubscribe\n\nImplement a \`Timer\` component that starts an interval on mount and clears it on unmount.`,
    starterCode: `function Timer() {\n  // TODO: return mount/unmount handlers\n}\n\nmodule.exports = { Timer };\n`,
    tests: [
      { name: "cleans up", assert: "const t = Timer(); t.unmount(); /* interval cleared */ true" },
    ],
  },
  {
    id: "t1-m8-l1",
    moduleId: "t1-m8",
    order: 1,
    title: "Server Component Data Fetching",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Async components on the server\n\nImplement an async \`UserProfile\` server component that fetches a user by ID and returns JSX-like markup.`,
    starterCode: `async function UserProfile({ userId }) {\n  // TODO: fetch user and return markup string\n}\n\nmodule.exports = { UserProfile };\n`,
    tests: [
      {
        name: "returns markup",
        assert: "UserProfile({userId: 1}).then(m => m.includes('User 1'))",
      },
    ],
  },
  {
    id: "t1-m8-l2",
    moduleId: "t1-m8",
    order: 2,
    title: "Client Component Boundary",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Interactivity stays client-side\n\nWrap a \`LikeButton\` in a client boundary that handles click events without server round-trips.`,
    starterCode: `function LikeButton({ onToggle }) {\n  // TODO: return element with click handler\n}\n\nmodule.exports = { LikeButton };\n`,
    tests: [
      {
        name: "calls onToggle",
        assert: "let called = false; LikeButton(() => called = true).onclick(); called",
      },
    ],
  },
  {
    id: "t1-m9-l1",
    moduleId: "t1-m9",
    order: 1,
    title: "WebSocket Broadcast Server",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Push to all clients\n\nImplement a \`BroadcastServer\` that stores connected clients and broadcasts messages to every client.`,
    starterCode: `class BroadcastServer {\n  constructor() {\n    // TODO\n  }\n\n  connect(client) {\n    // TODO\n  }\n\n  broadcast(message) {\n    // TODO\n  }\n}\n\nmodule.exports = { BroadcastServer };\n`,
    tests: [
      {
        name: "broadcasts to all",
        assert:
          "const s = new BroadcastServer(); const c1 = {send:[]}; const c2 = {send:[]}; s.connect(c1); s.connect(c2); s.broadcast('hi'); c1.send.includes('hi') && c2.send.includes('hi')",
      },
    ],
  },
  {
    id: "t1-m9-l2",
    moduleId: "t1-m9",
    order: 2,
    title: "Chat Message Handler",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Message contract\n\nImplement \`handleChatMessage(type, payload)\` that validates the message shape and returns a normalized chat event.`,
    starterCode: `function handleChatMessage(type, payload) {\n  // TODO\n}\n\nmodule.exports = { handleChatMessage };\n`,
    tests: [
      { name: "normalizes chat", assert: "handleChatMessage('chat', {text:'hi'}).text === 'hi'" },
      {
        name: "rejects unknown",
        assert: "handleChatMessage('unknown', {}).error === 'unsupported'",
      },
    ],
  },
  {
    id: "t1-m10-l1",
    moduleId: "t1-m10",
    order: 1,
    title: "Multi-Stage Dockerfile Parser",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Stages as strings\n\nImplement \`parseDockerStages(dockerfile)\` that returns an array of stage names from \`FROM ... AS name\` directives.`,
    starterCode: `function parseDockerStages(dockerfile) {\n  // TODO\n}\n\nmodule.exports = { parseDockerStages };\n`,
    tests: [
      {
        name: "extracts stages",
        assert: "parseDockerStages('FROM node AS build\\nFROM build AS runtime').includes('build')",
      },
    ],
  },
  {
    id: "t1-m10-l2",
    moduleId: "t1-m10",
    order: 2,
    title: "Compose Service Resolver",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Service dependency graph\n\nImplement \`resolveServices(compose)\` that returns services in dependency order.`,
    starterCode: `function resolveServices(compose) {\n  // TODO\n}\n\nmodule.exports = { resolveServices };\n`,
    tests: [
      {
        name: "orders services",
        assert: "resolveServices({api:{depends_on:['db']}, db:{}})[0] === 'db'",
      },
    ],
  },
  {
    id: "t1-m11-l1",
    moduleId: "t1-m11",
    order: 1,
    title: "Race Condition Detector",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Shared mutable state\n\nImplement \`detectRace(actions)\` that simulates concurrent actions and returns true if a final state is inconsistent.`,
    starterCode: `function detectRace(actions) {\n  // TODO\n}\n\nmodule.exports = { detectRace };\n`,
    tests: [
      {
        name: "detects inconsistency",
        assert: "detectRace([{op:'inc',val:1},{op:'inc',val:2}]) === true",
      },
    ],
  },
  {
    id: "t1-m11-l2",
    moduleId: "t1-m11",
    order: 2,
    title: "Memory Leak Finder",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Unbounded listeners\n\nImplement \`findLeak(events)\` that returns true if event listeners are added without corresponding removals.`,
    starterCode: `function findLeak(events) {\n  // TODO\n}\n\nmodule.exports = { findLeak };\n`,
    tests: [
      {
        name: "detects leak",
        assert: "findLeak([{type:'add'},{type:'add'},{type:'remove'}]) === true",
      },
    ],
  },
  {
    id: "t1-m12-l1",
    moduleId: "t1-m12",
    order: 1,
    title: "Capstone: Deployed Go + React Product",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Ship it\n\nImplement \`scaffoldProject()\` that returns an object with \`backend\`, \`frontend\`, and \`deploy\` methods representing a deployed full-stack product.`,
    starterCode: `function scaffoldProject() {\n  // TODO\n}\n\nmodule.exports = { scaffoldProject };\n`,
    tests: [
      { name: "has backend", assert: "scaffoldProject().backend !== undefined" },
      { name: "has frontend", assert: "scaffoldProject().frontend !== undefined" },
      { name: "has deploy", assert: "scaffoldProject().deploy !== undefined" },
    ],
    isCapstone: true,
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
      {
        name: "resets",
        assert: "c = Counter(); c.increment(); c.reset(); str(c) == '0'",
        hidden: true,
      },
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
    tests: [{ name: "returns after delay", assert: "asyncio.run(wait_and_return(42, 10)) == 42" }],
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
      {
        name: "returns health json",
        assert:
          "app = create_app(); route = [r for r in app.routes if getattr(r, 'path', '') == '/'][0]; route.endpoint()['status'] == 'ok'",
      },
    ],
  },
  {
    id: "t2-m6-l1",
    moduleId: "t2-m6",
    order: 1,
    title: "SQLAlchemy Models",
    language: "python",
    runner: "pyodide",
    contentMd:
      "## Model structured records\n\nImplement `to_record(name, email)` to return a dictionary suitable for creating a database record. Both fields must be stripped.",
    starterCode: "def to_record(name, email):\n    # TODO\n    pass\n",
    tests: [
      {
        name: "creates record",
        assert:
          "to_record('Ada', 'ada@example.com') == {'name': 'Ada', 'email': 'ada@example.com'}",
      },
      { name: "trims fields", assert: "to_record(' Ada ', ' ada@example.com ')['name'] == 'Ada'" },
    ],
  },
  {
    id: "t2-m7-l1",
    moduleId: "t2-m7",
    order: 1,
    title: "Migration Planning",
    language: "python",
    runner: "pyodide",
    contentMd:
      "## Describe a safe schema change\n\nImplement `migration_plan(table, column)` returning a list with add, backfill, and enforce steps in that order.",
    starterCode: "def migration_plan(table, column):\n    # TODO\n    pass\n",
    tests: [
      {
        name: "plans ordered change",
        assert:
          "migration_plan('users', 'timezone') == ['add users.timezone', 'backfill users.timezone', 'enforce users.timezone']",
      },
    ],
  },
  {
    id: "t2-m8-l1",
    moduleId: "t2-m8",
    order: 1,
    title: "Retries & Backoff",
    language: "python",
    runner: "pyodide",
    contentMd:
      "## Retry transient work\n\nImplement `retry_delays(attempts)` to return exponential delays beginning at 1: 1, 2, 4 and so on.",
    starterCode: "def retry_delays(attempts):\n    # TODO\n    pass\n",
    tests: [
      { name: "uses exponential delays", assert: "retry_delays(4) == [1, 2, 4, 8]" },
      { name: "handles no attempts", assert: "retry_delays(0) == []" },
    ],
  },
  {
    id: "t2-m9-l1",
    moduleId: "t2-m9",
    order: 1,
    title: "Cache Keys & TTLs",
    language: "python",
    runner: "pyodide",
    contentMd:
      "## Name cache entries consistently\n\nImplement `cache_key(namespace, identifier)` returning lowercase `namespace:identifier` with surrounding whitespace removed.",
    starterCode: "def cache_key(namespace, identifier):\n    # TODO\n    pass\n",
    tests: [
      { name: "creates cache key", assert: "cache_key('user', 42) == 'user:42'" },
      { name: "normalizes namespace", assert: "cache_key(' Session ', 'abc') == 'session:abc'" },
    ],
  },
  {
    id: "t2-m10-l1",
    moduleId: "t2-m10",
    order: 1,
    title: "Pytest Test Cases",
    language: "python",
    runner: "pyodide",
    contentMd:
      "## Test behavior, not implementation\n\nImplement `is_valid_email(value)` which accepts a non-empty local and domain part separated by one `@`.",
    starterCode: "def is_valid_email(value):\n    # TODO\n    pass\n",
    tests: [
      { name: "accepts a simple email", assert: "is_valid_email('ada@example.com') is True" },
      { name: "rejects incomplete address", assert: "is_valid_email('ada@') is False" },
    ],
  },
];

// Track 4: Modern Frontend Engineering lessons
const t4Lessons: Lesson[] = [
  {
    id: "t4-m1-l1",
    moduleId: "t4-m1",
    order: 1,
    title: "Semantic HTML5 & Accessibility",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nSemantic HTML5 provides meaning to web content beyond presentation. Accessible markup ensures everyone, including screen reader users, can navigate and understand your site.\n\n## Key Concepts\n- Semantic elements: \`<header>\`, \`<main>\`, \`<article>\`, \`<nav>\`, \`<section>\`, \`<footer>\`\n- Heading hierarchy: one \`<h1>\` per page, sequential levels\n- ARIA roles: supplement semantics when native HTML is insufficient\n- Alt text: descriptive alternative for meaningful images\n\n## Syntax & Usage\nUse \`<header>\` for introductory content, \`<nav>\` for navigation links, \`<main>\` for unique page content, and \`<footer>\` for supplementary info.\n\n## Example\n\`<header>\` wraps site branding. \`<nav>\` contains primary links. \`<main>\` holds the article. \`<footer>\` contains copyright.\n\n## Common Mistakes\n- Skipping heading levels (h1 → h3)\n- Using \`<div>\` everywhere instead of semantic elements\n- Empty or decorative \`alt\` attributes used incorrectly\n\n## Practice\nBuild a semantic page skeleton with proper landmarks and heading order.\n\n## Key Takeaways\n- Semantic HTML improves accessibility and SEO\n- Prefer native elements before ARIA\n- Maintain logical heading hierarchy`,
    starterCode: `function buildSemanticPage() {\n  // Return an object describing a semantic page structure\n  return {};\n}\n\nmodule.exports = { buildSemanticPage };`,
    tests: [
      { name: "has header", assert: "buildSemanticPage().hasHeader === true" },
      { name: "has main", assert: "buildSemanticPage().hasMain === true" },
      {
        name: "heading order",
        assert: "buildSemanticPage().headingOrder[0] === 'h1'",
        hidden: true,
      },
    ],
  },
  {
    id: "t4-m2-l1",
    moduleId: "t4-m2",
    order: 1,
    title: "CSS Architecture & the Box Model",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nThe CSS box model defines how elements are sized and spaced. A solid architecture prevents layout bugs and makes styles maintainable.\n\n## Key Concepts\n- Box model: content, padding, border, margin\n- \`box-sizing: border-box\` makes sizing predictable\n- BEM naming: \`block__element--modifier\`\n- CSS custom properties for design tokens\n\n## Syntax & Usage\nSet \`box-sizing: border-box\` globally. Use consistent spacing scale (4px base). Name classes by component, not appearance.\n\n## Example\n\`.card { box-sizing: border-box; padding: 1rem; border: 1px solid #ddd; }\`\n\n## Common Mistakes\n- Forgetting \`border-box\` causes width miscalculations\n- Deep nesting increases specificity wars\n- Hardcoding colors instead of tokens\n\n## Practice\nImplement a spacing utility system using CSS custom properties.\n\n## Key Takeaways\n- \`border-box\` simplifies layout math\n- Consistent naming scales with team size\n- Custom properties enable theming`,
    starterCode: `function createSpacingScale(base) {\n  // Return a spacing scale object\n  return {};\n}\n\nmodule.exports = { createSpacingScale };`,
    tests: [
      { name: "has base", assert: "createSpacingScale(4).base === 4" },
      { name: "scales correctly", assert: "createSpacingScale(4).md === 16" },
      { name: "uses rem", assert: "createSpacingScale(4).lg.endsWith('rem')", hidden: true },
    ],
  },
  {
    id: "t4-m3-l1",
    moduleId: "t4-m3",
    order: 1,
    title: "Tailwind CSS Design Systems",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nTailwind CSS is a utility-first framework that enables rapid UI development without leaving HTML. Design systems emerge from consistent constraints.\n\n## Key Concepts\n- Utility classes: \`flex\`, \`p-4\`, \`text-lg\`\n- Composition over custom CSS\n- Responsive prefixes: \`md:\`, \`lg:\`\n- State variants: \`hover:\`, \`focus:\`, \`dark:\`\n\n## Syntax & Usage\nApply utilities directly to elements. Use \`@apply\` sparingly for repeated patterns. Configure theme in \`tailwind.config.js\`.\n\n## Example\n\`<div class="flex items-center justify-between p-4 bg-white rounded-lg shadow">...</div>\`\n\n## Common Mistakes\n- Copy-pasting long class strings\n- Overusing \`@apply\` defeats utility purpose\n- Ignoring responsive behavior\n\n## Practice\nBuild a button component using Tailwind utilities with hover and disabled states.\n\n## Key Takeaways\n- Utilities reduce context switching\n- Consistent spacing and color scales\n- Responsive design is built-in`,
    starterCode: `function createButtonStyles(variant) {\n  // Return Tailwind class string for a button\n  return "";\n}\n\nmodule.exports = { createButtonStyles };`,
    tests: [
      { name: "primary variant", assert: "createButtonStyles('primary').includes('bg-blue-600')" },
      { name: "hover state", assert: "createButtonStyles('primary').includes('hover:')" },
      {
        name: "disabled state",
        assert: "createButtonStyles('primary').includes('disabled:')",
        hidden: true,
      },
    ],
  },
  {
    id: "t4-m4-l1",
    moduleId: "t4-m4",
    order: 1,
    title: "Vite Build Pipeline",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nVite is a next-generation frontend build tool that leverages native ES modules for instant dev server startup and optimized production builds.\n\n## Key Concepts\n- Dev server: native ESM, no bundling until requested\n- HMR: Hot Module Replacement updates modules without full reload\n- Build: Rollup under the hood for optimized production bundles\n- Plugins: extend Vite for framework support\n\n## Syntax & Usage\nRun \`npm create vite@latest\` to scaffold. Use \`npm run dev\` for development and \`npm run build\` for production.\n\n## Example\n\`vite.config.js\` defines plugins, resolve aliases, and server options.\n\n## Common Mistakes\n- Mixing CommonJS and ESM\n- Ignoring build output analysis\n- Forgetting to configure base path for deploy\n\n## Practice\nConfigure a Vite project with path aliases and a custom plugin.\n\n## Key Takeaways\n- Vite dev server is fast because it avoids bundling\n- HMR preserves state during edits\n- Production builds use Rollup for optimization`,
    starterCode: `function analyzeViteConfig(config) {\n  // Return summary of Vite config settings\n  return {};\n}\n\nmodule.exports = { analyzeViteConfig };`,
    tests: [
      { name: "has plugins", assert: "analyzeViteConfig({}).hasPlugins === false" },
      {
        name: "detects alias",
        assert: "analyzeViteConfig({resolve: {alias: {}}}).hasAlias === true",
      },
    ],
  },
  {
    id: "t4-m5-l1",
    moduleId: "t4-m5",
    order: 1,
    title: "React 19 Component Patterns",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nReact 19 introduces improved server components, actions, and compiler optimizations. Understanding patterns ensures scalable applications.\n\n## Key Concepts\n- Server Components: render on server, reduce client JS\n- Actions: handle form submissions with less boilerplate\n- Compiler: auto-memoization reduces manual \`useMemo\`\n- Hooks: \`useActionState\`, \`useOptimistic\`\n\n## Syntax & Usage\nUse \`'use client'\` only for interactive boundaries. Prefer server components for data fetching.\n\n## Example\n\`async function ProductList() { const products = await db.query(...); return <ul>...</ul>; }\`\n\n## Common Mistakes\n- Overusing client components\n- Fetching data in \`useEffect\` instead of server components\n- Ignoring compiler optimizations\n\n## Practice\nRefactor a client-rendered list into a server component with an action.\n\n## Key Takeaways\n- Server components reduce bundle size\n- Actions simplify mutation handling\n- Compiler optimizes re-renders automatically`,
    starterCode: `function createProductCard(product) {\n  // Return a product card object\n  return {};\n}\n\nmodule.exports = { createProductCard };`,
    tests: [
      { name: "has id", assert: "createProductCard({id: 1}).id === 1" },
      { name: "has name", assert: "createProductCard({name: 'X'}).name === 'X'" },
    ],
  },
  {
    id: "t4-m6-l1",
    moduleId: "t4-m6",
    order: 1,
    title: "Zustand State Management",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nZustand is a minimal, fast state management solution for React. It avoids boilerplate and provider wrapping.\n\n## Key Concepts\n- Store: single source of truth\n- Actions: update functions\n- Selectors: subscribe to specific slices\n- Middleware: persist, devtools, immer\n\n## Syntax & Usage\nCreate a store with \`create\`. Use \`useStore\` hook to select state.\n\n## Example\n\`const useStore = create((set) => ({ count: 0, increment: () => set((s) => ({ count: s.count + 1 })) }));\`\n\n## Common Mistakes\n- Mutating state directly\n- Creating too many stores\n- Over-selecting causing re-renders\n\n## Practice\nBuild a counter store with increment, decrement, and reset actions.\n\n## Key Takeaways\n- Minimal API, maximum flexibility\n- No providers or context required\n- Selectors prevent unnecessary re-renders`,
    starterCode: `function createCounterStore() {\n  // Return a Zustand-like store object\n  return {};\n}\n\nmodule.exports = { createCounterStore };`,
    tests: [
      { name: "initial count", assert: "createCounterStore().getState().count === 0" },
      {
        name: "increments",
        assert:
          "createCounterStore().getState().increment(); createCounterStore().getState().count === 1",
      },
    ],
  },
  {
    id: "t4-m7-l1",
    moduleId: "t4-m7",
    order: 1,
    title: "TanStack Query & Data Fetching",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nTanStack Query (React Query) simplifies server state management with caching, background refetching, and deduplication.\n\n## Key Concepts\n- Queries: fetch and cache async data\n- Mutations: create, update, delete operations\n- Cache: automatic background updates\n- Devtools: inspect queries and mutations\n\n## Syntax & Usage\nWrap app with \`QueryClientProvider\`. Use \`useQuery\` for reads and \`useMutation\` for writes.\n\n## Example\n\`const { data } = useQuery({ queryKey: ['todos'], queryFn: fetchTodos });\`\n\n## Common Mistakes\n- Storing server state in useState\n- Forgetting query keys stability\n- Not handling loading and error states\n\n## Practice\nFetch a list of items with TanStack Query and display loading/error states.\n\n## Key Takeaways\n- Automatic caching and refetching\n- Declarative data fetching\n- Reduced boilerplate vs useEffect`,
    starterCode: `function createQueryClient() {\n  // Return a minimal query client object\n  return {};\n}\n\nmodule.exports = { createQueryClient };`,
    tests: [
      { name: "has cache", assert: "createQueryClient().hasCache === true" },
      { name: "has methods", assert: "typeof createQueryClient().fetch === 'function'" },
    ],
  },
  {
    id: "t4-m8-l1",
    moduleId: "t4-m8",
    order: 1,
    title: "Framer Motion & Animations",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nFramer Motion is a production-ready animation library for React. It enables gestures, layout animations, and orchestrated transitions.\n\n## Key Concepts\n- \`motion\` component: animatable HTML/SVG elements\n- \`animate\`: target values for properties\n- \`transition\`: duration, easing, delay\n- Gestures: \`whileHover\`, \`whileTap\`, drag\n\n## Syntax & Usage\nImport \`motion\` from \`framer-motion\`. Declare \`animate\` props for entrance and exit.\n\n## Example\n\`<motion.div animate={{ scale: 1.2 }} transition={{ duration: 0.2 }} />\`\n\n## Common Mistakes\n- Animating layout properties without \`layout\` prop\n- Forgetting \`initial\` state\n- Over-animating causing motion sickness\n\n## Practice\nCreate an animated modal with fade and scale transitions.\n\n## Key Takeaways\n- Declarative animations with spring physics\n- Layout animations for reordering\n- Gesture recognition built-in`,
    starterCode: `function createModalAnimation(isOpen) {\n  // Return animation config object\n  return {};\n}\n\nmodule.exports = { createModalAnimation };`,
    tests: [
      { name: "has opacity", assert: "createModalAnimation(true).opacity === 1" },
      { name: "has scale", assert: "createModalAnimation(true).scale > 0" },
    ],
  },
  {
    id: "t4-m9-l1",
    moduleId: "t4-m9",
    order: 1,
    title: "Core Web Vitals & Performance",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nCore Web Vitals are Google's metrics for user experience: LCP, FID, and CLS. Optimizing them improves SEO and retention.\n\n## Key Concepts\n- LCP (Largest Contentful Paint): loading performance\n- FID (First Input Delay): interactivity\n- CLS (Cumulative Layout Shift): visual stability\n- INP (Interaction to Next Paint): responsiveness\n\n## Syntax & Usage\nUse \`web-vitals\` library to measure. Optimize images, fonts, and scripts.\n\n## Example\n\`import { getLCP } from 'web-vitals'; getLCP(console.log);\`\n\n## Common Mistakes\n- Large unoptimized images\n- Render-blocking scripts in head\n- Dynamically injected content causing CLS\n\n## Practice\nAnalyze a page and suggest three Core Web Vitals improvements.\n\n## Key Takeaways\n- LCP: optimize images and server response\n- FID: minimize main thread work\n- CLS: reserve space for dynamic content`,
    starterCode: `function analyzeWebVitals(metrics) {\n  // Return improvement suggestions\n  return [];\n}\n\nmodule.exports = { analyzeWebVitals };`,
    tests: [
      { name: "returns array", assert: "Array.isArray(analyzeWebVitals({lcp: 3000}))" },
      { name: "suggests for lcp", assert: "analyzeWebVitals({lcp: 3000}).length > 0" },
    ],
  },
  {
    id: "t4-m10-l1",
    moduleId: "t4-m10",
    order: 1,
    title: "Responsive Design & Mobile-First",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nMobile-first responsive design starts with the smallest screen and progressively enhances for larger viewports.\n\n## Key Concepts\n- Fluid grids: relative units (%, rem, vw)\n- Flexible media: max-width images\n- Media queries: \`@media (min-width: ...)\`\n- Container queries: component-level responsiveness\n\n## Syntax & Usage\nWrite base styles for mobile. Add \`md:\`, \`lg:\` prefixes for larger screens.\n\n## Example\n\`.grid { display: grid; gap: 1rem; } @media (min-width: 768px) { .grid { grid-template-columns: repeat(3, 1fr); } }\`\n\n## Common Mistakes\n- Desktop-first causing mobile bloat\n- Fixed widths breaking small screens\n- Touch targets too small (< 44px)\n\n## Practice\nConvert a fixed-width layout to a mobile-first responsive grid.\n\n## Key Takeaways\n- Start small, enhance up\n- Flexible images prevent overflow\n- Container queries enable reusable components`,
    starterCode: `function createResponsiveGrid(items) {\n  // Return grid config for mobile-first responsive layout\n  return {};\n}\n\nmodule.exports = { createResponsiveGrid };`,
    tests: [
      { name: "mobile cols", assert: "createResponsiveGrid(3).mobileCols === 1" },
      { name: "desktop cols", assert: "createResponsiveGrid(3).desktopCols === 3" },
    ],
  },
];

// Track 5: DevOps, Cloud & Systems Infrastructure lessons
const t5Lessons: Lesson[] = [
  {
    id: "t5-m1-l1",
    moduleId: "t5-m1",
    order: 1,
    title: "Bash Scripting Fundamentals",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nBash scripting automates repetitive tasks, orchestrates tools, and glues systems together. Every DevOps engineer needs shell fluency.\n\n## Key Concepts\n- Shebang: \`#!/bin/bash\` declares interpreter\n- Variables: \`name="value"\`, access with \`$name\`\n- Conditionals: \`if [ ... ]; then ... fi\`\n- Loops: \`for\`, \`while\`, \`until\`\n\n## Syntax & Usage\nWrite scripts with \`.sh\` extension. Make executable with \`chmod +x\`. Use \`set -e\` to exit on error.\n\n## Example\n\`for f in *.log; do echo "Processing $f"; done\`\n\n## Common Mistakes\n- Forgetting quotes around variables\n- Using \`=\` instead of \`==\` in tests\n- Not handling spaces in filenames\n\n## Practice\nWrite a script that backs up files modified in the last 24 hours.\n\n## Key Takeaways\n- Always quote variables\n- Use \`set -euo pipefail\` for safety\n- Test scripts with sample data`,
    starterCode: `function backupRecentFiles() {\n  // Return a bash script string that backs up recent files\n  return "";\n}\n\nmodule.exports = { backupRecentFiles };`,
    tests: [
      { name: "has loop", assert: "backupRecentFiles().includes('for')" },
      { name: "has backup", assert: "backupRecentFiles().includes('cp')" },
    ],
  },
  {
    id: "t5-m2-l1",
    moduleId: "t5-m2",
    order: 1,
    title: "Docker Images & Containers",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nDocker containers package applications with their dependencies, ensuring consistency across development, testing, and production.\n\n## Key Concepts\n- Image: read-only template with filesystem layers\n- Container: running instance of an image\n- Dockerfile: recipe to build images\n- Layers: cached steps speed up rebuilds\n\n## Syntax & Usage\nWrite \`Dockerfile\` with \`FROM\`, \`RUN\`, \`COPY\`, \`CMD\`. Build with \`docker build\`, run with \`docker run\`.\n\n## Example\n\`FROM node:20-alpine\\nWORKDIR /app\\nCOPY package*.json .\\nRUN npm ci\\nCOPY . .\\nCMD ["node", "server.js"]\`\n\n## Common Mistakes\n- Running as root\n- Installing dev dependencies in production\n- Large base images\n\n## Practice\nCreate a Dockerfile for a Node.js API with multi-stage readiness.\n\n## Key Takeaways\n- Images are immutable\n- Containers are ephemeral\n- Small base images reduce attack surface`,
    starterCode: `function generateDockerfile(app) {\n  // Return a Dockerfile string\n  return "";\n}\n\nmodule.exports = { generateDockerfile };`,
    tests: [
      { name: "has from", assert: "generateDockerfile('api').includes('FROM')" },
      { name: "has cmd", assert: "generateDockerfile('api').includes('CMD')" },
    ],
  },
  {
    id: "t5-m3-l1",
    moduleId: "t5-m3",
    order: 1,
    title: "Multi-Stage Docker Builds",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nMulti-stage builds separate build-time dependencies from runtime, producing minimal production images.\n\n## Key Concepts\n- Builder stage: installs build tools, compiles assets\n- Runtime stage: copies only artifacts\n- \`--target\`: build specific stage\n- Layer caching: order steps from least to most change\n\n## Syntax & Usage\nUse multiple \`FROM\` statements. Name stages with \`AS name\`. Copy from previous stage with \`--from=name\`.\n\n## Example\n\`FROM node:20 AS build\\nWORKDIR /app\\nCOPY . .\\nRUN npm run build\\nFROM nginx:alpine\\nCOPY --from=build /app/dist /usr/share/nginx/html\`\n\n## Common Mistakes\n- Copying source code to runtime stage\n- Not leveraging cache mounts\n- Using full OS images\n\n## Practice\nConvert a single-stage Dockerfile to a multi-stage build.\n\n## Key Takeaways\n- Smaller final images\n- Faster deployments\n- Reduced attack surface`,
    starterCode: `function optimizeDockerfile(dockerfile) {\n  // Return optimized multi-stage Dockerfile\n  return "";\n}\n\nmodule.exports = { optimizeDockerfile };`,
    tests: [
      { name: "has stages", assert: "optimizeDockerfile('FROM node').split('FROM').length >= 2" },
      { name: "uses alpine", assert: "optimizeDockerfile('FROM node').includes('alpine')" },
    ],
  },
  {
    id: "t5-m4-l1",
    moduleId: "t5-m4",
    order: 1,
    title: "Docker Compose Services",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nDocker Compose defines multi-container applications in a single YAML file, making local development and testing reproducible.\n\n## Key Concepts\n- Services: named containers (web, db, cache)\n- Networks: isolated communication\n- Volumes: persistent data storage\n- Environment: \`.env\` files for configuration\n\n## Syntax & Usage\nWrite \`docker-compose.yml\` with \`services\`, \`networks\`, and \`volumes\`. Run with \`docker compose up\`.\n\n## Example\n\`services:\\n  web:\\n    build: .\\n    ports: ["3000:3000"]\\n  db:\\n    image: postgres:16\\n    volumes: ["pgdata:/var/lib/postgresql/data"]\`\n\n## Common Mistakes\n- Hardcoding secrets in compose file\n- Not defining healthchecks\n- Using \`latest\` tags in production\n\n## Practice\nDefine a compose file for a web app with PostgreSQL and Redis.\n\n## Key Takeaways\n- Compose replaces shell scripts for local dev\n- Services communicate via network aliases\n- Volumes persist data across restarts`,
    starterCode: `function createComposeFile(services) {\n  // Return a docker-compose.yml string\n  return "";\n}\n\nmodule.exports = { createComposeFile };`,
    tests: [
      { name: "has services", assert: "createComposeFile(['web', 'db']).includes('services')" },
      { name: "has web", assert: "createComposeFile(['web']).includes('web:')" },
    ],
  },
  {
    id: "t5-m5-l1",
    moduleId: "t5-m5",
    order: 1,
    title: "Kubernetes Pods & Deployments",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nKubernetes orchestrates containerized workloads at scale. Pods are the smallest deployable units; Deployments manage replica sets.\n\n## Key Concepts\n- Pod: one or more containers sharing network/storage\n- Deployment: declarative updates for Pods\n- ReplicaSet: ensures desired pod count\n- Service: network endpoint for pods\n\n## Syntax & Usage\nWrite YAML manifests with \`apiVersion\`, \`kind\`, \`metadata\`, and \`spec\`. Apply with \`kubectl apply -f\`.\n\n## Example\n\`apiVersion: apps/v1\\nkind: Deployment\\nmetadata:\\n  name: api\\nspec:\\n  replicas: 3\\n  selector:\\n    matchLabels:\\n      app: api\`\n\n## Common Mistakes\n- Using \`latest\` image tags\n- Missing resource limits\n- Exposing pods directly without Services\n\n## Practice\nWrite a Deployment manifest for a 3-replica API with resource limits.\n\n## Key Takeaways\n- Pods are ephemeral\n- Deployments enable rolling updates\n- Labels organize and select resources`,
    starterCode: `function createDeployment(name, replicas) {\n  // Return a Kubernetes Deployment YAML string\n  return "";\n}\n\nmodule.exports = { createDeployment };`,
    tests: [
      { name: "has replicas", assert: "createDeployment('api', 3).includes('replicas: 3')" },
      { name: "has selector", assert: "createDeployment('api', 3).includes('selector')" },
    ],
  },
  {
    id: "t5-m6-l1",
    moduleId: "t5-m6",
    order: 1,
    title: "Terraform Infrastructure as Code",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nTerraform provisions cloud infrastructure declaratively. State files track real-world resources, enabling drift detection and collaboration.\n\n## Key Concepts\n- Provider: cloud vendor plugin (AWS, GCP, Azure)\n- Resource: infrastructure component (VM, database)\n- State: maps config to real resources\n- Plan/Apply: preview then execute changes\n\n## Syntax & Usage\nWrite \`.tf\` files with \`provider\`, \`resource\`, and \`variable\` blocks. Run \`terraform plan\` and \`terraform apply\`.\n\n## Example\n\`resource "aws_instance" "web" {\\n  ami           = "ami-0c55b159cbfafe1f0"\\n  instance_type = "t3.micro"\\n}\`\n\n## Common Mistakes\n- Manual state edits\n- Not using remote backends\n- Hardcoding values instead of variables\n\n## Practice\nProvision a single EC2 instance with a security group using Terraform.\n\n## Key Takeaways\n- Declarative configs are versionable\n- State is sensitive—use remote backends\n- Plan before apply prevents surprises`,
    starterCode: `function createTerraformResource(type, name) {\n  // Return a Terraform resource block string\n  return "";\n}\n\nmodule.exports = { createTerraformResource };`,
    tests: [
      {
        name: "has resource",
        assert: "createTerraformResource('aws_instance', 'web').includes('resource')",
      },
      {
        name: "has name",
        assert: "createTerraformResource('aws_instance', 'web').includes('web')",
      },
    ],
  },
  {
    id: "t5-m7-l1",
    moduleId: "t5-m7",
    order: 1,
    title: "GitHub Actions CI Pipelines",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nGitHub Actions automate build, test, and deployment workflows directly from your repository.\n\n## Key Concepts\n- Workflow: YAML file in \`.github/workflows/\`\n- Job: set of steps running on a runner\n- Step: individual command or action\n- Trigger: \`on: push\`, \`on: pull_request\`\n\n## Syntax & Usage\nDefine \`name\`, \`on\`, and \`jobs\` in YAML. Use community actions or shell commands.\n\n## Example\n\`jobs:\\n  build:\\n    runs-on: ubuntu-latest\\n    steps:\\n      - uses: actions/checkout@v4\\n      - run: npm ci && npm test\`\n\n## Common Mistakes\n- Not caching dependencies\n- Running tests in parallel without isolation\n- Hardcoding secrets in workflow files\n\n## Practice\nCreate a CI workflow that runs tests and lints on every push.\n\n## Key Takeaways\n- CI catches bugs before merge\n- Caching speeds up workflows\n- Secrets are injected via environment`,
    starterCode: `function createCiWorkflow() {\n  // Return a GitHub Actions workflow YAML string\n  return "";\n}\n\nmodule.exports = { createCiWorkflow };`,
    tests: [
      { name: "has jobs", assert: "createCiWorkflow().includes('jobs')" },
      { name: "has build", assert: "createCiWorkflow().includes('build')" },
    ],
  },
  {
    id: "t5-m8-l1",
    moduleId: "t5-m8",
    order: 1,
    title: "Environment Variables & Secrets",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nEnvironment variables configure applications without code changes. Secrets must never be committed to version control.\n\n## Key Concepts\n- \`process.env\`: Node.js environment access\n- \`.env\` files: local configuration\n- Secret management: vaults, CI encrypted secrets\n- Scope: differentiate dev/staging/prod\n\n## Syntax & Usage\nUse \`dotenv\` for local loading. Access with \`process.env.VAR_NAME\`. Validate required vars at startup.\n\n## Example\n\`require('dotenv').config();\\nconst dbUrl = process.env.DATABASE_URL;\\nif (!dbUrl) throw new Error('DATABASE_URL missing');\`\n\n## Common Mistakes\n- Committing \`.env\` to git\n- Using same secrets across environments\n- Not validating required vars\n\n## Practice\nWrite a config loader that validates required environment variables.\n\n## Key Takeaways\n- 12-factor app config via env vars\n- Never log secrets\n- Validate early, fail fast`,
    starterCode: `function loadConfig(required) {\n  // Return validated config object\n  return {};\n}\n\nmodule.exports = { loadConfig };`,
    tests: [
      { name: "validates required", assert: "loadConfig(['DB_URL']).valid === true" },
      { name: "detects missing", assert: "loadConfig([]).valid === false" },
    ],
  },
  {
    id: "t5-m9-l1",
    moduleId: "t5-m9",
    order: 1,
    title: "Prometheus Metrics & Grafana",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nPrometheus collects time-series metrics; Grafana visualizes them. Together they provide observability into system health.\n\n## Key Concepts\n- Metrics: counters, gauges, histograms\n- Scrape: Prometheus pulls metrics on interval\n- Labels: dimensional data for filtering\n- Dashboards: Grafana panels on data sources\n\n## Syntax & Usage\nExpose \`/metrics\` endpoint. Define counters and gauges in application code. Query with PromQL.\n\n## Example\n\`const counter = new Counter({ name: 'http_requests_total', help: 'Total requests' });\\ncounter.inc();\`\n\n## Common Mistakes\n- High-cardinality labels\n- Scraping too frequently\n- Missing error rate metrics\n\n## Practice\nDesign a dashboard layout for a web API showing latency, throughput, and errors.\n\n## Key Takeaways\n- Metrics are pull-based\n- Labels enable slicing\n- Dashboards tell a story`,
    starterCode: `function designDashboard(services) {\n  // Return dashboard panel config\n  return [];\n}\n\nmodule.exports = { designDashboard };`,
    tests: [
      { name: "has panels", assert: "designDashboard(['api']).length > 0" },
      {
        name: "includes latency",
        assert: "designDashboard(['api']).some(p => p.metric === 'latency')",
      },
    ],
  },
  {
    id: "t5-m10-l1",
    moduleId: "t5-m10",
    order: 1,
    title: "Log Aggregation & Alerting",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nCentralized logging and alerting turn raw events into actionable insights. Structured logs and clear alerts reduce MTTR.\n\n## Key Concepts\n- Structured logging: JSON with severity, timestamp, service\n- Aggregation: collect logs from all sources\n- Alerting: threshold-based notifications\n- Runbooks: documented response procedures\n\n## Syntax & Usage\nEmit JSON logs. Use ELK or Loki for aggregation. Configure alerts in Alertmanager.\n\n## Example\n\`{ "timestamp": "2026-01-01T00:00:00Z", "level": "error", "service": "api", "message": "DB timeout" }\`\n\n## Common Mistakes\n- Unstructured log strings\n- Alerting on symptoms instead of causes\n- Noisy alerts causing fatigue\n\n## Practice\nDesign an alerting rule for elevated error rate with runbook link.\n\n## Key Takeaways\n- Structure enables search and aggregation\n- Alerts need clear severity tiers\n- Runbooks reduce on-call burden`,
    starterCode: `function createAlertRule(service) {\n  // Return an alerting rule config\n  return {};\n}\n\nmodule.exports = { createAlertRule };`,
    tests: [
      { name: "has expr", assert: "createAlertRule('api').expr.includes('rate')" },
      { name: "has severity", assert: "createAlertRule('api').severity === 'critical'" },
    ],
  },
];

// Track 6: AI & Applied Machine Learning lessons
const t6Lessons: Lesson[] = [
  {
    id: "t6-m1-l1",
    moduleId: "t6-m1",
    order: 1,
    title: "NumPy & Vectorised Operations",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\nNumPy provides efficient multi-dimensional arrays and vectorised operations that are the foundation of numerical computing in Python.\n\n## Key Concepts\n- ndarray: homogeneous N-dimensional array\n- Vectorisation: operate on entire arrays without Python loops\n- Broadcasting: arithmetic between arrays of different shapes\n- Slicing: extract subarrays with \`:\` notation\n\n## Syntax & Usage\nImport \`numpy as np\`. Create arrays with \`np.array()\`, \`np.zeros()\`, \`np.arange()\`.\n\n## Example\n\`np.array([1, 2, 3]) * 2\` returns \`array([2, 4, 6])\` without an explicit loop.\n\n## Common Mistakes\n- Mixing lists and arrays in operations\n- Forgetting broadcasting rules\n- Modifying views unintentionally\n\n## Practice\nCompute the element-wise square root of an array using vectorised operations.\n\n## Key Takeaways\n- Vectorisation is orders of magnitude faster than loops\n- Arrays are contiguous in memory\n- Slicing returns views, not copies`,
    starterCode: `import numpy as np\n\ndef vectorised_sqrt(arr):\n    # TODO: return element-wise square root\n    pass\n\nprint(vectorised_sqrt([1, 4, 9]))`,
    tests: [
      { name: "computes sqrt", assert: "np.allclose(vectorised_sqrt([1, 4, 9]), [1, 2, 3])" },
      { name: "handles zeros", assert: "np.allclose(vectorised_sqrt([0]), [0])" },
    ],
  },
  {
    id: "t6-m2-l1",
    moduleId: "t6-m2",
    order: 1,
    title: "Pandas DataFrames & Cleaning",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\nPandas provides labelled, relational data structures for data cleaning, transformation, and analysis.\n\n## Key Concepts\n- DataFrame: 2D labelled table\n- Series: 1D labelled array\n- Index: row/column labels\n- Missing data: \`NaN\`, \`dropna()\`, \`fillna()\`\n\n## Syntax & Usage\nCreate DataFrames with \`pd.DataFrame()\`. Use \`df.dropna()\`, \`df.fillna()\`, \`df.groupby()\`.\n\n## Example\n\`df.fillna(df.mean())\` replaces missing values with column means.\n\n## Common Mistakes\n- Chaining without assignment\n- Using \`inplace=True\` inconsistently\n- Ignoring data types\n\n## Practice\nClean a DataFrame with missing values by imputing the mean.\n\n## Key Takeaways\n- Labeled axes simplify joins\n- Vectorised string and datetime accessors\n- Always inspect \`df.info()\` before cleaning`,
    starterCode: `import pandas as pd\n\ndef clean_dataframe(df):\n    # TODO: fill missing values with column means\n    pass\n`,
    tests: [
      {
        name: "fills na",
        assert: "clean_dataframe(pd.DataFrame({'a': [1, None]})).isna().sum().sum() == 0",
      },
      {
        name: "preserves shape",
        assert: "clean_dataframe(pd.DataFrame({'a': [1, None]})).shape == (2, 1)",
      },
    ],
  },
  {
    id: "t6-m3-l1",
    moduleId: "t6-m3",
    order: 1,
    title: "OpenAI API & Chat Completions",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\nThe OpenAI API provides access to GPT models via chat completions, enabling conversational AI and structured output.\n\n## Key Concepts\n- Chat completions: \`messages\` array with roles\n- Roles: \`system\`, \`user\`, \`assistant\`\n- Parameters: \`temperature\`, \`max_tokens\`, \`stop\`\n- Streaming: real-time token delivery\n\n## Syntax & Usage\nUse \`openai.chat.completions.create()\` with model, messages, and parameters.\n\n## Example\n\`openai.chat.completions.create(model="gpt-4o", messages=[{"role": "user", "content": "Hi"}], max_tokens=50)\`\n\n## Common Mistakes\n- Exposing API keys in client code\n- Unbounded \`max_tokens\` causing cost overruns\n- Ignoring rate limits\n\n## Practice\nWrite a function that sends a user prompt and returns the assistant reply.\n\n## Key Takeaways\n- System prompts steer behavior\n- Temperature controls randomness\n- Always handle API errors gracefully`,
    starterCode: `def chat_completion(messages):\n    # TODO: return mock completion dict\n    pass\n`,
    tests: [
      {
        name: "returns reply",
        assert:
          "chat_completion([{'role': 'user', 'content': 'Hi'}])['choices'][0]['message']['content'] is not None",
      },
    ],
  },
  {
    id: "t6-m4-l1",
    moduleId: "t6-m4",
    order: 1,
    title: "Anthropic Claude API Patterns",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\nAnthropic's Claude models emphasize safety, long context, and structured reasoning. The API mirrors OpenAI's chat interface.\n\n## Key Concepts\n- System prompts: prepend instructions\n- Long context: 200K tokens for Claude 3\n- Safety: built-in refusal mechanisms\n- Streaming: incremental response generation\n\n## Syntax & Usage\nUse \`anthropic.messages.create()\` with \`model\`, \`max_tokens\`, \`system\`, and \`messages\`.\n\n## Example\n\`anthropic.messages.create(model="claude-3-5-sonnet-20241022", max_tokens=1024, system="Be concise", messages=[...])\`\n\n## Common Mistakes\n- Assuming identical behavior to OpenAI\n- Over-trusting refusals without fallback\n- Not caching system prompts\n\n## Practice\nCall Claude with a system prompt and extract the text response.\n\n## Key Takeaways\n- Claude excels at long documents\n- System prompts are first-class\n- Safety filters may refuse certain inputs`,
    starterCode: `def claude_reply(system, user):\n    # TODO: return mock Claude response\n    pass\n`,
    tests: [{ name: "has content", assert: "claude_reply('helpful', 'hi') is not None" }],
  },
  {
    id: "t6-m5-l1",
    moduleId: "t6-m5",
    order: 1,
    title: "LangChain Chains & Memory",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\nLangChain is a framework for building LLM-powered applications with composable chains, memory, and tool use.\n\n## Key Concepts\n- Chain: sequence of calls to LLMs or utilities\n- Memory: persistent conversation state\n- PromptTemplate: parameterised prompts\n- LLM: model abstraction\n\n## Syntax & Usage\nImport \`ChatPromptTemplate\`, \`LLMChain\`, \`ConversationBufferMemory\`. Compose chains with \`| \` operator.\n\n## Example\n\`prompt | llm | StrOutputParser()\` creates a simple chain.\n\n## Common Mistakes\n- Loading entire docs into context\n- Not handling token limits\n- Mutable global memory state\n\n## Practice\nBuild a conversational chain that remembers the last 3 messages.\n\n## Key Takeaways\n- Chains compose reusable steps\n- Memory enables multi-turn dialogue\n- Prompt engineering is still required`,
    starterCode: `from langchain_core.prompts import ChatPromptTemplate\n\ndef build_chain():\n    # TODO: return a simple chain object\n    return {}\n`,
    tests: [{ name: "has invoke", assert: "callable(build_chain().get('invoke'))" }],
  },
  {
    id: "t6-m6-l1",
    moduleId: "t6-m6",
    order: 1,
    title: "Embeddings & Vector Search",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\nEmbeddings convert text to dense vectors. Vector search finds similar items by nearest-neighbour distance.\n\n## Key Concepts\n- Embedding: numerical representation of semantics\n- Cosine similarity: angular distance between vectors\n- Index: data structure for fast ANN search\n- Dimension: vector length (e.g., 1536)\n\n## Syntax & Usage\nGenerate embeddings with OpenAI \`text-embedding-3-small\`. Store in vector DB. Query with similarity.\n\n## Example\n\`embeddings = [0.1, -0.2, ...]; query = [0.15, -0.18, ...]; similarity = cosine(embeddings, query)\`\n\n## Common Mistakes\n- Mixing embedding models\n- Not normalising vectors\n- Retrieving without reranking\n\n## Practice\nImplement cosine similarity between two embedding vectors.\n\n## Key Takeaways\n- Similar meaning → similar vectors\n- Normalise for stable cosine scores\n- Vector DBs trade recall for speed`,
    starterCode: `import math\n\ndef cosine_similarity(a, b):\n    # TODO: return cosine similarity\n    return 0.0\n`,
    tests: [
      { name: "identical vectors", assert: "abs(cosine_similarity([1, 0], [1, 0]) - 1.0) < 0.001" },
      { name: "orthogonal", assert: "abs(cosine_similarity([1, 0], [0, 1])) < 0.001" },
    ],
  },
  {
    id: "t6-m7-l1",
    moduleId: "t6-m7",
    order: 1,
    title: "pgvector & Supabase Retrieval",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\npgvector extends PostgreSQL with vector similarity search. Supabase integrates it for AI-native retrieval.\n\n## Key Concepts\n- Vector column: \`vector(1536)\` type\n- \`<=>\`: negative cosine distance operator\n- Index: HNSW for approximate nearest neighbours\n- RPC: call vector search via Postgres function\n\n## Syntax & Usage\nCreate table with \`embedding vector(1536)\`. Query with \`ORDER BY embedding <=> query_embedding LIMIT 5\`.\n\n## Example\n\`SELECT id, content, 1 - (embedding <=> $1) AS similarity FROM documents ORDER BY similarity DESC LIMIT 5;\`\n\n## Common Mistakes\n- Not creating HNSW index\n- Retrieving too many candidates\n- Ignoring metadata filtering\n\n## Practice\nWrite a SQL query to find the 3 nearest neighbours to a query embedding.\n\n## Key Takeaways\n- pgvector enables hybrid search\n- HNSW balances speed and recall\n- Combine with metadata filters for precision`,
    starterCode: `def nearest_neighbors(rows, query):\n    # Return top 3 by cosine similarity\n    return []\n`,
    tests: [
      { name: "returns 3", assert: "len(nearest_neighbors([[1,0],[0,1],[1,1]], [1,0])) == 3" },
      { name: "sorts correctly", assert: "nearest_neighbors([[1,0],[0,1]], [1,0])[0] == [1,0]" },
    ],
  },
  {
    id: "t6-m8-l1",
    moduleId: "t6-m8",
    order: 1,
    title: "Pinecone Index Management",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\nPinecone is a managed vector database optimized for production AI workloads with low-latency ANN search.\n\n## Key Concepts\n- Index: isolated namespace for vectors\n- Pods: compute + memory units\n- Metadata: key-value filters alongside vectors\n- Namespaces: partition data within an index\n\n## Syntax & Usage\nCreate index via dashboard or SDK. Upsert vectors with \`index.upsert()\`. Query with \`index.query()\`.\n\n## Example\n\`index.upsert([("id1", [0.1, 0.2], {"category": "tech"})])\`\n\n## Common Mistakes\n- Oversizing pods for early stage\n- Not batching upserts\n- Forgetting metadata filters in queries\n\n## Practice\nDesign an index configuration for 100K product embeddings with metadata.\n\n## Key Takeaways\n- Pinecone handles scaling automatically\n- Metadata filtering reduces search space\n- Namespaces support multi-tenant apps`,
    starterCode: `def design_index_config(items):\n    # Return Pinecone-like index config\n    return {}\n`,
    tests: [
      { name: "has dimension", assert: "design_index_config(1000).dimension == 1536" },
      { name: "has metric", assert: "design_index_config(1000).metric == 'cosine'" },
    ],
  },
  {
    id: "t6-m9-l1",
    moduleId: "t6-m9",
    order: 1,
    title: "RAG Pipeline Architecture",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\nRetrieval-Augmented Generation (RAG) combines LLMs with external knowledge retrieval to reduce hallucinations.\n\n## Key Concepts\n- Chunking: split documents into retrievable pieces\n- Embedding: convert chunks to vectors\n- Retrieval: find relevant chunks via vector search\n- Generation: LLM synthesises retrieved context\n\n## Syntax & Usage\nLoad docs, chunk, embed, store in vector DB. At query time, retrieve chunks and pass to LLM prompt.\n\n## Example\n\`context = retrieve(query); prompt = f"Context: {context}\\nQuestion: {query}"\`\n\n## Common Mistakes\n- Chunking without overlap\n- Retrieving irrelevant passages\n- Prompt injection via retrieved text\n\n## Practice\nDesign a RAG pipeline for a documentation site with chunking strategy.\n\n## Key Takeaways\n- Chunk size balances context and precision\n- Hybrid search (vector + keyword) improves recall\n- Always cite retrieved sources`,
    starterCode: `def rag_pipeline(query, documents):\n    # Return generated answer string\n    return ""\n`,
    tests: [
      { name: "returns string", assert: "isinstance(rag_pipeline('test', ['doc1', 'doc2']), str)" },
      {
        name: "uses context",
        assert: "len(rag_pipeline('test', ['a very long document']).split()) > 0",
      },
    ],
  },
  {
    id: "t6-m10-l1",
    moduleId: "t6-m10",
    order: 1,
    title: "Evaluation & Guardrails",
    language: "python",
    runner: "pyodide",
    contentMd: `## Introduction\nEvaluation measures AI system quality. Guardrails prevent harmful outputs and keep systems within policy.\n\n## Key Concepts\n- Metrics: accuracy, hallucination rate, toxicity\n- Evals: structured test suites for models\n- Guardrails: input/output filters\n- Red-teaming: adversarial testing\n\n## Syntax & Usage\nDefine eval datasets. Run automated checks. Log metrics to dashboard.\n\n## Example\n\`def is_harmful(response): return any(word in response for word in BANNED)\`\n\n## Common Mistakes\n- Evaluating on training data only\n- Single-metric optimization\n- No fallback for guardrail failures\n\n## Practice\nWrite an eval that checks for hallucinated URLs in model output.\n\n## Key Takeaways\n- Evals should mirror production distribution\n- Guardrails complement, not replace, model safety\n- Track metrics over time for drift`,
    starterCode: `def check_hallucination(response):\n    # Return True if hallucination detected\n    return False\n`,
    tests: [
      {
        name: "detects fake url",
        assert: "check_hallucination('See https://fake.example.com') == True",
      },
      { name: "passes clean", assert: "check_hallucination('Hello world') == False" },
    ],
  },
];

// Track 7: Vibe Coding & AI-Driven Product Engineering lessons
const t7Lessons: Lesson[] = [
  {
    id: "t7-m1-l1",
    moduleId: "t7-m1",
    order: 1,
    title: "Context Window Management",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nLLM context windows are finite. Managing tokens effectively determines whether an agent succeeds or fails mid-task.\n\n## Key Concepts\n- Token budget: total tokens available for prompt + completion\n- Compression: summarise or truncate to fit\n- Prioritisation: keep instructions, drop examples\n- Monitoring: track usage per turn\n\n## Syntax & Usage\nCount tokens roughly as \`chars / 4\`. Reserve space for completion. Drop oldest non-essential messages.\n\n## Example\nIf budget is 8000 and prompt is 5000 chars, reserve 2000 for completion and compress history.\n\n## Common Mistakes\n- Sending full document every turn\n- Not accounting for system prompt tokens\n- Ignoring token limits until failure\n\n## Practice\nImplement a token budget manager that trims conversation history.\n\n## Key Takeaways\n- Context is a shared resource\n- Compress before you exceed\n- Monitor continuously`,
    starterCode: `function manageContext(messages, budget) {\n  // Return trimmed messages within budget\n  return [];\n}\n\nmodule.exports = { manageContext };`,
    tests: [
      { name: "trims overflow", assert: "manageContext(['a','b','c'], 2).length <= 2" },
      { name: "keeps order", assert: "manageContext(['a','b','c'], 2)[0] === 'a'" },
    ],
  },
  {
    id: "t7-m2-l1",
    moduleId: "t7-m2",
    order: 1,
    title: "Writing .cursorrules / .clauderules",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nRules files encode project conventions for AI coding agents. Clear rules reduce hallucinations and keep output consistent.\n\n## Key Concepts\n- Structure: sections for style, patterns, constraints\n- Examples: show desired output\n- Anti-patterns: explicitly forbid bad output\n- Scope: keep rules focused and reviewable\n\n## Syntax & Usage\nCreate \`.cursorrules\` or \`.clauderules\` in project root. Use markdown with headings and code blocks.\n\n## Example\n\`## Style\\n- Use TypeScript strict\\n- Prefer functional components\\n## Forbidden\\n- No any types\`\n\n## Common Mistakes\n- Overly verbose rules\n- Contradictory constraints\n- Not testing rules against real prompts\n\n## Practice\nWrite a rules file for a React + Tailwind component library.\n\n## Key Takeaways\n- Rules are product requirements for agents\n- Examples beat abstractions\n- Iterate rules based on agent output`,
    starterCode: `function createRulesFile(project) {\n  // Return rules markdown string\n  return "";\n}\n\nmodule.exports = { createRulesFile };`,
    tests: [
      { name: "has style", assert: "createRulesFile('react').includes('Style')" },
      { name: "has forbidden", assert: "createRulesFile('react').includes('Forbidden')" },
    ],
  },
  {
    id: "t7-m3-l1",
    moduleId: "t7-m3",
    order: 1,
    title: "Model Context Protocol (MCP)",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nModel Context Protocol standardises how LLMs discover and use external tools, enabling consistent agent capabilities across models.\n\n## Key Concepts\n- Server: exposes tools to models\n- Client: connects model to server\n- Tool: function with schema description\n- Transport: stdio, HTTP, or WebSocket\n\n## Syntax & Usage\nDefine tools with JSON Schema. Implement handlers. Register with MCP server.\n\n## Example\n\`{ "name": "get_weather", "description": "Get weather", "inputSchema": { "type": "object", "properties": { "city": { "type": "string" } } } }\`\n\n## Common Mistakes\n- Vague tool descriptions\n- Not validating inputs\n- Ignoring error responses\n\n## Practice\nDefine an MCP tool schema for a task manager API.\n\n## Key Takeaways\n- Schemas enable reliable tool use\n- MCP is transport-agnostic\n- Tool design is prompt engineering`,
    starterCode: `function createMcpTool(name, description) {\n  // Return MCP tool schema object\n  return {};\n}\n\nmodule.exports = { createMcpTool };`,
    tests: [
      { name: "has name", assert: "createMcpTool('search', 'Search').name === 'search'" },
      {
        name: "has schema",
        assert: "createMcpTool('search', 'Search').inputSchema.type === 'object'",
      },
    ],
  },
  {
    id: "t7-m4-l1",
    moduleId: "t7-m4",
    order: 1,
    title: "PRD Drafting for Agents",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nProduct Requirements Documents translate human intent into agent-executable specifications.\n\n## Key Concepts\n- User story: who, what, why\n- Acceptance criteria: testable conditions\n- Constraints: technical and business limits\n- Success metrics: measurable outcomes\n\n## Syntax & Usage\nWrite concise PRDs with sections: Goal, User Stories, Acceptance Criteria, Constraints, Success Metrics.\n\n## Example\n\`## Goal\\nBuild a pricing section.\\n## Acceptance Criteria\\n- Three tiers rendered\\n- Annual toggle works\`\n\n## Common Mistakes\n- Ambiguous acceptance criteria\n- Missing edge cases\n- Over-specifying implementation\n\n## Practice\nDraft a PRD for a todo list component with CRUD operations.\n\n## Key Takeaways\n- PRDs are contracts between human and agent\n- Criteria must be testable\n- Keep implementation flexible`,
    starterCode: `function draftPRD(title) {\n  // Return PRD markdown string\n  return "";\n}\n\nmodule.exports = { draftPRD };`,
    tests: [
      { name: "has goal", assert: "draftPRD('Todo').includes('Goal')" },
      { name: "has criteria", assert: "draftPRD('Todo').includes('Acceptance Criteria')" },
    ],
  },
  {
    id: "t7-m5-l1",
    moduleId: "t7-m5",
    order: 1,
    title: "Decomposing Work Into Agent Tasks",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nComplex projects require breaking work into discrete, agent-executable tasks with clear dependencies and interfaces.\n\n## Key Concepts\n- Task: single responsibility unit\n- Dependency: order of execution\n- Interface: input/output contract\n- Parallelisation: independent tasks run concurrently\n\n## Syntax & Usage\nList tasks with IDs, descriptions, dependencies, and acceptance tests.\n\n## Example\n\`T1: scaffold project\\nT2: implement auth (depends on T1)\\nT3: build dashboard (depends on T2)\`\n\n## Common Mistakes\n- Tasks too large for single agent turn\n- Hidden dependencies\n- No acceptance criteria per task\n\n## Practice\nDecompose a blog platform into 5 agent-executable tasks.\n\n## Key Takeaways\n- One task = one agent invocation\n- Dependencies prevent race conditions\n- Acceptance tests verify completion`,
    starterCode: `function decomposeProject(project) {\n  // Return task list with dependencies\n  return [];\n}\n\nmodule.exports = { decomposeProject };`,
    tests: [
      { name: "returns tasks", assert: "decomposeProject('blog').length > 0" },
      {
        name: "has dependencies",
        assert: "decomposeProject('blog').some(t => t.deps.length >= 0)",
      },
    ],
  },
  {
    id: "t7-m6-l1",
    moduleId: "t7-m6",
    order: 1,
    title: "Prompt Diff Verification",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nDiff verification compares agent output against expected changes, catching regressions and ensuring quality.\n\n## Key Concepts\n- Unified diff: standard format for changes\n- Hunk: contiguous changed block\n- Context lines: unchanged lines for orientation\n- Patch: apply/reverse diffs\n\n## Syntax & Usage\nGenerate diff with \`git diff\`. Parse hunks. Verify only expected files changed.\n\n## Example\n\`@@ -1,3 +1,3 @@\\n-old line\\n+new line\`\n\n## Common Mistakes\n- Ignoring whitespace changes\n- Not verifying file paths\n- Assuming diff equals correctness\n\n## Practice\nWrite a function that validates a diff only touches allowed files.\n\n## Key Takeaways\n- Diffs are objective change records\n- Verify scope before content\n- Automated diff checks prevent surprises`,
    starterCode: `function verifyDiff(diff, allowedFiles) {\n  // Return true if diff only touches allowed files\n  return true;\n}\n\nmodule.exports = { verifyDiff };`,
    tests: [
      {
        name: "allows valid",
        assert: "verifyDiff('diff --git a/ok.ts b/ok.ts', ['ok.ts']) === true",
      },
      {
        name: "blocks invalid",
        assert: "verifyDiff('diff --git a/bad.ts b/bad.ts', ['ok.ts']) === false",
      },
    ],
  },
  {
    id: "t7-m7-l1",
    moduleId: "t7-m7",
    order: 1,
    title: "Agent Orchestration in Cursor",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nCursor's agent mode chains model calls with tool use. Orchestration patterns determine reliability at scale.\n\n## Key Concepts\n- Agent: model + tools + memory loop\n- Orchestrator: coordinates multiple agents\n- Tool registry: centralised tool definitions\n- Checkpoint: save state between turns\n\n## Syntax & Usage\nDefine agents in \`.cursorrules\`. Use \`@agent\` mentions. Chain with composer tasks.\n\n## Example\n\`@frontend-agent build the header\\n@backend-agent expose /api/header\\n@reviewer-agent check consistency\`\n\n## Common Mistakes\n- Agents stepping on each other's files\n- No shared memory between agents\n- Infinite retry loops\n\n## Practice\nDesign an orchestration plan for a full-stack feature with 3 specialised agents.\n\n## Key Takeaways\n- Single responsibility per agent\n- Shared context via files or DB\n- Checkpoints enable recovery`,
    starterCode: `function orchestrateAgents(feature) {\n  // Return agent task plan\n  return [];\n}\n\nmodule.exports = { orchestrateAgents };`,
    tests: [
      { name: "has tasks", assert: "orchestrateAgents('auth').length > 0" },
      {
        name: "distinct roles",
        assert: "new Set(orchestrateAgents('auth').map(t => t.role)).size > 1",
      },
    ],
  },
  {
    id: "t7-m8-l1",
    moduleId: "t7-m8",
    order: 1,
    title: "Claude Code Multi-File Refactors",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nClaude Code excels at multi-file edits when guided with clear scope, conventions, and verification steps.\n\n## Key Concepts\n- Scope: exact files and functions to change\n- Convention: existing patterns to follow\n- Verification: tests and lint after edits\n- Rollback: git safety net\n\n## Syntax & Usage\nPrompt with file paths, current behaviour, desired behaviour, and acceptance criteria.\n\n## Example\n\`Refactor src/auth.ts to use Zod validation. Follow existing error-handling pattern in src/errors.ts. Run pnpm test auth.\`\n\n## Common Mistakes\n- Vague prompts like "refactor everything"\n- Not specifying test commands\n- Skipping git checkpoint before agent edits\n\n## Practice\nWrite a Claude Code prompt to extract a shared utility across 3 files.\n\n## Key Takeaways\n- Be specific about files and functions\n- Include verification commands\n- Use git branches for safety`,
    starterCode: `function buildRefactorPrompt(files) {\n  // Return Claude Code prompt string\n  return "";\n}\n\nmodule.exports = { buildRefactorPrompt };`,
    tests: [
      { name: "has files", assert: "buildRefactorPrompt(['a.ts','b.ts']).includes('a.ts')" },
      { name: "has verify", assert: "buildRefactorPrompt([]).includes('test')" },
    ],
  },
  {
    id: "t7-m9-l1",
    moduleId: "t7-m9",
    order: 1,
    title: "Evals & Acceptance Criteria",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nEvals are executable acceptance criteria for AI output. They turn subjective quality into pass/fail signals.\n\n## Key Concepts\n- Eval: single testable assertion\n- Suite: collection of evals\n- Golden set: reference inputs/outputs\n- Threshold: minimum pass rate\n\n## Syntax & Usage\nDefine evals as code. Run against model output. Track pass rate over time.\n\n## Example\n\`eval "response contains pricing" assert response.includes("$") || response.includes("pricing")\`\n\n## Common Mistakes\n- Evals that pass on wording, not behaviour\n- Not updating evals as product evolves\n- Single eval determining success\n\n## Practice\nWrite 3 evals for a customer support response generator.\n\n## Key Takeaways\n- Evals should test user-visible behaviour\n- Maintain golden sets\n- Treat evals as production tests`,
    starterCode: `function createEval(name, assertion) {\n  // Return eval object\n  return {};\n}\n\nmodule.exports = { createEval };`,
    tests: [
      { name: "has name", assert: "createEval('tone', 'x').name === 'tone'" },
      { name: "has assertion", assert: "createEval('tone', 'x').assertion === 'x'" },
    ],
  },
  {
    id: "t7-m10-l1",
    moduleId: "t7-m10",
    order: 1,
    title: "Shipping Guardrails",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nShipping guardrails ensure AI-assisted development maintains quality, security, and performance before reaching users.\n\n## Key Concepts\n- Lint: enforce style and syntax\n- Type check: prevent runtime type errors\n- Test gate: require passing suite\n- Security scan: detect secrets and vulnerabilities\n\n## Syntax & Usage\nConfigure CI with gates. Block merges on failure. Automate where possible.\n\n## Example\n\`pnpm lint && pnpm typecheck && pnpm test && pnpm audit\`\n\n## Common Mistakes\n- Gates that are too strict\n- Flaky tests blocking shipping\n- Not monitoring gate failure reasons\n\n## Practice\nDesign a CI gate pipeline for an AI-generated PR.\n\n## Key Takeaways\n- Gates protect code quality\n- Automate enforcement\n- Balance strictness with velocity`,
    starterCode: `function createShipGate() {\n  // Return CI gate configuration\n  return {};\n}\n\nmodule.exports = { createShipGate };`,
    tests: [
      { name: "has lint", assert: "createShipGate().steps.includes('lint')" },
      { name: "has test", assert: "createShipGate().steps.includes('test')" },
    ],
  },
];

// Track 8: HTML & CSS Foundations lessons
const t8Lessons: Lesson[] = [
  {
    id: "t8-m1-l1",
    moduleId: "t8-m1",
    order: 1,
    title: "HTML Document Structure & DOCTYPE",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nEvery HTML page begins with a document declaration and a predictable skeleton. Getting the structure right from the start ensures cross-browser compatibility and correct rendering modes.\n\n## Key Concepts\n- \`<!DOCTYPE html>\`: tells the browser to use standards mode\n- \`<html lang="en">\`: root element with language attribute for accessibility\n- \`<head>\`: metadata, title, links to stylesheets and scripts\n- \`<body>\`: all visible content lives here\n- \`<meta charset="UTF-8">\`: character encoding must be first in head\n- \`<meta name="viewport">\`: essential for responsive design\n\n## Syntax & Usage\nA minimal valid HTML document has three mandatory elements: doctype, html root, and title inside head.\n\n## Example\n\`<!DOCTYPE html>\\n<html lang="en">\\n<head>\\n  <meta charset="UTF-8">\\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\\n  <title>Page Title</title>\\n</head>\\n<body>\\n  <h1>Hello World</h1>\\n</body>\\n</html>\`\n\n## Common Mistakes\n- Forgetting the DOCTYPE (triggers quirks mode)\n- Missing lang attribute on html element\n- Placing visible content outside the body\n- Not setting charset before title\n\n## Practice\nBuild a valid HTML document skeleton with proper head metadata.\n\n## Key Takeaways\n- Always declare DOCTYPE first\n- Set lang attribute for screen readers\n- charset must precede title in head`,
    starterCode: `function buildDocumentSkeleton(title) {\n  // Return a valid HTML document string with:\n  // - DOCTYPE\n  // - html element with lang="en"\n  // - head with charset, viewport, and title\n  // - empty body\n  return "";\n}\n\nmodule.exports = { buildDocumentSkeleton };`,
    tests: [
      { name: "has doctype", assert: "buildDocumentSkeleton('Test').includes('<!DOCTYPE html>')" },
      {
        name: "has lang attribute",
        assert: "buildDocumentSkeleton('Test').includes('lang=\"en\"')",
      },
      {
        name: "has charset",
        assert: "buildDocumentSkeleton('Test').includes('charset=\"UTF-8\"')",
      },
      { name: "has viewport", assert: "buildDocumentSkeleton('Test').includes('viewport')" },
      {
        name: "includes title",
        assert: "buildDocumentSkeleton('My Page').includes('<title>My Page</title>')",
      },
    ],
  },
  {
    id: "t8-m2-l1",
    moduleId: "t8-m2",
    order: 1,
    title: "Semantic HTML Elements",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nSemantic elements describe the meaning and role of content, not just its appearance. Search engines, screen readers, and other developers all benefit from markup that communicates intent.\n\n## Key Concepts\n- \`<header>\`: introductory content or navigational aids\n- \`<nav>\`: major navigation blocks\n- \`<main>\`: the dominant content of the page (one per page)\n- \`<article>\`: self-contained, independently distributable content\n- \`<section>\`: thematic grouping with a heading\n- \`<aside>\`: tangentially related content\n- \`<footer>\`: footer for its nearest sectioning ancestor\n\n## Syntax & Usage\nReplace generic \`<div>\` elements with their semantic equivalents based on the role the content plays.\n\n## Example\nA blog post uses \`<article>\` wrapping a \`<header>\` with title, a \`<section>\` for the body, and a \`<footer>\` with author info.\n\n## Common Mistakes\n- Using \`<div>\` for everything (loses semantic meaning)\n- Skipping heading levels (h1 to h3)\n- Multiple \`<main>\` elements per page\n- Nesting sections without headings\n\n## Practice\nConvert a div-heavy page skeleton into proper semantic HTML.\n\n## Key Takeaways\n- Semantic elements improve SEO and accessibility\n- One <main> per page\n- Prefer native elements over generic divs`,
    starterCode: `function semanticLayout() {\n  // Return an object with semantic structure:\n  // { hasHeader: bool, hasNav: bool, hasMain: bool, hasArticle: bool, hasFooter: bool }\n  // All should be true\n  return {};\n}\n\nmodule.exports = { semanticLayout };`,
    tests: [
      { name: "has header", assert: "semanticLayout().hasHeader === true" },
      { name: "has nav", assert: "semanticLayout().hasNav === true" },
      { name: "has main", assert: "semanticLayout().hasMain === true" },
      { name: "has article", assert: "semanticLayout().hasArticle === true" },
      { name: "has footer", assert: "semanticLayout().hasFooter === true" },
    ],
  },
  {
    id: "t8-m3-l1",
    moduleId: "t8-m3",
    order: 1,
    title: "Text Content & Typography",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nHTML provides rich text elements that convey structure and emphasis beyond what plain text can express. Choosing the right elements improves readability and accessibility.\n\n## Key Concepts\n- Headings: \`<h1>\` through \`<h6>\` — strict hierarchy, never skip levels\n- Paragraphs: \`<p>\` — block-level text containers\n- Lists: \`<ul>\` (unordered), \`<ol>\` (ordered), \`<li>\` (items)\n- Inline: \`<strong>\` (importance), \`<em>\` (emphasis), \`<code>\` (code), \`<mark>\` (highlight)\n- Block: \`<blockquote>\` (quoted), \`<pre>\` (preformatted), \`<figure>\` + \`<figcaption>\`\n- Details: \`<details>\` + \`<summary>\` for collapsible content\n\n## Syntax & Usage\nEvery page has exactly one \`<h1>\`. Subsequent headings follow in order without skipping (h1, h2, h3 — never h1, h3).\n\n## Common Mistakes\n- Using bold \`<b>\` instead of \`<strong>\` for importance\n- Using italic \`<i>\` instead of \`<em>\` for emphasis\n- Skipping heading levels\n- Wrapping block elements inside inline elements\n\n## Practice\nWrite a function that validates heading hierarchy in a list of heading levels.\n\n## Key Takeaways\n- One h1 per page, sequential heading levels\n- <strong> and <em> carry meaning; <b> and <i> do not\n- Prefer <blockquote> and <figure> over styled divs`,
    starterCode: `function validateHeadingOrder(levels) {\n  // levels is an array of numbers like [1, 2, 3, 2, 4]\n  // Return true if headings never skip levels (e.g. 1->3 is invalid)\n  // Return true for empty array\n  return false;\n}\n\nmodule.exports = { validateHeadingOrder };`,
    tests: [
      { name: "valid sequence", assert: "validateHeadingOrder([1, 2, 3, 2]) === true" },
      { name: "skip detected", assert: "validateHeadingOrder([1, 3]) === false" },
      { name: "empty is valid", assert: "validateHeadingOrder([]) === true" },
      { name: "h2 after h1", assert: "validateHeadingOrder([1, 2]) === true" },
      { name: "big skip", assert: "validateHeadingOrder([1, 2, 4]) === false" },
    ],
  },
  {
    id: "t8-m4-l1",
    moduleId: "t8-m4",
    order: 1,
    title: "Links, Navigation & Metadata",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nLinks are the fundamental connective tissue of the web. The \`<a>\` element creates hyperlinks, while the \`<nav>\` element groups them into navigation patterns.\n\n## Key Concepts\n- \`<a href="url">\`: inline link to another page, resource, or anchor\n- Relative vs absolute paths: \`./about\` vs \`https://example.com/about\`\n- \`<a href="mailto:">\`: link that opens email client\n- \`<a download>\`: link triggers file download\n- \`target="_blank"\`: opens in new tab (always add rel="noopener")\n- \`<nav>\`: wraps primary navigation links\n- \`<link>\`: connects external resources in head (stylesheets, icons)\n- \`<meta>\`: defines metadata (description, Open Graph, viewport)\n\n## Syntax & Usage\nNavigation links live inside \`<nav>\`. Each link should have descriptive text — avoid "click here" patterns.\n\n## Common Mistakes\n- Using "click here" as link text (bad for screen readers)\n- target="_blank" without rel="noopener noreferrer"\n- Broken relative paths\n- Missing meta description for SEO\n\n## Practice\nBuild a navigation function that returns an array of link objects with proper attributes.\n\n## Key Takeaways\n- Link text should describe the destination\n- Always pair target="_blank" with rel="noopener noreferrer"\n- Use <nav> for primary navigation groups`,
    starterCode: `function buildNavLink(text, href, isNewTab) {\n  // Return a link object: { text, href, target: "_blank"|"_self", rel: string|null }\n  // If isNewTab is true, set target="_blank" and rel="noopener noreferrer"\n  // If isNewTab is false, set target="_self" and rel to null\n  return {};\n}\n\nmodule.exports = { buildNavLink };`,
    tests: [
      {
        name: "simple link",
        assert:
          "JSON.stringify(buildNavLink('Home', '/', false)) === JSON.stringify({text:'Home',href:'/',target:'_self',rel:null})",
      },
      {
        name: "new tab link",
        assert:
          "buildNavLink('Docs', '/docs', true).target === '_blank' && buildNavLink('Docs', '/docs', true).rel === 'noopener noreferrer'",
      },
    ],
  },
  {
    id: "t8-m5-l1",
    moduleId: "t8-m5",
    order: 1,
    title: "Images & Media Elements",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nImages, video, and audio bring content to life. The \`<img>\` element requires special attention to accessibility (alt text), performance (lazy loading), and responsiveness (srcset).\n\n## Key Concepts\n- \`<img src="" alt="">\`: mandatory src and alt attributes\n- \`<picture>\`: art direction with multiple sources for different viewports\n- \`<figure>\` + \`<figcaption>\`: captions for images, code blocks, diagrams\n- \`loading="lazy"\`: defers offscreen images for performance\n- \`srcset\` + \`sizes\`: responsive images served at the right resolution\n- \`<video>\` and \`<audio>\`: embedded media with controls, sources, and fallbacks\n- Alt text: describe the image's purpose, not just appearance\n\n## Syntax & Usage\nDecorative images use \`alt=""\` (empty). Meaningful images have descriptive alt text. Complex images include a \`<figcaption>\`.\n\n## Common Mistakes\n- Missing alt attribute entirely (invalid HTML)\n- Alt text that repeats the filename ("image1.png")\n- Not providing width and height (causes layout shift)\n- Using images for text (bad for accessibility)\n\n## Practice\nWrite a function that validates an image element object for required attributes.\n\n## Key Takeaways\n- Every <img> must have an alt attribute\n- Use loading="lazy" for below-the-fold images\n- <picture> enables responsive art direction`,
    starterCode: `function validateImage(img) {\n  // img is { src: string, alt: string|undefined, width: number|undefined, loading: string|undefined }\n  // Return array of error strings. Empty array means valid.\n  // Errors: "missing src", "missing alt", "missing width", "missing loading attribute"\n  return [];\n}\n\nmodule.exports = { validateImage };`,
    tests: [
      {
        name: "valid image",
        assert: "validateImage({src:'a.png',alt:'photo',width:100,loading:'lazy'}).length === 0",
      },
      {
        name: "missing src",
        assert: "validateImage({alt:'x',width:100,loading:'lazy'}).includes('missing src')",
      },
      {
        name: "missing alt",
        assert: "validateImage({src:'a.png',width:100,loading:'lazy'}).includes('missing alt')",
      },
      {
        name: "missing width",
        assert: "validateImage({src:'a.png',alt:'x',loading:'lazy'}).includes('missing width')",
      },
      {
        name: "missing loading",
        assert:
          "validateImage({src:'a.png',alt:'x',width:100}).includes('missing loading attribute')",
      },
    ],
  },
  {
    id: "t8-m6-l1",
    moduleId: "t8-m6",
    order: 1,
    title: "HTML Forms & Input Validation",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nForms collect user input and are the primary interface for data submission on the web. HTML5 provides built-in validation, input types, and accessibility features that reduce JavaScript overhead.\n\n## Key Concepts\n- \`<form>\` with \`action\` and \`method\` attributes\n- \`<label>\` must be associated with every input (via \`for\`/\`id\`)\n- Input types: \`text\`, \`email\`, \`password\`, \`number\`, \`tel\`, \`url\`, \`search\`, \`date\`, \`file\`, \`checkbox\`, \`radio\`, \`submit\`\n- Validation: \`required\`, \`minlength\`, \`maxlength\`, \`pattern\`, \`min\`, \`max\`\n- \`<fieldset>\` + \`<legend>\`: groups related inputs with a label\n- \`<datalist>\`: predefined suggestions for input fields\n- \`<output>\`: displays calculation results\n\n## Syntax & Usage\nAlways wrap inputs in labels. Group related fields with fieldset. Use built-in validation attributes before reaching for JavaScript.\n\n## Common Mistakes\n- Inputs without associated labels (screen readers can't identify them)\n- Using placeholder as a label (placeholder disappears on input)\n- Missing required attribute on mandatory fields\n- No form validation feedback\n\n## Practice\nBuild a registration form validator that checks for required fields and email format.\n\n## Key Takeaways\n- Always use <label> with inputs\n- Built-in validation reduces JS code\n- <fieldset> groups related inputs semantically`,
    starterCode: `function validateRegistration(data) {\n  // data: { name: string, email: string, password: string }\n  // Return array of error strings. Empty array means valid.\n  // Errors: "name required", "email required", "invalid email format", "password required", "password too short (min 8)"\n  return [];\n}\n\nmodule.exports = { validateRegistration };`,
    tests: [
      {
        name: "valid data",
        assert:
          "validateRegistration({name:'Ada',email:'ada@test.com',password:'secure123'}).length === 0",
      },
      {
        name: "missing name",
        assert:
          "validateRegistration({name:'',email:'a@b.com',password:'long'}).includes('name required')",
      },
      {
        name: "bad email",
        assert:
          "validateRegistration({name:'A',email:'notemail',password:'long'}).includes('invalid email format')",
      },
      {
        name: "short password",
        assert:
          "validateRegistration({name:'A',email:'a@b.com',password:'ab'}).includes('password too short (min 8)')",
      },
      {
        name: "missing email",
        assert:
          "validateRegistration({name:'A',email:'',password:'long'}).includes('email required')",
      },
    ],
  },
  {
    id: "t8-m7-l1",
    moduleId: "t8-m7",
    order: 1,
    title: "Tables & Data Display",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nHTML tables display tabular data in a structured, accessible way. Proper table markup with headers, captions, and scope attributes ensures screen readers can navigate cell relationships.\n\n## Key Concepts\n- \`<table>\`: container for tabular data\n- \`<caption>\`: title for the table (required for accessibility)\n- \`<thead>\`, \`<tbody>\`, \`<tfoot>\`: groups rows semantically\n- \`<th>\`: header cell with optional \`scope="col"\` or \`scope="row"\`\n- \`<td>\`: data cell\n- \`colspan\` and \`rowspan\`: cells that span multiple columns or rows\n- Tables are for data, NOT for layout\n\n## Syntax & Usage\nEvery table should have a caption. Header cells use \`<th>\` with scope. Data cells use \`<td>\`.\n\n## Example\n\`<table>\\n  <caption>Quarterly Revenue</caption>\\n  <thead>\\n    <tr><th scope="col">Quarter</th><th scope="col">Revenue</th></tr>\\n  </thead>\\n  <tbody>\\n    <tr><td>Q1</td><td>$50k</td></tr>\\n  </tbody>\\n</table>\`\n\n## Common Mistakes\n- Using tables for page layout\n- Missing caption element\n- th cells without scope attribute\n- No thead/tbody grouping\n\n## Practice\nBuild a function that validates table structure for accessibility compliance.\n\n## Key Takeaways\n- Tables are for data only, never layout\n- Every table needs a caption\n- th cells must have scope="col" or scope="row"`,
    starterCode: `function validateTable(table) {\n  // table: { caption: string|null, hasThead: bool, hasTbody: bool, headers: [{text, scope}] }\n  // Return array of error strings. Empty = valid.\n  // Errors: "missing caption", "missing thead", "missing tbody", "header missing scope"\n  return [];\n}\n\nmodule.exports = { validateTable };`,
    tests: [
      {
        name: "valid table",
        assert:
          "validateTable({caption:'Rev',hasThead:true,hasTbody:true,headers:[{text:'Q',scope:'col'}]}).length === 0",
      },
      {
        name: "no caption",
        assert:
          "validateTable({caption:null,hasThead:true,hasTbody:true,headers:[{text:'Q',scope:'col'}]}).includes('missing caption')",
      },
      {
        name: "no thead",
        assert:
          "validateTable({caption:'T',hasThead:false,hasTbody:true,headers:[{text:'Q',scope:'col'}]}).includes('missing thead')",
      },
      {
        name: "header missing scope",
        assert:
          "validateTable({caption:'T',hasThead:true,hasTbody:true,headers:[{text:'Q',scope:''}]}).includes('header missing scope')",
      },
    ],
  },
  {
    id: "t8-m8-l1",
    moduleId: "t8-m8",
    order: 1,
    title: "Accessibility & ARIA",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nWeb accessibility ensures that all users, including those using screen readers, keyboard navigation, and other assistive technologies, can perceive and interact with your content.\n\n## Key Concepts\n- ARIA landmarks: \`role="banner"\`, \`role="navigation"\`, \`role="main"\`, \`role="contentinfo"\`\n- \`aria-label\`: provides an accessible name when visible text is insufficient\n- \`aria-describedby\`: links an element to a description elsewhere on the page\n- \`aria-hidden="true"\`: hides decorative elements from assistive technology\n- \`aria-expanded\`: indicates whether a collapsible section is open or closed\n- \`tabindex\`: controls keyboard focus order (0 = natural, -1 = programmatic only)\n- Focus management: ensuring logical tab order matches visual layout\n\n## Syntax & Usage\nNative HTML semantics come first. Use ARIA only when native elements cannot express the required role.\n\n## Common Mistakes\n- Using aria-hidden on focusable elements\n- Adding tabindex greater than 0 (disrupts natural flow)\n- Divs with role="button" instead of actual <button>\n- Missing aria-label on icon-only buttons\n\n## Practice\nAudit a list of elements and identify accessibility violations.\n\n## Key Takeaways\n- The first rule of ARIA: don't use ARIA if native HTML works\n- aria-label on icon buttons is essential\n- tabindex > 0 disrupts keyboard navigation`,
    starterCode: `function auditAccessibility(elements) {\n  // elements: [{ tag: string, role: string, ariaHidden: bool, tabindex: number, ariaLabel: string }]\n  // Return array of violation strings.\n  // "focusable element is aria-hidden" if ariaHidden && tabindex >= 0\n  // "positive tabindex disrupts flow" if tabindex > 0\n  // "icon button missing aria-label" if tag === "button" && no ariaLabel and role is not "button" (button role implied)\n  return [];\n}\n\nmodule.exports = { auditAccessibility };`,
    tests: [
      {
        name: "clean elements",
        assert:
          "auditAccessibility([{tag:'button',role:'',ariaHidden:false,tabindex:0,ariaLabel:'Close'}]).length === 0",
      },
      {
        name: "aria-hidden focusable",
        assert:
          "auditAccessibility([{tag:'a',role:'',ariaHidden:true,tabindex:0,ariaLabel:''}]).length > 0",
      },
      {
        name: "positive tabindex",
        assert:
          "auditAccessibility([{tag:'div',role:'',ariaHidden:false,tabindex:3,ariaLabel:''}]).length > 0",
      },
      {
        name: "icon button no label",
        assert:
          "auditAccessibility([{tag:'button',role:'',ariaHidden:false,tabindex:0,ariaLabel:''}]).length > 0",
      },
    ],
  },
  {
    id: "t8-m9-l1",
    moduleId: "t8-m9",
    order: 1,
    title: "HTML APIs, Open Graph & SEO",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nThe \`<head>\` section contains metadata that search engines, social media platforms, and browsers use to understand and display your content correctly.\n\n## Key Concepts\n- \`<meta name="description">\`: page summary for search engine results\n- Open Graph tags (\`og:title\`, \`og:description\`, \`og:image\`, \`og:url\`): control how links appear on social media\n- Twitter Card tags (\`twitter:card\`, \`twitter:title\`): preview when shared on Twitter/X\n- \`<link rel="canonical">\`: declares the preferred URL for duplicate content\n- \`<link rel="icon">\`: favicon for the browser tab\n- \`<meta name="robots">\`: controls search engine indexing (index/noindex, follow/nofollow)\n- Structured data: JSON-LD in \`<script type="application/ld+json">\` for rich search results\n\n## Syntax & Usage\nPlace all meta tags inside \`<head>\` in a consistent order: charset, viewport, title, description, Open Graph, Twitter, canonical, robots.\n\n## Common Mistakes\n- Missing OG tags (social shares look broken)\n- Duplicate content without canonical URL\n- Missing robots meta (accidentally noindexing pages)\n- Description too long (truncated in search results)\n\n## Practice\nBuild an SEO metadata generator that produces proper head tags.\n\n## Key Takeaways\n- OG tags are essential for social sharing\n- Canonical URLs prevent duplicate content penalties\n- Structured data enables rich search results`,
    starterCode: `function buildSeoMeta(title, description, imageUrl, pageUrl) {\n  // Return array of meta objects: [{ property: string, content: string }]\n  // Include: title (og:title), description (og:description + meta description),\n  // image (og:image), url (og:url), twitter:card = "summary_large_image"\n  return [];\n}\n\nmodule.exports = { buildSeoMeta };`,
    tests: [
      {
        name: "includes og tags",
        assert:
          "buildSeoMeta('T','D','img.png','https://x.com').some(m => m.property === 'og:title')",
      },
      {
        name: "has twitter card",
        assert:
          "buildSeoMeta('T','D','img.png','https://x.com').some(m => m.property === 'twitter:card' && m.content === 'summary_large_image')",
      },
      {
        name: "meta description",
        assert:
          "buildSeoMeta('T','Desc','i.png','u').some(m => m.property === 'og:description' && m.content === 'Desc')",
      },
      {
        name: "has url",
        assert:
          "buildSeoMeta('T','D','i.png','https://x.com').some(m => m.content === 'https://x.com')",
      },
    ],
  },
  {
    id: "t8-m10-l1",
    moduleId: "t8-m10",
    order: 1,
    title: "Modern CSS Layout: Flexbox & Grid",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Introduction\nCSS Flexbox and Grid are the two modern layout systems that replaced float-based hacks. Flexbox handles one-dimensional layouts (row or column), while Grid handles two-dimensional layouts (rows and columns simultaneously).\n\n## Key Concepts\n- Flexbox: \`display: flex\`, \`justify-content\`, \`align-items\`, \`flex-direction\`, \`flex-wrap\`, \`gap\`\n- Grid: \`display: grid\`, \`grid-template-columns\`, \`grid-template-rows\`, \`grid-gap\`, \`grid-area\`\n- \`fr\` unit: fractional unit that distributes available space in Grid\n- \`auto-fit\` and \`auto-fill\`: responsive grids without media queries\n- \`minmax()\`: constrains grid items between minimum and maximum sizes\n- \`place-items: center\`: shorthand for centering in both axes\n\n## Syntax & Usage\nUse Flexbox for navigation bars, card rows, centering. Use Grid for page layouts, dashboards, and complex two-dimensional designs.\n\n## Common Mistakes\n- Using margin auto for centering (use flexbox/grid instead)\n- Hardcoding grid columns instead of using auto-fit/auto-fill\n- Not using gap (relying on margins that create uneven spacing)\n- Overriding flex/grid with floats\n\n## Practice\nWrite a function that generates responsive CSS grid rules.\n\n## Key Takeaways\n- Flexbox = one dimension, Grid = two dimensions\n- Use gap instead of margins for consistent spacing\n- auto-fit + minmax() creates responsive grids without media queries`,
    starterCode: `function generateResponsiveGrid(minColumnWidth, maxColumns) {\n  // Return a CSS object string:\n  // { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(MINpx, 1fr))", gap: "1rem" }\n  // But as an object with those keys\n  return {};\n}\n\nmodule.exports = { generateResponsiveGrid };`,
    tests: [
      {
        name: "is grid display",
        assert: "generateResponsiveGrid(250, 4).display === 'grid'",
      },
      {
        name: "has minmax",
        assert: "generateResponsiveGrid(250, 4).gridTemplateColumns.includes('minmax')",
      },
      {
        name: "has gap",
        assert: "generateResponsiveGrid(250, 4).gap === '1rem'",
      },
      {
        name: "uses min column width",
        assert: "generateResponsiveGrid(300, 3).gridTemplateColumns.includes('300px')",
      },
    ],
  },
  {
    id: "t8-m11-l1",
    moduleId: "t8-m11",
    order: 1,
    title: "Edge-Case Drill: Responsive Semantic Page",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Timed Drill\nBuild a page builder that enforces semantic HTML, proper accessibility, responsive CSS, and SEO metadata — all at once. Every constraint must be satisfied.\n\n## Requirements\n1. Valid DOCTYPE and lang attribute\n2. All required meta tags (charset, viewport, description, OG tags)\n3. At least 4 semantic landmarks (header, nav, main, footer)\n4. Every image has alt text and loading="lazy"\n5. Every form input has a label\n6. Table has caption and scope attributes on headers\n7. ARIA violations are zero\n8. Responsive grid uses auto-fit with minmax\n\nYou have 10 minutes.`,
    starterCode: `function buildAccessiblePage(config) {\n  // config: { title, description, images: [{src, alt}], sections: [{title, content}] }\n  // Return object: { validDoctype: bool, langPresent: bool, metaTags: number, landmarks: number, imagesWithAlt: number, imagesWithLazy: number, inputLabels: number, tableCompliant: bool, ariaViolations: number, hasResponsiveGrid: bool }\n  return {};\n}\n\nmodule.exports = { buildAccessiblePage };`,
    tests: [
      {
        name: "valid doctype",
        assert:
          "buildAccessiblePage({title:'T',description:'D',images:[],sections:[]}).validDoctype === true",
      },
      {
        name: "lang present",
        assert:
          "buildAccessiblePage({title:'T',description:'D',images:[],sections:[]}).langPresent === true",
      },
      {
        name: "enough meta tags",
        assert:
          "buildAccessiblePage({title:'T',description:'D',images:[],sections:[]}).metaTags >= 3",
      },
      {
        name: "enough landmarks",
        assert:
          "buildAccessiblePage({title:'T',description:'D',images:[],sections:[]}).landmarks >= 4",
      },
      {
        name: "zero aria violations",
        assert:
          "buildAccessiblePage({title:'T',description:'D',images:[],sections:[]}).ariaViolations === 0",
      },
    ],
  },
  {
    id: "t8-m12-l1",
    moduleId: "t8-m12",
    order: 1,
    title: "Capstone: Full Accessible HTML & CSS Site",
    language: "javascript",
    runner: "webcontainer",
    contentMd: `## Capstone Project\nBuild a complete, production-quality HTML page generator that combines every skill from this course into a single, accessible, SEO-optimised, responsive site.\n\n## Specification\n1. Generates a complete HTML document with DOCTYPE, lang, charset, viewport\n2. Includes full SEO metadata: title, description, OG tags, Twitter cards, canonical URL\n3. Has semantic structure: header, nav, main, article, section, aside, footer\n4. Navigation uses <nav> with descriptive link text\n5. Images use srcset, loading="lazy", descriptive alt, and <figure>/<figcaption>\n6. Form has labelled inputs, fieldsets, and built-in validation\n7. Data table has caption, thead, tbody, scope attributes\n8. Zero ARIA violations\n9. Responsive CSS using Grid with auto-fit and minmax\n10. Proper heading hierarchy (h1 → h2 → h3)\n\nThis is a graded capstone. Hidden tests verify structural completeness.`,
    starterCode: `function generateSite(config) {\n  // config: { siteTitle, description, navLinks: [{text,href}], articles: [{title,body,images:[{src,alt}]}], form: {fields:[{label,type,required}]}, tableData: {caption,headers:[],rows:[][]} }\n  // Return a site report object:\n  // { doctype: bool, lang: bool, charset: bool, viewport: bool, seoMetaCount: number,\n  //   semanticLandmarks: number, navLinks: number, imagesWithAlt: number,\n  //   formFieldsWithLabels: number, tableHasCaption: bool, tableHeadersWithScope: number,\n  //   ariaViolations: number, responsiveGrid: bool, headingOrderValid: bool }\n  return {};\n}\n\nmodule.exports = { generateSite };`,
    tests: [
      {
        name: "valid doctype",
        assert:
          "generateSite({siteTitle:'S',description:'D',navLinks:[],articles:[],form:{fields:[]},tableData:{caption:'T',headers:[],rows:[]}}).doctype === true",
      },
      {
        name: "has lang",
        assert:
          "generateSite({siteTitle:'S',description:'D',navLinks:[],articles:[],form:{fields:[]},tableData:{caption:'T',headers:[],rows:[]}}).lang === true",
      },
      {
        name: "seo meta",
        assert:
          "generateSite({siteTitle:'S',description:'D',navLinks:[],articles:[],form:{fields:[]},tableData:{caption:'T',headers:[],rows:[]}}).seoMetaCount >= 3",
      },
      {
        name: "semantic landmarks",
        assert:
          "generateSite({siteTitle:'S',description:'D',navLinks:[],articles:[],form:{fields:[]},tableData:{caption:'T',headers:[],rows:[]}}).semanticLandmarks >= 4",
      },
      {
        name: "no aria violations",
        assert:
          "generateSite({siteTitle:'S',description:'D',navLinks:[],articles:[],form:{fields:[]},tableData:{caption:'T',headers:[],rows:[]}}).ariaViolations === 0",
      },
      {
        name: "responsive grid",
        assert:
          "generateSite({siteTitle:'S',description:'D',navLinks:[],articles:[],form:{fields:[]},tableData:{caption:'T',headers:[],rows:[]}}).responsiveGrid === true",
      },
      {
        name: "heading order",
        assert:
          "generateSite({siteTitle:'S',description:'D',navLinks:[],articles:[],form:{fields:[]},tableData:{caption:'T',headers:[],rows:[]}}).headingOrderValid === true",
      },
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

const LESSON_ALIASES: Record<string, string> = {
  "pt-m1-l1": "pt-c1-m1-l1",
  "js-drill-01": "t3-m1-l1",
  "go-react-drill-01": "t1-m1-l1",
};

export function getLesson(id: string) {
  const resolvedId = LESSON_ALIASES[id] ?? id;
  return lessons.find((l) => l.id === resolvedId) ?? lessons.find((l) => l.id === id);
}

export function getVibeSpec(moduleId: string) {
  return (vibeSpecs[moduleId] ?? vibeSpecs["t7-m1"]) as VibeSpec;
}

lessons.push(
  ...javascriptFundamentalsLessons,
  ...t4Lessons,
  ...t5Lessons,
  ...t6Lessons,
  ...t7Lessons,
  ...t8Lessons,
);

tracks.push(pythonLegacyTrack);
modules.push(...pythonLegacyModules);
lessons.push(...pythonLegacyLessons);
