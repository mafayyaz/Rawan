# Privacy Policy — Rawan

**Last updated:** November 2026

**Rawan** does **not** collect, store, sell, or transmit any personal data, browsing history, page content, or telemetry.

## How Rawan Works Locally
- **Text Detection & Styling:** All Arabic/Persian character detection and typography adjustments run locally inside your browser tab, and only on websites you explicitly enable.
- **Settings Storage:** Your preferences (selected font, line-height, UI language, toggle options, and enabled site hostnames) are stored strictly in your browser via `chrome.storage.sync`.
- **Permissions Used:**
  - `storage`: Saves your extension settings and per-site enabled list.
  - `activeTab`: Reads the hostname of the active tab when you open the popup, and reads user-selected text on demand for the quick previewer tab.
- **External Requests:** When enabled on a website (or when opening the popup), Rawan loads open-source web font stylesheets (`.css` / `.woff2`) from `cdn.jsdelivr.net`. No user identifiers or browsing data are attached to these static font requests.
