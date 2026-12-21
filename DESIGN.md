# DESIGN.md - Push landing

## Reference research

Visual grammar inspired by aside.com (measured live, per brief notes):

- Ink `#090b0c`, pale surface `#f5f5f4`, electric accent `#00a5ef` / `#0084cc`
- Geist-like UI sans + editorial display headline, pill/squircle controls
- Generous whitespace, subtle grid + noise, floating rounded nav
- Mobile ~390px: hamburger nav, left-aligned ~36px hero, 24px gutters
- Desktop: 64-72px nav, max-w-6xl content column

Original identity: Push Bot app icon (squircle), Korean-first copy for the Push Bot iPhone app. No Aside assets, copy, or logo reused.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#090b0c` | text, dark panels, primary CTA |
| `--color-paper` | `#f5f5f4` | page surface |
| `--color-accent` | `#00a5ef` | marks, icons, links on dark |
| `--color-accent-deep` | `#0084cc` | mono labels, status text (AA on paper) |
| `--font-sans` | Pretendard Variable | all UI + display (Korean-first) |
| `--font-mono` | JetBrains Mono | small uppercase labels only |

Theme: light, locked. One deliberate dark color-block: credit top-up row (ink panel). One accent across the whole page.

## Typography

- Display: Pretendard Variable 700, `tracking-tight`, 22-54px responsive, 2-line hero (copy fixed: `쌓아온 커리어,` / `AI 에이전트 Bot이 대신 Push해요`)
- Body: 15-17px, `leading-relaxed`, ink at 55-65% opacity
- Labels: JetBrains Mono 10-11px, `tracking-[0.18-0.22em]`, used sparingly (hero eyebrow, card meta, step verbs)

## Layout grammar

- `max-w-6xl`, gutters 16px mobile / 24px sm+
- Sections: hero (grid-mask bg, left-aligned) → 5 alternating feature rows (one screenshot each) → plans (3 cards + credit row) → FAQ (native `details`) → centered launch-status CTA → footer with business info
- Screenshots: 640px-wide WebP in `assets/`, phone-frame card (`rounded-[1.75rem]`, white mat, soft shadow), `loading="lazy"` below the fold
- Corner system: pill for interactive controls, `rounded-[1.75rem]-[2rem]` for panels, `rounded-2xl/3xl` nested cards
- Nav: floating pill, backdrop-blur, `details/summary` hamburger under `md`

## Motion

- MOTION_INTENSITY 3: `scroll-behavior: smooth`, color/scale transitions, `:active` push. No scroll listeners, no loops.
- `prefers-reduced-motion`: smooth scroll off, all transitions/animations disabled.

## Responsive

- <768px: hamburger (`details`), single-column feature rows (image first), 22px hero, stacked footer
- 768px+: inline nav links, 2-col alternating feature rows, ~54px hero

## Accessibility

- `lang="ko"`, semantic `header/nav/main/section/footer`, skip link, `:focus-visible` accent outline, accent-deep text meets AA on paper, SVG icons `aria-hidden`, `details/summary` FAQ and mobile menu keyboard-operable, unreleased App Store CTA rendered as a `disabled` button (no fake link)

## Accepted debt

- Tailwind via `@tailwindcss/browser` CDN (dev-grade JIT; swap for a compiled stylesheet when the project graduates)
- Fonts from CDN, no local self-hosting yet
- No automated visual regression; manual + curl smoke only
