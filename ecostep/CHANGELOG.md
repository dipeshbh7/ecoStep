# Changelog

All notable changes to this project will be documented here.

## 1.0.0 - 2026-06-20

### Changed

- Rebuilt the static app around `index.html`.
- Replaced broken AI chatbot integration with an offline-safe upcycling idea assistant.
- Reworked navigation, authentication demo flow, dashboard state, challenges, rewards, and community posts.
- Replaced inline event handlers with JavaScript event listeners.
- Rebuilt the responsive CSS system.
- Updated PWA manifest and service worker.
- Rewrote README and added project maintenance files.

### Fixed

- Fixed fatal JavaScript syntax error caused by an empty API key declaration.
- Removed missing icon references from the manifest.
- Stopped caching third-party assets in the service worker install step.
- Rendered user-created content safely with DOM APIs.

### Removed

- Removed inaccurate README claims about React, Flutter, Node.js, MongoDB, Firebase, and third-party APIs.
- Removed broken browser-side Gemini API usage.
