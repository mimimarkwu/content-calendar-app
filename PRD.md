# Content Calendar with AI-Powered Workflow — Product Requirements Document

> **Status:** Draft v1.0 · **Owner:** n.kitkongkajornchai · **Last updated:** 2026-06-25
> This document is the source of truth for the build. The static mockups in `/mockups`
> illustrate the intended UI; the React implementation should match the agreed mockups.

---

## 1. Product Overview

A **content planning and production-workflow calendar for creators**. It helps a creator
schedule posts, track the production tasks behind each post, prioritize what to work on next,
and organize everything into projects — all in a single, urgency-sorted view.

The product's core idea is that **content planning** (when something publishes) and
**production workflow** (the work required to get it published) are usually split across
two tools. This app unifies them: every scheduled post carries its production tasks, and the
system continuously derives *how much trouble each post is in* from the user's own input data.

### What "AI-powered" means here
The MVP contains **no LLM / model calls**. The "AI" the UI refers to is a **deterministic,
client-side urgency engine** that ranks content from the user's input (publish date, optional
production date, and linked task status). Genuine AI assistance (captions, workflow suggestions,
content clustering) is explicitly **post-MVP**. Where the UI says "let AI override," it means
"let the automatic urgency engine recompute this."

### Goals
- Give creators one screen that answers "what do I need to work on right now?"
- Remove manual status bookkeeping — production status is **derived**, not typed in.
- Make prioritization **transparent and deterministic** (no black box), with a manual override.
- Be flexible about platforms and views so creators can shape it to their workflow.

### Non-goals (MVP)
- No publishing/scheduling integrations with the actual platforms.
- No media hosting (upload UI is present but disabled).
- No team collaboration, analytics, or notifications.
- No real AI/LLM features.

---

## 2. Personas & Jobs To Be Done

| Persona | Description | Primary job |
|---|---|---|
| **Solo creator** | Runs 1–3 channels, does most production themselves. | "Tell me which post is most at risk so I don't miss a publish date." |
| **Creator + small team** | Delegates film/edit/review; tracks others' progress. | "Show me production status across everything without chasing people." |
| **Multi-platform creator** | Posts to many platforms incl. niche ones. | "Let me track YouTube/IG/TikTok first-class and still log a LinkedIn post." |

**Top JTBD:**
1. When I open the app, I want my content sorted by urgency so I act on the right thing first.
2. When a task's status changes, I want the post's progress badge to update automatically.
3. When I disagree with the computed priority, I want to override it and have it respected.
4. When my view is cluttered, I want to hide fields I don't care about.

---

## 3. Core Features

### 3.1 Content Grid View
- All scheduled posts render as cards in a responsive grid.
- Each card can show: **title, platform (icon), publish date + dynamic countdown, production
  progress badge, urgency rank, project tag, linked tasks, notes preview**.
- Grid is **always sorted by urgency** (Critical → At Risk → Needs Attention → On Track).
- Every field is toggleable via **Customize View** (see 3.8) to declutter.
- **Inline task editing:** click a task chip to cycle its status
  (Not Started → In Progress → Complete → Not Started). The badge reacts immediately.

### 3.2 Production Progress Badges (auto-derived)
Derived from linked task status — never typed in by the user. Evaluated in **priority order**
(first match wins, top to bottom):

| Badge | Condition |
|---|---|
| **Published** | A `Publish`-type task is Complete |
| **Ready to Publish** | All linked tasks are Complete (and not yet Published) |
| **In Review** | A `Review`-type task is In Progress or Complete |
| **In Production** | A `Film`/`Edit`/`Upload`-type task is In Progress or Complete |
| **Not Started** | No tasks, OR all tasks are Not Started |

The system **detects badge/task mismatches** (stored badge ≠ derived badge) and prompts the
user to sync before running urgency analysis (see 3.4).

### 3.3 Urgency Ranking (deterministic, client-side)
Computed from publish date, optional production date, and task status. Evaluated in
**priority order** (first match wins):

| Rank | Condition |
|---|---|
| **🚨 Critical** | Publish date is overdue **OR** publishes within 48h with incomplete tasks **OR** production date has passed and the post is not yet In Production |
| **⚠️ At Risk** | Publishes in 3–5 days **AND** production is incomplete |
| **⏳ Needs Attention** | No linked tasks **OR** all tasks are Not Started |
| **✅ On Track** | All tasks complete **OR** already Published |

**Override precedence:** if a card has a **locked** manual override, the engine returns the
override value and skips the table above (see 3.5).

> **Definitions:** "incomplete tasks" = at least one linked task is not Complete.
> "production incomplete" = derived badge is below *Ready to Publish*. "overdue" = publish
> date is strictly before *now*. Day windows are computed from the start of the current day.

### 3.4 Quick Organize
A one-click, **client-side** (no AI/network) sync-and-prioritize flow, in three steps:
1. **Conflict detection** — find badge/task mismatches; prompt the user to sync each
   (or "Sync all"). Skippable if the user enabled *Skip progress audit*.
2. **Override check** — for cards with locked overrides, ask whether to keep or release each.
   Skippable via *Skip override check* / a saved *default override decision*.
3. **Apply** — recompute progress + urgency for every entry, persist, and re-sort the grid.

### 3.5 Manual Urgency Override
- Any card's urgency can be set manually via a dropdown.
- On selection, a modal asks: **"Should AI be allowed to override it?"**
  - **"Yes, let AI override"** → the value is applied now but the engine may recompute it later.
  - **"Keep my setting"** → the value is **locked**; a **🔒** icon shows on the card and the
    engine will not change it (Quick Organize will still *ask* before releasing it).

### 3.6 Unified Filter Bar
A single dropdown-based filter system (replacing any split task/post filters):
- **Platform** — first-class platforms shown directly + an **Others** group for the rest.
- **Progress** — Not Started / In Production / In Review / Ready to Publish / Published.
- **Project** — all projects + **Ungrouped**.
- **Search** — real-time filter by title.
- **Clear Filters** — appears only when at least one filter is active; resets everything.

### 3.7 Project Organization
- Both content entries and tasks can be assigned to a project (optional).
- **Tasks inherit** their project from the linked content automatically; a standalone task can
  be assigned a project manually (which clears the "inherited" flag).
- Project tags display on cards with **color coding**.
- Projects are created, renamed, recolored, and deleted in **Settings**.

### 3.8 Customize View (data visibility toggle)
A toolbar dropdown toggles visibility of: **Platform, Countdown/Days-Until-Publish, Progress
Badge, Urgency Rank, Project Tag, Linked Tasks, Notes Preview, Publish Date**.
- An **active-indicator dot** appears on the button when any field is hidden.
- Cards reflow cleanly when fields are hidden.
- The same toggles are mirrored in **Settings → Card Display**.

### 3.9 Configurable Platform System
Platforms are **data-driven**, not hardcoded.
- **Default first-class:** YouTube, Instagram, TikTok (own icon + direct filter chip + top of picker).
- **Others bucket:** LinkedIn, X/Twitter, Facebook, Threads, Pinterest, Snapchat, Twitch,
  Bluesky, … shown under an "Others" group with their icons.
- In **Settings → Platforms**, the user can **promote/demote** a platform to/from first-class
  and **reorder priority**. Changes immediately affect the filter bar and the platform picker.
- Each platform has an `iconKey` mapping to an inline SVG brand icon.

### 3.10 Content Input → Drives Scheduling
Per content entry the user provides:
- **Title** (required), **Platform** (required), **Publish date** (required),
  **Production date** (optional — a target "ready/start production by" date), **Project**
  (optional), **Notes** (optional), plus **linked tasks**.
- This input is what the **urgency engine** consumes. The optional production date adds an
  earlier tripwire: if it passes and the post is not yet In Production, the post becomes Critical.

### 3.11 User Authentication *(Phase 2)*
- Login, Signup, Forgot Password, Auth Callback pages.
- Email/password + Google OAuth.
- Session-based via Supabase Auth helpers (cookie storage, PKCE flow).
- Protected routes — unauthenticated users redirected to `/login`.
- User menu (top-right): account name, email, Account Settings link, Sign Out.

### 3.12 Security Hardening *(Phase 3)*
- All API routes session-guarded; middleware covers all protected routes.
- No secrets in `NEXT_PUBLIC_` (only Supabase URL + anon key); service-role key server-side only.
- Console logs scrubbed of user data.
- Open-redirect prevention; input sanitization (no `dangerouslySetInnerHTML`).
- Rate-limit UI (5 failed attempts → 60s lockout).
- RLS enabled on all Supabase tables.

### 3.13 Media Uploads *(disabled for MVP)*
Upload UI is present but visually disabled (50% opacity, `cursor-not-allowed`, "Coming Soon"
tooltip). Wires to Cloudflare R2 in a future sprint.

### 3.14 View Modes (Board · Calendar · Spreadsheet)
A persistent **view switcher** lets the creator look at the same content four ways. The active
view is remembered in preferences. Filters (3.6) apply across all views.
- **Board** — the urgency-sorted card grid (3.1). The "what do I work on now?" view.
- **Calendar** — a month/week calendar. Each entry appears on a day cell with its platform icon,
  title, and urgency color. A **date-mode toggle** switches what the calendar plots:
  - **Publish** (default) — entries sit on their publish date.
  - **Production** — entries sit on their production date (entries without one are listed in a
    "no production date" rail).
  - **Both** — each entry shows twice with a connecting cue (production → publish), so the
    creator sees the lead-time gap at a glance.
  A simple filter strip (platform / project) keeps the calendar readable.
- **Spreadsheet** — a dense, sortable table: Title · Platform · Project · Publish · Production ·
  Progress · Urgency · Sponsor. Columns are sortable; rows support inline status edits. This is
  the "scan everything / bulk overview" view.

### 3.15 Sponsorship Archive
Sponsored content is first-class and **archived** so the creator keeps a durable record of brand
deals (useful for media kits, repeat outreach, and tax/accounting).
- A content entry can be marked **Sponsored** with a **Sponsor brand name** (and optional deal
  notes). A small "$ Sponsor" tag shows on the card/row.
- A dedicated **Sponsorships** view lists every sponsored entry — **including past/published
  ones** (an archive, not just upcoming) — grouped or sortable by brand, with publish date and
  status. Searchable by brand name.
- Filterable by brand; the unified filter bar gains a "Sponsored only" toggle.

---

## 4. Data Model

> `user_id` columns are omitted in the Phase 1 mock (single local user) and added in Phase 3
> alongside Supabase Auth + RLS.

### ContentEntry
```
id, projectId?, title, platformId, publishDate, productionDate?,
progressState, urgencyRank, urgencyOverride?, overrideLockedByUser,
isSponsored, sponsorBrand?, sponsorNotes?,
notes, createdAt
```

### Task
```
id, contentId?, projectId?, projectInherited,
type (Draft | Film | Edit | Review | Upload | Publish),
status (Not Started | In Progress | Complete),
dueDate?, createdAt
```

### Project
```
id, name, color, createdAt
```

### PlatformConfig (stored within UserPreferences)
```
id, name, iconKey, isFirstClass, order
```

### UserPreferences
```
id, visibleFields (JSON: per-field boolean),
platforms (PlatformConfig[]),
defaultView (board | calendar | spreadsheet | sponsorships),
calendarDateMode (publish | production | both),
skipProgressAudit, skipOverrideCheck, defaultOverrideDecision,
createdAt
```

### Enumerations
- **ProgressState:** Not Started · In Production · In Review · Ready to Publish · Published
- **UrgencyRank:** Critical · At Risk · Needs Attention · On Track
- **TaskType:** Draft · Film · Edit · Review · Upload · Publish
- **TaskStatus:** Not Started · In Progress · Complete

---

## 5. User Journey

1. **Sign up / Login** → redirected to the calendar *(Phase 2)*.
2. **Create content entry** → title, platform, publish date, optional production date, optional project.
3. **Create tasks** → assign to the content entry, set type & (optional) due date.
4. **Monitor progress** → card badges auto-update as task status changes.
5. **Quick Organize** → sync badges, resolve locked overrides, see refreshed urgency ranking.
6. **Filter & customize** → scope the view with the filter bar; toggle fields on/off.
7. **Settings** → manage projects, card display, platform priority, and AI/automation behavior.

---

## 6. Non-Functional Requirements

- **Performance:** grid interactions (filter, toggle, status cycle, sort) feel instant for a
  few hundred entries; urgency/badge logic is O(n) over entries × their tasks.
- **Persistence:** Phase 1 survives reloads via localStorage; Phase 3 via Supabase + realtime.
- **Determinism:** identical input + clock ⇒ identical urgency/badge output (unit-testable).
- **Accessibility:** dropdowns/modals keyboard-operable; badges/ranks not color-only (icon + label).
- **Responsiveness:** grid reflows from multi-column (desktop) to single-column (mobile).

---

## 6.5 Design Language

Deliberately **minimal / Swiss** — simple, calm, and content-first. Clarity over decoration.

- **Theme:** a **dark, low-saturation canvas** with **light** text and a single light accent
  (dark text sits on the accent fill). Two palettes are in evaluation — **Viridian** (deep green
  `#344945` base · Shell/Stone/Sky/Honeydew tones · Honeydew accent) and **Espresso** (deep coffee
  brown `#2C2014` base · Toasted Cream text · Winter Sky accent). Final palette TBD by the user
  (current preference: Viridian).
- **Color discipline:** color is **streamlined so urgency is the primary signal**. Only two
  out-of-palette hues exist — **`--alert`** (hot → Critical) and **`--warn`** (warm → At Risk);
  *Needs Attention* is neutral and *On Track* uses the accent. Progress badges are **neutral
  monochrome** (differ by label, not color) and project tags use a **muted** set, so no single
  screen carries many off-palette colors.
- **Icons:** all icons are **monochrome** (inherit the local text color — light on the dark
  base), not brand-colored, for a calm, consistent surface.
- **Typography:** a **single typeface — Helvetica** (`"Helvetica Neue", Helvetica, Arial`) used
  everywhere. **Hierarchy comes from size + weight + spacing, not from mixing fonts:** large bold
  titles (≈40/22/16px at 600–700), regular 14px body, and small 11–12px uppercase labels in a
  muted tone. Tabular numerals for all dates/data.
- **Layout:** generous whitespace, subtle rounded corners (6–8px), thin neutral 1px dividers; a
  thin colored edge on cards/events encodes urgency. No heavy rules or oversized graphics.
- **Backgrounds:** flat dark grey (no grain/gradients) — simplistic.
- **Motion:** one restrained page-load with **staggered reveals** (`animation-delay`) and quiet
  hover states; CSS-only in mockups, Motion (React) in the build.
- **Accessibility:** maintain AA contrast on dark; never rely on color alone (icons + labels too).

**Design tokens (locked):**
- **Type weights:** thin-leaning — display 300, titles/labels 500, body 400; **tight tracking**
  (display ≈ −0.035em, body ≈ −0.01em). Small labels uppercase at ≤ .04em.
- **Spacing:** 4px base unit; use only **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64**.
- **Radius:** **4px** controls (buttons, inputs, chips, tags, badges), **8px** cards, **0px**
  panels. **No pill / rounded-full** shapes anywhere.
- **Borders:** always **1px solid** — never 2px+.
- **Shadow:** a single light shadow only — `--shadow-sm: 0 1px 3px rgba(0,0,0,0.08)`. No
  multi-layer or elevation/depth effects.

---

## 7. Tech Stack

- **Frontend:** Next.js (App Router) + React + TypeScript + Tailwind CSS.
- **State (Phase 1):** Zustand with `persist` middleware → localStorage, behind store actions
  so the backend can swap to Supabase without touching components.
- **Auth (Phase 2):** Supabase Auth + `@supabase/auth-helpers-nextjs` (cookie sessions, PKCE).
- **Database (Phase 3):** Supabase PostgreSQL with RLS; realtime sync.
- **Icons:** inline SVG brand icons (simple-icons style) keyed by `iconKey`.
- **Deployment:** Next.js host (e.g., Vercel).

---

## 8. Scope

### MVP — Phase 1 (core app, this build)
✅ Content grid with urgency ranking ✅ Task linking & inline editing ✅ Auto-derived progress
badges ✅ Quick Organize sync flow ✅ Manual urgency override with lock ✅ Unified filter bar
✅ Project organization ✅ Customize View (field toggles) ✅ Configurable platforms
✅ **View modes** (Board · Calendar w/ publish-production toggle · Spreadsheet) ✅ **Sponsorship
archive** (sponsor brand + sponsored-only filter) ✅ User preferences persistence (local).

### Phase 2 — Auth
Auth UI + protected routes + user menu (Supabase Auth helpers), still on local/mock data.

### Phase 3 — Supabase + Security
Postgres schema + RLS, realtime sync, replace store action bodies with Supabase queries,
security hardening checklist.

### Post-MVP Roadmap
- Media upload (Cloudflare R2)
- Caption & workflow **AI** assistance (Anthropic API)
- Content clustering & identity discovery (Playground tab)
- Advanced analytics & posting patterns
- Team collaboration & sharing
- Custom notification scheduling

---

## 9. Open Questions
1. **Production date semantics** — is it "start production by" or "production complete by"? (Affects the Critical tripwire wording.) Current assumption: a single "ready by" date that, once passed without being In Production, escalates to Critical.
2. **Custom platforms** — should users be able to add a fully custom platform (name + generic icon), or only toggle/reorder the predefined set? Current assumption: toggle/reorder predefined; custom add is post-MVP.
3. **At Risk vs production date** — should a passed production date also influence At Risk windows, or only Critical? Current assumption: only Critical.
4. **Multiple Publish tasks** — if more than one Publish-type task exists, does any one Complete mark Published, or all? Current assumption: any one.
5. **Override + Published** — should locking an override be allowed on already-Published content? Current assumption: allowed but rarely useful.
