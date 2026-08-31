# Zero2One Deep Reliability Remediation

## Goal

Eliminate reproducible runtime, cross-device, authentication, persistence, execution, routing, and content defects while preserving the dual-phase learning flow, track/course taxonomy, and cross-origin isolation required by browser runtimes.

## Implementation plan

### 1. Restore trustworthy automated checks

- Reconcile the duplicate module schema definitions so the integration suite imports real exported schemas and validates the current content shape.
- Add explicit `test` and `typecheck` scripts, make test failures return a non-zero exit, and separate browser-only SharedArrayBuffer verification from the server-side integration suite.
- Resolve actionable lint warnings in application files and add regression coverage for progress, placement, curriculum lookup, and execution-result parsing.

### 2. Harden authentication and server boundaries

- Split browser and privileged database clients so service credentials can never enter the client import graph; use browser-safe configuration only in the browser client.
- Replace fail-open local-profile authentication with session-authoritative behavior. A stale local profile must never count as a signed-in user when session validation fails.
- Convert server-function files into thin declarations, validate inputs with Zod, require an authenticated server context for user data, and derive `userId` from that context rather than trusting caller input.
- Make XP/progress writes atomic and user-scoped; prevent arbitrary profile reads/writes and repeated reward claims.
- Keep public catalog reads public while protecting all personal progress, placement, bookmark, certification, and achievement operations.

### 3. Repair and reconcile the database schema

- Replace malformed escaped SQL literals, qualify public objects, and add explicit Data API grants for every table before RLS policies.
- Reconcile schema/code drift (`bio`, bookmarks, certifications, lessons vs modules, placement and achievement fields), add required indexes/constraints, and ensure every policy matches its grant.
- Restrict profile visibility so users cannot enumerate other learners’ email addresses.
- Preserve literal seed rows for the initial catalog and ensure migrations are repeatable.

### 4. Fix progress and lesson-flow invariants

- Prevent XP and streak rewards from being granted repeatedly for an already completed lesson.
- Calculate streaks using actual calendar gaps, consume freeze tokens according to the documented rules, and award milestone tokens without exceeding the cap.
- Remove stale-state update races and validate/migrate persisted profile data before use.
- Enforce lesson-first drill access across direct URLs and reloads, while retaining valid navigation after the checkpoint.
- Stop placement mode from marking lessons passed without completing the timed diagnostic flow.

### 5. Repair browser execution adapters

- Correct WebContainer boot and process APIs, mount/import runnable tests correctly, install dependencies with valid command arguments, and parse structured test results instead of terminal glyphs.
- Guard browser-only runtime APIs from SSR and provide clear unsupported-runtime failures.
- Keep Pyodide loading recoverable after a failed boot and isolate stdout/state between runs.
- Ensure the workspace always clears its running state with `try/finally`, handles execution failures, and does not grant rewards after failed or duplicate runs.

### 6. Fix routing, metadata, and visible content defects

- Replace full-page workspace anchors with typed TanStack links and verify all generated lesson/module links resolve to actual IDs.
- Stop missing Vibe specs from silently falling back to an unrelated module.
- Repair corrupted UTF-8 replacement characters/BOMs in user-visible app content and metadata.
- Complete route-specific Open Graph/Twitter metadata for every content route and preserve the root error/404 protections.

### 7. Validate cross-device behavior

- Run typecheck, lint, integration/unit tests, and a targeted security/dependency scan.
- Use browser automation on public, auth, track, course, lesson, drill, Vibe, dashboard, profile, and progress routes at desktop and mobile sizes.
- Verify no console/page errors, hydration mismatches, unexpected 404s, auth fail-open behavior, duplicate rewards, or missing COOP/COEP headers.

## Technical notes

- Keep TanStack Start/TanStack Router and Tailwind v4 conventions.
- Do not weaken TypeScript settings to hide defects.
- Backend work will use the existing managed project connection; no private credential will be stored in source.
- Database fixes should be delivered as migrations rather than destructive ad-hoc changes.
