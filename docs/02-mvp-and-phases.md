# MVP Definition and Development Phases

Each phase ships something a user can feel, and each one de-risks the next.

## Phase 1 — Wardrobe, Studio, Lookbook (MVP) · *built in this repo*

**Goal:** prove that people will catalogue clothes and enjoy composing outfits.

| Included | Notes |
|---|---|
| Digital wardrobe (CRUD, filters, search, favourites) | Manual entry, photo upload |
| Outfit Studio (drag, scale, rotate, layer, auto-arrange, undo/redo) | Pointer-events based, works with touch and mouse |
| Saved outfits (gallery, detail, edit, duplicate, delete) | Layout stored as normalised JSON |
| Demo mode with seeded wardrobe | Runs entirely in the browser, no account needed |
| Supabase auth (magic link), database and storage | Activated when env vars are present |
| Account deletion and data export | Required for privacy |

**Explicitly excluded:** any AI, analytics, calendar, social, billing.

**Exit criteria:** 30+ beta users with 15+ items each; qualitative evidence that the Studio
is enjoyable; capture time per item measured.

## Phase 2 — Faster capture and wear tracking

**Goal:** cut the time to add an item from ~60 s to ~15 s, and start collecting the
usage data every later feature depends on.

- Background removal, client-side first (see doc 05), server fallback behind a feature flag.
- Auto-tagging: category, colours, pattern, formality, via a low-cost vision model. User confirms.
- Batch upload (add 10 photos, review a queue).
- "Wore this" logging on items and outfits; wear count; cost-per-wear.
- Simple wardrobe insights page: least worn, most worn, cost-per-wear leaders.
- PWA install and offline read access.

## Phase 3 — Intelligence and habit

**Goal:** daily return visits.

- Outfit calendar (plan ahead, log what was worn).
- Recommendations: "3 outfits for today" from owned items, using rules + embeddings, weather-aware.
- Style DNA: a profile derived from colours, silhouettes, formality and wear patterns, written editorially.
- Freemium launch: item limit, Premium tier, billing (provider chosen with approval).

## Phase 4 — The stylist

**Goal:** a premium experience worth paying for.

- Conversational AI stylist grounded in the user's wardrobe and Style DNA, with tool calls into the outfit builder.
- Shopping compatibility: paste a product link or photo, get a score, pairings with owned items and duplicates warnings.
- Travel packing lists: trip dates, destination weather, capsule generation.
- Gap analysis: "the one item that would unlock the most new outfits".

## Phase 5 — Optional social

Only if research shows demand. Private-by-default sharing links first, then public profiles,
follow, and lookbooks. Requires moderation tooling and an updated privacy review.

## What stays the same across phases

The domain model (`items`, `outfits`, `outfit_items`) and the repository abstraction are
designed so later phases add tables (`wear_logs`, `style_profiles`, `trips`, ...) rather
than reshaping existing ones.
