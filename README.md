# FitCheck

A premium digital wardrobe and outfit studio. Phase 1: **Wardrobe**, **Outfit Studio** and **Lookbook**.

Built with Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, Motion and Supabase.

## Quick start (demo mode, no setup)

```bash
npm install
npm run dev
```

Open http://localhost:3000 and choose **Explore the demo**. A 29-piece wardrobe and five looks load
into your browser. Everything you change is saved in this browser only. Reset it any time from **Account**.

## Turning on accounts (production mode)

1. Create a Supabase project.
2. Run each file in `supabase/migrations/` in order (SQL editor, or `supabase db push`). `0001` creates the tables,
   Row Level Security policies, the `save_outfit` function and the private `wardrobe` storage bucket; `0002` grants
   signed-in users access to the tables (newer projects don't do this automatically).
3. In Auth → URL configuration, add `http://localhost:3000/auth/callback` (and your production URL) as a redirect URL.
4. Copy `.env.example` to `.env.local` and fill in the URL and publishable (anon) key.
   `SUPABASE_SERVICE_ROLE_KEY` is only needed for account deletion and must never be exposed to the browser.
5. Restart `npm run dev`. **Sign in** now appears; signed-in users get their own private wardrobe.

Supabase's built-in email sender is rate-limited and meant for testing; a transactional email provider is
needed before beta (a paid integration — see `docs/06`).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm test` | Unit tests (Vitest): Studio reducer, layout engine, seed integrity |
| `npm run typecheck` | Generate route types and run TypeScript |
| `npm run lint` | ESLint |
| `npm run format` | Prettier (with Tailwind class sorting) |

## Project structure

```
docs/                 Product + technical documentation (start here)
supabase/migrations/  Database schema, RLS, storage policies
src/app/              Routes (thin pages)
src/features/         wardrobe · studio · outfits · account
src/components/       ui (design system) · garment (item visuals) · layout (shell, nav)
src/lib/              domain model · data repositories + store · supabase clients · images · demo seed
src/proxy.ts          Supabase session refresh
```

The UI only talks to a `Repository` (`src/lib/data/repository.ts`). `DemoRepository` stores data in the
browser; `SupabaseRepository` stores it in Supabase. See `docs/03-architecture.md`.

## Documentation

1. [Product requirements](docs/01-product-requirements.md)
2. [MVP and phases](docs/02-mvp-and-phases.md)
3. [Architecture and database schema](docs/03-architecture.md)
4. [User journeys and navigation](docs/04-user-journeys-and-navigation.md)
5. [Image processing and AI integrations research](docs/05-image-and-ai-integrations.md)
6. [Risks, privacy and operating costs](docs/06-risks-privacy-costs.md)
7. [Roadmap](docs/07-roadmap.md)
8. [Design language](docs/08-design-language.md)
9. [Demo vs production — what is real](docs/09-demo-vs-production.md)

## Status

Phase 1 is functionally complete in demo mode and verified end to end in a browser. The Supabase code
path is written and type-checked, and the migration has been tested in Postgres (PGlite), but it has
**not yet been run against a live Supabase project**. No paid services are integrated.
