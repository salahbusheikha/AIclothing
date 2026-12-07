# User Journeys and Navigation

## 1. Navigation structure

Three primary destinations. Everything else is reached from within them.

| Destination | Route | Purpose |
|---|---|---|
| **Wardrobe** | `/wardrobe` | Everything you own. Home of the app. |
| **Studio** | `/studio` | Compose an outfit. |
| **Lookbook** | `/outfits` | Saved outfits. |

Secondary: `/account` (mode, export, delete, sign out), reached from the wordmark menu.

**Mobile:** a slim bottom bar with three text labels (no icon row), plus a centred "+" for adding an item.
Text labels are deliberate: they read as a magazine's section heads rather than an app toolbar.

**Desktop:** a single top bar: wordmark left, the three sections centred, account and "Add piece" right.
The Studio uses the full width: canvas in the middle, wardrobe drawer as a right-hand column.

```
/                     Landing (editorial intro, "Explore the demo", "Sign in")
/auth/sign-in         Magic-link sign-in
/auth/callback        Supabase code exchange (route handler)
/wardrobe             Grid + category tabs + search
/wardrobe/new         Add a piece
/wardrobe/[itemId]    Piece detail, favourite, archive, delete, "Style this piece"
/wardrobe/[itemId]/edit  Edit a piece
/studio               New outfit (optionally seeded with ?item via "Style this piece")
/studio/[outfitId]    Edit saved outfit
/outfits              Lookbook gallery, occasion filter
/outfits/[outfitId]   Outfit detail, edit, duplicate, delete
/account              Mode, data export, reset demo / delete account
```

## 2. Journeys

### J1 — First visit, explore the demo (no account)
1. Lands on `/`: a full-bleed editorial intro, one line of copy, two actions.
2. Taps **Explore the demo** → `/wardrobe` with 28 seeded pieces. A slim "Demo wardrobe" label sits in the navigation.
3. Browses by category, opens a piece, taps **Style this piece** → Studio with that piece on the canvas.
4. Adds three more pieces from the drawer, taps **Arrange**, adjusts, saves as "Saturday market".
5. Sees it in the Lookbook. Everything persists in the browser until reset.

**Success:** a saved outfit within 3 minutes of landing.

### J2 — Sign up and start a real wardrobe (production)
1. `/auth/sign-in` → enters email → "Check your inbox" state.
2. Magic link → `/auth/callback` → `/wardrobe` empty state: a single editorial prompt to add the first piece, with tips for photographing clothes.
3. **Add piece** → takes or chooses a photo → preview → category chips → optional details collapsed under "More details" → Save.
4. Returns to the wardrobe with the new piece animating in. "Add another" keeps the form open for fast entry.

**Success:** 10 pieces in the first session.

### J3 — Get dressed (daily, mobile)
1. Opens app → Lookbook → filters "Work" → picks an outfit → views full-screen composition.
2. Or: Studio → taps pieces in the drawer → Arrange → done.

### J4 — Curate on desktop
1. Wardrobe on a wide screen, 5 columns, search "linen".
2. Edits several pieces' seasons and tags.
3. Opens Studio; drags pieces from the drawer onto the canvas; resizes with the corner handle; uses keyboard to nudge; saves.

### J5 — Edit an existing outfit
Lookbook → outfit → **Edit in Studio** → `/studio/[id]` → change → **Save** (updates) or **Save as new** (duplicates).

### J6 — Remove a piece that is in outfits
Piece detail → Delete → dialog: "This piece appears in 3 outfits. It will be removed from them." → confirm.
(Alternative offered: **Archive** keeps outfit history intact.)

### J7 — Leave
Account → **Export my data** (JSON of items and outfits, plus image links) → **Delete account** (typed confirmation) → all rows and storage objects deleted.

## 3. Empty, loading and error states

| State | Treatment |
|---|---|
| Empty wardrobe | Editorial prompt with a single action. No illustrations of sad closets. |
| Empty Lookbook | "Your first look starts in the Studio" with link. |
| Empty canvas | Faint guide text: "Tap pieces to add them". |
| Loading | Paper-toned placeholders at the exact image size. No spinners on primary surfaces. |
| Error | Inline sentence with a retry action; optimistic changes roll back with a toast. |
