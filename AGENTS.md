# AGENTS.md

## Project

Personal portfolio for LuMiSxh. Astro 7 static site with Svelte 5 components and
Tailwind CSS 4. Deployed to GitHub Pages from `main`.

## Commands

- `pnpm dev`
- `pnpm check`
- `pnpm build` — writes `dist/`
- `pnpm format` / `pnpm format:check`

Use pnpm. Node 24.14 or later. The GitHub Actions workflow runs the same checks.

## Structure

- `src/pages/index.astro` — page composition and copy.
- `src/components/*.svelte` — header, project index, feature, row, footer.
- `src/data/projects.ts` — the only project list. Update links, statuses and
  screenshots here.
- `src/styles/global.css` — colour tokens, base styles, shared classes.
- `src/layouts/BaseLayout.astro` — head, SEO, JSON-LD, header and footer.
- `public/work/` — project screenshots. `public/brand/avatar.png` — avatar.
  `public/og.webp` — social card.

## Content rules

- Plain statements. No slogans or clever lines. Do not use "stays out of the
  way", "mind their own business", "in the workshop" or "mouse precision".
- Hero is `I write everyday software and industrial systems.` The subhead is
  `I'm LuMiSxh. I write Python and Rust, and build UIs in Svelte.` Do not turn
  the subhead into a bare fragment list.
- Do not position the site as "desktop apps"; the current positioning is
  everyday software and industrial systems.
- No invented claims, metrics, star counts or download counts.
- Keep statuses accurate:
    - Arknights Client: actively maintained.
    - Thasia: done for now; Rust UI overhaul planned, no date.
    - Protogrid: early build.
    - Kaigai: experimental.
    - typos: stable.
- Do not mention Anasthasia, Capsa, Hakoniwa, Palaxy or AeFo.
- Use "Luca M. S." only in the About section. Use LuMiSxh everywhere else.
- Contact is GitHub only.
- Never link a private repository.

## Design rules

- Deep near-black ramp, warm text and amber accent, system fonts, one-pixel
  hairlines.
- No glass, gradients, glows, emoji, or card grids for their own sake.
- Real product screenshots and real source excerpts are the main visual. Keep
  images 1200px wide WebP, with explicit dimensions and meaningful alt text.
- Keep focus states, reduced motion and the mobile menu working. The header is a
  Svelte island and needs `client:load` in `BaseLayout.astro`.

## Verification

```sh
pnpm format:check
pnpm check
pnpm build
```

Screenshot with Playwright at 1440, 768 and 390 pixels; check for horizontal
overflow and console errors. The harness has `uv`, so
`uv run --with playwright python script.py` works.

## Git

Do not commit or push unless explicitly asked.
