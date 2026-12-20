# Contributing

Thanks for helping improve VitraTab.

- Keep it local-first: no analytics, no remote assets/fonts, no new permissions without a strong reason discussed in an issue first.
- Pure logic goes in `src/core.js` / `src/i18n.js` with tests in `test/`.
- UI strings must be added in English, Hindi and Marathi (parity test enforces this).
- Run `npm run check` before opening a pull request. If you change the page, run `npm run build:demo`.
- Original code and assets only; do not copy other extensions' code, branding or artwork.
