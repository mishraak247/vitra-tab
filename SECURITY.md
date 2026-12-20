# Security & Privacy

- Permissions: `storage` only. No host permissions, no content scripts, no background service worker.
- Data: settings, shortcuts, notes and tasks are stored in `chrome.storage.local` (extension) or `localStorage` (web demo) on your device. Nothing is transmitted by VitraTab.
- Network: the only navigation is the search/URL you submit and the shortcuts you click. No remote code, fonts, images or analytics.
- Shortcut/search URLs are validated to `http:`/`https:` only; user text is rendered with `textContent`, never `innerHTML`.
- Report vulnerabilities via GitHub private vulnerability reporting on this repository.
