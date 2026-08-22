export type TrackType =
  "language" | "role_frontend" | "role_backend" | "role_fullstack" | "vibe_coding";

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
  ...javascriptFundamentalsLessons,
  ...modernFrontendLessons,
  ...devopsCloudLessons,
  ...aiAppliedMlLessons,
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
