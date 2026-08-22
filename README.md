# Zero2One

Zero2One is a test-driven engineering academy that guides learners from zero knowledge to professional systems engineering mastery. It combines the best paradigms of 01Edu, freeCodeCamp, and Udemy.

- **7 engineering tracks** with 50 micro-modules each
- **In-browser execution** via WebContainers and Pyodide
- **Hidden-spec grading** (01Edu-style)
- **Gamified** streaks, XP, and achievements
- **Adaptive placement** diagnostics ("Test Out")

---

## Tech Stack

- **Framework:** TanStack Start (Vite-based, SSR, server functions)
- **Router:** TanStack Router (type-safe, file-based)
- **UI:** Tailwind CSS v4, Radix UI, Lucide icons, Framer Motion
- **Editor:** Monaco Editor
- **Execution:** WebContainers API, Pyodide WASM
- **Database:** PostgreSQL via Supabase
- **State:** React hooks + localStorage (client), Supabase (server)

See `AGENTS.md` for the full architecture and database schema.

---

## Getting Started

### Prerequisites

- Node.js >= 20.x
- Bun >= 1.3.x or npm
- Supabase account
- OpenAI / Anthropic API key (for Track 7)

### Install

```bash
git clone https://github.com/iamadedo/zero2one
cd Zero2One
bun install
```

### Environment

Create `.env` in the project root:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
OPENAI_API_KEY=sk-...
```

### Database

1. Apply the DDL from `AGENTS.md` in your Supabase SQL Editor
2. Seed initial content:

```bash
npm run seed
```

### Development

```bash
bun run dev
```

Open `http://localhost:3000`.

---

## Project Structure

```
src/
├── components/
│   ├── ui/               # Radix UI primitives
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
└── start.ts               # TanStack Start entry point
```

---

## Documentation

- `AGENTS.md` — Architecture, DDL, curriculum taxonomy, roadmap
- `docs/PRELAUNCH_QA_CHECKLIST.md` — QA and deployment checklist
- `docs/DEV_ONBOARDING.md` — Developer onboarding guide

---

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone https://github.com/iamadedo/Zero2one
cd Zero2one
npm i
npm run dev
```

---

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ceadd061-371b-47fd-a5d9-14a4ac5c16ea).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.
