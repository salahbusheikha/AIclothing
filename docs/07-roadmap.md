# Development Roadmap

Estimates assume one full-time developer. Weeks are elapsed time, including design and testing.

## Phase 1 — MVP (weeks 1–6)

| Week | Milestone | Status |
|---|---|---|
| 1 | Product docs, design language, schema, project scaffold | ✅ Done |
| 1–2 | Domain model, repository abstraction, demo data, app shell and navigation | ✅ Done |
| 2–3 | Wardrobe: grid, filters, search, add/edit/delete, archive, image compression | ✅ Demo verified · Supabase path written, not yet run against a live project |
| 3–4 | Outfit Studio: canvas, drag, scale/rotate, layers, auto-arrange, undo/redo, save | ✅ Done |
| 4 | Lookbook: gallery, detail, edit, duplicate, delete | ✅ Done |
| 5 | Supabase project setup, run migrations, end-to-end test of production mode | ⏳ Needs a Supabase project (your action) |
| 5 | Unit tests for studio reducer/layout engine (Vitest) | ✅ Done (13 tests) |
| 5 | Migration verified in Postgres (PGlite): RLS isolation, `save_outfit`, cascades | ✅ Done (verified once; not yet in CI) |
| 5 | Playwright end-to-end tests committed to the repo and run in CI | ⏳ Next (ad-hoc E2E run passed during build) |
| 6 | Accessibility pass, performance pass on real devices, privacy policy draft, private beta (10–30 users) | ⏳ |

## Phase 2 — Capture and wear tracking (weeks 7–14)
1. Spike: on-device background removal, licence review, quality on 100 real photos (1 week)
2. Cut-out pipeline + `cutout_path`, Studio prefers cut-outs (1 week)
3. AI tagging route handler with structured output + confirmation UI (1–2 weeks, **approval needed**)
4. Batch upload queue (1 week)
5. `wear_logs`, "Wore this", cost-per-wear, insights page (2 weeks)
6. PWA, offline read cache (1 week)
7. RLS policy tests in CI; error monitoring (1 week)

## Phase 3 — Intelligence and habit (weeks 15–24)
Calendar → pgvector embeddings → recommendation engine v1 → Style DNA → freemium limits and billing (**approval needed**).

## Phase 4 — Stylist (weeks 25–36)
AI stylist chat with wardrobe tools → shopping compatibility → travel packing → gap analysis.

## Phase 5 — Social (only if validated)

## Engineering practices (ongoing)
- Conventional commits, PR review checklist, migrations in version control.
- Every feature: domain logic in pure functions with unit tests; UI behind the repository interface.
- Definition of done: works at 375 px and 1440 px, keyboard accessible, reduced-motion respected, docs updated.
