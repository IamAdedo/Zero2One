import { Compass, Cpu, Layers, Layout, Server, Sparkles } from "lucide-react";
import type { Track } from "@/data/curriculum";

export interface CareerTrackOption {
  id: string;
  trackId: string;
  slug: string;
  roleTitle: string;
  category: "frontend" | "backend" | "fullstack";
  tagline: string;
  summary: string;
  primaryLanguage: string;
  icon: "frontend" | "backend" | "fullstack";
  accentColor: {
    border: string;
    bgBadge: string;
    textBadge: string;
    iconBg: string;
    iconColor: string;
    ring: string;
  };
  stack: string[];
  keyDeliverables: string[];
  estimatedHours: number;
}

export const CAREER_TRACK_OPTIONS: CareerTrackOption[] = [
  {
    id: "frontend",
    trackId: "t4",
    slug: "modern-frontend",
    roleTitle: "Frontend Engineering",
    category: "frontend",
    tagline: "UI Architecture & Client Systems",
    summary:
      "Architect modern, responsive user interfaces with accessible design systems, reactive state management, streaming UI, and Core Web Vitals optimization.",
    primaryLanguage: "TypeScript & React",
    icon: "frontend",
    accentColor: {
      border: "border-sky-500/50 hover:border-sky-500",
      bgBadge: "bg-sky-500/10",
      textBadge: "text-sky-400",
      iconBg: "bg-sky-500/15",
      iconColor: "text-sky-400",
      ring: "ring-sky-500/30",
    },
    stack: ["React 19", "TypeScript", "Tailwind CSS", "Zustand", "TanStack Query", "Vite"],
    keyDeliverables: [
      "Accessible Design Systems & UI Components",
      "Client State & Data Fetching Caching",
      "Motion Transitions & Fluid Interactions",
      "Core Web Vitals & Rendering Performance",
    ],
    estimatedHours: 90,
  },
  {
    id: "backend",
    trackId: "t2",
    slug: "python-backend-data",
    roleTitle: "Backend Engineering",
    category: "backend",
    tagline: "APIs, Concurrency & Data Systems",
    summary:
      "Design resilient API microservices, concurrent asynchronous pipelines, database schema modeling with transactional integrity, and automated test harnesses.",
    primaryLanguage: "Python 3.12",
    icon: "backend",
    accentColor: {
      border: "border-emerald-500/50 hover:border-emerald-500",
      bgBadge: "bg-emerald-500/10",
      textBadge: "text-emerald-400",
      iconBg: "bg-emerald-500/15",
      iconColor: "text-emerald-400",
      ring: "ring-emerald-500/30",
    },
    stack: ["Python 3.12", "FastAPI", "Asyncio", "SQLAlchemy 2.0", "PostgreSQL", "Celery"],
    keyDeliverables: [
      "High-Throughput Asynchronous REST APIs",
      "Relational Data Modeling & Indexing",
      "Background Queues & Task Distribution",
      "PyTest Test-Driven Development (TDD)",
    ],
    estimatedHours: 110,
  },
  {
    id: "fullstack",
    trackId: "t1",
    slug: "go-react-fullstack",
    roleTitle: "Full-Stack Architecture",
    category: "fullstack",
    tagline: "End-to-End Systems Engineering",
    summary:
      "Bridge high-throughput server backends with reactive client frontends, orchestrating containerized environments, secure authentication, and end-to-end cloud deployments.",
    primaryLanguage: "Go & React",
    icon: "fullstack",
    accentColor: {
      border: "border-purple-500/50 hover:border-purple-500",
      bgBadge: "bg-purple-500/10",
      textBadge: "text-purple-400",
      iconBg: "bg-purple-500/15",
      iconColor: "text-purple-400",
      ring: "ring-purple-500/30",
    },
    stack: ["Go", "React 19", "PostgreSQL", "Redis", "Docker", "CI/CD"],
    keyDeliverables: [
      "Concurrent Go Server Microservices",
      "Interactive Full-Stack Web Applications",
      "Containerized Docker Workloads & Deployments",
      "End-to-End Type Safety & Data Synchronization",
    ],
    estimatedHours: 120,
  },
];

export type RoleCategory = "ALL" | "frontend" | "backend" | "fullstack" | "ai_vibe" | "systems";

export interface CategoryChip {
  key: RoleCategory;
  label: string;
  icon: typeof Layout;
  colorClass: string;
}

export const CATEGORY_CHIPS: CategoryChip[] = [
  {
    key: "ALL",
    label: "All Tracks",
    icon: Compass,
    colorClass: "hover:border-primary/50 text-foreground",
  },
  {
    key: "frontend",
    label: "Frontend",
    icon: Layout,
    colorClass: "hover:border-sky-500/50 text-sky-400",
  },
  {
    key: "backend",
    label: "Backend",
    icon: Server,
    colorClass: "hover:border-emerald-500/50 text-emerald-400",
  },
  {
    key: "fullstack",
    label: "Fullstack",
    icon: Layers,
    colorClass: "hover:border-purple-500/50 text-purple-400",
  },
  {
    key: "ai_vibe",
    label: "AI & Vibe",
    icon: Sparkles,
    colorClass: "hover:border-violet-500/50 text-violet-400",
  },
  {
    key: "systems",
    label: "Systems",
    icon: Cpu,
    colorClass: "hover:border-amber-500/50 text-amber-400",
  },
];

export function getTrackCategory(
  track: Track,
): "Frontend" | "Backend" | "Fullstack" | "AI & Vibe" | "Systems" {
  if (track.id === "t4" || track.id === "t8" || track.type === "role_frontend") return "Frontend";
  if (track.id === "t1" || track.id === "t3" || track.type === "role_fullstack") return "Fullstack";
  if (track.id === "t7" || track.id === "t6" || track.type === "vibe_coding") return "AI & Vibe";
  if (track.id === "t5") return "Systems";
  return "Backend";
}

export function matchesCategoryFilter(track: Track, category: RoleCategory): boolean {
  if (category === "ALL") return true;
  const cat = getTrackCategory(track);
  if (category === "frontend") return cat === "Frontend";
  if (category === "backend") return cat === "Backend";
  if (category === "fullstack") return cat === "Fullstack";
  if (category === "ai_vibe") return cat === "AI & Vibe";
  if (category === "systems") return cat === "Systems";
  return true;
}

export function getCategoryBadgeStyle(category: string) {
  switch (category) {
    case "Frontend":
      return {
        badge: "bg-sky-500/10 text-sky-400 border-sky-500/30",
        border: "border-sky-500/30 hover:border-sky-500/60",
      };
    case "Backend":
      return {
        badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
        border: "border-emerald-500/30 hover:border-emerald-500/60",
      };
    case "Fullstack":
      return {
        badge: "bg-purple-500/10 text-purple-400 border-purple-500/30",
        border: "border-purple-500/30 hover:border-purple-500/60",
      };
    case "AI & Vibe":
      return {
        badge: "bg-violet-500/10 text-violet-400 border-violet-500/30",
        border: "border-violet-500/30 hover:border-violet-500/60",
      };
    case "Systems":
      return {
        badge: "bg-amber-500/10 text-amber-400 border-amber-500/30",
        border: "border-amber-500/30 hover:border-amber-500/60",
      };
    default:
      return {
        badge: "bg-primary/10 text-primary border-primary/30",
        border: "border-border hover:border-primary/50",
      };
  }
}

export interface TrackDetailMeta {
  skillLevel: "Beginner" | "Intermediate" | "Advanced";
  weeklyPace: {
    balanced: string; // e.g. "8-10 hrs/week • ~12 weeks"
    intensive: string; // e.g. "15-18 hrs/week • ~7 weeks"
  };
  requiredSkills: string[];
  skillsLearned: string[];
  capstoneTitle: string;
  capstoneDescription: string;
  targetRoles: string[];
}

export const TRACK_DETAILS_MAP: Record<string, TrackDetailMeta> = {
  t1: {
    skillLevel: "Intermediate",
    weeklyPace: {
      balanced: "8-10 hrs/wk (approx. 12-14 weeks)",
      intensive: "15-20 hrs/wk (approx. 6-8 weeks)",
    },
    requiredSkills: [
      "Basic programming syntax in any language (variables, loops, functions)",
      "Understanding of HTTP client-server communications (GET, POST, JSON APIs)",
      "Basic command line literacy (navigation, git fundamentals)",
    ],
    skillsLearned: [
      "Idiomatic Go memory management, pointers, goroutines, and channels",
      "Production-grade net/http server routing and middleware pipelines",
      "Relational PostgreSQL schema design, indexing, and connection pools",
      "Redis in-memory caching, TTL expiration, and rate-limiting strategies",
      "React 19 concurrent rendering, Server Components, and streaming UI",
      "Multi-stage Docker containerization and continuous integration pipelines",
    ],
    capstoneTitle: "Full-Stack Containerized Go & React Platform",
    capstoneDescription:
      "Architect, containerize, and deploy an end-to-end full-stack web application featuring concurrent Go microservices, Redis caching, and reactive React 19 client.",
    targetRoles: [
      "Full-Stack Engineer",
      "Systems Engineer",
      "Go Backend Developer",
      "Platform Architect",
    ],
  },
  t2: {
    skillLevel: "Intermediate",
    weeklyPace: {
      balanced: "8-10 hrs/wk (approx. 11-13 weeks)",
      intensive: "15-18 hrs/wk (approx. 6-7 weeks)",
    },
    requiredSkills: [
      "Foundational Python or scripting language knowledge",
      "Basic understanding of data structures (lists, dictionaries, sets)",
      "General database concepts (tables, queries, foreign keys)",
    ],
    skillsLearned: [
      "Python 3.12 memory model, dunder protocols, and OOP inheritance mechanics",
      "AsyncIO event loop programming and concurrent task scheduling",
      "High-throughput FastAPI asynchronous services with Pydantic validation",
      "SQLAlchemy 2.0 ORM patterns and Alembic migration version control",
      "Celery asynchronous task queues and Redis message brokering",
      "PyTest test-driven development (TDD) and fixture architectures",
    ],
    capstoneTitle: "Production Asynchronous Data Processing Pipeline",
    capstoneDescription:
      "Construct a resilient, asynchronous data service powered by FastAPI, Celery background workers, and PostgreSQL with full PyTest coverage.",
    targetRoles: [
      "Python Backend Engineer",
      "Data Systems Engineer",
      "API Platform Engineer",
      "Backend Architect",
    ],
  },
  t3: {
    skillLevel: "Intermediate",
    weeklyPace: {
      balanced: "8-10 hrs/wk (approx. 10-12 weeks)",
      intensive: "15-18 hrs/wk (approx. 5-6 weeks)",
    },
    requiredSkills: [
      "Working knowledge of JavaScript ES6+ (arrow functions, destructuring, Promises)",
      "Basic HTML/CSS document awareness",
      "Familiarity with npm or yarn package management",
    ],
    skillsLearned: [
      "Node.js event loop internals, libuv thread pool, and Buffer streams",
      "Advanced TypeScript generics, conditional types, and utility schemas",
      "High-performance Fastify REST services and Express middleware design",
      "Type-safe relational data access with Drizzle and Prisma ORM",
      "Bidirectional realtime communication with WebSockets and pub/sub channels",
      "Next.js full-stack routing, Server Actions, and data hydration",
    ],
    capstoneTitle: "Real-Time Collaborative TypeScript Workspace",
    capstoneDescription:
      "Build a scalable realtime collaboration platform with end-to-end type safety, WebSocket state synchronization, and Drizzle persistence.",
    targetRoles: [
      "Full-Stack TypeScript Engineer",
      "Node.js Backend Developer",
      "Web Application Engineer",
    ],
  },
  t4: {
    skillLevel: "Beginner to Intermediate",
    weeklyPace: {
      balanced: "7-9 hrs/wk (approx. 9-11 weeks)",
      intensive: "12-15 hrs/wk (approx. 5-6 weeks)",
    },
    requiredSkills: [
      "Basic HTML document structure and standard CSS selectors",
      "Fundamental JavaScript knowledge (variables, arrays, functions, DOM events)",
      "Familiarity with browser developer tools (Inspector, Console)",
    ],
    skillsLearned: [
      "Semantic HTML5 document hierarchy and accessible WAI-ARIA patterns",
      "Utility-first responsive design systems with Tailwind CSS",
      "React 19 component patterns, custom hooks, and Server Actions",
      "Zustand state stores and TanStack Query server cache synchronization",
      "Fluid layout animations with Framer Motion and gesture interactions",
      "Core Web Vitals profiling, bundle splitting, and rendering optimization",
    ],
    capstoneTitle: "Accessible Design System & Performance Dashboard",
    capstoneDescription:
      "Deliver a high-performance, accessible enterprise UI design system and client dashboard scoring 95+ on Google Lighthouse Core Web Vitals.",
    targetRoles: [
      "Frontend Engineer",
      "Design Systems Engineer",
      "React UI Architect",
      "Client Platform Specialist",
    ],
  },
  t5: {
    skillLevel: "Intermediate to Advanced",
    weeklyPace: {
      balanced: "8-10 hrs/wk (approx. 10-12 weeks)",
      intensive: "15-18 hrs/wk (approx. 5-6 weeks)",
    },
    requiredSkills: [
      "Comfort navigating the Linux command line (bash, ssh, file permissions)",
      "Basic networking understanding (IP addresses, ports, DNS, HTTP)",
      "Git version control fundamentals (branching, commits, pull requests)",
    ],
    skillsLearned: [
      "Advanced Bash automation scripting, process signals, and pipes",
      "Multi-stage Docker builds, layer caching, and micro-container images",
      "Kubernetes cluster architecture, Deployments, Services, and Ingress",
      "Infrastructure as Code (IaC) with modular Terraform state management",
      "Automated CI/CD workflows using GitHub Actions and security audits",
      "Observability and telemetry with Prometheus metrics and Grafana alerts",
    ],
    capstoneTitle: "Production Cloud Infrastructure & CI/CD Pipeline",
    capstoneDescription:
      "Provision reproducible cloud infrastructure with Terraform, deploy resilient Kubernetes services, and wire automated GitHub Actions with Grafana dashboards.",
    targetRoles: [
      "DevOps Engineer",
      "Site Reliability Engineer (SRE)",
      "Cloud Infrastructure Architect",
      "Platform Engineer",
    ],
  },
  t6: {
    skillLevel: "Intermediate to Advanced",
    weeklyPace: {
      balanced: "8-10 hrs/wk (approx. 11-13 weeks)",
      intensive: "15-18 hrs/wk (approx. 6-7 weeks)",
    },
    requiredSkills: [
      "Proficiency in Python programming (functions, classes, error handling)",
      "Basic vector and matrix intuition (dimensions, dot product)",
      "Experience interacting with REST APIs and JSON data",
    ],
    skillsLearned: [
      "Vector math with NumPy and semantic embedding generation",
      "LLM prompt tuning, temperature calibration, and structured JSON output schemas",
      "LangChain chain composition, conversation memory, and tool integration",
      "Vector databases with pgvector (PostgreSQL) and Pinecone indexing",
      "Production Retrieval-Augmented Generation (RAG) and document chunking",
      "Evaluation pipelines, adversarial guardrails, and hallucination prevention",
    ],
    capstoneTitle: "Production Enterprise RAG & Semantic Retrieval Agent",
    capstoneDescription:
      "Build a complete Retrieval-Augmented Generation (RAG) agent featuring hybrid vector search, source citation, and automated evaluation guardrails.",
    targetRoles: [
      "AI Application Engineer",
      "Applied ML Developer",
      "LLM Solutions Architect",
      "Data & AI Specialist",
    ],
  },
  t7: {
    skillLevel: "Beginner to Intermediate",
    weeklyPace: {
      balanced: "6-8 hrs/wk (approx. 8-10 weeks)",
      intensive: "12-15 hrs/wk (approx. 4-5 weeks)",
    },
    requiredSkills: [
      "Basic familiarity with web applications and modern user interfaces",
      "Ability to write structured, unambiguous instructions in clear English",
      "Basic terminal comfort or willingness to use AI developer tools",
    ],
    skillsLearned: [
      "Context window economics, token budgeting, and attention management",
      "Authoring enforceable rule specifications (.cursorrules, .clauderules)",
      "Model Context Protocol (MCP) server integration and tool expansion",
      "Drafting machine-actionable Product Requirement Documents (PRDs)",
      "Multi-agent orchestrations, automated test loops, and self-healing fixes",
      "Rapid product execution: shipping complete full-stack MVPs in 48 hours",
    ],
    capstoneTitle: "48-Hour Full-Stack AI SaaS Launch",
    capstoneDescription:
      "Draft a complete PRD, configure agent constraints, and orchestrate automated AI coding loops to ship and deploy a monetizable web product in 48 hours.",
    targetRoles: [
      "AI-First Product Engineer",
      "Founding Engineer",
      "Vibe Coder / Technical Founder",
      "Rapid Prototyping Specialist",
    ],
  },
  t8: {
    skillLevel: "Beginner",
    weeklyPace: {
      balanced: "5-7 hrs/wk (approx. 6-8 weeks)",
      intensive: "10-12 hrs/wk (approx. 3-4 weeks)",
    },
    requiredSkills: [
      "No prior coding or technical experience required (Absolute Beginner)",
      "General computer literacy (browser usage, text editing, file management)",
      "Curiosity to learn how websites and applications are built",
    ],
    skillsLearned: [
      "Semantic HTML5 document architecture and DOCTYPE mechanics",
      "Accessible form controls, inputs, and client-side validation rules",
      "Structured data tables, ARIA landmarks, and accessibility compliance",
      "CSS Box Model, specificity hierarchy, and modern custom CSS variables",
      "Modern CSS Flexbox one-dimensional and CSS Grid two-dimensional layouts",
      "Mobile-first responsive styling and typography scaling across devices",
    ],
    capstoneTitle: "Fully Accessible Responsive Semantic Web Site",
    capstoneDescription:
      "Develop and deploy a multi-page, WCAG-compliant responsive semantic website utilizing clean modern CSS Flexbox and Grid without framework dependencies.",
    targetRoles: [
      "Junior Web Developer",
      "HTML/CSS Specialist",
      "Accessibility & Content Developer",
      "Web Designer",
    ],
  },
  pt: {
    skillLevel: "Intermediate",
    weeklyPace: {
      balanced: "8-10 hrs/wk (approx. 12 weeks)",
      intensive: "15-18 hrs/wk (approx. 6-7 weeks)",
    },
    requiredSkills: [
      "Foundational Python programming syntax and concepts",
      "Basic understanding of Object-Oriented Programming (classes, instances)",
    ],
    skillsLearned: [
      "Python 3 internals, memory management, and garbage collection",
      "Metaprogramming, descriptors, custom decorators, and dunder protocols",
      "Asynchronous event loops, concurrency, and performance profiling",
      "Production-grade packaging, distribution, and PyTest coverage suites",
    ],
    capstoneTitle: "Distributed High-Performance Python Engine",
    capstoneDescription:
      "Engineer a production Python package distributed with strict static typing, comprehensive test matrix, and asynchronous IO benchmarks.",
    targetRoles: [
      "Senior Python Engineer",
      "Backend Systems Architect",
      "Python Platform Developer",
    ],
  },
};

export function getTrackDetailedMeta(trackId: string): TrackDetailMeta {
  if (TRACK_DETAILS_MAP[trackId]) {
    return TRACK_DETAILS_MAP[trackId];
  }
  // Safe generic fallback
  return {
    skillLevel: "Intermediate",
    weeklyPace: {
      balanced: "8-10 hrs/wk (~10-12 weeks)",
      intensive: "15-18 hrs/wk (~5-6 weeks)",
    },
    requiredSkills: [
      "Basic programming syntax and logic in any modern language",
      "Understanding of web protocols and API request-response cycles",
      "Familiarity with the terminal and version control (Git)",
    ],
    skillsLearned: [
      "Industry-standard software architecture and best practices",
      "Production-grade test harnesses and automated assertions",
      "End-to-end project deployment and real-world execution",
    ],
    capstoneTitle: "End-to-End Production Capstone Project",
    capstoneDescription:
      "Ship a complete, production-ready capstone project evaluated against adversarial hidden specifications.",
    targetRoles: ["Software Engineer", "Systems Developer"],
  };
}
