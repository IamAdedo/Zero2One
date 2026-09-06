<!-- LOVABLE:BEGIN -->

[!IMPORTANT]
This project is connected to [Lovable](https://lovable.dev). Avoid rewriting published git history — force pushing, or rebasing/amending/squashing commits that are already pushed — as it rewrites history on Lovable's side and the user will likely lose their project history.

Commits you push to the connected branch sync back to Lovable and show up in the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

GIT WORKFLOW

[GIT RULES]

- NEVER use your own name, bot names, or placeholder agent details for Git signatures.
- ALWAYS use the host system's configured global/local Git user.
- If committing via terminal commands, do NOT pass custom '--author' flags.

- Always commit as your are progressing.

- Use meaningful commits.

Examples:

chore: initialize TanStack Start application
feat: add database schema
feat: implement authentication
test: add recovery integration tests
security: harden authentication and transaction flow

# AGENT OPERATIONAL MANDATE & PROJECT ARCHITECTURE

## 🚨 MANDATORY AGENT STATE PROTOCOL (READ BEFORE EXECUTING ANY TASK)

1. **ALWAYS READ `WORKING.md` FIRST:** Before writing or modifying any code, check `WORKING.md` at the root of the project to understand the current task phase, pending items, and active context.
2. **KEEP `WORKING.md` UPDATED:** At the end of every prompt turn or whenever the user introduces new features, update `WORKING.md` with the current status, new feature decisions, and immediate next steps.
3. **DO NOT DEVIATE OR REVERT:** NEVER drop or rewrite core features established here (e.g., Dual-Phase Lessons, Career Tracks vs. Micro-Courses taxonomy, or COOP/COEP isolation headers).

---

## GIT WORKFLOW RULES

- NEVER use bot names or placeholder agent details for Git signatures.
- ALWAYS use the host system's configured global/local Git user.
- If committing via terminal commands, do NOT pass custom `--author` flags.
- Commit continuously after verifying functional increments using meaningful commit messages:
  - `chore: initialize TanStack Start application`
  - `feat: add database schema & dual-phase micro-module model`
  - `feat: implement dual-phase lesson/drill workspace`
  - `feat: add career tracks vs micro-courses catalog explorer`
  - `test: add placement engine and WASM runner integration tests`

## SYSTEM TOPOLOGY & TECH STACK

- **Frontend Framework:** TanStack Start (Vite-based meta-framework, file-system routes, SSR, server functions).
- **Routing:** TanStack Router (type-safe file-based routing with loaders).
- **UI & Layout:** Tailwind CSS v4, Framer Motion, Lucide Icons, `react-resizable-panels` (3-pane workspace).
- **Editor Engine:** `@monaco-editor/react` (dynamic syntax highlighting, themes, stubs).
- **In-Browser Execution Engine:**
  - Node.js / JS / TS: **WebContainers API** (Service Worker runtime).
  - Python / Data Logic: **Pyodide** (WASM-compiled CPython).
  - Go / C / Rust: **Go WASM Compiler** / WebAssembly workers with Judge0 fallback.
- **Bundler:** Vite.
- **Data Fetching / State:** TanStack Query & Zustand (`useAppStore.ts`).
- **Database Layer:** PostgreSQL (via Supabase) with RLS enabled.
- **Branding Assets:** `public/logo.svg` (Quantum Terminal 0➔1 Shift theme).

---

## CATALOG & WORKFLOW ARCHITECTURE

### Current implementation status

- The shared authentication provider and all authentication consumers must import the same `AuthContext` instance.
- Public and dashboard navigation render inside the root-level authentication provider.

### 1. Catalog Taxonomy (Tracks vs. Micro-Courses)

The platform offers two primary entry pathways:

- **Career Tracks (Role-Based Mastery):** End-to-end paths (e.g., _Full-Stack Backend Architect_) composed of sequential micro-courses.
- **Micro-Courses (Language/Tool Specific):** Focused, isolated learning paths (e.g., _JavaScript Fundamentals_, _Go Syntax_, _React 19_).

### 2. Dual-Phase Micro-Module Workflow

Every micro-module operates in a **2-Phase Step Progress**:

```

[ PHASE 1: CONCEPT LESSON ] ───► [ PHASE 2: HANDS-ON DRILL ]
(Read & Interactive Demo)         (Write Code & Run Suite)

```

- **Phase 1 (LESSON):** Conceptual Markdown explanation, key takeaways, and executable non-graded demo code snippets (Coursera/Udemy/W3Schools style).
- **Phase 2 (DRILL):** Problem statement, starter code, visible test assertions, and hidden specification grading (01Edu/freeCodeCamp style).

---

## DATABASE SCHEMA (SUPABASE POSTGRESQL DDL)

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

-- 2. Tracks Table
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

-- 3. Courses Table
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    technology VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    estimated_minutes INT DEFAULT 180,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Modules Table (Dual-Phase Support)
CREATE TABLE modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    track_id UUID REFERENCES tracks(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    sequence_order INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    lesson_content JSONB NOT NULL, -- { markdownContent, keyTakeaways, demoCode }
    drill_content JSONB NOT NULL,  -- { instructions, starterCode, testSuite }
    xp_reward INT DEFAULT 50,
    is_capstone BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. User Progress & Placement Flags
CREATE TABLE user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    passed_by_placement BOOLEAN DEFAULT FALSE,
    UNIQUE(user_id, module_id)
);

```

---

## REQUIRED HEADERS & SECURITY CONSTRAINTS

Ensure `next.config.mjs` or Vite dev server outputs Cross-Origin Isolation headers to support `SharedArrayBuffer` memory allocation for WASM engines:

```javascript
{
  key: 'Cross-Origin-Opener-Policy', value: 'same-origin',
  key: 'Cross-Origin-Embedder-Policy', value: 'require-corp'
}

```

````

---

### Step 2: Create a `WORKING.md` File in Your Project Root

Create `WORKING.md` at the root of your project. This file acts as the AI's **scratchpad and state tracker**. Whenever an agent session starts, restarts, or finishes a prompt turn, it will read and update this file so context is never lost.

```markdown
# ZERO2ONE ACTIVE DEVELOPMENT STATE

## 🟢 CURRENT PHASE
**Phase:** Core Architecture & Component Setup
**Last Updated:** Session Start

---

## 🎯 ACTIVE ROADMAP & TASK BACKLOG

### 1. Database & Schema
- [x] Initial DDL defined in `AGENTS.md` with Dual-Phase support.
- [ ] Apply Supabase migration with `tracks`, `courses`, and `modules` tables.

### 2. UI & Landing Page
- [x] SVG Brand Logo (`public/logo.svg`) designed.
- [ ] Implement `CatalogExplorer.tsx` to toggle between Career Tracks and Micro-Courses.
- [ ] Implement `HeroTerminal.tsx` preview component for the homepage.

### 3. Dual-Phase Workspace Engine
- [x] Zod schemas defined for `lesson` and `drill` components.
- [x] State store phase transitions (`LESSON` -> `DRILL`) created.
- [ ] Connect Monaco Editor tab swapping based on active phase state.

---

## 📝 NEW FEATURE DECISIONS (LOG)
*Keep this section updated when adding new ideas during chats.*
- **Dual-Taxonomy:** Users can choose full **Career Tracks** (e.g., Backend Architect) OR single **Micro-Courses** (e.g., JS Fundamentals).
- **Lesson-First Execution:** Every module must show theory and executable demo code before unlocking the graded test suite drill.

---

## 🚨 IMMEDIATE NEXT STEP FOR AGENT
1. Run local development setup and verify schema structure.
2. Build `src/components/landing/CatalogExplorer.tsx` to display Career Tracks and Micro-Courses.




## Curriculum Taxonomy (Core Engineering Tracks)

Every track consists of **50 bite-sized micro-modules** structured into:
`[10 Micro-Lessons] -> [1 Edge-Case Drill] -> [1 Capstone Project]`

1. **Full-Stack Go & React Architecture:** Go Syntax, Memory Allocation, Concurrency, `net/http`, PostgreSQL, Redis, React 19, Next.js App Router, WebSockets, Docker, CI/CD.
2. **Python Backend & Data Systems:** Python 3.12, OOP, FastAPI, Asyncio, SQLAlchemy 2.0, Alembic, Celery, Redis, PyTest.
3. **Node.js Full-Stack TypeScript:** ES6+ Internals, TypeScript Generics, Fastify, Express, Prisma/Drizzle ORM, Next.js, WebSockets.
4. **Modern Frontend Engineering:** HTML5/CSS3, Tailwind CSS, Vite, React 19, Zustand, TanStack Query, Framer Motion, Web Performance.
5. **DevOps, Cloud & Systems Infrastructure:** Bash, Docker, Multi-Stage Builds, Kubernetes, Terraform, GitHub Actions, Prometheus/Grafana.
6. **AI & Applied Machine Learning:** Python Data Science, OpenAI/Anthropic APIs, LangChain, Pgvector, Pinecone, RAG Workflows.
7. **Vibe Coding & AI-Driven Product Engineering:** Context Window Management, `.cursorrules`/`.clauderules`, MCP (Model Context Protocol), PRD Drafting, Cursor/Claude Code Agent Orchestration, 48-Hour SaaS Launch.
8. **HTML & CSS Foundations:** HTML Document Structure, Semantic Elements, Text & Typography, Links & Navigation, Images & Media, Forms & Input Validation, Tables, Accessibility & ARIA, SEO & Open Graph, Flexbox & Grid.

## Enterprise LMS Architecture — Dynamic Taxonomy + RBAC

### 5-Tier Educational Hierarchy (CMS-driven, buildable in the Authoring Studio)

1. **Track:** highest-level career bundle (Super Admin/Admin managed) containing multiple courses.
2. **Course:** standalone topic with pricing metadata, target skill levels, rating aggregates, publish/draft flags, and assigned Authors (Teachers).
3. **Module:** sequential topic grouping within a Course.
4. **Lesson:** atomic instructional unit (Markdown content, video URLs, code blocks).
5. **Drill:** automatic-graded assessments (MCQ, code execution, text/manual submissions) attached to Lessons or Modules.

### Role-Based Access Control (4 tiers)

- **super_admin (System Director):** global analytics, full CRUD on all entities, hard delete, role assignment, suspensions, global content overrides, bypass author checks.
- **admin (Operations & Content Manager):** create tracks/courses/curriculum, moderate teacher drafts, learner/teacher ops, certification engine, rating moderation.
- **teacher (Author):** owns authored courses — build/reorder modules-lessons-drills, cohort grading, performance analytics for owned content.
- **learner (Student):** dashboard, interactive player, drills, ratings/reviews for enrolled courses only, certification vault, monetization hooks.

`ROLE_PERMISSIONS` matrix + `hasPermission`/`canPerform` live in `src/lib/domain/types.ts`. Frontend helpers: `src/lib/rbac.ts` (`useEffectiveRole`, `useCan`, `useIsAuthenticated`) and `src/components/rbac/RoleGate.tsx` (guards with `allow` role list).

### Database Schema

- Full production DDL with RLS policies: `supabase/schema.sql`
- Core tables: `users`, `roles`, `user_roles`, `tracks`, `course_tracks`, `courses`, `course_authors`, `modules`, `lessons`, `drills`, `drill_submissions`, `enrollments`, `user_progress`, `course_reviews`, `certifications`, `user_placements`, `bookmarks`, `achievements`, `user_achievements`.
- Indexed on `user_id`, content `slug`, and FKs; enforce cascade deletes and constraint checks (rating 1-5, frozen tokens 0-2, progress 0-100).
- Seeded roles via `INSERT INTO roles`; default role for new profiles is `learner`.

### Python Engineering Mastery Seed Curriculum

- Source: `src/data/python-curriculum.ts` (domain-typed Track/Course/Module/Lesson)
- Adapter: `src/data/python-adapter.ts` maps domain objects to the legacy catalog/workspace shapes
- Integrated into `src/data/curriculum.ts` (track `pt` + 14 modules + 34 lessons) and `src/data/courses.ts` (4 courses)
- 4 courses: Core Foundations, OOP & Advanced Mechanics, Concurrency/Systems/Performance, Production Engineering/Testing/Distribution. 14 modules, 34 lessons, all with Pyodide-tested starter code.

### Role-Based UI Portals

- `/admin` — System Director & Admin console: global stats, user/role management stubs, content control (gated `["super_admin", "admin"]`).
- `/studio` — Authoring Studio for Super Admin/Admin/Teacher: course/module/lesson/submission builder tabs fed by the Python seed data.
- `/dashboard` — Learner portal (existing). HeaderNav renders `Studio`/`Admin` links only for staff roles.


## Gamification & Adaptive Placement Engine

### Career Track Progress Indicators & Profile Analytics

* **Track Mastery Percentage Calculation:** Derived in real-time from `profile.completed` lesson records against curriculum definitions via `calculateTrackProgress` and `calculateCareerTracksSummary` (`src/lib/progress.ts`).
* **Visual Profile Indicator (`src/components/profile/CareerTracksProgress.tsx`):**
  * **Overall Mastery Radial Gauge:** Scalable SVG circle displaying macro percentage of career tracks completed, total lessons mastered, in-flight tracks, and mastered tracks count.
  * **Status Filter Tabs:** Filter across "All Tracks", "In Progress", "Mastered", and "Not Started".
  * **Detailed Track Cards:** High-contrast linear progress bars, exact percentage indicators, lesson completion fractions, placement diagnostic badges (`{n} lessons passed via diagnostic placement`), primary language/tech stack chips, and direct track resume/start CTA links.
* **Profile Header & Stats Integration:** Added `Track completion` card (`{n}%`) and `{n}% Track Mastery` badge to user profile header.

### Career Track Selection Dashboard & Active Path System

* **Active Track Persistence:** `profile.activeTrackId` tracked in `ProfileState` and synced with Supabase (`activeTrackId` column in profile), manageable via `setActiveTrack(trackId)` in `useProfile`.
* **Selection Dashboard (`/tracks`):**
  * **Active Track Cockpit (`src/components/tracks/ActiveTrackCockpit.tsx`):** Hero widget featuring active career track identity, progress bar, lesson metrics, next uncompleted lesson resolution via `getNextLessonForTrack`, and 1-click drill continuation.
  * **Role Archetype Filtering:** Filter pathways by `All Paths`, `Frontend`, `Backend`, `Fullstack`, `AI & Vibe`, and `Systems`.
  * **Search & Live Mastery:** Search filter across tracks, languages, and technologies with real-time percentage indicators and "Set as Active" action buttons.
  * **Help Me Choose Comparison Matrix:** Side-by-side comparison of core archetypes (Frontend Engineer vs Backend Architect vs Full-Stack Specialist) detailing core stack, typical deliverables, and learning curves.
* **Dashboard & Individual Track Integration:**
  * Active Track Cockpit integrated into main learner dashboard (`/dashboard`) above course overview.
  * Active Path badge and toggle controls embedded in individual track curriculum pages (`/tracks/$slug`).

* **Career Track Selection Cards (`src/components/tracks/CareerTrackCards.tsx`):**
  * **Visual Grid Cards:** Responsive 3-column grid cards targeting the core career archetypes (**Frontend Engineering**, **Backend Engineering**, **Full-Stack Architecture**).
  * **Descriptive Iconography:** Semantic Lucide icons (`Layout` for Frontend, `Server` for Backend, `Layers` for Fullstack) in themed accent containers with matching badge hues.
  * **Brief Summaries & Deliverables:** Outlines role scope, core technology stack chips (React 19, TypeScript, FastAPI, Python 3.12, Go, Docker), key deliverables checklist, and estimated hours.
  * **Selection State:** Interactive `role="radiogroup"` selection state displaying active accent borders, ring illumination, "SELECTED" status pill, and dedicated "Active Career Focus" / "Select Path" action triggers.

* **Dashboard Track Search & Filter Bar (`src/components/tracks/DashboardTrackSearch.tsx`):**
  * **Top Dashboard Quick Finder:** Search input and interactive category filter chips (`All Tracks`, `Frontend`, `Backend`, `Fullstack`, `AI & Vibe`, `Systems`) embedded directly at the top of `/dashboard`.
  * **Multi-Field Real-Time Filtering:** Instantly filters curriculum tracks by title, slug, primary language, description, and technology stack keywords.
  * **Live Track Status & Actions:** Displays real-time progress percentages, fraction counts, active path badges, "Set as Active Focus" action trigger, and direct "Resume Lesson" or "View Curriculum" deep-links.
  * **Collapsible Results Panel:** Includes result count indicators, clear search triggers, empty state query suggestions, and collapsible grid views.

* **Career Track Detail Dialog Popup (`src/components/tracks/CareerTrackDetailDialog.tsx`):**
  * **Deep Track Exploration Modal:** Triggered when clicking a career track card, title, or dedicated "Details" button in the Career Track Cards, Dashboard Search, or Active Track Cockpit.
  * **Estimated Time & Commitment:** Displays total estimated hours (e.g., 40h - 70h), suggested weekly pace (6-10 hrs/week), recommended duration in weeks, and target skill level badge.
  * **Skills Breakdown (Prerequisites & Acquired):** Categorized badges showing what the user should know prior and all specialized competencies acquired upon completion (frameworks, databases, architectural paradigms).
  * **Tabbed Deep Dive (Modules, Skills, Timeline):**
    * *Core Modules Tab:* Lists all sequential modules with module descriptions, sequence numbering, lesson counts, and diagnostic test-out availability flags.
    * *Skills & Capstone Tab:* Details prerequisites, core competencies learned, and capstone project specifications with realistic production deliverables.
    * *Timeline & Pace Tab:* Breaks down recommended milestone pacing across phases (Foundations, Advanced Architecture, Capstone Project).
  * **Live Action Triggers:** 1-click "Set as Active Career Focus", "Resume / Start Track", and direct link to the complete syllabus.

### Streak & XP Rules

* **Streak:** +1 increment for passing at least 1 lesson/drill test suite per calendar day (UTC offset protected).
* **Streak Freeze Tokens:** Max 2 tokens; 1 token granted automatically per 10-day streak milestone.
* **XP Allocation:**
* Base Lesson Pass: **+50 XP**
* First-Try Clean Code Bonus: **+20 XP**
* Capstone Completion: **+250 XP**
* Streak Multipliers: 7+ Days ($1.2\times$), 30+ Days ($1.5\times$).

### Activity Calendar Heatmap (`src/components/analytics/ActivityCalendarHeatmap.tsx`)

* **Daily Learning Consistency Tracker:** Computes daily activity volume based on lesson completion timestamps (`completedAt`) and profile activity logs (`src/lib/analytics/activity.ts`).
* **Interactive Tooltips:** Displays exact ISO date formatted cleanly, lesson count, and qualitative activity descriptor on cell hover.
* **Range Selection:** Flexible timeline views across 3 Months, 6 Months, and 1 Year with active streak stats, total completions, and daily averages.
* **Placement:** Embedded seamlessly in `/profile` and the main learner dashboard (`/dashboard`).

### Global Leaderboard (`src/components/leaderboard/GlobalLeaderboard.tsx`)

* **Community Ranking Engine:** Ranks learners dynamically by Total XP or Completed Modules (`src/lib/leaderboard/data.ts`).
* **Multi-Dimensional Filters:** Filter by Metric (XP vs Modules), Timeframe (All-Time, This Month, This Week), and Career Track.
* **Podium Visualization:** Top 3 learners showcased on an illuminated gold/silver/bronze podium with crown badge and avatar rings.
* **Routing & Nav:** Dedicated route `/leaderboard` accessible from the top navigation bar and embedded into the dashboard.

### Floating AI Coach (`src/components/coach/AiCoachFloatingChat.tsx`)

* **Floating Trigger & Window:** Persistent floating trigger widget at bottom-right of viewport with pulsing online status beacon and track context pill.
* **Server-Side AI Engine (`src/server-fns/ai-coach.ts`):** Powered by `@google/genai` using `gemini-3.8-flash` with graceful Senior Engineer heuristic fallbacks.
* **Context-Aware Assistance:** Ingests active career track, current workspace lesson/starter code, streak, and XP to deliver tailored study routines, architectural breakdowns, and strategic test-suite hints without spoiling complete solutions.
* **Interactive Chat Experience:** Features markdown rendering, copyable code snippets, suggested quick prompts, follow-up inquiry chips, and conversation reset.

### Global Search Engine (`src/components/search/GlobalSearch.tsx`)

* **Command Palette Experience:** Instant `Cmd+K` / `Ctrl+K` keyboard-accessible search dialog powered by `cmdk`.
* **Multi-Domain Indexing:** Indexes Career Tracks, Micro-Courses, and Technical Modules with keyword matching across titles, languages, categories, and technical descriptions.
* **Visual Categorization:** Semantic category badges (`Track`, `Course`, `Module`) with primary technology chips and direct router navigation.

### User Dashboard Analytics (`src/components/dashboard/UserDashboardCharts.tsx`)

* **Recharts Visualizations:**
  * **Career Track Completion Rates:** Horizontal `BarChart` comparing completion percentages across all 8 career engineering pathways with custom tooltip detailing mastered fraction and active focus indicator.
  * **Active Track Mastery Donut:** Responsive `PieChart` visualizing mastered drills, completed lessons, and pending curriculum units.
  * **XP Velocity & Drill Progression:** Gradient `AreaChart` tracking cumulative XP and test suites conquered over time.
* **Local-First Progress Synchronization (`src/hooks/useUserProgress.ts`):** Provides offline-first state management for drills and lessons with seamless `localStorage` persistence and live statistics calculation (`completionRate`, `completedDrills`).

### Side-by-Side Drill Interface (`src/components/workspace/DrillInterface.tsx`)

* **Dual-Pane Layout:** Resizable side-by-side view with Monaco Code Editor on the right and Problem Description / Test Assertions on the left.
* **Live Test Feedback:** Pass/fail test assertion chips, hidden test indicators, attempt counters, and execution runtime consoles.
* **Confetti Celebration:** Triggers celebratory `canvas-confetti` bursts and sonner notification banners when test suites turn green.


### Placement Diagnostics

* Users choose between **"Absolute Beginner"** (starts at Module 1, Lesson 1) or **"Test Out"** (enters 3-stage timed test-driven coding trials).
* Testing out of basic/intermediate syntax grants **`passed_by_placement = true`** flags and partial XP while unlocking advanced engineering modules immediately.


## Workspace Interface Specification

Implement two workspace modes using TanStack Start client components:

### A. Standard 3-Pane Code IDE (`src/components/workspace/StandardIde.tsx`)

* **Left Pane:** Lesson markdown theory, code specifications, visible test cases.
* **Center Pane:** Monaco Code Editor with active tab management, syntax highlighting, and auto-formatting.
* **Right Pane:** Live Execution Console + Test Runner Badge Outputs (showing structured pass/fail results).

### B. Vibe Coding 3-Pane Playground (`src/components/workspace/VibeIde.tsx`)

* **Left Pane:** PRD Specification Viewer, System Rules (`.cursorrules`), and Acceptance Criteria.
* **Center Pane:** Prompt Studio with token window usage stats and AI Agent instruction box.
* **Right Pane:** Live WebContainer iframe running a hot-reloading preview of generated React/Next.js/Tailwind components.


## Execution Roadmap

Execute the project setup sequentially according to these steps:

1. **Step 1:** Initialize TanStack Start project with Vite, Tailwind CSS v4, TypeScript, TanStack Router, and file-system route structure.
2. **Step 2:** Provision PostgreSQL database via Supabase using the exact DDL provided above.
3. **Step 3:** Implement the Onboarding & Placement Selection UI (`src/routes/tracks.$slug.tsx`).
4. **Step 4:** Build the WebContainers & Pyodide execution harness adapters in TypeScript (`src/lib/runners.ts`).
5. **Step 5:** Assemble the 3-Pane Monaco Workspace UI with resizable panel handles (`src/components/workspace/StandardIde.tsx`).
6. **Step 6:** Seed database with initial micro-module content for Track 1 (Go/React) and Track 7 (Vibe Coding).


[!IMPORTANT]
Always update the agents.md, anytime we add anything, add to where it is supposed to belong here and format it cleanly.
````
