<div align="center">
  <img src="docs/images/promo-marquee-1400x560.png" alt="Rawan — Arabic & Persian Web Typography and Smart RTL" width="100%" />

  <br /><br />
  <img src="icon128.png" alt="Rawan Icon" width="80" height="80" />
  <h1>Rawan</h1>
  <p><strong>Readable Arabic &amp; Persian Web Fonts and Smart RTL — Without Breaking Page Layouts</strong></p>

  <p>
    <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-4f46e5?style=flat-square" />
    <img alt="Version" src="https://img.shields.io/badge/Version-1.4.0-0ea5e9?style=flat-square" />
    <img alt="Browsers" src="https://img.shields.io/badge/Chrome%20%7C%20Brave%20%7C%20Firefox%20%2B%20Android-6366f1?style=flat-square" />
    <img alt="License" src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" />
    <img alt="Privacy" src="https://img.shields.io/badge/100%25%20Offline%20%26%20Local-22c55e?style=flat-square" />
  </p>
</div>

---

## Overview

**Rawan** is a lightweight, 100% offline cross-browser extension (Manifest V3) for **Chrome, Brave, Edge, Firefox (macOS / Windows / Linux), and Firefox for Android**. It makes Arabic and Persian text comfortable to read across the web—especially on AI chat platforms (`ChatGPT`, `Claude`, `Gemini`, `AI Studio`, `Grok`, `DeepSeek`), documentation, and articles—while preserving page layouts and code blocks.

Unlike extensions that blindly force `direction: rtl` on an entire webpage, Rawan detects Arabic/Persian text blocks smartly, skips `flex` and `grid` layout containers, and keeps `<pre>` / `<code>` blocks strictly in LTR monospace.

---

## Screenshots

### Before & After (AI Chat & Code Blocks)
![Before and After comparison](docs/images/screenshot-1-before-after-1280x800.png)

### Per-Site Controls & Bilingual Interface (Arabic / Persian)
![Bilingual Popup Interface](docs/images/screenshot-2-popup-bilingual-1280x800.png)

### Instant Selected-Text Previewer & 6 Free Fonts
![Quick Text Previewer and Fonts](docs/images/screenshot-3-converter-1280x800.png)

---

## Key Features

- **Per-Site Activation:** Enable or disable Rawan independently per domain (`enabledSites` synced via `chrome.storage.sync`).
- **6 Free Open-Source Fonts (loaded lazily only on enabled sites):**
  - **Arabic:** `Cairo`, `IBM Plex Sans Arabic`, `Tajawal`
  - **Persian:** `Vazirmatn`, `Estedad`, `Arad`
- **Smart Language Detection:** Targets elements containing Arabic/Persian characters while leaving English UI and prose untouched.
- **Layout-Safe RTL:** Skips `flex`, `inline-flex`, `grid`, and `inline-grid` containers so navigation bars and page structures stay intact.
- **Dynamic Input Direction:** Switches `<textarea>`, `<input>`, and `[contenteditable]` editors to RTL while typing Arabic/Persian, and back to LTR for Latin text.
- **Code-Block Protection:** Excludes `<pre>` and `<code>` blocks from RTL and custom fonts.
- **Instant Text Previewer:** Automatically reads selected text on the active tab so you can preview it in your chosen font without touching the webpage.
- **Bilingual Popup UI:** Switch the extension panel between **العربية** and **فارسی** at any time.
- **Privacy-First:** Runs 100% locally in your browser with minimal permissions (`storage`, `activeTab`). See [PRIVACY.md](PRIVACY.md).

---

## Installation

### Chrome / Brave / Edge / Opera / Arc
1. Download `Rawan-chrome-brave-v1.4.0.zip` from **Releases** (or clone this repository) and extract it.
2. Open `chrome://extensions` (or `brave://extensions` in Brave / `edge://extensions` in Edge).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted folder (containing `manifest.json`).
5. Pin **Rawan** from the toolbar puzzle icon, visit any website, and toggle it on for that domain.

### Firefox (macOS, Windows, Linux & Firefox for Android)
1. Install directly from **Firefox Add-ons (AMO)** once published (works on both Desktop and Firefox for Android).
2. Or test locally on Desktop: download `Rawan-firefox-v1.4.0.zip`, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on...**, and select `manifest.json` inside the extracted zip.

### Build Both Browser Packages from Source
```bash
./scripts/build-packages.sh
```
This outputs `Rawan-chrome-brave-v1.4.0.zip` and `Rawan-firefox-v1.4.0.zip` in the parent directory.

---

## Repository Structure

```text
├── manifest.json         # Chromium Manifest V3 (Chrome, Brave, Edge, Arc)
├── manifest.firefox.json # Firefox MV3 (Desktop + Firefox for Android)
├── content.js            # Smart Arabic/Persian detector, local font loader, MutationObserver
├── content.css           # Base stylesheet
├── popup.html / .js      # Responsive bilingual popup (Settings + Quick Text Previewer)
├── fonts/                # Locally bundled .woff2 fonts (100% offline, zero CDN requests)
├── icon16/48/128.png     # Extension icons
├── scripts/              # Cross-browser ZIP packaging script
├── docs/images/          # Store promotional art, social preview, and screenshots
├── PRIVACY.md            # Privacy policy
├── LICENSE               # MIT License
└── src/                  # Optional interactive React web builder & playground
```

*(Optional web builder)* To run the interactive customization web app locally:
```bash
npm install
npm run dev
```

---

## Font Credits

- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) by Saber Rastikerdar (OFL)
- [Estedad](https://github.com/aminabedi68/Estedad) by Amin Abedi (OFL)
- [Arad](https://github.com/MohamadDarvishi/Arad) by Mohamad Darvishi (OFL)
- [Cairo](https://fonts.google.com/specimen/Cairo), [IBM Plex Sans Arabic](https://github.com/IBM/plex), and [Tajawal](https://fonts.google.com/specimen/Tajawal) via Fontsource / jsDelivr (OFL)

---

## العربية & فارسی

<details>
<summary><strong>العربية — نبذة سريعة وطريقة التثبيت</strong></summary>

**روان (Rawan)** إضافة خفيفة لمتصفح كروم لتحسين قراءة النصوص العربية والفارسية في المواقع ومنصات الذكاء الاصطناعي باستخدام ٦ خطوط مجانية مفتوحة المصدر (`Cairo`، `IBM Plex Sans Arabic`، `Tajawal`، `Vazirmatn`، `Estedad`، `Arad`) مع محاذاة ذكية لليمين (RTL) دون تغيير تصميم الصفحات أو الأكواد البرمجية.

**طريقة التثبيت:**
1. حمّل الملف المضغوط من قسم **Releases** وفك الضغط عنه.
2. افتح `chrome://extensions` في كروم وفعّل **Developer mode**.
3. اضغط **Load unpacked** واختر المجلد المستخرج.

</details>

<details>
<summary><strong>فارسی — معرفی کوتاه و راهنمای نصب</strong></summary>

**روان (Rawan)** یک افزونه سبک کروم برای خوانایی بهتر متون عربی و فارسی در وب‌سایت‌ها و پلتفرم‌های هوش مصنوعی است که ۶ فونت آزاد (`Vazirmatn`، `Estedad`، `Arad`، `Cairo`، `IBM Plex Sans Arabic`، `Tajawal`) و راست‌چین هوشمند (RTL) را بدون به‌هم‌ریختن چیدمان سایت‌ها و بلوک‌های کد اعمال می‌کند.

**نحوه نصب:**
1. فایل فشرده را از بخش **Releases** دانلود و استخراج (Extract) کنید.
2. در کروم به آدرس `chrome://extensions` بروید و گزینه **Developer mode** را روشن کنید.
3. روی **Load unpacked** کلیک کرده و پوشه اکسترکت‌شده را انتخاب کنید.

</details>
