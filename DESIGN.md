# Design: Pasar Lokal Pintar

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Shape of the first page: Stage Showcase + Sticky Diptych + Bento + Interactive SAW Playground
- Theme: custom (vibe: "warm Indonesian craft paper with pandan emerald")
- Axes: light/grotesk-sans/chromatic-green · posture: committed

## Tokens
`src/styles/tokens.css` is the source of truth (mapped to Tailwind v4 `@theme static` and semantic Figma-compatible variables `--surface-*`, `--action-*`, `--text-*`, `--border-*`). The core roles:
```css
:root {
  --color-paper: oklch(97.5% 0.008 85);
  --color-paper-2: oklch(94.8% 0.012 85);
  --color-paper-3: oklch(91.2% 0.015 84);
  --color-ink: oklch(19.5% 0.018 145);
  --color-ink-2: oklch(32% 0.016 145);
  --color-muted: oklch(43% 0.014 115);
  --color-rule: oklch(85.5% 0.012 85);
  --color-accent: oklch(42% 0.135 152);
  --color-accent-hover: oklch(36% 0.135 152);
  --color-accent-ink: oklch(98% 0.006 90);
  --color-focus: oklch(45% 0.155 152);
  --color-amber: oklch(54% 0.155 68);
  --color-amber-subtle: oklch(94% 0.035 80);
  --color-error: oklch(48% 0.185 27);
  --color-error-subtle: oklch(94% 0.035 25);
  --color-success: oklch(42% 0.135 152);
  --color-success-subtle: oklch(94% 0.035 152);
  --font-display: var(--font-geist-sans), "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-body: var(--font-geist-sans), "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-outlier: var(--font-geist-mono), "Geist Mono", ui-monospace, monospace;
  --radius-card: 12px;
  --radius-pill: 999px;
  --rule-hair: 1px;
  --shadow-card: 0 1px 2px oklch(20% 0.015 145 / 0.05);
}
```
The spacing scale (0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 144), the Tailwind-aligned type steps (`12, 14, 16, 18, 20, 24, 30, 36, 48, 60`), easings (`cubic-bezier(0.22, 1, 0.36, 1)`), and durations live in `src/styles/tokens.css`.

## Controls
- Primary: `--color-accent` fill with `--color-accent-ink` text · `--radius-card` (12px) or `--radius-pill` · `44px` min-height on public pages, `36px` with `44px` hit target on dense app tables.
- Secondary: `1px solid var(--color-rule)` outline on `--color-paper` · same radius and height.
- All interactive controls implement 8 states: Default, Hover, Focus (`:focus-visible` 2px instant), Active (`translateY(1px)`), Disabled (`opacity: 0.55`, `cursor: not-allowed`, native `disabled`), Loading, Error, and Success.

## Motion
- Character: calm · weighted decelerating curve `cubic-bezier(0.22, 1, 0.36, 1)` · `transform`, `opacity`, and `clip-path` only.
- Zona A (Landing Page `/`): 3 max primitives (Hero entrance `420ms`, Sticky Diptych + `scroll(root)` Progress Spine, B11 Word-by-Word Tagline Reveal).
- Zona B (App Screens `--scope app`): Functional state motion only (SAW FLIP ranking `layout`, `scaleX` contribution bar, `layoutId` tab, `<dialog>` scale `0.96 -> 1`).
- Reduced motion: `@media (prefers-reduced-motion: reduce)` resolves spatial motion to static/opacity instantly; content is visible by default without JavaScript.

## Variants
- **Zona A (`/` & `/etalase`)**: Marketing & public discovery layout rules apply (display heads `48px`–`60px`, photo balance `<= 1/3` below hero, `data-kind="product"` for interactive SAW playground).
- **Zona B (`/umkm`, `/kreator`, `/admin`, `/masuk`, `/daftar`, `/dampak`)**: App Screens scope (`--scope app`): compact shell, tabular numerals (`Geist Mono`), 4 data states (loading skeleton, empty, error, full), URL-synced filters.

## Exports
`src/styles/tokens.css` and `src/styles/base.css` imported via `src/app/globals.css`.
