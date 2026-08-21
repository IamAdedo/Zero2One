# Code Compass

You are assigned as the Lead Autonomous Systems Architect and Full-Stack Principal Engineer for building **Zero2One**—a high-quality, scalable EdTech platform that guides learners from zero knowledge to professional systems engineering mastery.



## 1. PROJECT VISION & CORE ARCHITECTURE

Zero2One combines the best paradigms of:
1. **01Edu:** Strict, test-driven progression and hidden-spec evaluation.
2. **freeCodeCamp:** Interactive, bite-sized micro-learning with instant execution feedback.
3. **Udemy:** Modular track diversity (roles, languages, and AI engineering).

### System Topology & Tech Stack
- **Frontend Framework:** Next.js 14+ (App Router, Server Components, Server Actions, TypeScript).
- **UI & Layout:** Tailwind CSS, Framer Motion, Lucide Icons, `react-resizable-panels` (3-pane workspace).
- **Editor Engine:** `@monaco-editor/react` (dynamic language syntax, themes, stubs).
- **In-Browser Execution Engine:**
  - Node.js / JavaScript / TypeScript: **WebContainers API** (Service Worker runtime).
  - Python / Data Logic: **Pyodide** (WASM-compiled CPython).
  - Go / C / Rust: **Go WASM Compiler** / WebAssembly workers with Judge0 API container fallback.
- **Backend Services:** Go (Golang) microservices for business logic, auth gateways, and score processing.
- **Database Layer:** PostgreSQL (via Supabase) with RLS enabled.
- **Caching & Rate Limiting:** Upstash Redis.
- **Asset Storage:** Cloudflare R2.

---

## 2. DATABASE SCHEMA (POSTGRESQL / SUPABASE DDL)

Initialize and execute the following relational schema:

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE track_type AS ENUM ('language', 'role_frontend', 'role_backend', 'role_fullstack', 'vibe_coding');
CREATE TYPE skill_level AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE exercise_type AS ENUM ('unit_test', 'prompt_spec_eval', 'diff_verification');

-- 1. Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    avatar_url TEXT,
    xp_total INT DEFAULT 0,
    current_streak INT DEFAULT 0,
    max_streak INT DEFAULT 0,
    freeze_tokens INT DEFAULT 0 CHECK (freeze_tokens BETWEEN 0 AND 2),
    timezone_offset VARCHAR(50) DEFAULT 'UTC',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tracks Table (7 Core Engineering Tracks)
CREATE TABLE tracks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    type track_type NOT NULL,
    primary_language VARCHAR(50) NOT NULL,
    description TEXT,
    estimated_hours INT DEFAULT 40,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Modules Table (50-Micro-Module Hierarchy)
CREATE TABLE modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    track_id UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
    sequence_order INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_capstone BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(track_id, sequence_order)
);

-- 4. Lessons Table
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    sequence_order INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    content_md TEXT NOT NULL,
    starter_code TEXT NOT NULL,
    test_runner_type VARCHAR(50) NOT NULL, -- 'webcontainer', 'pyodide', 'wasm', 'judge0'
    test_suite_json JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(module_id, sequence_order)
);

-- 5. Track 7 Vibe Coding Specs Extension
CREATE TABLE vibe_coding_specs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    prd_template TEXT NOT NULL,
    system_rules TEXT,
    target_prompt TEXT NOT NULL,
    eval_criteria JSONB NOT NULL,
    expected_output_files JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. User Progress & Diagnostic Placement
CREATE TABLE user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    passed_by_placement BOOLEAN DEFAULT FALSE,
    UNIQUE(user_id, lesson_id)
);

-- 7. Badges & Achievements
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    icon_name VARCHAR(100) NOT NULL
);

CREATE TABLE user_achievements (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    achievement_id UUID REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, achievement_id)
);

```

---

## 3. CURRICULUM TAXONOMY (7 CORE ENGINEERING TRACKS)

Every track consists of **50 bite-sized micro-modules** structured into:
`[10 Micro-Lessons] -> [1 Edge-Case Drill] -> [1 Capstone Project]`

1. **Full-Stack Go & React Architecture:** Go Syntax, Memory Allocation, Concurrency, `net/http`, PostgreSQL, Redis, React 19, Next.js App Router, WebSockets, Docker, CI/CD.
2. **Python Backend & Data Systems:** Python 3.12, OOP, FastAPI, Asyncio, SQLAlchemy 2.0, Alembic, Celery, Redis, PyTest.
3. **Node.js Full-Stack TypeScript:** ES6+ Internals, TypeScript Generics, Fastify, Express, Prisma/Drizzle ORM, Next.js, WebSockets.
4. **Modern Frontend Engineering:** HTML5/CSS3, Tailwind CSS, Vite, React 19, Zustand, TanStack Query, Framer Motion, Web Performance.
5. **DevOps, Cloud & Systems Infrastructure:** Bash, Docker, Multi-Stage Builds, Kubernetes, Terraform, GitHub Actions, Prometheus/Grafana.
6. **AI & Applied Machine Learning:** Python Data Science, OpenAI/Anthropic APIs, LangChain, Pgvector, Pinecone, RAG Workflows.
7. **Vibe Coding & AI-Driven Product Engineering:** Context Window Management, `.cursorrules`/`.clauderules`, MCP (Model Context Protocol), PRD Drafting, Cursor/Claude Code Agent Orchestration, 48-Hour SaaS Launch.

---

## 4. GAMIFICATION & ADAPTIVE PLACEMENT ENGINE

### Streak & XP Rules

* **Streak:** +1 increment for passing at least 1 lesson/drill test suite per calendar day (UTC offset protected).
* **Streak Freeze Tokens:** Max 2 tokens; 1 token granted automatically per 10-day streak milestone.
* **XP Allocation:**
* Base Lesson Pass: **+50 XP**
* First-Try Clean Code Bonus: **+20 XP**
* Capstone Completion: **+250 XP**
* Streak Multipliers: 7+ Days ($1.2\times$), 30+ Days ($1.5\times$).



### Placement Diagnostics

* Users choose between **"Absolute Beginner"** (starts at Module 1, Lesson 1) or **"Test Out"** (enters 3-stage timed test-driven coding trials).
* Testing out of basic/intermediate syntax grants **`passed_by_placement = true`** flags and partial XP while unlocking advanced engineering modules immediately.

---

## 5. WORKSPACE INTERFACE SPECIFICATION

Implement two workspace modes using Next.js client components:

### A. Standard 3-Pane Code IDE (`components/workspace/StandardIde.tsx`)

* **Left Pane:** Lesson markdown theory, code specifications, visible test cases.
* **Center Pane:** Monaco Code Editor with active tab management, syntax highlighting, and auto-formatting.
* **Right Pane:** Live Execution Console + Test Runner Badge Outputs (showing structured pass/fail results).

### B. Vibe Coding 3-Pane Playground (`components/workspace/VibeIde.tsx`)

* **Left Pane:** PRD Specification Viewer, System Rules (`.cursorrules`), and Acceptance Criteria.
* **Center Pane:** Prompt Studio with token window usage stats and AI Agent instruction box.
* **Right Pane:** Live WebContainer iframe running a hot-reloading preview of generated React/Next.js/Tailwind components.

---

## 6. EXECUTION ROADMAP FOR THE AGENT

Execute the project setup sequentially according to these steps:

1. **Step 1:** Initialize Next.js 14+ project with Tailwind CSS, TypeScript, and App Router structure.
2. **Step 2:** Provision PostgreSQL database via Supabase using the exact DDL provided in Section 2.
3. **Step 3:** Implement the Onboarding & Placement Selection UI (`TrackSelection.tsx`).
4. **Step 4:** Build the WebContainers & Pyodide execution harness adapters in TypeScript.
5. **Step 5:** Assemble the 3-Pane Monaco Workspace UI with resizable panel handles.
6. **Step 6:** Seed database with initial micro-module content for Track 1 (Go/React) and Track 7 (Vibe Coding).

```

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ceadd061-371b-47fd-a5d9-14a4ac5c16ea).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
