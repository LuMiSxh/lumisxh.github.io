# Arknights Client

A native macOS launcher for the global PC client.

- **Status:** Actively maintained
- **Stack:** macOS · Swift · Wine · DXMT
- **Links:** [Project site](https://lumisxh.github.io/Arknights-MacOS-Client/) · [Source](https://github.com/LuMiSxh/Arknights-MacOS-Client)

![The Arknights Client launcher showing artwork of Amiya and Perlica, Ready status and Play button.](/work/arknights-client.webp)

## Overview

Runs the official Windows build through a pinned Wine and DXMT runtime, so the game stays on Apple silicon without a VM. Free and unofficial.

## Why

I like playing the game on iPad, but I thought a mouse would be better. I would have used PlayCover if the native PC client had not launched two weeks earlier. If I were not such a cheapskate, I would have just bought CrossOver. I changed my mind and built the launcher instead.

## Related files

- [Sources/ArknightsGameRuntime/Runtime/PrefixMigrationSummary.swift](Sources/ArknightsGameRuntime/Runtime/PrefixMigrationSummary.swift)
- [Arknights Runtime](../arknights-runtime/README.md)
