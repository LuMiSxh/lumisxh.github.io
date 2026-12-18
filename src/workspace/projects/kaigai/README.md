# Kaigai

On-device live English subtitles for Japanese streams.

- **Status:** Experimental
- **Stack:** macOS · Rust · Whisper
- **Source:** [github.com/LuMiSxh/Kaigai](https://github.com/LuMiSxh/Kaigai)

## Overview

Captures livestream audio, detects speech with Silero VAD, transcribes with Whisper, and displays captions in an always-on-top overlay. Speech recognition, voice detection and filtering run locally; nothing is sent to a server.

## Source sample

- [src-tauri/src/events.rs](src-tauri/src/events.rs)
