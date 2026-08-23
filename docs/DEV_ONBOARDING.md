# Zero2One — Developer Onboarding Guide

Welcome to **Zero2One**. This guide will get you from zero to productive in under 30 minutes.

---

## 1. What We're Building

Zero2One is a test-driven engineering academy. Learners progress through 7 tracks (350+ micro-modules) by writing code in the browser. Hidden unit tests grade their work, and a separate AI evaluation engine handles prompt/agent submissions for Track 7.

**Core differentiators:**

- In-browser execution via WebContainers and Pyodide
- Hidden-spec grading (01Edu-style)
- Gamified streaks, XP, and achievements
- Adaptive placement diagnostics ("Test Out")

---

## 2. Tech Stack

| Layer     | Technology                                             |
| --------- | ------------------------------------------------------ |
| Framework | TanStack Start (Vite-based)                            |
| Router    | TanStack Router (type-safe, file-based)                |
| UI        | Tailwind CSS v4, Radix UI, Lucide icons                |
| Editor    | Monaco Editor                                          |
| State     | React hooks + localStorage (client), Supabase (server) |
| Execution | WebContainers API, Pyodide WASM                        |
| Database  | PostgreSQL via Supabase                                |
| Cache     | Upstash Redis (planned)                                |
| Storage   | Cloudflare R2 (planned)                                |

> **Note:** We are **not** using Next.js. The project uses TanStack Start for SSR with Vite. See `AGENTS.md` for the canonical stack.

---

## 3. Prerequisites

- **Node.js** >= 20.x
- **Bun** >= 1.3.x (preferred) or npm
- **Git**
- **Supabase** account (for database)
- **OpenAI / Anthropic API key** (for Track 7 LLM judge)

---

## 4. Local Setup

### Clone and Install

```bash
git clone https://github.com/iamadedo/zero2one
cd Zero2One
bun install
```

### Environment Variables

Create `.env` in the project root:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
OPENAI_API_KEY=sk-...
```

### Database Setup

1. Open Supabase Dashboard → SQL Editor
2. Paste the DDL from `AGENTS.md` Section 2
3. Run the migration
4. Seed initial content:
   ```bash
   npm run seed
   ```

### Start Dev Server

```bash
bun run dev
```

Open `http://localhost:3000`. You should see the Zero2One landing page.

---

## 5. Project Structure

```
src/
├── components/
│   ├── ui/               # Radix UI primitives (shadcn-style)
│   └── workspace/
│       ├── StandardIde.tsx   # 3-pane coding IDE
│       └── VibeIde.tsx       # 3-pane AI prompt playground
├── data/
│   └── curriculum.ts      # Track/module/lesson definitions
├── lib/
│   ├── runner/            # Execution harness (WebContainers, Pyodide)
│   ├── vibe-eval/         # Track 7 AI evaluation engine
│   ├── placement/         # Adaptive "Test Out" engine
│   ├── progress.ts        # Gamification: XP, streaks, achievements
│   ├── supabase/          # Database client factory
│   └── seed/              # Content pipeline and JSON schemas
├── routes/
│   ├── index.tsx          # Landing page
│   ├── tracks.$slug.tsx   # Track detail + placement selection
│   ├── workspace.$lessonId.tsx  # Standard IDE workspace
│   └── vibe.$moduleId.tsx      # Vibe coding workspace
├── styles.css             # Tailwind v4 global styles
└── start.ts               # TanStack Start entry point
```

---

## 6. Key Architecture Concepts

### Execution Harness (`src/lib/runner/`)

The unified `runExecution(request)` function dispatches to:

- **JavaScript/TypeScript:** WebContainer sandbox or Function harness
- **Python:** Pyodide WASM runtime

Input format:

```typescript
{
  language: "javascript" | "python" | "typescript" | "go",
  code: string,
  testSuiteJson: { tests: Array<{ name: string; code: string; hidden?: boolean }> }
}
```

### Vibe Evaluation (`src/lib/vibe-eval/`)

Track 7 submissions go through:

1. **Static AST checks** (`ast-checker.ts`)
2. **Prompt + rules grading** (`prompt-grader.ts`)
3. **LLM-as-a-Judge** (`agent-judge.ts`) — calls `/api/vibe-eval/llm-judge`

### Gamification (`src/lib/progress.ts`)

Client-side state machine for:

- Streak tracking (UTC-day aware)
- Freeze token logic
- XP multipliers
- Achievement unlocks

Persisted to `localStorage` key `zero2one.profile.v1`.

### Adaptive Placement (`src/lib/placement/`)

"Test Out" flow:

1. Learner selects `test_out` mode
2. System generates 3 trials from early modules
3. Learner submits code for each trial
4. If score >= 80%, modules 1-N are marked `passed_by_placement`
5. Module N+1 unlocks immediately

---

## 7. Content Authoring

### Standard Lesson JSON

```json
{
  "trackId": "t1",
  "sequenceOrder": 1,
  "title": "Go Syntax & The Type System",
  "description": "...",
  "isCapstone": false,
  "contentMd": "# Lesson markdown...",
  "starterCode": "function sum(numbers) { ... }",
  "testRunnerType": "webcontainer",
  "testSuiteJson": {
    "tests": [{ "name": "sums a list", "code": "sum([1,2,3]) === 6", "isHidden": false }]
  }
}
```

### Vibe Coding Spec JSON

```json
{
  "moduleId": "t7-m1",
  "prdTemplate": "# PRD — Pricing Section...",
  "systemRules": "# .cursorrules\n- TypeScript strict...",
  "targetPrompt": "Build the pricing section...",
  "evalCriteria": {
    "maxPromptTokens": 2000,
    "requiredKeywords": ["Tailwind", "accessible"],
    "forbiddenPatterns": ["style={{"],
    "rubricPrompt": "Grade this prompt against..."
  },
  "expectedOutputFiles": {
    "src/components/Pricing.tsx": "export function Pricing() { ... }"
  }
}
```

### Seeding

```bash
npm run seed
```

This scans `src/content/tracks/*/*.json`, validates against Zod schemas, and upserts into Supabase.

---

## 8. Common Development Tasks

### Add a new track

1. Add entry to `tracks` array in `src/data/curriculum.ts`
2. Create `src/content/tracks/track-0X-slug/module-01.json`
3. Run `npm run seed`

### Add a new lesson to an existing module

1. Update `lessons` array in `src/data/curriculum.ts`
2. Or create a new JSON file in the track's content directory

### Debug execution issues

- Check browser DevTools → Network for WebContainer/Pyodide CDN loads
- Check Console for `runtime error:` logs
- Verify `testSuiteJson` format matches schema

### Debug gamification

- Open `localStorage` → `zero2one.profile.v1`
- Clear it to reset profile: `localStorage.removeItem('zero2one.profile.v1')`

---

## 9. Testing

### Manual Test Flow

1. Open `/tracks/go-react-fullstack`
2. Select "Absolute Beginner"
3. Click "Open" on Module 1
4. Write code in Monaco editor
5. Click "Run tests"
6. Verify PASS/FAIL in console
7. Verify XP toast appears

### Vibe Coding Test Flow

1. Open `/tracks/vibe-coding`
2. Open Module 1
3. Edit prompt in center pane
4. Click "Dispatch to agent"
5. Verify evaluation panel shows score and checks

---

## 10. Troubleshooting

| Issue                       | Solution                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------- |
| WebContainers won't load    | Ensure COOP/COEP headers are set. Check browser console for `SharedArrayBuffer` errors. |
| Pyodide fails to initialize | Check network tab for CDN block. Ensure `crossorigin` is not blocked by ad blockers.    |
| `npm run build` fails       | Run `bun install` to ensure all deps are installed. Check for TypeScript errors.        |
| Supabase seed errors        | Verify `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env`. Check DDL is applied.  |
| Routes not found            | Run `npm run dev` to regenerate `routeTree.gen.ts`.                                     |

---

## 11. Contributing

- Follow existing code style (2-space indentation, semicolons)
- Write descriptive commit messages
- Update `AGENTS.md` if architecture changes
- Do not push secrets or `.env` files

---

## 12. Support

- Architecture questions → `AGENTS.md`
- Database schema → `AGENTS.md` Section 2
- Curriculum design → `src/data/curriculum.ts`
- Execution engine → `src/lib/runner/`
