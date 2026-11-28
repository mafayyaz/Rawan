# Privacy Policy — Rawan

**Last updated:** November 2026

**Rawan** does **not** collect, store, sell, or transmit any personal data, browsing history, page content, or telemetry.

## How Rawan Works Offline & Locally
- **Zero External Network Requests:** All 6 open-source font families (`Cairo`, `IBM Plex Sans Arabic`, `Tajawal`, `Vazirmatn`, `Estedad`, `Arad`) are bundled locally inside the extension (`fonts/*.woff2`).
- **Text Detection & Styling:** All Arabic/Persian character detection and typography adjustments run locally inside your browser tab, and only on websites you explicitly enable.
- **Settings Storage:** Your preferences (selected font, line-height, UI language, toggle options, and enabled site hostnames) are stored strictly in your browser via `chrome.storage.sync`.
- **Permissions Used:**
  - `storage`: Saves your extension settings and per-site enabled list.
  - `activeTab`: Reads the hostname of the active tab when you open the popup, and reads user-selected text on demand for the quick previewer tab.
