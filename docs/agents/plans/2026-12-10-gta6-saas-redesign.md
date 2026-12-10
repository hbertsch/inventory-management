---
date: 2026-12-10T09:10:13+00:00
git_commit: 64793a0
branch: new_features
topic: "Redesign the Vue client into a SaaS layout with a left sidebar and a GTA 6 inspired look"
tags: [plan, client, ui, vue, design-tokens]
status: done
---

# GTA 6 SaaS Redesign Implementation Plan

## Overview

The Vue 3 client gets a SaaS layout: a dark sidebar on the left replaces the top navigation, a slim top bar holds the filters, language switcher and page-level controls, and every view uses one set of card, table and badge styles built on shared design tokens.

The look takes GTA 6 as its baseline: a night-blue sidebar with the Vice City sunset gradient (blue → magenta → hot pink → burnt orange), a condensed heavy display font for headings and key numbers, and a light content area so tables stay readable. Pink and orange mark only interactive, active and key elements.

The sidebar can collapse to an icons-only rail via a button, starts collapsed between 768 and 1279 px, and becomes an off-canvas drawer below 768 px. Routes, data flow, i18n keys and component logic stay as they are.

## Current State Analysis

- Shell: `client/src/App.vue:1-55` renders a sticky top bar (`.top-nav`, 70 px) with logo, six `router-link`s (active class set by `$route.path ===` comparisons, `client/src/App.vue:10-27`), `LanguageSwitcher` and `ProfileMenu`, then `FilterBar`, then `<main class="main-content">` with `<router-view>`. `ProfileDetailsModal` and `TasksModal` are mounted at `client/src/App.vue:41-53`.
- Global styles live unscoped in `client/src/App.vue:164-486`: reset, `body` font `Inter` (`client/src/App.vue:172`, the font is never loaded, so the system fallback renders), shared classes `.page-header`, `.stats-grid`, `.stat-card`, `.card`, `.card-header`, `.card-title`, `table`/`th`/`td`, `.badge.*`, `.loading`, `.error`. Views rely on these classes.
- `client/src/components/FilterBar.vue:104-111` is sticky at `top: 70px` (tied to the old top bar height), `z-index: 90`; container max-width 1600 px (`client/src/components/FilterBar.vue:113-120`).
- Routes (`client/src/main.js:11-21`): `/` Dashboard, `/inventory`, `/orders`, `/demand`, `/spending`, `/reports`. Nav order in the top bar: Overview, Inventory, Orders, Finance (`/spending`), Demand Forecast (`/demand`), Reports. Labels come from `t('nav.*')` (`client/src/locales/en.js:3-11`, `client/src/locales/ja.js:3`); "Reports" is a hard-coded string (`client/src/App.vue:26`) and stays so.
- Hard-coded hex colors per file (measured with `grep -c -oE '#[0-9a-fA-F]{3,6}\b'`): Dashboard 59, App 57, TasksModal 43, InventoryDetailModal 42, Spending 41, BacklogDetailModal 33, CostDetailModal 28, Reports 25, Demand 25, ProductDetailModal 24, ProfileMenu 21, ProfileDetailsModal 18, Inventory 15, LanguageSwitcher 12, FilterBar 12, Orders 6.
- z-index today: top bar 100 (`client/src/App.vue:191`), FilterBar 90, ProfileMenu dropdown 1000 (`client/src/components/ProfileMenu.vue:179`), LanguageSwitcher dropdown 1000 (`client/src/components/LanguageSwitcher.vue:144`), TasksModal 1000 (`client/src/components/TasksModal.vue:258`), the detail modals 2000 (`client/src/components/BacklogDetailModal.vue:137`, `client/src/components/CostDetailModal.vue:163`, `client/src/components/ProductDetailModal.vue:144`, `client/src/components/ProfileDetailsModal.vue:110`, `client/src/components/InventoryDetailModal.vue:188`), `client/src/views/Orders.vue:252` 10, `client/src/views/Spending.vue:786` 1.
- Modals by owner: Dashboard uses `ProductDetailModal` and `BacklogDetailModal`; Inventory uses `InventoryDetailModal`; Spending uses `CostDetailModal`; App uses `ProfileDetailsModal` and `TasksModal`.
- `client/src/views/Backlog.vue` is not routed in `main.js` (dead code). It stays untouched.
- Project rules (`CLAUDE.md`): any significant `.vue` change goes through the `vue-expert` subagent; browser checks use Playwright MCP against `http://localhost:3000`; no emojis in UI. The project skill `.claude/skills/modern-ui/` (with `references/layout.md`) holds the sidebar shell template this plan builds on.
- The repository is public: no Rockstar logo, artwork or trademarked font goes into it, only colors and freely licensed fonts.

## Desired End State

- At 1440 px every route shows a dark sidebar (248 px) on the left with brand, six nav items with inline SVG icons, a collapse button and the profile menu in the footer. The active item has the sunset accent on every route.
- A sticky top bar (60 px) in the content column holds the four filters, the reset button and the language switcher.
- All views use one card style, one table style and one badge style; KPI progress bars and the sidebar accent use the sunset gradient.
- Headings and KPI numbers use Archivo in a condensed width, body text uses Archivo at normal width, shipped via `@fontsource-variable/archivo`.
- Every color, spacing, radius, shadow and z-index in the touched files comes from `client/src/styles/tokens.css`.
- The collapse button toggles an icons-only rail (72 px) with labels as tooltips; 768-1279 px starts collapsed; below 768 px the sidebar is an off-canvas drawer opened by a menu button.
- Visible text on every route is the same set of strings as before the redesign.

## Out of Scope

- Data, API, routes, i18n keys and texts (including the hard-coded "Reports" label).
- `client/src/views/Backlog.vue` (unrouted).
- Dark mode for the content area or a theme switcher.
- Persisting the collapsed state across reloads.
- New UI libraries, CSS frameworks or icon packages; the only new package is the font.
- Rockstar logos, images or the Pricedown font.
- Pushing, opening a PR or merging.

## UI Mockups

Before (1440 px):

```
┌──────────────────────────────────────────────────────────────────────┐
│ Catalyst Components | Inventory Mgmt   Overview Inventory ... EN▾ JD▾│
├──────────────────────────────────────────────────────────────────────┤
│ Time Period▾  Location▾  Category▾  Order Status▾                 ⟲ │
├──────────────────────────────────────────────────────────────────────┤
│ Overview                                                             │
│ [KPI][KPI][KPI][KPI][KPI]                                            │
│ [Order Health            ][Inventory Value by Category  ]            │
└──────────────────────────────────────────────────────────────────────┘
```

After, expanded (≥1280 px):

```
┌──────────────┬────────────────────────────────────────────────────┐
│▓ Catalyst    │ Time▾  Location▾  Category▾  Status▾   ⟲      EN▾ │ ← top bar
│▓ Components  ├────────────────────────────────────────────────────┤
│░ sunset glow░│  OVERVIEW                                          │
│              │  ┌────────┐┌────────┐┌────────┐┌────────┐┌───────┐ │
│▌▣ Overview   │  │TURNOVER││FULFILL.││FILL    ││REVENUE ││AVG    │ │
│ ◫ Inventory  │  │ 4.2    ││ 187    ││ 96.8%  ││$31.1M  ││ 2.8   │ │
│ ◰ Orders     │  │▬▬▬▬▬░  ││▬▬▬▬░   ││▬▬▬▬▬▬▬ ││▬▬▬▬▬▬▬ ││▬▬▬▬░  │ │
│ $ Finance    │  └────────┘└────────┘└────────┘└────────┘└───────┘ │
│ ↗ Demand     │  ┌───────────────────────┐┌───────────────────────┐ │
│ ▤ Reports    │  │ Order Health          ││ Inventory by Category │ │
│              │  └───────────────────────┘└───────────────────────┘ │
│ «            │                                                    │
│ (JD) John Doe│                                                    │
└──────────────┴────────────────────────────────────────────────────┘
  night blue        light content
```

Collapsed rail (768-1279 px default, or after clicking the collapse button):

```
┌────┬─────────────────────────────────────────┐
│ CC │ Time▾ Location▾ Category▾ Status▾ ⟲ EN▾ │
│▌▣  │  OVERVIEW                               │
│ ◫  │  [KPI][KPI][KPI]                        │
│ ◰  │  [KPI][KPI]                             │
│ $  │                                         │
│ »  │                                         │
│(JD)│                                         │
└────┴─────────────────────────────────────────┘
```

Phone (<768 px): the sidebar is hidden; a ☰ button in the top bar slides it in over a dark backdrop.

## Architecture and Code Reuse

**Rules for every phase**

- `.vue` edits go through the `vue-expert` subagent (project `CLAUDE.md`), briefed with this plan file, the phase number and `.claude/skills/modern-ui/SKILL.md`.
- Follow `.claude/skills/modern-ui/SKILL.md` steps 4-6 and the templates in `.claude/skills/modern-ui/references/layout.md`, with the tokens and palette below instead of the skill's blue/slate defaults and Inter font. The user explicitly chose a new accent and font, which overrides the skill's "keep the accent and font" rule.
- Keep the existing styling approach: scoped CSS per component, shared classes unscoped in `App.vue`. Keep the Options-style `setup()` component shape the files already use.
- No emojis in UI. Icons are inline stroke SVG with `currentColor` (paths in `layout.md` "Icon paths").

**Design tokens** (defined once in `client/src/styles/tokens.css`, `:root`)

- Spacing `--space-1..12`, radius `--radius-sm/md/lg`, shadows, type sizes, layout sizes and z-index layers exactly as in `layout.md` "Design tokens", plus:
  - `--sidebar-width: 248px`, `--sidebar-width-collapsed: 72px`, `--topbar-height: 60px`, `--content-max-width: 1440px`.
  - z-index: `--z-topbar: 100`, `--z-backdrop: 190`, `--z-sidebar: 200`, `--z-dropdown: 300`, `--z-modal: 1000`, `--z-modal-nested: 2000` (the detail modals keep sitting above `TasksModal`).
- Palette (start values; Phase 1 calibrates them, see the contrast command):

  | Token | Start value | Use | Measured contrast |
  |---|---|---|---|
  | `--color-night` | `#0B0B1F` | sidebar background | white on it 19.41 |
  | `--color-night-raised` | `#17133A` | sidebar hover / active background | |
  | `--color-sidebar-text` | `#A9A6C9` | inactive nav text | on night 8.30 |
  | `--color-sunset-blue` | `#3D5AFE` | gradient stop 1 | |
  | `--color-sunset-magenta` | `#C13BD6` | gradient stop 2 | |
  | `--color-sunset-pink` | `#FF3C78` | gradient stop 3, accent on dark | on night 5.70, on white 3.40 (not for text on white) |
  | `--color-sunset-orange` | `#FF6B35` | gradient stop 4 | on white 2.84 (decoration only) |
  | `--gradient-sunset` | `linear-gradient(135deg, blue, magenta, pink, orange)` | KPI bars, sidebar brand glow, active-item bar | |
  | `--color-accent` | `#D61F5E` | links, focus rings, active text on light, primary buttons | on white 4.98; white on it 4.98 |
  | `--color-accent-hover` | `#C2185B` | hover of the above | on white 5.87 |
  | `--color-accent-soft` | calibrate (light pink tint) | active/selected backgrounds on light | target: `--color-accent` on it ≥ 4.5 |
  | `--color-bg` / `--color-surface` / `--color-border` / text tokens | as in `layout.md` | content area | |
  | `--color-success` / `--color-warning` / `--color-danger` / `--color-info` | as in `layout.md` | badges, KPI states, chart segments (order status keeps green/blue/orange/red meaning) | |

  Hex values sourced from public descriptions of the GTA VI logo (hot pink `#FF3C78`, coral orange `#FF6B35`, blue → magenta → pink → orange gradient); they are unofficial, so the taste gate decides.
- Fonts: `@fontsource-variable/archivo` (v5.3.1, ships `wdth.css` with the width axis, checked with `npm pack`). `--font-sans: 'Archivo Variable', system-ui, sans-serif`; `--font-display` the same family used with `font-stretch: 75%` and weight 800 for page titles, card titles and KPI values. Numbers use `font-variant-numeric: tabular-nums`.

**Contrast rule**: every text color on its background reaches 4.5:1 (3:1 for text ≥ 24 px or bold ≥ 18.66 px), measured with the contrast command below.

**File tree**

- `client/package.json` — add `@fontsource-variable/archivo`
- `client/src/main.js` — import the font CSS and `styles/tokens.css`
- `client/src/styles/tokens.css` — new: all design tokens
- `client/src/App.vue` — sidebar shell, top bar, collapse and drawer state, shared classes on tokens
  - `navItems` — computed list of path, label, icon path
  - `isSidebarCollapsed`, `isDrawerOpen` — shell state
- `client/src/components/FilterBar.vue` — lives in the top bar, no own sticky offset
- `client/src/views/Dashboard.vue`, `Inventory.vue`, `Orders.vue`, `Spending.vue`, `Demand.vue`, `Reports.vue` — tokens, card rhythm
- `client/src/components/*Modal.vue`, `ProfileMenu.vue`, `LanguageSwitcher.vue` — tokens, z-index layers
- `CLAUDE.md` — Design System section; `docs/dashboard-screenshot.png` — new screenshot

## Preflight

- [x] Allowed side effects: local commits on `new_features`, one per phase; `npm install` of `@fontsource-variable/archivo` from the public registry. No push, no PR.
- [x] Budget: none (no paid calls).
- [x] Commit rule: stage only the files the phase changed, by explicit path (`git add <paths>`), never `git add -A` or `git add .`. The user's open changes stay unstaged and uncommitted: `CLAUDE.md`, `README.md`, `start.sh`, `stop.sh`, `package-lock.json`, `server/package-lock.json`, `docs/architecture.html`, `.claude/skills/modern-ui/`. `client/package-lock.json` is gitignored. Commit messages carry no AI co-author line and no session line.
- [x] Branch is `new_features`: `git branch --show-current` prints `new_features`.
- [x] Servers answer: `curl -s -o /dev/null -w '%{http_code}' http://localhost:3000` and `curl -s -o /dev/null -w '%{http_code}' http://localhost:8001/api/inventory` both print `200`; if not, run `./start.sh` and retry after 10 s.
- [x] Baseline captured: for each route in the route list (see Commands) run the capture command with folder `before`; result is six `.png` and six `.txt` files in `/tmp/ui-redesign/before/`, each `.txt` non-empty.
- [x] Contrast script written to `/tmp/contrast.mjs` (see Commands) and `node /tmp/contrast.mjs D61F5E/FFFFFF` prints `D61F5E on FFFFFF: 4.98`.

## Commands

- Build: `cd client && npm run build` (~1 s)
- Start both servers in the background: `./start.sh`; stop: `./stop.sh`
- Routes and names: `overview=/`, `inventory=/inventory`, `orders=/orders`, `finance=/spending`, `demand=/demand`, `reports=/reports`
- Capture one route (browser check; project rule prefers Playwright MCP `mcp__playwright__*` at the same width; this agent-browser form is the tested fallback, ~6 s per route):

  ```bash
  mkdir -p /tmp/ui-redesign/<folder>
  agent-browser open "http://localhost:3000<path>"
  agent-browser set viewport <width> 900
  agent-browser reload
  agent-browser wait 2000
  agent-browser screenshot /tmp/ui-redesign/<folder>/<name>-<width>.png
  agent-browser get text body > /tmp/ui-redesign/<folder>/<name>.txt
  agent-browser close
  ```

  Default `<width>` is 1440. The baseline uses `<folder>=before`. The `reload` after `set viewport` matters from Phase 5 on, because the sidebar picks its start state from the window width at page load. Other commands used in checks: `agent-browser click <css selector>`, `agent-browser eval "<js>"`, `agent-browser get url`.
- Text parity check (oracle: the baseline text of the same route):

  ```bash
  diff <(sort -u /tmp/ui-redesign/before/<name>.txt) <(sort -u /tmp/ui-redesign/<folder>/<name>.txt)
  ```

  Pass: no output. Lines are compared as a set because the filters move in the reading order.
- Token check for a list of files (oracle: the token rule above):

  ```bash
  grep -nE '#[0-9a-fA-F]{3,8}\b|rgba?\(' <files>
  ```

  Pass: no output. Colors in SVG move from presentation attributes into classes or `:style` with `var(--…)`.
- Contrast script (`/tmp/contrast.mjs`, WCAG 2 relative luminance):

  ```js
  const lum = h => { const c = h.match(/\w\w/g).map(x => parseInt(x,16)/255).map(v => v<=0.03928? v/12.92 : ((v+0.055)/1.055)**2.4); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2] }
  const ratio = (a,b) => { const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m); return ((x+0.05)/(y+0.05)).toFixed(2) }
  for (const pair of process.argv.slice(2)) { const [fg,bg]=pair.split('/'); console.log(`${fg} on ${bg}: ${ratio(fg,bg)}`) }
  ```

  Usage: `node /tmp/contrast.mjs D61F5E/FFFFFF FFFFFF/0B0B1F`.
- Overlay-above-sidebar check (oracle: what the user sees at a point inside the sidebar while a modal is open):

  ```bash
  agent-browser eval "!!document.elementFromPoint(100, 400).closest('.modal-overlay')"
  ```

  Pass: prints `true`. All modals use `.modal-overlay` and are teleported to `body`.
- Never click a transaction row on `/spending`: it calls `alert()` (`client/src/views/Spending.vue:452`), and the native dialog blocks the browser tool.
- Profile menu entries fire on `mousedown`: click `.profile-button`, then `agent-browser click ".dropdown-item:nth-of-type(1)"` for profile details or `:nth-of-type(2)` for tasks (`client/src/components/ProfileMenu.vue:38-50`).

## Phase 1 — Sidebar shell with the GTA 6 palette on every page

The app opens with the dark sidebar and the top bar on every route; shared cards, tables and badges use the tokens, fonts and sunset accents.

Pattern: `.claude/skills/modern-ui/references/layout.md` (shell template and shell CSS)

**Tasks**:

- [x] Add the font: `cd client && npm install @fontsource-variable/archivo@^5.3.1` (adds it to `client/package.json`), then import `@fontsource-variable/archivo/wdth.css` and `./styles/tokens.css` in `client/src/main.js:1-3` (before `App.vue`).
- [x] Create `client/src/styles/tokens.css` with every token from "Design tokens" above, then calibrate it: run the contrast script for every text/background pair (sidebar text on night, accent on white, white on accent, accent on accent-soft, muted text on bg and surface, badge text on badge background) and adjust values until each passes the contrast rule. Paste the final script output under Implementation Notes → Decisions.
- [x] Rebuild the template of `client/src/App.vue:1-55` as the sidebar shell from `layout.md`: brand (`t('nav.companyName')`, `t('nav.subtitle')`) over a subtle sunset glow, `navItems` loop in the old order and with the old labels (`t('nav.overview')`, `t('nav.inventory')`, `t('nav.orders')`, `t('nav.finance')`, `t('nav.demandForecast')`, `'Reports'`) and the `layout.md` icon paths (the "Forecast / trends" icon for Demand Forecast), `ProfileMenu` in the sidebar footer, `FilterBar` and `LanguageSwitcher` in the top bar. Keep both modals and all script logic from `client/src/App.vue:57-162`; add `navItems` as a `computed`. Leave out the template's `.menu-button`, `.sidebar-backdrop`, `isDrawerOpen` and the `@media` drawer block; Phase 5 adds them. Active state via `router-link` active classes with `exact` matching for `/`, shown as `--color-night-raised` background, white text and a 3 px `--gradient-sunset` bar on the left.
- [x] Replace the shell and shared-class CSS in `client/src/App.vue:164-486`: remove `.top-nav`, `.nav-container`, `.nav-tabs`, `.logo`, `.subtitle`; add the shell CSS from `layout.md` with the night palette; move `.page-header`, `.stats-grid`, `.stat-card`, `.card*`, table, `.badge.*`, `.loading`, `.error` to tokens with the rhythm from the skill step 5 (card padding and grid gap `--space-6`, table cells `--space-3`/`--space-4`). Page titles and KPI values use the display font; KPI cards use one surface style.
- [x] `client/src/components/FilterBar.vue:104-120`: drop the sticky offset, own background, border and max-width so it sits inline in the top bar; controls 36 px high, colors and focus ring from tokens.
- [x] `client/src/components/ProfileMenu.vue` styles (`:118` onwards): tokens, light name text on the night footer, dropdown opens upward from the footer (`bottom: calc(100% + var(--space-2)); left: 0`, today `client/src/components/ProfileMenu.vue:170-179` opens downward) with `z-index: var(--z-dropdown)`.

**Automated Verification**:

- [x] Build passes: `cd client && npm run build` (~1 s)
- [x] Token check passes for `client/src/App.vue client/src/components/FilterBar.vue client/src/components/ProfileMenu.vue` (no output); contrast output under Decisions shows every pair at or above the contrast rule.
- [x] Black-box: capture all six routes into `/tmp/ui-redesign/phase1/` at 1440 px; each screenshot shows the sidebar with six items and the top bar; text parity check passes for all six; oracle: the `before` text files (exact string set) (~40 s).
- [x] Black-box: on `/`, `agent-browser click` each nav item in turn and run `agent-browser get url`; each URL matches the route list and the clicked item carries the active class (`agent-browser eval "document.querySelector('.nav-item.is-active').textContent"` prints the clicked label); oracle: the route list in Commands.
- [x] Black-box: click `.profile-button` in the sidebar footer, capture `/tmp/ui-redesign/phase1/profile-menu-1440.png`; `agent-browser eval "document.querySelector('.profile-menu .dropdown-menu').getBoundingClientRect().bottom <= window.innerHeight"` prints `true` (the dropdown is fully on screen). Oracle: the viewport height.
- [x] Commit: `git add client/package.json client/src/main.js client/src/styles/tokens.css client/src/App.vue client/src/components/FilterBar.vue client/src/components/ProfileMenu.vue && git commit -m "Move navigation into a GTA 6 styled sidebar"`

---

## Phase 2 — Overview page in the new look, then the taste gate

The Overview page with its charts and two detail modals is fully in the new look, and the user approves the direction before the other pages follow.

Pattern: shared classes in `client/src/App.vue` after Phase 1

**Tasks**:

- [x] `client/src/views/Dashboard.vue` styles (`:729` onwards): all colors, spacing, radii and shadows from tokens; KPI progress bars filled with `--gradient-sunset`.
- [x] `client/src/views/Dashboard.vue` template and script colors: donut `stroke` attributes and legend dots (`client/src/views/Dashboard.vue:88-111`) move to classes using `--color-success/info/warning/danger` (order-status meaning stays); the delay color at `client/src/views/Dashboard.vue:202` uses the danger/warning tokens; the category bar color `singleColor` at `client/src/views/Dashboard.vue:412` becomes an accent tone via `var(--…)`.
- [x] `client/src/components/ProductDetailModal.vue` and `BacklogDetailModal.vue`: tokens; overlay `z-index: var(--z-modal-nested)`.

**Automated Verification**:

- [x] Build passes: `cd client && npm run build` (~1 s)
- [x] Token check passes for `client/src/views/Dashboard.vue client/src/components/ProductDetailModal.vue client/src/components/BacklogDetailModal.vue` (no output).
- [x] Black-box: capture `overview` into `/tmp/ui-redesign/phase2/` at 1440 px; text parity check passes; oracle: `before/overview.txt`.
- [x] Black-box: on `/`, `agent-browser click "tr.clickable-row"` (Top Products table, `client/src/views/Dashboard.vue:253-256`) opens `ProductDetailModal`; capture `/tmp/ui-redesign/phase2/overview-modal-1440.png`; the overlay-above-sidebar check prints `true`; oracle: `elementFromPoint` inside the sidebar (see Commands). Close it, then if the shortages table has rows click its first `td` (`client/src/views/Dashboard.vue:191`) to open `BacklogDetailModal` and run the same check.

**Manual Verification (blocking - gates Phase 3)**:

- [x] Taste gate: the user opens `/tmp/ui-redesign/phase2/overview-1440.png`, `/tmp/ui-redesign/phase2/overview-modal-1440.png` and `/tmp/ui-redesign/phase1/profile-menu-1440.png` next to `/tmp/ui-redesign/before/overview-1440.png` and approves the palette, the sunset accents and the Archivo display font, or names changes. The other pages still show partly old styles until Phases 3-4 (`client/src/views/Inventory.vue:228-250` and `client/src/views/Reports.vue:324-416` override the shared classes). Changes are applied (tokens, shell or Overview) and re-captured before Phase 3 starts. Commit after approval: `git add client/src/styles/tokens.css client/src/App.vue client/src/views/Dashboard.vue client/src/components/ProductDetailModal.vue client/src/components/BacklogDetailModal.vue client/src/components/ProfileMenu.vue && git commit -m "Restyle the overview in the GTA 6 look"`

---

## Phase 3 — Inventory and Orders in the new look

The Inventory and Orders pages and the inventory detail modal use the tokens and the card rhythm.

Pattern: `client/src/views/Dashboard.vue` styles after Phase 2

**Tasks**:

- [x] `client/src/views/Inventory.vue` styles (`:227` onwards): tokens, card and table rhythm, search and controls 36 px high.
- [x] `client/src/views/Orders.vue` styles (`:174` onwards): tokens; the `z-index: 10` at `client/src/views/Orders.vue:252` stays below `--z-topbar`.
- [x] `client/src/components/InventoryDetailModal.vue` (`:177` onwards): tokens; overlay `z-index: var(--z-modal-nested)`.
- [x] Commit: `git add client/src/views/Inventory.vue client/src/views/Orders.vue client/src/components/InventoryDetailModal.vue && git commit -m "Restyle inventory and orders with the design tokens"`

**Automated Verification**:

- [x] Build passes: `cd client && npm run build` (~1 s)
- [x] Token check passes for the three files above.
- [x] Black-box: capture `inventory` and `orders` into `/tmp/ui-redesign/phase3/` at 1440 px; text parity check passes for both; oracle: `before` text files.
- [x] Black-box: on `/inventory`, `agent-browser click "tr.clickable-row"` (`client/src/views/Inventory.vue:52-56`) opens `InventoryDetailModal`; capture `inventory-modal-1440.png`; the overlay-above-sidebar check prints `true`; oracle: `elementFromPoint` inside the sidebar (see Commands).

---

## Phase 4 — Finance, Demand Forecast and Reports in the new look

The remaining three pages and the cost detail modal use the tokens and the card rhythm.

Pattern: `client/src/views/Dashboard.vue` styles after Phase 2

**Tasks**:

- [x] `client/src/views/Spending.vue` styles (`:494` onwards) and its charts: tokens; chart series use the sunset stops and status tokens.
- [x] `client/src/views/Demand.vue` styles (`:226` onwards) and the trend colors returned in the script (`client/src/views/Demand.vue:184-189`, as `var(--color-info|success|danger)`): tokens; increasing/decreasing/stable keep their meaning.
- [x] `client/src/views/Reports.vue` styles (`:319` onwards): tokens.
- [x] `client/src/components/CostDetailModal.vue` (`:152` onwards): tokens; overlay `z-index: var(--z-modal-nested)`.
- [x] Commit: `git add client/src/views/Spending.vue client/src/views/Demand.vue client/src/views/Reports.vue client/src/components/CostDetailModal.vue && git commit -m "Restyle finance, demand and reports with the design tokens"`

**Automated Verification**:

- [x] Build passes: `cd client && npm run build` (~1 s)
- [x] Token check passes for the four files above.
- [x] Black-box: capture `finance`, `demand`, `reports` into `/tmp/ui-redesign/phase4/` at 1440 px; text parity check passes for all three; oracle: `before` text files.
- [x] Black-box: on `/spending`, `agent-browser click ".stacked-bar"` (`client/src/views/Spending.vue:92`) opens `CostDetailModal`; capture `finance-modal-1440.png`; the overlay-above-sidebar check prints `true`; oracle: `elementFromPoint` inside the sidebar (see Commands). Do not click transaction rows (see Commands).

---

## Phase 5 — Collapsible sidebar with icons-only mode and phone drawer

Users can collapse the sidebar to an icon rail; it starts collapsed on mid-size screens and becomes a drawer on phones.

Pattern: `.claude/skills/modern-ui/references/layout.md` (drawer CSS, `isDrawerOpen` watcher)

**Tasks**:

- [x] `client/src/App.vue` script: add `isSidebarCollapsed` (start value `window.innerWidth >= 768 && window.innerWidth < 1280`) and `isDrawerOpen` (start `false`); a `watch` on `route.path` closes the drawer.
- [x] `client/src/App.vue` template: a collapse button in the sidebar footer above the profile menu (chevron icon only, no visible text, `aria-label="Collapse sidebar"` / `"Expand sidebar"`, `aria-expanded`), a menu button in the top bar (`aria-label="Open navigation"`), the backdrop element, `title="<label>"` on each nav item for the rail tooltip.
- [x] `client/src/App.vue` styles: `.is-collapsed` sets the sidebar to `--sidebar-width-collapsed`, hides labels, brand subtitle and profile name with `display: none`, centers icons, shows only the brand initials and the avatar; `.main-column` margin follows the width with a 200 ms transition. Below 768 px: drawer from `layout.md` (sidebar off-canvas at full width 248 px, backdrop at `--z-backdrop`), collapse button hidden, menu button shown.
- [x] `client/src/components/ProfileMenu.vue`: when the sidebar is collapsed only the avatar shows and the dropdown opens to the right of the rail instead of being clipped (add a `compact` Boolean prop, passed from `App.vue`). The rest of its styling is done in Phase 1.
- [x] Commit: `git add client/src/App.vue client/src/components/ProfileMenu.vue && git commit -m "Add icons-only sidebar mode and a phone drawer"`

**Automated Verification**:

- [x] Build passes: `cd client && npm run build` (~1 s)
- [x] Token check passes for `client/src/App.vue client/src/components/ProfileMenu.vue`.
- [x] Black-box at 1440 px: on `/`, `agent-browser eval "document.querySelector('.sidebar').offsetWidth"` prints `248`; click the collapse button; it prints `72`; capture `/tmp/ui-redesign/phase5/overview-collapsed-1440.png`; click again, `248`. Oracle: the width tokens (`--sidebar-width`, `--sidebar-width-collapsed`), tolerance 0 px.
- [x] Black-box at 1024 px: fresh `open` of `/` with `set viewport 1024 900` before load, then reload; sidebar width `72`; every nav item still navigates (click Orders, `get url` ends with `/orders`). Capture `overview-1024.png`. Oracle: the 768-1279 px rule.
- [x] Black-box at 390 px: after load the sidebar is off-screen (`.sidebar` `getBoundingClientRect().right` ≤ 0); click the menu button, `right` = 248 and capture `overview-drawer-390.png`; click Inventory, URL ends with `/inventory` and the drawer is closed again (`right` ≤ 0). Oracle: the drawer rule and the route list.
- [x] Black-box at 1024 px with the rail collapsed: click `.profile-button`, capture `profile-menu-collapsed-1024.png`; the dropdown's `getBoundingClientRect().left` ≥ 72 and `right` ≤ `window.innerWidth`. Oracle: rail width and viewport.
- [x] Black-box at 1440 px: text parity check for all six routes still passes with the sidebar expanded (~40 s); oracle: `before` text files.

---

## Phase 6 — Language switcher, profile and tasks modals, docs

The remaining overlays match the new look, and the project docs describe the new design.

Pattern: `client/src/components/ProductDetailModal.vue` after Phase 2

**Tasks**:

- [x] `client/src/components/LanguageSwitcher.vue` styles (`:91` onwards): tokens; dropdown `z-index: var(--z-dropdown)`.
- [x] `client/src/components/ProfileDetailsModal.vue` (`:99` onwards): tokens; overlay `z-index: var(--z-modal-nested)`.
- [x] `client/src/components/TasksModal.vue` (`:247` onwards): tokens; overlay `z-index: var(--z-modal)`.
- [x] Replace `docs/dashboard-screenshot.png` with a fresh 1440 px capture of `/` (same file name, the README link stays valid).
- [x] Update `CLAUDE.md` "File Locations" (`Styles:` line, add `client/src/styles/tokens.css`) and "Design System" (sidebar shell, GTA 6 palette tokens, Archivo font, collapse and drawer breakpoints). `CLAUDE.md` has open user changes: edit it but do not stage or commit it; mention this in the phase report.
- [x] Commit: `git add client/src/components/LanguageSwitcher.vue client/src/components/ProfileDetailsModal.vue client/src/components/TasksModal.vue docs/dashboard-screenshot.png && git commit -m "Restyle language and task overlays and refresh the screenshot"`

**Automated Verification**:

- [x] Build passes: `cd client && npm run build` (~1 s)
- [x] Token check passes for the three component files above.
- [x] Black-box at 1440 px: open the language switcher, choose Japanese, capture `/tmp/ui-redesign/phase6/overview-ja-1440.png`; the sidebar labels read 概要, 在庫, 注文; switch back to English. Oracle: `client/src/locales/ja.js:3-6`.
- [x] Black-box at 1440 px: click `.profile-button`, then the tasks entry (see Commands), capture `tasks-modal-1440.png`; close it, then the profile details entry, capture `profile-modal-1440.png`. The overlay-above-sidebar check prints `true` for both; oracle: `elementFromPoint` inside the sidebar (see Commands).
- [x] Black-box: final capture of all six routes into `/tmp/ui-redesign/after/` at 1440 px; text parity check passes for all six; oracle: `before` text files.

---

## Phase 7 — Manual Acceptance

**How to reach it**:

- Start: `./start.sh` (opens the app in the browser)
- Open: `http://localhost:3000`
- Login: none
- Try: every sidebar item; the collapse button; filter Location = Tokyo; switch language to Japanese; open a product row on the Overview; narrow the window below 1280 px and below 768 px.

**Manual Verification**:

- [x] The app reads as a professional SaaS tool and the GTA 6 sunset feel is recognisable without hurting readability.
   1. Click through all six pages at full width.
   2. Compare with `/tmp/ui-redesign/before/*.png`.
- [x] Collapsing the sidebar and the phone drawer feel smooth and the icons are clear without labels.
   1. Click the collapse button twice.
   2. Make the window narrow and open the menu.
- [x] Headings are larger than the blocks they introduce on every page, and pink/orange are used sparingly.

---

## Implementation Notes

Written during implementation. Empty at plan time.

### Directives

### Decisions

- Phase 1 contrast output (all pass; large-text-only pairs are the status base colors, used for 28 px bold numbers): FFFFFF/0B0B1F 19.41, A9A6C9/0B0B1F 8.30, A9A6C9/17133A 7.55, FFFFFF/17133A 17.64, D61F5E/FFFFFF 4.98, FFFFFF/D61F5E 4.98, FFFFFF/C2185B 5.87, D61F5E/FFF0F5 4.51 (accent-soft = #FFF0F5), C2185B/FFF0F5 5.32, D61F5E/F8FAFC 4.76, 64748B/F8FAFC 4.55, 64748B/FFFFFF 4.76, 334155/FFFFFF 10.35, 334155/F1F5F9 9.45, 065F46/D1FAE5 6.78, 92400E/FED7AA 5.24, 991B1B/FECACA 5.74, 1E40AF/DBEAFE 7.15, 3730A3/E0E7FF 8.06, 991B1B/FEF2F2 7.60, 059669/FFFFFF 3.77, D97706/FFFFFF 3.19, DC2626/FFFFFF 4.83, 0284C7/FFFFFF 4.10, 0F172A/F8FAFC 17.06.
- Added tokens beyond the plan list (badge soft/text pairs, night border, on-night/on-accent, display stretch/weight, control height) so no touched file needs a literal color.
- Phase 1: the `vue-expert` agent type is not registered in this session (spawn failed with "Agent type not found"), so the worker made the `.vue` edits itself following `.claude/agents/vue-expert.md`.
- Phase 2: KPI cards use `--space-4` side padding, a two-line label height and `--text-xs` goal text, so all five fit in one row at 1440 with aligned values. `minmax` of `.kpi-grid` is 200px.
- Phase 2: added tokens `--color-overlay` and `--color-warning-tint` for the modals. Dead CSS in `Dashboard.vue` (line chart, tasks card, old donut) was moved to tokens, not deleted.
- Phase 2: `vue-expert` is not available to the worker, so the `.vue` edits were made directly.
- Phase 3: added token `--z-raised: 10` (`tokens.css`) for the order items dropdown. SKUs, order numbers and inventory badges stay on one line; `Orders.vue` lowers the `.stats-grid` column minimum to 200px so the four cards fit one row. `vue-expert` again unavailable, edits made directly.
- Phase 4: small status text (trend changes, finance and report changes) uses the `--color-*-text` tokens instead of the base `--color-success/info/danger` the Demand task names, because the base colors miss 4.5:1 on white. Chart series are the sunset stops; the colored left borders on Finance, Demand and Reports cards are gone (one card style). The transactions table uses `--space-1` side padding so five columns fit half the page. `vue-expert` again unavailable, edits made directly.
- Phase 5: below 1280 px the filter labels sit above their selects (`FilterBar.vue`, added to the phase commit); below 768 px the filters wrap to two per row and the top bar scrolls with the page instead of staying sticky, because it is about 200 px tall there. `vue-expert` again unavailable, edits made directly.
- Phase 6: the three overlays use the shared modal look (accent avatar and add button instead of the blue/violet gradients, 1px borders). The refreshed `docs/dashboard-screenshot.png` is 1440x900, as the capture command produces it. `CLAUDE.md` is updated but left uncommitted (it holds open user changes). `vue-expert` again unavailable, edits made directly.

### Lessons

- Capturing several routes: keep one `agent-browser` session and `close` only after the last route; closing between routes produced blank pages. In zsh loops never name a variable `path` (it overwrites `PATH`).
- Phase 2: with the sidebar the content column is 1128 px at 1440, so `.kpi-grid` (`minmax(220px, 1fr)`, `client/src/views/Dashboard.vue:757`) wraps the fifth KPI card; the mockup shows five in one row.
- Phase 5: the filter selects are 140 px and shrink, but the top bar has no wrapping yet; check it at 1024 px and 390 px.
- The browser console already shows `Failed to resolve component: PurchaseOrderModal` and a 404 on `/api/tasks`; both predate the redesign.
- Pre-existing, seen in Phase 2, not changed: the product modal shows empty "Current Stock" and "Reorder Point" values and formats revenue as `$3.216.557,04`; the donut segments use 440 for a circumference of 408.
- `agent-browser click` on a row below the fold hits the sticky top bar; run `scrollIntoView({block:'center'})` first.
- Phase 4: shared `.stats-grid` (min 280px) wraps four cards next to the sidebar; `Reports.vue` has its own `.stats-grid`. Drop view overrides of `.page-header`, `.card-header`, `.card-title`, `.loading`, `.error` so the shared classes apply.
- Pre-existing, seen in Phase 4, not changed: Demand shows increasing changes as `++50.0%`; Finance mixes `$2.562.000` and `$31,166,853` number formats.
- Phase 5: only the shell adapts to narrow screens. View content is wider than the screen at 390 px (overview, inventory search box, finance and reports charts) and partly at 768 px (overview summary cards); at 1024 px the overview category bars clip their values. Not changed, no task covers it.
- Seen in Phase 6, not changed: in Japanese at 1440 px the smallest overview category bar clips its yen value (Circuit Boards).

## References

- Results: `docs/agents/results/2026-12-10-gta6-saas-redesign.md`
- Related code: `client/src/App.vue:1-55`, `client/src/App.vue:164-486`, `client/src/components/FilterBar.vue:104-120`, `client/src/main.js:11-21`, `client/src/locales/en.js:3-11`
- Project skill: `.claude/skills/modern-ui/SKILL.md`, `.claude/skills/modern-ui/references/layout.md`
- Before screenshot: `docs/dashboard-screenshot.png`
- GTA VI palette sources: https://www.designrush.com/best-designs/logo/gta-6-logo-design, https://creativebloq.com/news/gta-6-logo, https://www.designyourway.net/blog/grand-theft-auto-logo/
