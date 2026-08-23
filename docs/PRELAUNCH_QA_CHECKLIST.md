# Zero2One — Pre-Launch QA & Deployment Checklist

Use this checklist before every release candidate and production deploy.

---

## 1. Environment & Secrets

- [ ] `SUPABASE_URL` is set in deployment environment
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is set and rotated
- [ ] `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` is set for Track 7 LLM judge
- [ ] `UPSTASH_REDIS_URL` and `UPSTASH_REDIS_TOKEN` are set
- [ ] `CLOUDFLARE_ACCOUNT_ID` / `R2_*` tokens are set if using R2
- [ ] No secrets are committed to Git (`git secret`, `.env` files ignored)

---

## 2. Database (Supabase / PostgreSQL)

- [ ] Run `supabase db reset` or apply `AGENTS.md` DDL to production
- [ ] Verify `uuid-ossp` extension is enabled
- [ ] Verify enum types exist: `track_type`, `skill_level`, `exercise_type`
- [ ] RLS policies are enabled on `user_progress`, `user_achievements`
- [ ] Seed script runs clean: `npm run seed`
- [ ] Seed counts:
  - [ ] 7 tracks
  - [ ] 50 modules per track
  - [ ] Lessons populated for Track 1 and Track 7
  - [ ] Achievements seeded

---

## 3. Build & Type Safety

- [ ] `npm run build` completes without errors
- [ ] `npm run lint` passes
- [ ] No TypeScript errors (`tsc --noEmit` equivalent)
- [ ] No console warnings in production build
- [ ] `routeTree.gen.ts` is up to date
- [ ] Bundle size is acceptable (< 500 KB initial JS)

---

## 4. Browser Runtime Requirements

- [ ] Cross-Origin Isolation headers are set:
  - [ ] `Cross-Origin-Embedder-Policy: require-corp`
  - [ ] `Cross-Origin-Opener-Policy: same-origin`
- [ ] WebContainers API loads in supported browsers (Chrome/Edge)
- [ ] Pyodide WASM loads without CORS errors
- [ ] SharedArrayBuffer is available (check `typeof SharedArrayBuffer !== "undefined"`)
- [ ] Monaco Editor renders correctly in 3-pane layout

---

## 5. Execution Harness QA

### Standard IDE (WebContainer / Pyodide)

- [ ] JavaScript lesson runs and passes visible tests
- [ ] Hidden tests are evaluated but not displayed
- [ ] Python lesson loads Pyodide and executes assertions
- [ ] Console logs stream to right pane
- [ ] PASS/FAIL badge updates correctly
- [ ] XP and streak update on pass

### Vibe Coding Playground

- [ ] Prompt textarea accepts input
- [ ] Token counter updates live
- [ ] Static AST checks run on submit
- [ ] LLM judge endpoint returns valid JSON
- [ ] Score 0-100 displays correctly
- [ ] Preview iframe renders generated HTML

---

## 6. Gamification & Placement

- [ ] Streak increments on first pass of the day
- [ ] Streak does not double-increment same day
- [ ] Freeze token consumed on 1-day gap
- [ ] Freeze token not consumed on 2+ day gap
- [ ] 10-day streak grants +1 freeze token
- [ ] 7-day streak applies 1.2x multiplier
- [ ] 30-day streak applies 1.5x multiplier
- [ ] Placement "Test Out" clears modules and awards XP
- [ ] Placement mode persists in localStorage

---

## 7. UI / UX

- [ ] 3-pane resizable panels work on desktop
- [ ] Mobile layout degrades gracefully (< 768px)
- [ ] Loading states show for async operations
- [ ] Error boundaries catch runtime errors
- [ ] 404 page renders for unknown routes
- [ ] Navigation breadcrumbs are correct
- [ ] Theme colors match design tokens

---

## 8. Performance

- [ ] First Contentful Paint < 2s on 3G
- [ ] Time to Interactive < 5s
- [ ] Monaco Editor lazy-loads without blocking initial render
- [ ] Pyodide CDN script loads asynchronously
- [ ] No memory leaks in WebContainer sessions
- [ ] Images and assets are optimized

---

## 9. Security

- [ ] XSS prevention in Markdown rendering
- [ ] iframe sandbox attributes set (`allow-scripts` only)
- [ ] No eval of untrusted user input outside sandbox
- [ ] Supabase RLS prevents cross-user data access
- [ ] CSRF protection enabled for server functions
- [ ] Content Security Policy headers configured

---

## 10. Launch Gate

- [ ] All critical bugs resolved
- [ ] All high-priority features complete
- [ ] Staging deploy verified
- [ ] Production deploy approved
- [ ] Rollback plan documented
