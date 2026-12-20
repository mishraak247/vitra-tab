# VitraTab

**A calm glass new-tab dashboard for Chrome — clock, search, shortcuts, notes, tasks and a focus timer. Local only, EN/HI/MR, MIT.**

[![CI](https://github.com/mishraak247/vitra-tab/actions/workflows/ci.yml/badge.svg)](https://github.com/mishraak247/vitra-tab/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.1.0-informational.svg)](CHANGELOG.md)

![VitraTab demo](docs/demo.svg)

**Live demo:** https://mishraak247.github.io/vitra-tab/ (same page, runs in any tab via localStorage fallback)

## Why

Every new tab is a blank interruption. VitraTab turns it into a quiet home base: the time, a greeting, one search box, the sites you actually open, today's tasks, a scratch note, and a focus timer — with **no account, no analytics, no tracking, and a single `storage` permission**.

## Features

- 🕐 Live clock + date + time-aware greeting (your name optional), 12/24-hour, optional seconds
- 🔎 Search box that detects URLs vs queries; Google / DuckDuckGo / Bing
- 🔗 Editable shortcuts with add/remove, stored locally
- ✅ Today list with progress bar
- 🍅 Focus timer (5–60 min) with progress
- 📝 Auto-saving notes
- 🎨 Four original gradient-glass themes: Aurora, Sunset, Ocean, Mono
- 🌐 English, हिन्दी, मराठी UI
- 🔒 Minimal permissions: `storage` only. No host permissions, no network calls, no remote assets or fonts

## Install (developer mode)

1. Clone or download this repository.
2. Open `chrome://extensions`, enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Open a new tab.

Chrome Web Store listing is on the roadmap; until then developer-mode install is the supported path.

## Development

```bash
npm test          # 8 logic/manifest/i18n tests, zero dependencies
npm run check     # tests + manifest/permission validation
npm run build:demo  # regenerate docs/ live demo from the extension page
```

Pure logic lives in `src/core.js` (state sanitizing, URL/search routing, timer math) and `src/i18n.js`; `src/app.js` is DOM + `chrome.storage.local` with a `localStorage` fallback for the web demo.

## Privacy

All state (settings, shortcuts, notes, tasks) stays in your browser profile. Search queries go only to the engine you choose, when you submit them. See [SECURITY.md](SECURITY.md).

## Roadmap

- [ ] Chrome Web Store release
- [ ] Custom background image (local file)
- [ ] Shortcut reordering (drag)
- [ ] Weather widget (opt-in, explicit permission)
- [ ] Export/import settings JSON

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please keep the permission surface minimal and the UI local-first.

## License

[MIT](LICENSE) © 2026 Harsh Mishra. Original work; not affiliated with any other new-tab extension.
