# FitCheck — Product Requirements Document

Status: Draft v1 · Owner: Founder · Last updated: 2026-12-07

## 1. Summary

FitCheck is a premium digital wardrobe and personal styling product. It helps people
get more out of the clothes they already own: see everything in one place, put outfits
together visually, and later get recommendations, understand their style and make
better purchases.

The product's tone is editorial, not utilitarian. It should feel like opening a fashion
magazine about your own closet, not like filling in an inventory spreadsheet.

## 2. Problem

- People wear a small share of what they own. Items get forgotten because they are out of sight.
- Getting dressed is a daily decision with no tooling beyond the mirror.
- Purchases are made without knowing what they will pair with, which leads to duplicates
  and "orphan" items that go with nothing.
- Existing wardrobe apps either feel like data entry (slow cataloguing, cluttered UI) or
  are thin social feeds with weak utility.

## 3. Target users

| Persona | Description | Primary job |
|---|---|---|
| **The Curator** (primary) | 25–40, cares about clothes, owns 80–250 items, buys deliberately, follows fashion media | "Help me use and appreciate what I own, and buy better." |
| **The Busy Professional** | Wants to look put together with minimal daily effort | "Tell me what to wear, fast." |
| **The Traveller** | Packs often, wants versatile capsules | "Help me pack less and still have outfits." |
| **The Declutterer** | Wants to own less | "Show me what I never wear." |

The MVP is designed for **The Curator**: the user most willing to catalogue a wardrobe and
the most likely to pay for premium styling later.

## 4. Product principles

1. **The clothes are the interface.** Large imagery and the user's own items carry the design. Chrome is minimal.
2. **Calm, not busy.** No gamification noise, no badge spam, no dashboard of widgets.
3. **Earn every input.** Each field we ask for must pay the user back. Optional by default.
4. **Private by default.** The wardrobe is personal. Social is opt-in and later.
5. **Honest intelligence.** AI suggestions are labelled, explainable and easy to dismiss.
6. **Mobile-first, desktop-worthy.** Phone for capture and getting dressed; desktop for curating and styling.

## 5. Scope overview (full vision)

| Area | Description | Phase |
|---|---|---|
| Digital wardrobe | Catalogue items with photo, category, colours, brand, price, seasons, notes | **1 (MVP)** |
| Outfit Studio | Drag-and-drop canvas to compose outfits from wardrobe items | **1 (MVP)** |
| Saved outfits | Lookbook of saved compositions; edit, duplicate, delete | **1 (MVP)** |
| Background removal | Clean cut-outs of uploaded garments | 2 |
| AI clothing recognition | Auto-tag category, colour, pattern, material | 2 |
| Wear logging & analytics | Wear count, cost-per-wear, least-worn items | 2 |
| Outfit calendar | Plan and log outfits by date | 3 |
| Recommendations | Outfit suggestions from owned items, weather-aware | 3 |
| Style DNA | Profile of the user's style derived from wardrobe and behaviour | 3 |
| AI stylist chat | Conversational stylist grounded in the wardrobe | 4 |
| Shopping compatibility | "How well does this new item fit my wardrobe?" | 4 |
| Travel packing | Capsule packing lists for trips | 4 |
| Social | Share outfits, follow, lookbooks | 5 (optional) |
| Subscriptions | Freemium with FitCheck Premium | 3–4 |

See `02-mvp-and-phases.md` for detail.

## 6. MVP functional requirements (Phase 1)

### 6.1 Accounts
- FR-A1 Sign in with email magic link (Supabase Auth). No passwords in MVP.
- FR-A2 Demo mode: the full Phase 1 experience works without an account, using seeded
  demo data stored in the browser. Demo mode is clearly labelled everywhere.
- FR-A3 Sign out; delete account and all data (privacy requirement — see doc 06).

### 6.2 Wardrobe
- FR-W1 Grid view of all items with large imagery; 2 columns on phone, up to 5 on desktop.
- FR-W2 Filter by category (Tops, Bottoms, Dresses, Outerwear, Shoes, Bags, Accessories). Text search across name, brand, colour, tags.
- FR-W3 Add an item: photo (camera or library), name, category, primary colour(s), brand, price, purchase date, seasons, tags, notes. Only photo-or-name and category are required.
- FR-W4 Item detail: large image, all attributes, outfits that include this item.
- FR-W5 Edit and delete items. Deleting an item that appears in outfits warns the user and removes it from those outfits.
- FR-W6 Mark favourites.
- FR-W7 Images are stored privately per user (Supabase Storage, signed URLs).

### 6.3 Outfit Studio
- FR-S1 Canvas with a portrait aspect ratio (4:5) that scales to the viewport.
- FR-S2 Item drawer: browse/filter wardrobe and add items to the canvas (tap on mobile, tap or drag on desktop).
- FR-S3 Move items by dragging (touch and mouse). Resize and rotate the selected item. Bring forward / send backward. Remove.
- FR-S4 Auto-arrange: place items in a sensible editorial layout based on category.
- FR-S5 Undo/redo for layout changes.
- FR-S6 Save outfit with name, optional occasion and season tags. Layout is stored as normalised coordinates so it renders identically at any size.
- FR-S7 Open a saved outfit to edit it.

### 6.4 Saved outfits (Lookbook)
- FR-O1 Gallery of saved outfits rendered from their layouts.
- FR-O2 Outfit detail: composition, item list, tags; edit, duplicate, delete.
- FR-O3 Filter by occasion.

## 7. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | LCP < 2.5 s on mid-range phone over 4G; wardrobe grid smooth at 300 items; images served at the size displayed |
| Accessibility | WCAG 2.2 AA: contrast, focus states, keyboard operation of the Studio (arrow keys move, +/- scale), reduced-motion support |
| Responsiveness | Designed at 375 px first; excellent at 1440 px |
| Security | Row Level Security on every table; private storage bucket; no service-role key in the browser |
| Privacy | Data minimisation, export and deletion, no third-party trackers in MVP (doc 06) |
| Reliability | Optimistic UI with rollback on failure; no data loss on refresh |
| Maintainability | Feature modules, typed domain model, repository abstraction between UI and data source |

## 8. Success metrics

North star: **outfits saved per active user per week.**

| Metric | MVP target (first 100 beta users) |
|---|---|
| Activation: ≥ 15 items added in the first week | 40% of sign-ups |
| First outfit saved within 7 days | 50% of sign-ups |
| Week-4 retention | 25% |
| Median items per active wardrobe | 40+ |
| Qualitative: "I rediscovered something I own" | Majority in interviews |

Cataloguing friction is the biggest threat to activation, which is why Phase 2 is
mostly about making capture faster (background removal, auto-tagging).

## 9. Monetisation (planned, not in MVP)

- **Free:** up to 100 items, unlimited outfits, manual tagging, basic Studio.
- **Premium (~$5–8/month or ~$40–60/year):** unlimited items, background removal and
  auto-tagging at higher volume, recommendations, AI stylist, analytics, travel packing.
- Pricing will be validated with beta users before any billing integration. No payment
  provider is integrated until approved.

## 10. Out of scope for MVP

Everything not in section 6: AI features, analytics, calendar, social, billing,
native apps, affiliate shopping links.

## 11. Open questions

1. Is an editorial "magazine" home screen valuable before recommendations exist, or should the wardrobe be home? (MVP: wardrobe is home.)
2. Which capture method matters most to users: individual photos, flat-lays, or importing product images from retailer URLs?
3. Free tier item limit: 100 or 150?
4. Native app timing: is a PWA enough for the first year?
