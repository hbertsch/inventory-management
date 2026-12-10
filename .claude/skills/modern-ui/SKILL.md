---
name: modern-ui
description: Redesign a Vue 3 app's UI into a modern SaaS layout — a vertical sidebar navigation on the left replacing the top nav bar, one shared spacing scale, and a polished professional look. Use when asked to redesign, modernize or restyle the app's layout, move the navigation into a sidebar, or make spacing and visuals consistent across views.
---

# Modern UI

Turns a Vue 3 app with a top navigation bar into a SaaS-style app: a fixed sidebar on the left, a slim top bar above the content, and every view built on one set of design tokens. The redesign changes structure and styles only; routes, data flow, i18n and component logic stay as they are.

Concrete templates (token CSS, sidebar shell, responsive drawer) live in [`references/layout.md`](references/layout.md). Read it before step 3.

## Steps

### 1. Survey the shell

Find the **shell**: the component that renders the top nav and wraps `<router-view>` (usually `App.vue` or a `layouts/` component), the router config, and where global styles live.

List every element the top bar holds today and give each a new home:

- nav links → sidebar nav, same order, same labels (keep i18n calls like `t('nav.x')`)
- logo / app name / subtitle → sidebar header
- user menu, profile, logout → sidebar footer
- language switcher, theme toggle, notifications → top bar right side, or sidebar footer if the top bar gets crowded
- global filter bars or search → top bar or directly above the page content, still visible on every route that used them

Also collect the existing palette (accent, text, border, background colors) and the font. The redesign keeps the app's accent color and font, so the result still feels like the same product.

Done when every top-bar element and every route has a planned place in the new shell.

### 2. Capture the before state

Start the app (check the project's `CLAUDE.md` / `README.md` / `package.json` for how) and take a screenshot of every route at 1440 px wide. Use the browser tool the project names (Playwright MCP, agent-browser, or headless Chrome). These screenshots are the baseline for step 7.

### 3. Define the tokens

Add the design tokens from `references/layout.md` as CSS custom properties in `:root` of the global stylesheet. Fill accent and font from step 1. From here on, every spacing, radius, shadow and color value in the shell and views comes from a token.

The spacing scale is 4 px based: `--space-1` (4px) through `--space-12` (48px). Pick from the scale; an in-between value means the layout wants a different structure, not a new number.

### 4. Build the sidebar shell

Replace the top nav with the shell from `references/layout.md`:

- sidebar 248 px wide, fixed, full height, white or very light surface, right border
- nav items as `router-link` with a 20 px inline SVG icon and label; active state via `router-link-active` / `exact-active` classes (use `exact` matching for `/`) with accent-tinted background and accent text
- top bar 56–64 px high inside the content column, sticky, holding page-level controls
- content area with `--space-8` padding and a max width around 1440 px
- below 1024 px the sidebar becomes an off-canvas drawer: a menu button in the top bar opens it, a backdrop click or route change closes it

Icons are hand-written inline SVG (stroke style, `currentColor`), so the app gains no new dependency. Keep the styling approach the app already uses (scoped CSS, global CSS, Tailwind, a component library) and add packages only when the user asks for them.

Overlays (modals, dropdowns, toasts) must still sit above the sidebar: check their `z-index` against the sidebar's and the backdrop's.

Done when all routes are reachable from the sidebar, the active item is highlighted on every route, and the old top nav markup and its CSS are gone.

### 5. Apply the spacing scale to every view

Go through each view and shared component and replace hard-coded `margin`, `padding`, `gap`, `border-radius`, `box-shadow` and color values with tokens. Aim for one rhythm:

- page header → content: `--space-6`
- between cards and grid gaps: `--space-6`
- card padding: `--space-6`; card header → card body: `--space-4`
- table cells: `--space-3` vertical, `--space-4` horizontal
- form controls: same height (36–40 px) across filters, inputs and buttons

Done when a search for `px` and `rem` in the view styles finds only token definitions, borders (`1px`), icon sizes and layout widths.

### 6. Polish

- **Hierarchy by size**: every heading is larger than the block it introduces. Page title 24–28 px, card title 16–18 px, body 14–15 px, table header 12 px uppercase muted.
- One surface style for cards: white, 1 px border, `--radius-lg`, `--shadow-sm`; no stacked shadows.
- Muted secondary text (`--color-text-muted`), strong primary text, accent only for interactive and active elements and key numbers.
- Hover and `:focus-visible` states on every interactive element; transitions 150 ms.
- Status colors (success, warning, danger, info) as tokens, used for badges and KPI accents only.

### 7. Verify

1. `npm run build` (or the project's build command) passes.
2. Screenshot every route at 1440 px and at 390 px wide, plus the open mobile drawer and one open modal. Compare with the step-2 baseline: same content, same data, new layout.
3. Click every sidebar item: correct view loads, active state moves along.
4. Open every dropdown and modal the old top bar offered: each works and sits above the sidebar.
5. Check the console for new errors or Vue warnings.

Report to the user with before/after screenshot paths and anything that could not be placed cleanly.

## Project rules come first

If the project's `CLAUDE.md` says `.vue` changes go through a specific agent (for example a `vue-expert` subagent), hand steps 4–6 to that agent with this skill's path and the plan from step 1, and do steps 1, 2 and 7 yourself.
