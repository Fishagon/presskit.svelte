# Changelog

## 0.3.0

- Added optional `gifs`, `gifsZipUrl` and `gifsZipSize` to both press kits. Gameplay GIFs appear between trailers and screenshots. Existing kits keep their labels and links.
- Added a `gameplayGifs` mode to MediaGallery with muted inline loops, visibility-aware playback, reduced motion support and lightbox controls.
- Added original-format downloads, a dedicated GIF ZIP, factsheet links and a separate `GIFs/` directory in generated press kits.

## 0.2.1

- Rebalanced the game introduction with aligned facts and a short description. Features, full description and history use the full content width.
- Added sticky navigation, compact Contents, a parent link and header downloads on both pages. Sidebar mode keeps its own navigation.
- Added optional archive sizes, artwork previews, thumbnail and file metadata, Steam preview overrides and poster-based external video loading.
- Scoped the default theme and added per-kit CSS variables. Existing props, Steam URL strings, archive helpers and section anchors remain available.
- Added a minimal example and expanded Chromium coverage for keyboard use, responsive layouts and original downloads.

### Zyndeck VX comparison

| Viewport | Before | After |
| --- | --- | --- |
| 1440px | [Desktop](screenshots/before-1440.jpg) | [Desktop](screenshots/after-1440.jpg) |
| 375px | [Mobile](screenshots/before-375.jpg) | [Mobile](screenshots/after-375.jpg) |

Captured in Chromium with the Fishagon configuration and local assets in an isolated route. External player traffic was blocked. At 375px the page went from 5,373px to 3,518px, with the trailers section moving from 1,747px to 1,187px.
