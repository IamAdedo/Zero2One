# ZERO2ONE ACTIVE DEVELOPMENT STATE

## Current Phase

**Phase:** AI Studio Container Migration & Full-Stack Sandbox Verification
**Last Updated:** 2026-09-06

## Completed

- [x] TanStack Start application and dark terminal design system
- [x] Career Tracks and Courses catalog
- [x] Dual-phase lesson and drill workspace
- [x] Standard and Vibe IDE experiences
- [x] Curriculum seed data and progress mechanics
- [x] Shared authentication context wired across provider and consumers
- [x] Deep-scan remediation: fixed CRLF line endings, streak/freeze logic, LLM judge URL, auth deps, schema DDL, COOP/COEP headers, dead code, data deduplication
- [x] Global header/footer navigation: moved HeaderNav + GlobalFooter to root layout, removed 13 duplicated usages, routes missing navigation (/courses, /tracks/$slug) now inherit it
- [x] HTML & CSS Foundations course (Track t8): 12 modules with lessons covering document structure, semantic elements, typography, links, images, forms, tables, accessibility, SEO, Flexbox/Grid, drill, and capstone. Registered in courses.ts with lesson guides.
- [x] Enterprise schema (`supabase/schema.sql`): 18 tables (users, roles, user_roles, tracks, course_tracks, courses, course_authors, modules, lessons, drills, drill_submissions, enrollments, user_progress, course_reviews, certifications, user_placements, bookmarks, achievements, user_achievements) with RLS policies + seeded role rows.
- [x] Domain types + RBAC permission matrix (`src/lib/domain/types.ts`): 4-tier roles, `ROLE_PERMISSIONS`, `hasPermission`, `canPerform`.
- [x] Auth roles plumbing (`src/lib/supabase/*`): `AuthState.roles`, `fetchUserRoles`, default `["learner"]` on new accounts, roles populated on sign-in/sync.
- [x] RBAC UI layer: `src/lib/rbac.ts` (`useEffectiveRole`, `useCan`, `useIsAuthenticated`) + `src/components/rbac/RoleGate.tsx` guard.
- [x] Python Engineering Mastery seed: `src/data/python-curriculum.ts` (4 courses, 14 modules, 34 lessons) + `src/data/python-adapter.ts` bridging into legacy catalog/workspace; registered into curriculum.ts (track `pt`) and courses.ts (4 courses).
- [x] Role-based portals: `/admin` (Super Admin/Admin console) and `/studio` (Authoring Studio for staff). HeaderNav shows Studio/Admin links for staff roles only.
- [x] AI Studio environment migration: verified Node 22 compatibility, bound dev server to `0.0.0.0:3000`, removed non-Node lockfile (`bun.lock`), synchronized `GEMINI_API_KEY=` in `.env.example`, generated `metadata.json`.
- [x] Resilient offline fallbacks: provided safe mock client when Supabase credentials are not configured, fallback static curriculum in server functions (`src/server-fns/lesson.ts` and `src/server-fns/progress.ts`), and local account fallback in `auth-provider.tsx` with full role access.
- [x] Lint & build clean: 0 ESLint errors, zero build failures with `compile_applet`, verified HTTP 200 on all core routes.
- [x] Character and unicode encoding sanitization: purged all corrupted replacement characters (`\uFFFD`) across route meta tags, titles, landing banners, terminal headers, progress dashboards, and vibe-coding module specifications, restoring clean em-dashes and multiplication symbols.
- [x] Fixed browser runtime error `Cannot set property fetch of #<Window> which has only a getter`: Added synchronous fetch property descriptor shim in `<head>` and client runtime to ensure getter-only fetch in sandboxed iframe environments is shadowed with a writable accessor, preventing uncaught type errors when libraries reassign fetch.
- [x] Career Track Progress Percentage Indicators on User Profiles (`/profile`): Added `calculateTrackProgress` and `calculateCareerTracksSummary` in `src/lib/progress.ts`, built `src/components/profile/CareerTracksProgress.tsx` with radial mastery percentage gauge, linear progress bars with fraction counters, diagnostic placement badges, and category filter pills (All, In Progress, Mastered, Not Started), integrated into `/profile` with header mastery badge and updated stat cards.
- [x] Career Track Selection Dashboard (`/tracks` & `/dashboard`): Added `activeTrackId` persistence and `setActiveTrack` in `src/lib/progress.ts` and `src/lib/supabase/sync.ts`, created `ActiveTrackCockpit` widget showing active tracking path with next lesson resolution and 1-click drill continuation, built interactive role pathway filtering (Frontend, Backend, Fullstack, AI & Vibe, Systems) with search and live progress metrics on each track card, added "Help Me Choose" comparison matrix for Frontend vs Backend vs Fullstack, integrated active track cockpit into `/dashboard`, and added active track controls in `/tracks/$slug`.
- [x] Career Track Visual Cards Component (`src/components/tracks/CareerTrackCards.tsx`): Built a dedicated visual component for the 3 core career tracks (Frontend, Backend, Fullstack) featuring responsive grid cards, domain-specific descriptive Lucide icons (`Layout`, `Server`, `Layers`), brief summaries with role taglines, core technology stack pills, key deliverable bullet lists, estimated hours, and interactive selection states (`role="radiogroup"` with focus/active styling, badges, and smooth selection dispatch). Integrated directly into `/tracks`.
- [x] Dashboard Career Track Search Bar & Filter Chips (`src/components/tracks/DashboardTrackSearch.tsx`): Added a responsive search input bar and interactive category filter chips (`All Tracks`, `Frontend`, `Backend`, `Fullstack`, `AI & Vibe`, `Systems`) at the top of the learner dashboard (`/dashboard`). Features real-time multi-attribute filtering (title, slug, language, description, and stack), active track selection action dispatch, live progress bars, quick resume drill CTAs, collapsible results toggle, and empty state search suggestions.
- [x] Career Track Detail Dialog Popup (`src/components/tracks/CareerTrackDetailDialog.tsx`): Implemented a rich popup modal triggered on track selection/inspection across `/tracks` and `/dashboard`. Displays estimated time & weekly pace commitments, target experience level, prerequisite & acquired technical skills chips, full sequential modules curriculum list with lesson counts and diagnostic test-out indicators, capstone project overview, and quick-action triggers (Set as Active Focus, Resume / Start Track, View Full Syllabus).
- [x] Calendar Activity Heatmap (`src/components/analytics/ActivityCalendarHeatmap.tsx`): Added daily learning activity tracker with date and count tooltips, range filtering (3m, 6m, 1y), streak analytics, and integration into `/profile` and `/dashboard`.
- [x] Global Leaderboard (`src/components/leaderboard/GlobalLeaderboard.tsx`): Created community leaderboard with live ranking calculation against XP/modules, timeframe filters (All-Time, Weekly, Monthly), career track filters, podium highlighting for top 3, and dedicated `/leaderboard` route and nav link.
- [x] Floating AI Coach Chat Window (`src/components/coach/AiCoachFloatingChat.tsx`): Built floating senior engineering coach window positioned at bottom-right, wired to `@google/genai` (via server function `src/server-fns/ai-coach.ts` using `gemini-3.8-flash` with graceful expert fallbacks). Ingests active career track, current workspace lesson/code, and streak context to provide tailored study tips, concept deep dives, and guided drill hints without revealing complete test answers. Includes markdown parsing, quick-action chips, and follow-up prompts.
- [x] Fixed `TypeError: Failed to fetch dynamically imported module: .../default-entry/client.tsx`: Resolved by creating explicit client entry file `src/client.tsx`. TanStack Start's default fallback resolves to a virtual module referencing raw `.tsx` in `node_modules/@tanstack/react-start/dist/plugin/default-entry/client.tsx`, which modern browsers and proxy environments fail to fetch dynamically. Adding `src/client.tsx` establishes a first-class source module for `hydrateRoot(document, <StrictMode><StartClient /></StrictMode>)`, which Vite transforms and serves directly to client browsers without 404/MIME errors.
- [x] Global Search Component (`src/components/search/GlobalSearch.tsx`): Built unified Cmd+K search dialog powered by `cmdk` in `HeaderNav.tsx`, supporting instant keyboard search across career tracks, micro-courses, and technical curriculum modules with category badges, keyboard shortcuts, and deep-linking.
- [x] User Dashboard Component with Recharts (`src/components/dashboard/UserDashboardCharts.tsx`): Built visual dashboard analytics visualizing track completion rates across all 8 career tracks via horizontal `BarChart`, active career track breakdown via `PieChart` donut, and XP/drill velocity progression over time with smooth gradient `AreaChart`. Integrated directly into `/dashboard`.
- [x] Local-First Progress Hook (`src/hooks/useUserProgress.ts`): Created dedicated hook to track drills and lessons locally in `localStorage`, maintaining synchronicity with `ProfileState` and providing helper methods (`isDrillCompleted`, `isLessonCompleted`, `overallStats`).
- [x] Framer Motion Entry Animations: Added subtle staggered entrance animations using `motion` to curriculum modules and drill cards in `src/routes/tracks.$slug.tsx`, phase switching in `src/components/workspace/StandardIde.tsx`, and lesson guide cards in `src/components/workspace/LessonTutorial.tsx`.
- [x] Confetti & Success State Toast Notifications (`src/lib/confetti.ts`): Implemented celebratory confetti burst via `canvas-confetti` alongside audio-visual feedback and sonner toasts upon passing drills and milestones.
- [x] Step-by-Step Progress Indicator: Enhanced `LessonTutorial.tsx` with numbered conceptual step indicators, active progress bars, interactive key takeaways, and animated phase unlocks.
- [x] Dedicated DrillInterface Component (`src/components/workspace/DrillInterface.tsx`): Designed and implemented a responsive side-by-side coding environment with Monaco code editor, problem description markdown viewer, test assertions, runner console, and instant feedback, wired seamlessly into `StandardIde.tsx`.
- [x] Keyboard Shortcuts Modal (`src/components/workspace/KeyboardShortcutsModal.tsx`): Built lightweight help modal listening for global `?` keyboard shortcut (safely ignoring code editor inputs/textareas) and dedicated help buttons in the workspace header and editor toolbar. Categorizes hotkeys across General Navigation, Code Editor, Test Execution, and Workspace Controls.
- [x] Module List Status Filtering (`src/routes/tracks.$slug.tsx`): Implemented status filter tabs toggling across 'All', 'In Progress', and 'Completed' with live counts, fully composable with query search and category tabs.
- [x] Module Completion Particle Animation & Confetti (`src/lib/confetti.ts`): Built dedicated multi-stage particle explosion (`triggerModuleCompletionConfetti`) and celebratory toast notification that fires automatically when completing the final drill/lesson in a module.
- [x] Career Track Radial Skill Proficiency Component (`src/components/tracks/TrackRadialProficiency.tsx`): Created an SVG circular gauge visualizing overall career track mastery percentage based on completed modules/lessons, with proficiency tier badges (Novice, Apprentice, Competent, Proficient, Master), color tokens, and size variants (`sm`, `md`, `lg`). Integrated into `/tracks/$slug` and `/tracks`.
- [x] Daily Streak Counter Component (`src/components/gamification/DailyStreakCounter.tsx`): Created a multi-variant streak motivator (`card`, `compact`, `banner`) showing consecutive learning days, freeze tokens, and next XP multiplier pacing. Integrated into tracks dashboard and track curriculum pages.
- [x] Visual Progress Tracking Component Across Enrolled Career Tracks & Individual Modules (`src/components/progress/TrackModuleProgressTracker.tsx`): Displays user's completion percentage across all enrolled career tracks and individual lesson modules, with radial progress gauges, module breakdown accordions, lesson completion pips, active path indicator, status filter tabs (All, Enrolled & Active, In Progress, Mastered), and direct module resume CTAs. Integrated into `/dashboard/my-progress`, `/progress/my-progress`, and `/dashboard`.
- [x] Lesson & Technical Drill Search Bar and Filter Navigation (`src/components/search/LessonDrillSearch.tsx`): Implemented responsive keyword search and multi-axis filter navigation allowing users to quickly discover lessons and drills by keywords, difficulty levels (Beginner Modules 1-3, Intermediate Modules 4-8, Advanced Modules 9+ & Capstones), phase type (Phase 1 Lessons, Phase 2 Drills, Capstones), technology/language, and completion status. Includes dual-phase deep-link action triggers and pagination. Integrated into `/dashboard/my-progress`, `/progress/my-progress`, and `/dashboard`.
- [x] Toast Notification System for Lesson Phase & Drill Transitions (`src/lib/confetti.ts`): Expanded notification engine with `notifyLessonPhaseComplete` (feedback and guidance upon passing conceptual knowledge checks), `notifyPhaseTransition` (clear mode feedback when switching between Concept Lesson and Technical Drill), and `notifyCodeExecution` (status, execution duration, and output metrics for interactive runs).
- [x] In-Browser Code Editor in Lesson Interface (`src/components/workspace/LessonCodePlayground.tsx`): Integrated Monaco Code Editor (`@monaco-editor/react`) directly into the Phase 1 lesson interface (`LessonTutorial.tsx`). Allows users to write and execute code within the lesson guide in real time, featuring interactive syntax highlighting, a sandboxed in-browser runtime engine with console log capturing and return values, execution timing, clear/reset controls, copy actions, and `⌘+Enter` run shortcuts.

## Active Roadmap

- [ ] Wire admin user table and content overrides to Supabase (`user_roles`, `course_authors`)
- [ ] Expand Track 1 and Track 7 curriculum content
- [ ] Validate browser execution adapters across supported languages
- [ ] Build drill-submission grading flow (teacher review of `drill_submissions`)

## Feature Decisions

- Career Tracks and Courses remain separate catalog pathways.
- Every module presents the concept lesson before the graded drill.
- WASM execution must retain COOP/COEP isolation headers.

## Immediate Next Step

Wire the `/admin` user table and `/studio` authoring casts to Supabase `user_roles`/`course_authors`, then build the drill-submission grading flow for teachers.

## Bug Fixes Applied (2026-08-26)

- **CRLF line endings:** Added `.gitattributes` with `eol=lf`, set `"endOfLine": "lf"` in `.prettierrc`, reformatted all source files.
- **`calculateStreak()` always returned `incremented: false`:** Hoisted `incremented` variable to function scope so it returns the computed value.
- **`awardPass()` missing freeze token logic:** Added gap=2 freeze token consumption, 10-day milestone grant, and `freezeTokens` update to profile state.
- **`callLlmJudge()` used model name as URL:** Changed `fetch(request.model ?? DEFAULT_ENDPOINT)` to `fetch(DEFAULT_ENDPOINT)` and passed model in body.
- **`auth-provider.tsx` stale closure:** Added `navigate` to `useEffect` dependency array.
- **`auth.ts` dead imports:** Removed unused `useEffect`, `useState`, `getSupabaseAnonClient` imports.
- **`profile.ts` duplicated localStorage helpers:** Refactored to import `getLocalProfile`/`setLocalProfile` from `sync.ts`.
- **`CatalogExplorer.tsx` hardcoded COURSES:** Replaced hardcoded array with import from `@/data/courses`, derived `moduleCount` from `course.moduleIds.length`.
- **`vite.config.ts` missing COOP/COEP headers:** Added `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers for WASM SharedArrayBuffer.
- **`runners.ts` stale eslint-disable:** Removed two unused `eslint-disable-next-line no-new-func` directives.
- **`supabase/schema.sql` broken quotes:** Replaced `'\''` with `'` throughout, added missing `bookmarks` and `certifications` tables, aligned certifications columns with migration.
