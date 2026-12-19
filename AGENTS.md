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

The home page is an interactive Zed-style editor backed by real static files.

- `src/pages/index.astro` — mounts `ZedWorkspace` with `chrome={false}`.
  `404.astro` keeps the standard header and footer.
- `src/workspace/` — the visible worktree and the only project content:
  `README.md`, `about.toml`, `contact.md`, and `projects/<slug>/README.md`
  plus one real source excerpt per project at its repo-relative path. Each
  excerpt starts with a `Source:` comment linking the public file.
- `src/data/workspace.ts` — loads `src/workspace/` with `import.meta.glob`,
  declares image entries (`IMAGE_ASSETS`), builds the tree, and holds the
  Markdown parser and syntax tokenizer. No extra npm dependencies.
- `src/components/zed/*.svelte` — editor shell: panels, tabs, editor, preview,
  image viewer, terminal, status bar, quick open.
- `src/components/SiteHeader.svelte`, `SiteFooter.svelte` — chrome for 404.
- `src/styles/global.css` — `--color-zed-*` tokens, base styles, scrollbars.
- `src/layouts/BaseLayout.astro` — head, SEO, JSON-LD, font preload, chrome.
- `public/work/` — project screenshots. `public/brand/avatar.png` — avatar.
  `public/og.webp` — social card. `public/fonts/FiraCode-VF.woff2` — editor
  font. `public/icons/zed/` — colored-zed-icons-theme SVGs.

## Content rules

- Plain statements. No slogans or clever lines. Do not use "stays out of the
  way", "mind their own business", "in the workshop" or "mouse precision".
- The tagline is `I write everyday software and industrial systems.` The
  intro is `I'm LuMiSxh. I write Python and Rust, and build UIs in Svelte.` Do
  not turn the intro into a bare fragment list.
- Do not position the site as "desktop apps"; the current positioning is
  everyday software and industrial systems.
- No invented claims, metrics, star counts or download counts.
- Keep statuses accurate:
    - Arknights Client: actively maintained.
    - Thasia: done for now; native Rust/GPUI rewrite complete.
    - Kaigai: experimental; core project.
    - typos: stable.
- Do not mention Anasthasia, Capsa, Hakoniwa, Palaxy or AeFo.
- Use "Luca M. S." only in the About section. Use LuMiSxh everywhere else.
- Contact is GitHub only.
- Never link a private repository.

## Design rules

- Match Zed with One Dark Pro Vivid, colored-zed-icons-theme and Fira Code.
  Use the `zed-*` colour tokens; no ad-hoc colours.
- No gradients, glows, emoji, or decoration Zed does not have.
- Real product screenshots and real source excerpts are the content. Keep
  screenshots 1200px wide WebP, with explicit dimensions in `IMAGE_ASSETS` and
  meaningful alt text.
- Edits by visitors are in-memory only; `git status`/`git reset` in the
  terminal reflect them.
- Keep focus states, reduced motion, keyboard shortcuts and the mobile layout
  working. 404's header is a Svelte island and needs `client:load`.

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
