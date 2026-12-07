# Demo vs Production — What Is Real

This page is the single source of truth for what works, what is demo-only, and what is not built.

## Feature status

| Feature | Demo mode (no account) | Production (Supabase) |
|---|---|---|
| Browse wardrobe, filter, search | ✅ Works | ✅ Implemented · not yet tested against a live project |
| Add / edit / delete / archive pieces | ✅ Works, saved in this browser | ✅ Implemented · not yet tested live |
| Photo upload (compressed, EXIF stripped, thumbnail) | ✅ Works, photos stored in IndexedDB on this device | ✅ Implemented: private bucket, signed URLs · not yet tested live |
| Outfit Studio (drag, resize/rotate, layers, arrange, undo/redo) | ✅ Works | ✅ Same code; saving goes through `save_outfit` |
| Save / edit / duplicate / delete looks | ✅ Works | ✅ Implemented · `save_outfit` and RLS verified in Postgres (PGlite), not yet on Supabase |
| Sign in (magic link) | — | ✅ Implemented · needs Supabase + email configured |
| Export my data | ✅ JSON download | ✅ JSON with 7-day photo links |
| Reset demo | ✅ Works | — |
| Delete account | — | ✅ Implemented · needs `SUPABASE_SERVICE_ROLE_KEY` on the server |
| Background removal, AI tagging, recommendations, stylist, analytics, calendar, social, billing | ❌ Not built (later phases) | ❌ Not built |

## What the demo data is
- 29 pieces and 5 looks defined in `src/lib/demo/seed.ts`. Brands are fictional.
- Pieces are shown as garment illustrations, not photos.
- Stored in `localStorage` under `fitcheck.demo.v1`; uploaded photos in IndexedDB (`fitcheck-demo`).
- Never sent to a server and never merged into a real account.

## How the user knows which mode they're in
- "Demo wardrobe" in oxblood in the navigation on every screen; "Your wardrobe" when signed in.
- The Account page states where data lives in plain language.

## How the app chooses
`DataProvider` (`src/lib/data/store.tsx`): if Supabase is configured **and** a user is signed in →
`SupabaseRepository`; otherwise → `DemoRepository`. Signing in or out switches live.
