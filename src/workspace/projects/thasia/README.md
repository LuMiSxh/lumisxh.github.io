# Thasia

A local-first manga converter that turns folders of images into clean CBZ or EPUB files.

- **Status:** Done for now (Rust UI overhaul planned, no date yet)
- **Stack:** macOS · Windows · Linux · Rust · Tauri
- **Links:** [Releases](https://github.com/LuMiSxh/Thasia/releases/latest) · [Source](https://github.com/LuMiSxh/Thasia)

![The Thasia landing screen, with the app title, conversion actions, and character artwork.](/work/thasia.webp)

## Overview

Rust handles the processing; Tauri keeps the UI native. It handles volume sizing, partitioning and image conversion. A full Rust UI overhaul is planned, with no date yet.

## Why

My manga downloader saved chapters as image folders, and my storage was getting full. I looked for a better format, found CBZ, and could not find a converter with partitioning, volume sizing and the other options I wanted. So I built one.

## Source sample

- [crates/thasia-core/src/plan.rs](crates/thasia-core/src/plan.rs)
