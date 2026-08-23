# Zero2One � Complete Setup Guide

This document provides step-by-step instructions to set up Zero2One from scratch, covering database provisioning, environment configuration, development workflow, and deployment.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Supabase Database Setup](#supabase-database-setup)
3. [Environment Configuration](#environment-configuration)
4. [Local Development](#local-development)
5. [Content Seeding](#content-seeding)
6. [Production Deployment](#production-deployment)
7. [Troubleshooting](#troubleshooting)
8. [Architecture Overview](#architecture-overview)

---

## Prerequisites

### Required Accounts

| Service       | Purpose                             | Sign Up                       |
| ------------- | ----------------------------------- | ----------------------------- |
| **Supabase**  | PostgreSQL database, Auth, Realtime | https://supabase.com          |
| **OpenAI**    | Track 7 LLM Judge evaluations       | https://platform.openai.com   |
| **Anthropic** | Alternative LLM provider            | https://console.anthropic.com |
| **Vercel**    | Hosting & deployments               | https://vercel.com            |

### Required Tools

- **Node.js** >= 20.x (recommended: use [nvm](https://github.com/nvm-sh/nvm))
- **Bun** >= 1.3.x (preferred) or npm/pnpm
- **Git**
- **VS Code** (recommended) with extensions:
  - TypeScript Hero
  - Tailwind CSS IntelliSense
  - Supabase (official)

---

## Supabase Database Setup

### 1. Create a New Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click **New Project**
3. Choose organization, name it `zero2one`, set a strong database password
4. Select region closest to your users
5. Wait for provisioning (~2 minutes)

### 2. Run the Schema Migration

1. In Supabase Dashboard, navigate to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `supabase/schema.sql` and paste
4. Click **Run** (or press Cmd/Ctrl+Enter)

> **Important:** The schema includes:
>
> - 7 tracks with fixed UUIDs (referenced by content seeders)
> - 50 modules for Track 1 (Go/React)
> - RLS policies for all tables
> - Helper functions for progress tracking
> - 10 default achievements

### 3. Verify Tables Created

Run this query in SQL Editor to confirm:

```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

Expected tables:

- `achievements`
- `lessons`
- `modules`
- `tracks`
- `user_achievements`
- `user_placements`
- `user_progress`
- `users`
- `vibe_coding_specs`

### 4. Configure Authentication (Optional)

For production, enable auth providers in **Authentication > Providers**:

- Email/Password
- GitHub OAuth
- Google OAuth

For development, you can use Supabase's built-in email magic links.

### 5. Get API Keys

Navigate to **Settings > API** and copy:

- **Project URL** ? `SUPABASE_URL`
- **Service Role Key** (secret!) ? `SUPABASE_SERVICE_ROLE_KEY`
- **Anon Key** ? `SUPABASE_ANON_KEY`

---

## Environment Configuration

### 1. Create `.env` File

```bash
cp .env.example .env
```

### 2. Fill Required Values

Edit `.env` with your actual credentials:

```env
# Database (REQUIRED)
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# AI Providers (REQUIRED for Track 7)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Optional Services (add when needed)
UPSTASH_REDIS_URL=https://your-redis.upstash.io
UPSTASH_REDIS_TOKEN=...
CLOUDFLARE_ACCOUNT_ID=...
CLOUDFLARE_R2_ACCESS_KEY_ID=...
CLOUDFLARE_R2_SECRET_ACCESS_KEY=...
CLOUDFLARE_R2_BUCKET_NAME=zero2one-assets
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@zero2one.dev
```

### 3. Development Overrides

```env
NODE_ENV=development
APP_URL=http://localhost:3000
USE_MOCK_DATA=false
LOG_LEVEL=info
```

---

## Local Development

### 1. Install Dependencies

```bash
bun install
# or: npm install
```

### 2. Verify Schema is Applied

```bash
bun run seed
```

This runs the content seeder (`src/content/seeders/seed-db.ts`) which:

- Reads JSON files from `src/content/tracks/`
- Validates against Zod schemas
- Upserts lessons and vibe specs to Supabase

### 3. Start Development Server

```bash
bun run dev
# or: npm run dev
```

The server starts at **http://localhost:3000** with:

- Hot Module Replacement (HMR)
- SSR with TanStack Start
- Tailwind CSS v4 via Vite plugin

### 4. Verify Everything Works

Open http://localhost:3000 and check:

- [ ] Landing page loads with track cards
- [ ] Navigate to `/tracks/go-react-fullstack` � shows 12 modules
- [ ] Click "Start lesson" on Module 1 � opens workspace
- [ ] Monaco editor loads with Go syntax highlighting
- [ ] Run tests � see pass/fail results

---

## Content Seeding

### Adding New Content

The project uses a file-based content pipeline:

```
src/content/tracks/
+-- track-01-go-react/
�   +-- module-01.json
�   +-- module-02.json
�   +-- ...
+-- track-02-python-backend/
�   +-- module-01.json
�   +-- ...
+-- track-07-vibe-coding/
    +-- module-01.json
    +-- ...
```

### Standard Lesson Format

```json
{
  "trackId": "t1",
  "moduleId": "11111111-1111-1111-1111-111111111111",
  "sequenceOrder": 1,
  "title": "Go Syntax & The Type System",
  "description": "Variables, constants, basic types, and type inference.",
  "isCapstone": false,
  "contentMd": "# Lesson 1: Go Syntax\n\nGo is a statically typed language...",
  "starterCode": "package main\n\nfunc sum(numbers []int) int {\n\t// TODO: implement\n\treturn 0\n}",
  "testRunnerType": "webcontainer",
  "testSuiteJson": {
    "tests": [
      { "name": "sums a list", "code": "sum([1,2,3]) === 6", "isHidden": false },
      { "name": "empty list is zero", "code": "sum([]) === 0", "isHidden": false },
      { "name": "hidden: negative numbers", "code": "sum([-1,-2,-3]) === -6", "isHidden": true }
    ]
  }
}
```

### Vibe Coding Spec Format (Track 7)

```json
{
  "trackId": "t7",
  "moduleId": "77777777-7777-7777-7777-777777777771",
  "sequenceOrder": 1,
  "title": "Context Window Management",
  "prdTemplate": "# PRD: Context Window Manager\n\n## Problem\n...\n## Acceptance Criteria\n...",
  "systemRules": "You are a senior engineer. Write production-ready code...",
  "targetPrompt": "Build a context window manager that...",
  "evalCriteria": {
    "maxPromptTokens": 2000,
    "requiredKeywords": ["context", "window", "token", "budget"],
    "forbiddenPatterns": ["eval(", "Function(", "setTimeout"],
    "rubricPrompt": "Evaluate the submission against the PRD..."
  },
  "expectedOutputFiles": {
    "context-manager.ts": "// Expected implementation..."
  }
}
```

### Running the Seeder

```bash
# Seed all tracks
bun run seed

# Seed specific track
bun run seed track-01-go-react
```

### Validation

The seeder validates every file against Zod schemas (`src/content/schema/module-schema.ts`):

- `LessonContentSchema` for standard lessons
- `VibeCodingSpecSchema` for Track 7 specs

Invalid files are reported with detailed error paths.

---

## Production Deployment

### 1. Vercel Deployment (Recommended)

Zero2One is built for Vercel with TanStack Start.

#### Automatic Deployment

1. Push to GitHub
2. Import project in Vercel Dashboard
3. Add environment variables from `.env.example`
4. Deploy

#### Manual Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### 2. Required Environment Variables (Production)

In Vercel Dashboard > Settings > Environment Variables, add all from `.env.example` plus:

```env
NODE_ENV=production
APP_URL=https://zero2one.dev  # Your production domain
```

### 3. Database Migration for Production

The schema is already applied to your Supabase project. For future migrations:

```bash
# Create migration file
supabase migration new add_feature_x

# Edit the generated file in supabase/migrations/

# Apply to local (if using Supabase CLI)
supabase db reset

# Apply to production via Supabase Dashboard SQL Editor
```

### 4. Domain & SSL

1. Add custom domain in Vercel Dashboard > Settings > Domains
2. Configure DNS records as instructed
3. SSL is automatic via Vercel

### 5. Monitoring & Observability

Enable in Vercel Dashboard:

- **Analytics** ? Web Analytics
- **Speed Insights** ? Core Web Vitals
- **Logs** ? Runtime Logs (for server functions)
- **Firewall** ? DDoS protection

---

## Troubleshooting

### Common Issues

#### "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"

- Ensure `.env` exists in project root
- Check variable names match exactly (no extra spaces)
- Restart dev server after changes

#### "Lesson not found" / 404 on workspace

- Run `bun run seed` to populate lessons
- Verify module UUIDs in `supabase/schema.sql` match content files
- Check Supabase Dashboard > Table Editor > lessons

#### "Failed to load the Python runtime" (Pyodide)

- Browser must support SharedArrayBuffer
- Requires COOP/COEP headers (configured in `src/server.ts`)
- Test in Chrome/Edge/Firefox (not Safari private mode)

#### "LLM judge unavailable" (Track 7)

- Verify `OPENAI_API_KEY` is set and valid
- Check API quota at https://platform.openai.com/usage
- Fallback: static checks still run without LLM

#### Build fails with "Cannot find module"

```bash
# Clear cache and reinstall
rm -rf node_modules .tanstack .output
bun install
```

#### RLS Policy Errors

If you see "row-level security policy" errors:

- Verify user is authenticated (check Supabase Auth)
- For server functions, use `SUPABASE_SERVICE_ROLE_KEY` (bypasses RLS)
- For client, ensure RLS policies allow the operation

### Debug Commands

```bash
# Check TypeScript types
bunx tsc --noEmit

# Lint
bun run lint

# Format
bun run format

# Build for production
bun run build

# Preview production build
bun run preview
```

---

## Architecture Overview

### Tech Stack

```
+-------------------------------------------------------------+
�                      CLIENT (Browser)                        �
�  +-------------+  +-------------+  +---------------------+  �
�  � TanStack    �  � Monaco      �  � WebContainer /      �  �
�  � Router      �  � Editor      �  � Pyodide WASM        �  �
�  +-------------+  +-------------+  +---------------------+  �
�         �                �                    �             �
�         +----------------+--------------------+             �
�                          ?                                   �
�              +---------------------+                         �
�              � Server Functions    �?-- createServerFn      �
�              � (TanStack Start)    �                         �
�              +---------------------+                         �
+-------------------------+------------------------------------+
                          � HTTPS
                          ?
+-------------------------------------------------------------+
�                      SUPABASE                                �
�  +-------------+  +-------------+  +---------------------+  �
�  � PostgreSQL  �  � Auth        �  � Realtime            �  �
�  � (RLS)       �  � (Optional)  �  � (Optional)          �  �
�  +-------------+  +-------------+  +---------------------+  �
+-------------------------------------------------------------+
```

### Key Directories

```
src/
+-- components/
�   +-- ui/              # Radix UI primitives
�   +-- workspace/       # StandardIde, VibeIde
+-- data/
�   +-- curriculum.ts    # Track/module/lesson definitions
+-- lib/
�   +-- api/             # Server function router
�   +-- placement/       # Adaptive "Test Out" engine
�   +-- progress.ts      # Gamification (XP, streaks)
�   +-- runner/          # Execution harness
�   +-- supabase/        # Database client
�   +-- vibe-eval/       # Track 7 AI evaluation
�   +-- seed/            # Content pipeline
+-- routes/              # File-based routing
+-- server-fns/          # TanStack Server Functions
+-- styles.css           # Tailwind v4 globals
+-- start.ts             # App entry point
```

### Server Functions (Backend API)

Located in `src/server-fns/`:

- `lesson.ts` � Content fetching (lessons, modules, vibe specs)
- `progress.ts` � User progress, achievements, placements
- `execution.ts` � Code execution, vibe eval, placement trials

These run on the server (Vercel Edge/Node) and are called via TanStack Start's `createServerFn` RPC.

---

## Next Steps

1. **Complete Track 1 content** � Add all 50 modules
2. **Implement authentication** � Integrate Clerk or Supabase Auth
3. **Add WebContainer integration** � Replace JS harness with real WebContainer
4. **Build Track 7 evaluator** � Full LLM judge pipeline
5. **Add Upstash Redis** � Rate limiting, caching
6. **Set up CI/CD** � GitHub Actions for test + deploy

---

## Resources

- [TanStack Start Docs](https://tanstack.com/start)
- [Supabase Docs](https://supabase.com/docs)
- [WebContainer API](https://webcontainers.io/api)
- [Pyodide Docs](https://pyodide.org)
- [AGENTS.md](./AGENTS.md) � Project architecture & roadmap
- [DEV_ONBOARDING.md](./docs/DEV_ONBOARDING.md) � Developer guide
- [PRELAUNCH_QA_CHECKLIST.md](./docs/PRELAUNCH_QA_CHECKLIST.md) � QA checklist
