# Layout reference

Templates for steps 3 and 4 of the `modern-ui` skill. Adapt names, nav items and the existing components (user menu, language switcher, filter bar) to the app; keep the structure.

## Design tokens

Put these in `:root` of the global stylesheet. Replace `--color-accent*` and `--font-sans` with the app's existing accent and font.

```css
:root {
  /* spacing: 4px scale */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  /* radius */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;

  /* shadow */
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06);
  --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 12px 32px rgba(15, 23, 42, 0.16);

  /* color */
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-surface-hover: #f1f5f9;
  --color-border: #e2e8f0;
  --color-border-strong: #cbd5e1;
  --color-text: #0f172a;
  --color-text-secondary: #334155;
  --color-text-muted: #64748b;
  --color-accent: #2563eb;
  --color-accent-hover: #1d4ed8;
  --color-accent-soft: #eff6ff;
  --color-success: #059669;
  --color-warning: #d97706;
  --color-danger: #dc2626;
  --color-info: #0284c7;

  /* type */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --text-xs: 12px;
  --text-sm: 14px;
  --text-base: 15px;
  --text-lg: 18px;
  --text-xl: 22px;
  --text-2xl: 28px;

  /* layout */
  --sidebar-width: 248px;
  --topbar-height: 60px;
  --content-max-width: 1440px;

  /* layers: overlays always above the shell */
  --z-sidebar: 200;
  --z-backdrop: 190;
  --z-topbar: 100;
  --z-dropdown: 300;
  --z-modal: 1000;
}
```

## Shell template (App.vue)

Nav items live in one array so the sidebar renders them in a loop. Icons are inline SVG paths drawn on a 24×24 grid with `stroke="currentColor"`.

```vue
<template>
  <div class="app-shell" :class="{ 'drawer-open': isDrawerOpen }">
    <aside class="sidebar">
      <div class="sidebar-header">
        <span class="brand-name">{{ t('nav.companyName') }}</span>
        <span class="brand-subtitle">{{ t('nav.subtitle') }}</span>
      </div>

      <nav class="sidebar-nav">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :exact-active-class="item.path === '/' ? 'is-active' : ''"
          :active-class="item.path === '/' ? '' : 'is-active'"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <path :d="item.iconPath" />
          </svg>
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <!-- user/profile menu goes here -->
      </div>
    </aside>

    <div class="sidebar-backdrop" @click="isDrawerOpen = false" />

    <div class="main-column">
      <header class="topbar">
        <button class="menu-button" aria-label="Open navigation" @click="isDrawerOpen = true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <!-- page-level controls: filters, search, language switcher -->
      </header>

      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>
```

Script parts to add (Composition API; keep everything the shell already had):

```js
import { ref, watch, computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isDrawerOpen = ref(false)
watch(() => route.path, () => { isDrawerOpen.value = false })

const navItems = computed(() => [
  { path: '/', label: t('nav.overview'), iconPath: 'M3 12l9-9 9 9M5 10v10h14V10' },
  // one entry per existing nav link, same order and labels
])
```

`navItems` is a `computed` so labels update when the language changes.

## Shell CSS

```css
.app-shell {
  display: flex;
  min-height: 100vh;
  background: var(--color-bg);
  font-family: var(--font-sans);
  color: var(--color-text);
}

.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  width: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  z-index: var(--z-sidebar);
}

.sidebar-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-6) var(--space-5);
  border-bottom: 1px solid var(--color-border);
}

.brand-name {
  font-size: var(--text-lg);
  font-weight: 700;
  letter-spacing: -0.02em;
}

.brand-subtitle {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4) var(--space-3);
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: none;
  transition: background 150ms, color 150ms;
}

.nav-item:hover {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.nav-item.is-active {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.nav-item:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.sidebar-footer {
  padding: var(--space-4) var(--space-3);
  border-top: 1px solid var(--color-border);
}

.main-column {
  flex: 1;
  min-width: 0;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
}

.topbar {
  position: sticky;
  top: 0;
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: 0 var(--space-8);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  z-index: var(--z-topbar);
}

.content {
  width: 100%;
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: var(--space-8);
}

.menu-button,
.sidebar-backdrop {
  display: none;
}

@media (max-width: 1023px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform 200ms ease;
    box-shadow: var(--shadow-lg);
  }

  .drawer-open .sidebar {
    transform: translateX(0);
  }

  .drawer-open .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.4);
    z-index: var(--z-backdrop);
  }

  .main-column {
    margin-left: 0;
  }

  .menu-button {
    display: inline-flex;
    width: 36px;
    height: 36px;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-text);
  }

  .menu-button svg {
    width: 20px;
    height: 20px;
  }

  .topbar,
  .content {
    padding-left: var(--space-4);
    padding-right: var(--space-4);
  }
}
```

## Icon paths

Simple stroke paths for common SaaS sections (24×24, use with the `nav-icon` SVG above). For multi-part icons, put several `<path>` elements or a `<g>` in the SVG instead of one `d`.

| Section | Path |
|---|---|
| Overview / dashboard | `M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z` |
| Inventory / products | `M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8` |
| Orders | `M6 2h12l2 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6l2-4zM4 6h16M9 10a3 3 0 0 0 6 0` |
| Finance / spending | `M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6` |
| Forecast / trends | `M3 17l6-6 4 4 8-8M15 7h6v6` |
| Reports | `M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5` |
| Settings | `M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 10h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1z` |
| Users / team | `M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8` |
