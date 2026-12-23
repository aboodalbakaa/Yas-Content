# YAS Content landing — iteration 2

Iteration 2 keeps the hero and replaces the bento, role cards, and marquee with editorial chapters. Light theme covers the hero. EN / FR switches the landing copy. Mobile uses `hero-editorial-portrait.webp`, cropped from the existing set photograph. Section arrival uses the tokens in `src/lib/motion.ts`: 26px rise, 860ms, once.

Decisions for the header and hero. Later sections should reuse these tokens rather than inventing a second system.

## Fonts

- Display: Instrument Serif, via `next/font`, CSS variable `--font-serif`. Used for the hero headline and section headings.
- Body and UI: Plus Jakarta Sans, `--font-jakarta`.
- Codes only: Geist Mono, `--font-geist-mono`. Examples: `MAYA-GLOW`, `/r/MAYA-GLOW`.

## Colour

- Warm near-black: `#0B0A09`
- Off-white: `#F4F1EA`
- Muted on dark: `#C8C2B6`
- YAS magenta `#FF2EA6` only as a small accent: the eyebrow rule, and link hover. No glow, no gradient fill.
- Primary button: background `#F4F1EA`, text `#0B0A09`.
- Light theme, landing only: background `#F4F1EA`, text `#0B0A09`. The hero photograph keeps a dark scrim and off-white type so the face stays readable.

## Type scale

- Hero headline: 44px mobile, 64px small, 76px desktop. Line height 0.98. Letter spacing normal.
- Section heading: 32–36px, serif.
- Body: 16–18px, line height 1.6.
- Eyebrow: 13px grotesk, sentence case, letter-spacing 0.04em. Not uppercase mono.

## Spacing

- Page gutter: 16px mobile, 24px from `md`.
- Hero copy max width: 36rem.
- Header height: 56px.
- Section vertical padding: 64px.

## Motion

- Hero image: scale 1.04 to 1.00 over 1200ms, ease-out.
- Headline lines: mask wipe, 420ms, second line delayed 90ms. First line is underway immediately so the headline is readable within about 200ms.
- Subline and actions: fade in over 280ms, starting at 160ms.
- `prefers-reduced-motion: reduce`: no entrance transform, headline fully visible at first paint, marquee paused, Lenis off.
- Lenis: default restrained settings, landing page only.
- Focus: 2px `#FF2EA6` outline, 2px offset, on links and buttons.
