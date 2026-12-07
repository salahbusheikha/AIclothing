# Technical Risks, Privacy Requirements and Operating Costs

## 1. Technical and product risks

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | **Cataloguing friction** kills activation (users won't photograph 100 items) | High | Critical | Fast-entry form ("Add another"), batch upload and auto-tagging in Phase 2, demo mode to show the payoff first |
| R2 | Poor photo quality makes the Studio look bad | High | High | Photo tips at capture; background removal in Phase 2; neutral "paper" tiles that make imperfect photos look intentional |
| R3 | Drag-and-drop on touch devices conflicts with page scroll | Medium | High | Canvas uses `touch-action: none`; drawer scrolls independently; tap-to-add on mobile instead of drag |
| R4 | Storage/egress costs grow with images | Medium | Medium | Client-side compression (~300 KB), thumbnails for grids, long cache headers on signed URLs |
| R5 | Model licences for on-device background removal (AGPL / non-commercial) | Medium | High (legal) | Licence review before adoption; documented in doc 05 |
| R6 | AI tagging errors erode trust | Medium | Medium | Suggestions shown as editable chips; never silently overwrite user data |
| R7 | Vendor lock-in to Supabase | Low | Medium | Standard Postgres + SQL migrations; repository interface isolates the client |
| R8 | RLS misconfiguration leaks data between users | Low | Critical | RLS on every table, policy tests in CI (Phase 2), no service key in client, private bucket |
| R9 | Large wardrobes (500+) slow the grid | Low | Medium | Thumbnails, `content-visibility`, virtualisation if needed |
| R10 | Demo data mistaken for real persistence | Medium | Medium | Persistent "Demo" label, account page explains that demo data lives only in this browser |
| R11 | Fashion-retailer image import (Phase 4) raises copyright issues | Medium | Medium | Use product images only for the user's private wardrobe; legal review before any sharing feature |

## 2. Privacy requirements

Wardrobe photos can contain faces, bodies, home interiors and location metadata. Treat all images as personal data.

**Principles:** data minimisation, private by default, user control, transparency about processors.

| Requirement | Phase 1 implementation |
|---|---|
| Private storage | Supabase bucket is private; access only via short-lived signed URLs scoped by RLS |
| Strip metadata | Client re-encodes images before upload, removing EXIF (GPS, device) |
| Tenant isolation | RLS on all tables; ownership checks on join table |
| Right to access/portability (GDPR Art. 15/20, CCPA) | "Export my data" on the account page (JSON) |
| Right to erasure (GDPR Art. 17) | "Delete account" removes rows (cascade) and storage objects |
| No tracking in MVP | No third-party analytics or ad pixels. Product analytics (Phase 2) must be privacy-focused, cookieless or consented |
| Children | Terms require 16+ (GDPR) / 13+ (COPPA); no age-targeted features |
| Processors | Document Supabase, Vercel and any future AI provider in a privacy policy; prefer providers that don't train on API data; DPA in place before launch |
| Data residency | Choose Supabase region close to the target market (EU region if EU-first) |
| Security | Magic-link auth (no passwords to leak); HTTPS only; secrets never in client bundle |
| AI processing (Phase 2+) | Explicit notice before images are sent to an AI processor; on-device processing preferred; opt-out available |
| Body/face content | Do not run face recognition; crop/cut-out clothing; never use photos for model training without explicit opt-in |

**Before public launch:** privacy policy, terms of service, cookie notice (if any non-essential cookies),
DPA with processors, a records-of-processing document, and a breach response plan.

## 3. Recurring operating costs (estimates)

Assumptions: average active user stores 120 items × ~350 KB original + 40 KB thumbnail ≈ 47 MB;
views ~150 thumbnails and ~20 full images per week.

| Stage | Users | Supabase | Hosting | AI (Phase 2+) | Email | Domain etc. | **Monthly total** |
|---|---|---|---|---|---|---|---|
| Development / private beta | < 100 | Free tier ($0; 1 GB storage limits ~20 real wardrobes) | Vercel Hobby $0 | $0 | Supabase built-in (rate-limited) | ~$2 | **≈ $0–5** |
| Public beta | ~1,000 | Pro $25 (storage ≈ 47 GB, within quota) | Vercel Pro $20 | Tagging ≈ $5–10 (onboarding) | Transactional email ≈ $0–20 | ~$5 | **≈ $55–80** |
| Early growth | ~10,000 | Pro $25 + storage/egress overage ≈ $50–120 + compute add-on | ≈ $20–50 | Tagging ≈ $20; Premium cut-outs ≈ $50–150 | ≈ $20–35 | ~$10 | **≈ $200–400** |

Notes:
- Supabase Pro is $25/month with egress quotas and $0.09/GB overage ([Supabase egress FAQ](https://supabase.com/docs/guides/platform/manage-your-usage/egress)); storage quotas should be checked on the live [pricing page](https://supabase.com/pricing).
- Background removal on-device costs nothing to run; paid cut-outs only for Premium.
- Not included: payment processing fees (~3% + fixed fee per transaction), legal setup, design tools.
- At 10,000 users with 3–5% Premium conversion at ~$6/month, revenue ≈ $1,800–3,000/month against ≈ $300 infrastructure.

## 4. Things that need your approval before they are added
- Any paid API (background removal, AI tagging, weather, email provider beyond Supabase's built-in).
- Upgrading Supabase or Vercel to paid plans.
- Analytics tooling.
- Payment provider.
