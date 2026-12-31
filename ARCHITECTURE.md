# Architecture
- App shell: mode selector, loading/instructions, score and timer HUD, personal best, Daisy UI and end-of-round screen.
- `src/engine/rules.js`: pure scoring, streaks, connected matches, Zoomies charge, countdown deadline; tested independently.
- `src/engine/scene.js`: Phaser 3 Matter physics pile, input hit testing, weighted spawning, neighbor impulse, animated squash/flash/rings/particles, Daisy sweep. Each mode reuses the same scene.
- `src/themes/daisy/index.js`: all art paths, toy frequencies, color/radius/sound, dialogue and power-up configuration. Future themes supply the same config; no official college branding.
- `src/engine/storage.js`: previous v1 storage key preserved, new per-mode bests. No external data.
- `src/engine/audio.js`: Web Audio sound effects reused from v1, optional.
- `scripts/build.mjs`: dependency-free build using existing local MIT Phaser module and assets, recreates versioned offline cache. Render continues extracting the release ZIP.

## Validation
Unit and static checks: syntax, assets, groups, streaks, timer deadline, sweep scoring, cache syntax. Actual device test: iPhone portrait, touch/swipe, Combo groups, Rush expiration, settings persistence, continue in airplane mode after cache install. Browser smoke-test follow-up required if Chromium runner unavailable.
