# Design System: Premium Footwear Landing Page

**Status: PROPOSED.** No storyboard file was found in this folder, so every value below is a proposal for a premium footwear aesthetic (dark, kinetic, one hot accent). Confirm or correct against the approved storyboard before section work begins. Tokens are implemented in [`css/tokens.css`](css/tokens.css); components use the **semantic aliases**, never the raw palette.

## Colour

| Token | Hex | Role |
|---|---|---|
| `--color-ink` | `#0B0B0D` | Near-black. Dark section bg; primary text on light |
| `--color-carbon` | `#16161A` | Raised surfaces on dark (cards, panels) |
| `--color-smoke` | `#26262C` | Borders / dividers on dark |
| `--color-bone` | `#F4F2ED` | Warm off-white. Light section bg; text on dark |
| `--color-white` | `#FFFFFF` | Cards on light; strong text on dark |
| `--color-ash` | `#8B8B93` | Muted text, both themes |
| `--color-flame` | `#FF4D1C` | THE brand color: hero stage, accents, outline moments |
| `--color-flame-deep` | `#D63D0E` | Flame for small text on light surfaces (AA) |
| `--color-sand` | `#E7E3D8` | Product tiles / quiet surfaces on bone |
| `--color-cobalt/volt/punch` | — | Reserved; retired as stages in the tonal direction |

**Tonal direction (current):** neutrals dominate; coral appears once as a field (hero) and otherwise only as accent. Stage rhythm: coral hero → bone statement → bone collection → **ink craft + ink marquee** (the dark anchor) → bone drop → ink footer.
| `--color-line` | `#E3E0D8` | Borders / dividers on light |

- Semantic aliases: `--color-bg`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-accent`, `--color-border`, etc.
- The page defaults **dark**; light sections apply `.theme-light`, which remaps the aliases locally so components work unchanged in both themes.
- Secondary text uses opacity (`--opacity-80/70/60`), not extra colours.
- Contrast: bone on ink is ~16:1; flame on ink ~5:1 (passes AA for large text and UI); white on flame ~3.1:1 — use flame buttons at `--text-ui-size` semibold (AA large-text threshold) or swap to ink-on-flame if the storyboard needs small accent text.

## Typography

| Family token | Font | Use |
|---|---|---|
| `--font-display` | Anton 400 | Hero + section titles, big numerals (caps) |
| `--font-body` | Inter variable (400/500/600 used) | Everything else |

| Style | Size | Family | Used for |
|---|---|---|---|
| `display` | fluid 56→136px, lh 0.94 | Anton | Hero title |
| `h2` | fluid 36→72px, lh 1 | Anton | Section titles |
| `h3` | fluid 22→28px, lh 1.2 | Inter 600 | Card titles, stat labels |
| `lead` | fluid 18→21px, lh 1.5 | Inter 400 | Intro paragraphs |
| `ui` | 16px, lh 1.4 | Inter 600 | Nav, buttons |
| `body` | 16px, lh 1.6 | Inter 400 | Paragraphs |
| `meta` | 13px, lh 1.4 | Inter 600 | Eyebrows, captions (caps, tracked `--tracking-meta`) |

- Display sizes are **fluid** (`clamp()`, min at 375px viewport, max at 1440px) — no typography media queries needed.
- Base classes in [`css/base.css`](css/base.css): `.display`, `.title`, `.eyebrow`, `.lead`.
- Fonts are self-hosted WOFF2, Latin subset, `font-display: swap`, 67 KB total, both SIL OFL. Inter ships as one variable file covering all weights.

## Spacing & layout

- Scale (`--space-N`): 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- `--container-width` 1280 inside a 1440 design frame; `--gutter` fluid 20→80px.
- `--section-pad-y` fluid 64→128px sets the vertical rhythm; `.section` and `.container` primitives in base.css.
- `--u` composition unit: 1u = 1 design px at 1440, scales with viewport (capped 1920) — for art-directed hero/footer compositions, mirrored in JS as `unit(el)`.

## Shape

- `--radius-sm` 8 · `--radius-md` 16 (cards, images) · `--radius-pill` (buttons, chips).
- 1px borders via `--border` (dark) / `--border-light` (light). No shadows proposed — depth comes from surface colour steps.

## Motion

| Token | Value | GSAP mirror |
|---|---|---|
| `--duration-fast` | 0.3s | `DUR.fast` — hovers, small UI |
| `--duration-base` | 0.6s | `DUR.base` — scroll reveals |
| `--duration-slow` | 1.2s | `DUR.slow` — hero, large transitions |
| `--ease-out` | cubic-bezier(0.16, 1, 0.3, 1) | `expo.out` — entrances |
| `--ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | `power3.inOut` — moves, pins |

- GSAP 3.13.0 + ScrollTrigger vendored in [`js/vendor/`](js/vendor/), loaded deferred; [`js/motion.js`](js/motion.js) registers the plugin and exports shared helpers (`DUR`, eases, `MQ`, `unit`, `revealOnScroll`).
- **Reduced motion:** every scroll animation registers inside `gsap.matchMedia(MQ.motion)`; `[data-reveal]` elements hide only under `html.js`, so content is never lost without JS, and a CSS `prefers-reduced-motion` guard kills transitions.
- **Smooth scrolling:** Lenis (vendored, `js/vendor/lenis.min.js`), driven by GSAP's ticker and synced with ScrollTrigger in `js/modules/smooth-scroll.js`. Disabled under reduced motion; in-page anchors scroll through it and move focus.
- **Motion philosophy (calm & intentional):** big choreography lives in the hero only; every other section gets quiet rises (24–32px, `power3.out`, ~0.9s) and barely-there parallax. One deliberate moment per section (statement's accent fill, craft's rule draw, marquee's slow cruise). No velocity-reactive effects.

## File organization

```
index.html            page shell (head wiring only — no sections yet)
DESIGN-SYSTEM.md      this file
css/
  tokens.css          all design tokens (single source of truth)
  fonts.css           @font-face
  base.css            reset, type classes, layout primitives, a11y
  components.css      shared components (.btn, .card, .section-head)
  sections/           one file per section, linked from index.html
js/
  main.js             entry: section init registry + yielding bootstrap
  motion.js           GSAP setup, motion tokens, shared helpers
  modules/            cross-section behaviour (nav, smooth scroll, …)
  sections/           one init per section, registered in main.js
  vendor/             gsap.min.js 3.13.0, ScrollTrigger.min.js
assets/
  fonts/              anton-400-latin.woff2, inter-var-latin.woff2
  icons/              SVGs
  images/             one subfolder per section; AVIF + WebP pairs,
                      width-suffixed (e.g. hero/shoe-960.avif + -1920)
docs/                 storyboard, notes
```

## Performance ground rules

- Images: AVIF with WebP fallback via `<picture>`, 1x/2x width variants, `loading="lazy"` below the fold, explicit `width`/`height`.
- Fonts preloaded in `<head>`; WOFF2 Latin subsets only.
- JS: vendor scripts deferred, `main.js` as a module; below-fold sections init one task at a time (yield to main), then a single `ScrollTrigger.refresh()`.
- Animate only `transform` / `opacity`; pin with ScrollTrigger rather than scroll-linked layout changes.
