import { ExtensionConfig, ExtensionFile, FontId, Language } from "../types";
import JSZip from "jszip";

// Persian fonts are free (OFL) and loaded from GitHub via jsDelivr.
// Arabic fonts are common Saudi web fonts, served from jsDelivr (Fontsource npm) — no Google Fonts dependency.
export const FONT_OPTIONS: Record<FontId, { lang: Language; label: string; family: string; css: string }> = {
  vazirmatn: {
    lang: "persian",
    label: "وزیرمتن (Vazirmatn)",
    family: "Vazirmatn",
    css: `@import url('https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css');`,
  },
  estedad: {
    lang: "persian",
    label: "استعداد (Estedad)",
    family: "Estedad",
    css: `@font-face {
  font-family: 'Estedad';
  src: url('https://cdn.jsdelivr.net/gh/aminabedi68/Estedad@8.5/fonts/Estedad%5Bwght%5D.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}`,
  },
  arad: {
    lang: "persian",
    label: "آراد (Arad)",
    family: "AradVF",
    css: `@font-face {
  font-family: 'AradVF';
  src: url('https://cdn.jsdelivr.net/gh/MohamadDarvishi/Arad@2.5.1/Fonts/Main_Fonts/AradVF.woff2') format('woff2');
  font-weight: 100 1000;
  font-display: swap;
}`,
  },
  cairo: {
    lang: "arabic",
    label: "قاهره (Cairo)",
    family: "Cairo Variable",
    css: `@import url('https://cdn.jsdelivr.net/npm/@fontsource-variable/cairo@5.3.0/index.css');`,
  },
  plexArabic: {
    lang: "arabic",
    label: "IBM Plex Sans Arabic",
    family: "IBM Plex Sans Arabic",
    css: `@import url('https://cdn.jsdelivr.net/npm/@fontsource/ibm-plex-sans-arabic@5.3.0/400.css');
@import url('https://cdn.jsdelivr.net/npm/@fontsource/ibm-plex-sans-arabic@5.3.0/500.css');
@import url('https://cdn.jsdelivr.net/npm/@fontsource/ibm-plex-sans-arabic@5.3.0/600.css');
@import url('https://cdn.jsdelivr.net/npm/@fontsource/ibm-plex-sans-arabic@5.3.0/700.css');`,
  },
  tajawal: {
    lang: "arabic",
    label: "تجوال (Tajawal)",
    family: "Tajawal",
    css: `@import url('https://cdn.jsdelivr.net/npm/@fontsource/tajawal@5.3.0/400.css');
@import url('https://cdn.jsdelivr.net/npm/@fontsource/tajawal@5.3.0/500.css');
@import url('https://cdn.jsdelivr.net/npm/@fontsource/tajawal@5.3.0/700.css');
@import url('https://cdn.jsdelivr.net/npm/@fontsource/tajawal@5.3.0/800.css');`,
  },
};

// All fonts always included so users can switch at runtime from the popup.
// @import statements must precede all other rules, so they are emitted first.
export const FONT_FACE_CSS = [
  ...Object.values(FONT_OPTIONS).filter((f) => f.css.startsWith("@import")),
  ...Object.values(FONT_OPTIONS).filter((f) => !f.css.startsWith("@import")),
]
  .map((f) => f.css)
  .join("\n\n");

export const getFontFamily = (id: string): string =>
  FONT_OPTIONS[id as FontId]?.family || FONT_OPTIONS.vazirmatn.family;

export const getFontsForLanguage = (lang: Language): [FontId, (typeof FONT_OPTIONS)[FontId]][] =>
  (Object.entries(FONT_OPTIONS) as [FontId, (typeof FONT_OPTIONS)[FontId]][]).filter(([, f]) => f.lang === lang);

const FONT_FAMILIES_JS = `{ ${Object.entries(FONT_OPTIONS)
  .map(([id, f]) => `${id}: "${f.family}"`)
  .join(", ")} }`;

export const DEFAULT_CONFIG: ExtensionConfig = {
  applyGlobally: true,
  language: "persian",
  fontFamily: "vazirmatn",
  forceRtl: true,
  rtlSmartDetection: true,
  lineHeight: 1.6,
  customDomains: ["chatgpt.com", "claude.ai", "grok.com", "aistudio.google.com", "z.ai", "deepseek.com"],
  includeInputs: true,
  excludeCodeBlocks: true,
  minPersianCharRatio: 0.05, // trigger RTL if at least 5% of characters are Persian
  enableShortcuts: true,
};

// Generates the collection of extension files based on user options
export function generateExtensionFiles(config: ExtensionConfig): ExtensionFile[] {
  const domainsFilter = config.applyGlobally
    ? ["<all_urls>"]
    : config.customDomains.map((d) => `*://*.${d}/*`);

  const manifest = {
    manifest_version: 3,
    name: "Rawan",
    version: "1.4.0",
    description: "Readable Arabic and Persian fonts (Cairo, IBM Plex Sans Arabic, Tajawal, Vazirmatn, Estedad, Arad) with smart RTL without breaking page layouts.",
    permissions: ["storage", "activeTab", "scripting"],
    action: {
      default_popup: "popup.html",
      default_icon: {
        "16": "icon16.png",
        "48": "icon48.png",
        "128": "icon128.png"
      }
    },
    content_scripts: [
      {
        matches: domainsFilter,
        css: ["content.css"],
        js: ["content.js"],
        run_at: "document_end"
      }
    ],
    icons: {
      "16": "icon16.png",
      "48": "icon48.png",
      "128": "icon128.png"
    }
  };

  const fontFamily = getFontFamily(config.fontFamily);
  const fontStack = `'${fontFamily}', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;

  const contentCss = `/* Free Persian & Arabic fonts, all served from jsDelivr and bundled for runtime switching */
${FONT_FACE_CSS}

/* Typeface only — direction, alignment and layout are never touched */
.rtl-vazir-active-font {
  font-family: ${fontStack} !important;
}
`;

  const contentJs = `/**
 * Arabic & Persian Font Extension Content Script (Rawan)
 * Applies the selected font to Persian/Arabic text only — never touches direction or layout.
 * Text inputs still switch to RTL while typing Persian/Arabic.
 */

// Sane defaults in case storage hasn't loaded
let settings = {
  enabled: true,
  fontFamily: "${config.fontFamily}",
  forceRtl: ${config.forceRtl},
  rtlSmartDetection: ${config.rtlSmartDetection},
  lineHeight: ${config.lineHeight},
  includeInputs: ${config.includeInputs},
  excludeCodeBlocks: ${config.excludeCodeBlocks},
  minPersianCharRatio: ${config.minPersianCharRatio}
};

// Selectable free fonts (all @font-face rules are bundled in content.css)
const FONT_FAMILIES = ${FONT_FAMILIES_JS};

// Regex to detect Persian/Arabic characters
const persianArabicRegex = /[\\u0600-\\u06FF\\u0750-\\u077F\\u0FB50-\\uFD3F\\uFE70-\\uFEFC]/;

// Load initial settings
chrome.storage.sync.get(["enabled", "settings"], (result) => {
  if (result.enabled !== undefined) {
    settings.enabled = result.enabled;
  }
  if (result.settings) {
    settings = { ...settings, ...result.settings };
  }
  if (settings.enabled) {
    initRTLAndFont();
  }
});

// Watch for setting updates from the popup
chrome.storage.onChanged.addListener((changes) => {
  let needsReapply = false;
  
  if (changes.enabled) {
    settings.enabled = changes.enabled.newValue;
    needsReapply = true;
  }
  if (changes.settings) {
    settings = { ...settings, ...changes.settings.newValue };
    needsReapply = true;
  }

  if (needsReapply) {
    if (settings.enabled) {
      applyToPage();
    } else {
      removeStyles();
    }
  }
});

function initRTLAndFont() {
  // Apply to existing page elements
  applyToPage();

  // Set up MutationObserver to handle dynamically streamed content (essential for ChatGPT, Claude, Grok, AI Studio, z.ai)
  const observer = new MutationObserver((mutations) => {
    if (!settings.enabled) return;
    
    let shouldScan = false;
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        shouldScan = true;
        break;
      }
    }
    
    if (shouldScan) {
      applyToPage();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Handle dynamic user inputs
  if (settings.includeInputs) {
    document.addEventListener("input", handleInputEvent, true);
    document.addEventListener("focus", handleInputEvent, true);
  }
}

// Check if a string contains significant Persian/Arabic text
function hasPersianArabic(text) {
  if (!text) return false;
  // Strip code, tags, URLs for cleaner detection
  const cleanText = text.replace(/https?:\\/\\/\\S+/g, "").replace(/<code>[\\s\\S]*?<\\/code>/gi, "");
  
  if (cleanText.length === 0) return false;
  
  const matches = cleanText.match(persianArabicRegex);
  if (!matches) return false;

  // Simple length/ratio check
  const persianCount = (cleanText.match(/[\\u0600-\\u06FF]/g) || []).length;
  const ratio = persianCount / cleanText.replace(/\\s/g, "").length;
  return ratio >= settings.minPersianCharRatio;
}

// Flex/grid containers reorder their children when direction flips, so they are never forced RTL
function isFlexOrGrid(el) {
  const display = getComputedStyle(el).display;
  return display === "flex" || display === "inline-flex" || display === "grid" || display === "inline-grid";
}

// Style applying logic
function applyToPage() {
  if (!settings.enabled) return;

  // Inject or update page-wide settings style
  let styleEl = document.getElementById("rtl-vazir-global-style");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "rtl-vazir-global-style";
    document.head.appendChild(styleEl);
  }
  const fontFamily = FONT_FAMILIES[settings.fontFamily] || FONT_FAMILIES.vazirmatn;
  styleEl.textContent = \`
    .rtl-vazir-active-font {
      font-family: '\\\${fontFamily}', -apple-system, sans-serif !important;
      line-height: \\\${settings.lineHeight} !important;
    }
    .rtl-vazir-force-rtl {
      direction: rtl !important;
      text-align: right !important;
    }
  \`;

  // Scan text elements
  // Target generic paragraphs, divs, list items, spans, and markdown outputs
  const textContainers = document.querySelectorAll(
    "p, li, span, h1, h2, h3, h4, h5, h6, article, blockquote, div"
  );

  textContainers.forEach((el) => {
    // Avoid breaking code elements or pre blocks
    if (settings.excludeCodeBlocks && (el.closest("pre") || el.closest("code") || el.tagName === "PRE" || el.tagName === "CODE")) {
      return;
    }

    // Layout protection: elements wrapping block-level children are left alone,
    // their inner text elements are processed individually.
    const hasBlockChildren = Array.from(el.children).some(child => 
      !["SPAN", "A", "STRONG", "EM", "B", "I", "U", "CODE", "SUB", "SUP", "BR"].includes(child.tagName)
    );
    if (hasBlockChildren) {
      return;
    }

    const text = el.innerText || el.textContent || "";
    const applies = settings.rtlSmartDetection ? hasPersianArabic(text) : text.trim().length > 0;
    if (!applies) return;

    el.classList.add("rtl-vazir-active-font");

    // Right-align the text itself. Flex/grid containers are skipped because
    // flipping their direction would reorder their children and break layouts.
    if (settings.forceRtl && !isFlexOrGrid(el)) {
      el.classList.add("rtl-vazir-force-rtl");
    }
  });

  // Handle Input text boxes, Textareas, and contenteditables
  if (settings.includeInputs) {
    const inputs = document.querySelectorAll("textarea, input, [contenteditable], [role='textbox'], .ProseMirror");
    inputs.forEach((input) => {
      styleInput(input);
    });
  }
}

function styleInput(input) {
  if (!input) return;
  // Exclude code elements within contenteditables if specified
  if (settings.excludeCodeBlocks && input.closest("pre")) {
    return;
  }

  const value = input.value || input.innerText || input.textContent || "";
  if (hasPersianArabic(value)) {
    input.classList.add("rtl-vazir-active-font");
    input.setAttribute("dir", "rtl");
    input.style.setProperty("direction", "rtl", "important");
    input.style.setProperty("text-align", "right", "important");
  } else if (value.trim().length > 0) {
    // English or other, revert to LTR
    input.setAttribute("dir", "ltr");
    input.style.setProperty("direction", "ltr", "important");
    input.style.setProperty("text-align", "left", "important");
  }
}

function handleInputEvent(e) {
  if (!settings.enabled || !settings.includeInputs) return;
  const target = e.target;
  if (!target) return;
  
  // Robust check for any typing element
  if (
    target.tagName === "TEXTAREA" || 
    target.tagName === "INPUT" || 
    target.getAttribute("contenteditable") !== null ||
    target.getAttribute("role") === "textbox" ||
    target.classList.contains("ProseMirror") ||
    target.closest("[contenteditable='true']")
  ) {
    styleInput(target.closest("[contenteditable='true']") || target);
  }
}

function removeStyles() {
  const globalStyle = document.getElementById("rtl-vazir-global-style");
  if (globalStyle) {
    globalStyle.remove();
  }

  const elements = document.querySelectorAll(".rtl-vazir-active-font, .rtl-vazir-force-rtl");
  elements.forEach((el) => {
    el.classList.remove("rtl-vazir-active-font", "rtl-vazir-force-rtl");
  });

  const inputs = document.querySelectorAll("textarea, input, [contenteditable], [role='textbox'], .ProseMirror");
  inputs.forEach((input) => {
    input.removeAttribute("dir");
    input.style.setProperty("direction", "", "");
    input.style.setProperty("text-align", "", "");
    input.classList.remove("rtl-vazir-active-font");
  });
}
`;

  const fontOptionsHtml = Object.entries(FONT_OPTIONS)
    .map(([id, f]) => `<option value="${id}" data-lang="${f.lang}"${config.fontFamily === id ? " selected" : ""}>${f.label}</option>`)
    .join("\n          ");

  const popupHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    /* Free Persian & Arabic fonts — all served from jsDelivr */
${FONT_FACE_CSS}

    body {
      width: 320px;
      margin: 0;
      font-family: 'Vazirmatn', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
      background-color: #fcfcfc;
      color: #1a1a1a;
      direction: rtl;
      text-align: right;
    }
    .header {
      background-color: #1e293b;
      color: #ffffff;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .header h2 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
    }
    .badge {
      font-size: 10px;
      background: #4f46e5;
      color: white;
      padding: 3px 8px;
      border-radius: 12px;
      font-weight: bold;
    }
    
    /* Tabs Layout */
    .tabs {
      display: flex;
      border-bottom: 1px solid #e2e8f0;
      background-color: #f1f5f9;
    }
    .tab-btn {
      flex: 1;
      background: none;
      border: none;
      padding: 10px 12px;
      font-size: 13px;
      font-weight: 600;
      color: #64748b;
      cursor: pointer;
      text-align: center;
      border-bottom: 2.5px solid transparent;
      transition: all 0.2s;
      font-family: 'Vazirmatn', sans-serif !important;
    }
    .tab-btn:hover {
      color: #1e293b;
      background-color: #f8fafc;
    }
    .tab-btn.active {
      color: #4f46e5;
      border-bottom-color: #4f46e5;
      background-color: #ffffff;
    }
    
    .tab-content {
      display: none;
    }
    .tab-content.active {
      display: block;
    }

    .content {
      padding: 16px;
    }
    .switch-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
    }
    .switch {
      position: relative;
      display: inline-block;
      width: 44px;
      height: 24px;
    }
    .switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }
    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: #cbd5e1;
      transition: .3s;
      border-radius: 24px;
    }
    .slider:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      transition: .3s;
      border-radius: 50%;
    }
    input:checked + .slider {
      background-color: #4f46e5;
    }
    input:checked + .slider:before {
      transform: translateX(20px);
    }
    .group-title {
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      margin-bottom: 8px;
      letter-spacing: 0.5px;
    }
    .setting-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .setting-item label {
      font-size: 13px;
    }
    .setting-item input[type="number"], .setting-item select {
      width: 60px;
      padding: 4px;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      font-size: 12px;
      text-align: center;
      font-family: 'Vazirmatn', sans-serif;
    }
    .setting-item select {
      width: 80px;
    }
    .footer {
      font-size: 11px;
      color: #94a3b8;
      text-align: center;
      margin-top: 16px;
      padding-top: 8px;
      border-top: 1px solid #f1f5f9;
    }
    
    /* Converter Styles */
    .converter-container {
      display: flex;
      flex-direction: column;
    }
    .converter-textarea {
      width: 100%;
      height: 80px;
      box-sizing: border-box;
      padding: 8px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 13px;
      font-family: 'Vazirmatn', sans-serif !important;
      resize: vertical;
      margin-bottom: 12px;
      direction: rtl;
      text-align: right;
      outline: none;
      transition: border-color 0.2s;
    }
    .converter-textarea:focus {
      border-color: #4f46e5;
    }
    .converter-preview {
      min-height: 90px;
      max-height: 180px;
      overflow-y: auto;
      border: 1px solid #e2e8f0;
      background-color: #fff;
      border-radius: 6px;
      padding: 10px;
      font-size: 13.5px;
      line-height: 1.6;
      direction: rtl;
      text-align: right;
      white-space: pre-wrap;
      font-family: 'Vazirmatn', sans-serif !important;
      color: #1e293b;
    }
    .placeholder-text {
      color: #94a3b8;
      font-style: italic;
    }
  </style>
</head>
<body>
  <div class="header">
    <h2 id="header-title" data-i18n="title">Rawan - ابزار کمکی وب</h2>
    <div style="display: flex; align-items: center; gap: 8px;">
      <select id="ui-language" title="زبان افزونه / لغة الإضافة" style="background: #334155; color: #ffffff; border: 1px solid #475569; border-radius: 6px; font-size: 11px; padding: 3px 6px; font-family: 'Vazirmatn', Tahoma, sans-serif; cursor: pointer;">
        <option value="persian"${config.language === "persian" ? " selected" : ""}>فارسی</option>
        <option value="arabic"${config.language === "arabic" ? " selected" : ""}>العربية</option>
      </select>
      <span class="badge" id="status-badge" data-i18n="badge_active">فعال</span>
    </div>
  </div>

  <div class="tabs">
    <button class="tab-btn active" id="btn-settings" data-i18n="tab_settings">تنظیمات</button>
    <button class="tab-btn" id="btn-converter" data-i18n="tab_converter">مبدل سریع متن</button>
  </div>

  <div class="content">
    <!-- Tab 1: Settings -->
    <div id="tab-settings" class="tab-content active">
      <div class="switch-container">
        <div>
          <span style="font-weight: 600; font-size: 13px;" data-i18n="enable_site">فعال‌سازی برای این سایت</span>
          <div id="site-name" style="font-size: 10px; color: #64748b; margin-top: 2px; direction: ltr; text-align: left;">-</div>
        </div>
        <label class="switch">
          <input type="checkbox" id="global-toggle">
          <span class="slider"></span>
        </label>
      </div>

      <div class="group-title" data-i18n="group_font">تنظیمات ظاهر فونت</div>
      
      <div class="setting-item">
        <label data-i18n="line_height">فاصله خطوط (Line-height)</label>
        <input type="number" id="line-height" step="0.1" min="1" max="2.5" value="${config.lineHeight}">
      </div>

      <div class="setting-item">
        <label data-i18n="font">فونت متون (Font)</label>
        <select id="font-family" style="width: 110px;">
          ${fontOptionsHtml}
        </select>
      </div>

      <div class="setting-item">
        <label data-i18n="force_rtl">راست‌چین کردن متون (RTL)</label>
        <input type="checkbox" id="force-rtl" ${config.forceRtl ? "checked" : ""}>
      </div>

      <div class="setting-item">
        <label data-i18n="smart_detect">تشخیص هوشمند زبان</label>
        <input type="checkbox" id="smart-detect" ${config.rtlSmartDetection ? "checked" : ""}>
      </div>

      <div class="setting-item">
        <label data-i18n="include_inputs">اعمال روی جعبه‌های متن</label>
        <input type="checkbox" id="include-inputs" ${config.includeInputs ? "checked" : ""}>
      </div>

      <div class="setting-item">
        <label data-i18n="exclude_code">مستثنی کردن کدهای برنامه‌نویسی</label>
        <input type="checkbox" id="exclude-code" ${config.excludeCodeBlocks ? "checked" : ""}>
      </div>

      <div class="footer" data-i18n="footer_settings">
        تنظیمات به طور خودکار ذخیره و اعمال می‌شوند.
      </div>
    </div>

    <!-- Tab 2: Converter -->
    <div id="tab-converter" class="tab-content">
      <div class="converter-container">
        <div class="group-title" data-i18n="converter_input_title">متن ورودی (Paste کنید یا بنویسید)</div>
        <textarea id="converter-input" class="converter-textarea" data-i18n-placeholder="converter_placeholder" placeholder="متنی را برای نمایش با فونت انتخابی اینجا بنویسید یا وارد کنید..."></textarea>
        
        <div class="group-title" data-i18n="converter_preview_title">پیش‌نمایش با فونت انتخابی</div>
        <div id="converter-preview" class="converter-preview">
          <span class="placeholder-text" data-i18n="converter_empty">متنی وارد نشده است. در صورت انتخاب متن در صفحه، خودکار اینجا قرار می‌گیرد.</span>
        </div>
      </div>
      <div class="footer" data-i18n="footer_converter">
        نمایش فوری متن بدون دستکاری قالب اصلی وب‌سایت.
      </div>
    </div>
  </div>

  <script src="popup.js"></script>
</body>
</html>
`;

  const popupJs = `/**
 * Popup panel script (Rawan). Handles user toggles, communicates changes, and provides quick text converter.
 */

document.addEventListener("DOMContentLoaded", () => {
  const globalToggle = document.getElementById("global-toggle");
  const statusBadge = document.getElementById("status-badge");
  const lineHeightInput = document.getElementById("line-height");
  const uiLanguageInput = document.getElementById("ui-language");
  const fontFamilyInput = document.getElementById("font-family");
  const forceRtlInput = document.getElementById("force-rtl");
  const smartDetect = document.getElementById("smart-detect");
  const includeInputs = document.getElementById("include-inputs");
  const excludeCode = document.getElementById("exclude-code");

  const FONT_FAMILIES = ${FONT_FAMILIES_JS};

  // Extension UI translations (fa / ar)
  const I18N = {
    persian: {
      title: "Rawan - ابزار کمکی وب",
      badge_active: "فعال",
      badge_inactive: "غیرفعال",
      tab_settings: "تنظیمات",
      tab_converter: "مبدل سریع متن",
      enable_site: "فعال‌سازی برای این سایت",
      group_font: "تنظیمات ظاهر فونت",
      line_height: "فاصله خطوط (Line-height)",
      font: "فونت متون (Font)",
      force_rtl: "راست‌چین کردن متون (RTL)",
      smart_detect: "تشخیص هوشمند زبان",
      include_inputs: "اعمال روی جعبه‌های متن",
      exclude_code: "مستثنی کردن کدهای برنامه‌نویسی",
      footer_settings: "تنظیمات به طور خودکار ذخیره و اعمال می‌شوند.",
      converter_input_title: "متن ورودی (Paste کنید یا بنویسید)",
      converter_placeholder: "متنی را برای نمایش با فونت انتخابی اینجا بنویسید یا وارد کنید...",
      converter_preview_title: "پیش‌نمایش با فونت انتخابی",
      converter_empty: "متنی وارد نشده است. در صورت انتخاب متن در صفحه، خودکار اینجا قرار می‌گیرد.",
      footer_converter: "نمایش فوری متن بدون دستکاری قالب اصلی وب‌سایت."
    },
    arabic: {
      title: "Rawan - أداة الويب المساعدة",
      badge_active: "مفعّل",
      badge_inactive: "معطّل",
      tab_settings: "الإعدادات",
      tab_converter: "محوّل النص السريع",
      enable_site: "تفعيل في هذا الموقع",
      group_font: "إعدادات الخط",
      line_height: "تباعد الأسطر (Line-height)",
      font: "خط النصوص (Font)",
      force_rtl: "محاذاة النصوص لليمين (RTL)",
      smart_detect: "الكشف الذكي عن اللغة",
      include_inputs: "تطبيق على حقول الإدخال",
      exclude_code: "استثناء الأكواد البرمجية",
      footer_settings: "تُحفظ الإعدادات وتُطبَّق تلقائيًا.",
      converter_input_title: "النص المُدخل (الصق أو اكتب)",
      converter_placeholder: "اكتب أو الصق نصًا هنا لعرضه بالخط المختار...",
      converter_preview_title: "معاينة بالخط المختار",
      converter_empty: "لم يُدخل أي نص بعد. عند تحديد نص في الصفحة سيظهر هنا تلقائيًا.",
      footer_converter: "عرض فوري للنص دون المساس بتصميم الموقع الأصلي."
    }
  };
  let currentLang = uiLanguageInput.value;

  // Tab switching elements
  const btnSettings = document.getElementById("btn-settings");
  const btnConverter = document.getElementById("btn-converter");
  const tabSettings = document.getElementById("tab-settings");
  const tabConverter = document.getElementById("tab-converter");

  // Converter elements
  const converterInput = document.getElementById("converter-input");
  const converterPreview = document.getElementById("converter-preview");
  const siteNameEl = document.getElementById("site-name");

  let currentHostname = "";

  // Load saved settings
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs && tabs[0] && tabs[0].url) {
      try {
        const url = new URL(tabs[0].url);
        currentHostname = url.hostname;
        siteNameEl.textContent = currentHostname;
      } catch (e) {
        siteNameEl.textContent = "ناشناخته";
      }
    }

    chrome.storage.sync.get(["enabledSites", "settings"], (result) => {
      let isEnabled = false;
      if (result.enabledSites && Array.isArray(result.enabledSites)) {
        isEnabled = result.enabledSites.includes(currentHostname);
      }
      globalToggle.checked = isEnabled;
      updateBadge(isEnabled);
      
      if (result.settings) {
        const s = result.settings;
        if (s.lineHeight) lineHeightInput.value = s.lineHeight;
        if (s.language) uiLanguageInput.value = s.language;
        if (s.fontFamily) fontFamilyInput.value = s.fontFamily;
        if (s.forceRtl !== undefined) forceRtlInput.checked = s.forceRtl;
        if (s.rtlSmartDetection !== undefined) smartDetect.checked = s.rtlSmartDetection;
        if (s.includeInputs !== undefined) includeInputs.checked = s.includeInputs;
        if (s.excludeCodeBlocks !== undefined) excludeCode.checked = s.excludeCodeBlocks;
      }
      applyLanguage(uiLanguageInput.value);
    });
  });

  // Translate the whole popup and show only the fonts of the selected language
  function applyLanguage(lang) {
    currentLang = lang;
    const dict = I18N[lang] || I18N.persian;
    document.documentElement.lang = lang === "arabic" ? "ar" : "fa";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) el.placeholder = dict[key];
    });
    updateBadge(globalToggle.checked);
    filterFontOptions(lang);
    applyPreviewFont();
    updatePreview(converterInput.value);
  }

  // Show only the fonts belonging to the currently selected language
  function filterFontOptions(lang) {
    const options = Array.from(fontFamilyInput.options);
    options.forEach((opt) => { opt.hidden = opt.dataset.lang !== lang; });
    if (fontFamilyInput.selectedOptions[0] && fontFamilyInput.selectedOptions[0].hidden) {
      const firstMatch = options.find((opt) => !opt.hidden);
      if (firstMatch) fontFamilyInput.value = firstMatch.value;
    }
  }

  // Save on change and update
  function saveSettings() {
    const settings = {
      lineHeight: parseFloat(lineHeightInput.value) || ${config.lineHeight},
      language: uiLanguageInput.value,
      fontFamily: fontFamilyInput.value,
      forceRtl: forceRtlInput.checked,
      rtlSmartDetection: smartDetect.checked,
      includeInputs: includeInputs.checked,
      excludeCodeBlocks: excludeCode.checked,
      minPersianCharRatio: 0.05
    };

    applyPreviewFont();
    chrome.storage.sync.set({ settings });
  }

  // Preview the currently selected font inside the converter panel
  function applyPreviewFont() {
    const family = FONT_FAMILIES[fontFamilyInput.value] || FONT_FAMILIES.vazirmatn;
    converterPreview.style.fontFamily = \`'\${family}', 'Vazirmatn', sans-serif\`;
  }

  globalToggle.addEventListener("change", () => {
    const isEnabled = globalToggle.checked;
    
    chrome.storage.sync.get(["enabledSites"], (result) => {
      let sites = result.enabledSites && Array.isArray(result.enabledSites) ? result.enabledSites : [];
      
      if (isEnabled && currentHostname) {
        if (!sites.includes(currentHostname)) {
          sites.push(currentHostname);
        }
      } else if (!isEnabled && currentHostname) {
        sites = sites.filter(s => s !== currentHostname);
      }
      
      chrome.storage.sync.set({ enabledSites: sites });
    });
    
    updateBadge(isEnabled);
  });

  lineHeightInput.addEventListener("input", saveSettings);
  fontFamilyInput.addEventListener("change", saveSettings);
  uiLanguageInput.addEventListener("change", () => {
    applyLanguage(uiLanguageInput.value);
    saveSettings();
  });
  forceRtlInput.addEventListener("change", saveSettings);
  smartDetect.addEventListener("change", saveSettings);
  includeInputs.addEventListener("change", saveSettings);
  excludeCode.addEventListener("change", saveSettings);

  function updateBadge(enabled) {
    const dict = I18N[currentLang] || I18N.persian;
    if (enabled) {
      statusBadge.textContent = dict.badge_active;
      statusBadge.style.backgroundColor = "#4f46e5";
    } else {
      statusBadge.textContent = dict.badge_inactive;
      statusBadge.style.backgroundColor = "#ef4444";
    }
  }

  // Tabs Switching Logic
  function switchTab(tabId) {
    if (tabId === "tab-settings") {
      btnSettings.classList.add("active");
      btnConverter.classList.remove("active");
      tabSettings.classList.add("active");
      tabConverter.classList.remove("active");
    } else {
      btnSettings.classList.remove("active");
      btnConverter.classList.add("active");
      tabSettings.classList.remove("active");
      tabConverter.classList.add("active");
    }
  }

  btnSettings.addEventListener("click", () => switchTab("tab-settings"));
  btnConverter.addEventListener("click", () => switchTab("tab-converter"));

  // Live Text Converter
  function updatePreview(text) {
    if (text && text.trim().length > 0) {
      converterPreview.textContent = text;
      converterPreview.style.color = "#1e293b";
      converterPreview.style.fontStyle = "normal";
    } else {
      const dict = I18N[currentLang] || I18N.persian;
      converterPreview.innerHTML = '<span class="placeholder-text">' + dict.converter_empty + '</span>';
    }
  }

  converterInput.addEventListener("input", () => {
    updatePreview(converterInput.value);
  });

  // Automatically read selected text from active web page
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs && tabs[0] && tabs[0].id) {
      const url = tabs[0].url || "";
      if (url.startsWith("http://") || url.startsWith("https://")) {
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          func: () => window.getSelection().toString()
        }).then((results) => {
          if (results && results[0] && results[0].result) {
            const selectedText = results[0].result.trim();
            if (selectedText.length > 0) {
              converterInput.value = selectedText;
              updatePreview(selectedText);
              switchTab("tab-converter");
            }
          }
        }).catch((err) => {
          console.log("Could not fetch active selection: ", err);
        });
      }
    }
  });
});
`;

  const readme = `# Rawan — Arabic & Persian Font Chrome Extension

این افزونه فونت خوانا و تمیز فارسی/عربی را روی متون وب‌سایت‌ها اعمال می‌کند، بدون دستکاری چیدمان، تراز یا استایل صفحات. برای پنل‌های هوش مصنوعی و سایت‌های خبری بسیار مناسب است.

## نحوه نصب افزونه در گوگل کروم:

1. فایل زیپ را از سایت دانلود کرده و آن را در یک پوشه دلخواه استخراج (Extract) کنید.
2. مرورگر کروم را باز کرده و به آدرس \`chrome://extensions\` بروید.
3. در گوشه سمت راست بالا، گزینه **Developer mode** را فعال کنید.
4. بر روی دکمه **Load unpacked** کلیک کنید.
5. پوشه‌ای که فایل‌های افزونه را در آن استخراج کرده بودید را انتخاب کنید.
6. افزونه با موفقیت نصب شد! حالا می‌توانید آن را به نوار ابزار سنجاق (Pin) کرده و استفاده کنید.

## ویژگی‌ها:
- تغییر زبان کل افزونه از هدر پنل: **فارسی** (Vazirmatn، Estedad، Arad) یا **العربیة** (Cairo، IBM Plex Sans Arabic، Tajawal) — همه رایگان؛ فونت‌ها از jsDelivr بارگذاری می‌شوند (بدون وابستگی به گوگل‌فونت).
- فونت و راست‌چینی روی **هر متن فارسی یا عربی** صفحه اعمال می‌شود؛ فرقی نمی‌کند کدام زبان در پنل انتخاب شده باشد.
- متن‌های فارسی/عربی خودکار راست‌چین می‌شوند؛ عناصر flex/grid دست‌نخورده می‌مانند تا چیدمان سایت‌ها به هم نریزد (قابل خاموش‌کردن از پنل).
- راست‌به‌چین شدن خودکار جعبه‌های متنی و فیلدهای ورودی فقط هنگام تایپ فارسی/عربی.
- سازگاری کامل با فرآیندهای استریمینگ وب‌سایت‌های هوش مصنوعی (ChatGPT, Gemini, Claude, Grok, z.ai).
- مستثنی کردن کدهای برنامه‌نویسی برای خوانایی کامل لایوت کدها.
`;

  return [
    {
      name: "manifest.json",
      content: JSON.stringify(manifest, null, 2),
      description: "Manifest configuration specifying extension metadata, permissions, and service links.",
      language: "json",
    },
    {
      name: "content.js",
      content: contentJs,
      description: "Injectable script that observes DOM updates, applies the chosen font to Persian/Arabic texts, and keeps layout untouched.",
      language: "javascript",
    },
    {
      name: "content.css",
      content: contentCss,
      description: "Content styles bundling free Persian and Arabic fonts from jsDelivr, available for runtime switching.",
      language: "css",
    },
    {
      name: "popup.html",
      content: popupHtml,
      description: "The lightweight UI panel popup layout rendered when the user clicks the extension toolbar icon.",
      language: "html",
    },
    {
      name: "popup.js",
      content: popupJs,
      description: "UI actions script loaded in the popup panel, syncing user options with chrome storage.",
      language: "javascript",
    },
    {
      name: "README.md",
      content: readme,
      description: "Easy installation steps and setup instructions in Persian.",
      language: "markdown",
    },
  ];
}

// Generates and downloads the ZIP file containing all extension components
export async function downloadExtensionZip(config: ExtensionConfig, onComplete: () => void) {
  const zip = new JSZip();
  const files = generateExtensionFiles(config);

  // Add primary files
  files.forEach((file) => {
    zip.file(file.name, file.content);
  });

  // Base64 encoded beautiful RTL icons (16, 48, 128)
  const icon16_base64 = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAACXBIWXMAAAsTAAALEwEAmpwYAAABuElEQVQ4jZXTTU8aURQG4Lvyx/QnQMvwMaxVCCJNoRoaMWqxfKMxpZImIsa2JuzUuDHuceXCja1tF01040+QmWHmzgyS2mFD3uaSeDOlQyuTvMvnnHvPnUMikZuJaVHaDostKRKUMCNKiIoyYgEZzwMyXgRkxP0KEn4Fc34F8z4FSa/SSgpKjVkSCkq1cFDCo7GvjVfeNha8baQEpUbG6mzHLB5VJk64OKfhx+ceVkLqSLwoqFgSVBAn3NH7g6RD6j/xMisQteHqG4qf3f4gB/U77OQN7OZN7OZMfMyZ+JAxkZ+kHL/2qCD2OxtaH//7ri56HKc9Goh9YO9XdX6Co3qXd/7Eku1gL2OiNEk5Xn2mgQxPe/0l5TPITWl/3dmOM6xA3OGpNhIU15c9bKUMbMR0vI3pqMR0vJvVkQ1QjrOsQGLEO5+d3DvO4Pz4F8f5pxRk1DuviNofnTdnDVSjBgp+ynGBFZgfwo2yiS+n1iCXpxa+PqRp4VvTwn7xjuMiK8AWw965UeqMxN+bFg4LXY5Lbu2WsK1y+sOGp20/NsNlN0XZRbcIW0m2VSmh3RoDt9ZctFZ5gonfp12+1+kVT74AAAAASUVORK5CYII=";
  const icon48_base64 = "iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAACXBIWXMAAAsTAAALEwEAmpwYAAAD3klEQVRogdWaWU8TURTH56uYqJ9BC8xMYWpC9EGq4q7QFijYAgWUNtEH9jXGRGNYfASXT+CDWvTNKD5oImA06ANtZ2+lrLVwzJ3OYOliZ2A6MCf5pylPv9+dMzf3cIthOarqVMhmt4Un7VR4wU6FVs7bwoByAYUKQ3VaLsq5REWkXK5I5Yqcq3KuyblensqNcnonN+XUoFhpqJXjIOkVh5Wed5KRiVqCprBCdbZi6XgVtfTObgvDOTkHBm9NxSmFAZeVASdBv23A2WM54e22MG6nQuJhhXeRDNSR6JMWXThblrXyZoCvk1NPMIKTYI7+63kqFDQNPJlKA0G/S39hzQVPplJP0hVYFRV+YkZ4N4GeAjOOoa3SjPBugoFGnJnH7LZQ3JTwBAtunI1jesG7ztBwz81D3WnaEPhGgoUmggVMD/juZgGWY1uACn3ereMNgW9CAnrAr69uQ3q9n1k3BP6WJKAzfLpAseFvIQG94dHfUAsZAe/B0wS0wHc18znhN9a3YcAnGgbvUQTMCu9FAmaG9yoCauDHhmKQTGaxw1YSYPFbAr5+2oSvs/kzpyLzs5swG9yAPoeoCl4SUAPvqWZgO3vhi1bx2Ba0VXIF4ZsVgULHg8mRGBhdw+5oQfhmnANMzdnGe8H4J9BeyRWEb1EE1BzMJgbzvwM/FxJ77vn5jHwKbkC/Q1QF31LGAablVNnjFWAtzy405BOLutt4c8C3KgJajsS9/5EY9kUNhW9FAns5z/d58kuMtEYNg/cpAnsZRvq9+c9CXU7BEHgfEtjPJDWQR+JDcN0Q+DZFYD9j4KBXzJL4KAsUG74NCegxww55RGnvVvbwbqdgCHy7IqDHDOupZKGvQYCHgRhMjS7vyrScpxl5NpKdR74YtBDq4NtLOcD0HMBfTq+CHvVqak0VfEe6gB4zbPjXH10EIj+TquA7SvmUgF4DuF5P4PXUmip4SUDP/x40kgw88EU19fxzKXF4Iedxawx8uDr424rAQUxSWneb9hzwkoCZ4e9IAiaGv4ME9gLf4xTg+5cEcKGkqvAasvg5AaO1UVXwnSWygNaVR/DFrMXPCVXwskAkrrVtjBDoUAHfWcL9xmpJekFrz/c6BPhRoIW0tA2f0UL3a6IF4f1SuDnMYY1MmuWF7dwFz4Pfwo9h6AbcjPAB9P0kVy7dVDoJ5k0meDY8qxGe0wjPa4L3W/i3O/fErrLIERfJcGZZeX8JJ/hPpF10SxI4W4ZuwA/9ypfwQsAi7v6pgVLohxT1JDNzeFeeD2atfK5CN+DoEtlNMHPoKvOg4DstfBxtlQELP77zwmbUX36hb+fSnZJYAAAAAElFTkSuQmCC";
  const icon128_base64 = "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";

  function base64ToUint8Array(base64: string): Uint8Array {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes;
  }

  zip.file("icon16.png", base64ToUint8Array(icon16_base64), { binary: true });
  zip.file("icon48.png", base64ToUint8Array(icon48_base64), { binary: true });
  zip.file("icon128.png", base64ToUint8Array(icon128_base64), { binary: true });

  const content = await zip.generateAsync({ type: "blob" });
  
  // Trigger file download
  const url = window.URL.createObjectURL(content);
  const link = document.createElement("a");
  link.href = url;
  link.download = `rtl_vazirmatn_chrome_extension.zip`;
  document.body.appendChild(link);
  link.click();
  
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
  onComplete();
}
