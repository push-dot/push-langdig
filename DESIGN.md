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
| `--color-accent` | `#00a5ef` | marks |
| `--color-accent-deep` | `#0084cc` | focus outline |
| `--color-link` | `#006ba6` | links, mono labels (AA on paper) |
| `--font-sans` | Pretendard Variable, subset | all UI + display (Korean-first) |
| `--font-mono` | JetBrains Mono | small labels only |

Theme: light, locked. One deliberate dark color-block: the closing panel (ink). One accent across the whole page.

## Typography

- Display: Pretendard 700, `tracking-tight`, 48-60px; section titles 30-36px
- Body: 16-18px, ink at 70% opacity; legal text 16px with 28px lines
- Labels: JetBrains Mono 14px, used for feature and step numbers and plan names

## Layout grammar

- `max-w-6xl`, gutters 16px mobile / 24px from md
- First page: hero (text, one screenshot) → feature cards (one screenshot each) → steps → plans → FAQ (all open) → closing panel → footer with business info
- Document pages (legal, support, bot, 404): one `max-w-3xl` column; invite: one centred `max-w-md` column
- Screenshots: 440px and 660px WebP in `public/static/shots/`, `rounded-[2rem]`, `loading="lazy"` below the fold
- Corner system: pill for controls, `rounded-[1.75rem]-[2rem]` for panels

## Motion

- None.

## Accessibility

- `lang="ko"`, semantic `header/nav/main/footer`, skip link, `:focus-visible` outline, 44px targets, text AA on paper, works at 200% text and 320px, no App Store button until there is an address

## Accepted debt

- No visual regression test; layout is checked by overflow, layout shift and axe
- Pretendard is cut to the characters of today's text; a new character needs `npm run fonts` (a test says so)
- On a slow first visit the system font stays (`font-display: optional`), so text never moves
