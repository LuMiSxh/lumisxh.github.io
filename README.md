# lumisxh.github.io

The personal website of LuMiSxh, built with Astro and Svelte and deployed to
GitHub Pages. Live at [lumisxh.github.io](https://lumisxh.github.io/).

## Requirements

- Node.js 24.14.0 or later
- [pnpm](https://pnpm.io/) 12.10.1

## Commands

| Command             | Purpose                              |
| ------------------- | ------------------------------------ |
| `pnpm dev`          | Start the development server         |
| `pnpm build`        | Write the static site to `dist/`     |
| `pnpm preview`      | Preview the production build locally |
| `pnpm check`        | Check Astro, TypeScript and Svelte   |
| `pnpm format`       | Format the repository with Prettier  |
| `pnpm format:check` | Check formatting without writing     |

## Deploy

A push to `main` runs [`.github/workflows/pages.yml`](.github/workflows/pages.yml),
which validates, builds and deploys the site to GitHub Pages. Pull requests run
the same checks and build without deploying.

## License

Released under the [Mozilla Public License 2.0](LICENSE).

Copyright © 2026 LuMiSxh.
