# typos

A self-contained Markdown and Typst to branded PDF converter.

- **Status:** Stable
- **Stack:** macOS · Linux · Windows · Rust
- **Source:** [github.com/LuMiSxh/typos](https://github.com/LuMiSxh/typos)

## Overview

Combines Markdown or raw Typst with a named profile from `typos.toml`, renders the document through an embedded Typst compiler, and writes a PDF. Profiles, fonts and templates live in one binary without installing Pandoc, LaTeX or a separate Typst runtime.

## Source sample

- [src/render.rs](src/render.rs)
