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
  const icon16_base64 = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADBUlEQVQ4ja3T20+TBxzGcS/5D5YsMUtWCtI6aIEefFtbWutom2E6DTgUJ8NTJYgwYR5INcFkC0iyq8WrzWxZtmQX2yQSZzJo+770RN++PWyBgXNmjnJyRichUdf2u7vW+/n8AZ88ye/3bNv2KmI/GqwyuEPjxrdDT20eCadHKrV6I3g9EfZ5Yxzwxmn3xEud7gSHXInNI87ktRtX7leVAWNreELnUKi3hAqNwgzN5iCGpiAWUxibQcTRKOLSS7h1Em36eOGw+S4ftCSvlQGTS3qkE4IYrDMlkxCixS6yzxPBYRbxWGbx2aIcsEbpsMRob44VDuqSHLdk7pcBiytcahKCCNYw+oYZxj5eYPnBJl3vJpDjD/nn8TPW8ltsPn3Oj1/8yX5VhDMt6WIZsO0Jl0y7QliFMFZDmE7fHJfO5LBrwvS2pxg5kWOkO8doz68MulN07Uhw1qJQBlocIoI5hMMislsXZuBEmts3V7gzucqt71a49W2eqW/yzHy/xmfDixxRJRjcla4ATruI3SSyV5BwNopc8OeITm8Qm94gcnud2cl1pJtrJO885POLS3S/OceQKVsB9toknCaJVmMEa3WIzj1x/L4kttdCHLMluHwoS6Ajx+h7OYZtaU6pUww1ZyqA2yrRaojwjjHCRGCBnyf/4sG9Jwy2pfh64g+K/xZ4vP6MF8+LTN/Ic3K7zAX9Sw3ads+W7DUi18fu8vfqFr/PPyH4wzL9rhTd2jn6zTIDRoVzBoUBrcLZ6gyX3sqUyoBPiBW9ulmCUyuIU8tsrG5x/eIS+1+P4m+QOVUnc7pWoU+dZlCdYUiV4bLml8oZfca5RweFOF99ulCM/rTKl5/co0eX5OROmdNahT6NQn9dhnO1WT5SZwsB1TxX1YuVR2o3xifeNy1xTFAKnXVxOt5IcFwr49fK9Nal6K9N82FNlmF1lkD1YmG8Zo2rNb+Nl4Gj9mDV4ebEWFd9PN+jT+JvkultkOmrlxnYqTCkSXNek2FkR4aAKpcfVc2PXbG/NKb/k/8AB+Huq1HlubwAAAAASUVORK5CYII=";
  const icon48_base64 = "iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAReElEQVRoge1Z52+VZ54l83+sErfbe69uuGAb94KNbVzA3ZhiWEoAk0BgMrvazIfJMJEyq50PK600UjIkml0l2L7tbbcXm56QUGKchFBCEgLY96ye570uWa1vyGo/5pGO3usi3fM77/md5/c+76ZNv65f1///mpqa+s2mTXiJfB49dLGwtT/8Tv2O0KXmntCP2/oi2NYXRkd/GF27wujeGUXPQAy9gzHsHIpjYDiGwZE4RkYSGB1NYmwkjvHRJPaOpSj2jyaxfyyJybEUDo6m8I8jczg0LOIw+TyY+vFgf/LykYH5d/509lahyAgvTU3hNy9IXvzH0ckbL5c2+c9btgSgKwum5Q4PpJaPITF9BLn5YyjNH0NlvgCV8WOoTRcodKYL0BtmYDBMw6i/IMIwDbN+Bhb9DGy6GTh0s3BSzMCtnUGRZhZFagIPSjUelGm9qDZyaHOn0t3lMYy3xs6/e2rh5fXcfpZ850jIbK3y31EV85C6ppcUzgvPtc6ZZa1rBvpCD4xFXhjdHphcHljcXljdPtjdPjhcfricPrhX4PKhyBlAqTOAzY4AypwMKh0MKuwBVNoDqLIz2GJj6HWrnUWtjUW9jUO9lV2uM7LPa3XsUrMlgZ0ViTu/P/yp+YWK2Hs4lWurZm4q3QEo3NPPVK6ZtMY5AwKdexYGtwcGlwcmxyzMTg/MLi+sTh/sDh8cdh+cdi+Fy+FFocOPYpsfJfYASm0BbLYFUG5jUGEVscXCoMrCYKuVRa2FxVYLhzoTj4Y1pBuN/LNWQwKDlYlbfz57M/dnLVTSwLynKuZWyEPrnIHaMQ2daxZGt5cWsELe4vTA5vT8L+R9cDt8KCYF2P3YbA+gzM6gzBpAhTWASiuDSktAJE+Js9hq5lBrJqRZNJg41Jt4NBkEtOiDaDYKzzrMKeyvn3svK/mRfXMlxgof5I6PlzUuUfUV5Ql5I1HeOQuTy7uOvEh6PVx2HwrtPhRnlC8jBRD1LQFsyai/nnyNlUWdmcuozqHByKPRwKPFIKCVwMSlG7Xs8lBxAu8ev12yYQEtffFzhrIQUfw5Je6Ygd7lgbHQS21jJOQztrE5vaLytAAPXE4v3A4/XA4/imyidUTyDCVfYcsobw2g2hrA1pUCrBzqLOyq8qSIJgOPZlKAUUCrkUergcU2Hb+003IJb/R98vaGBdR0hOaVTh+xyzKxDiVNbJNRXrSNSJ6Aknf6UVLkR7Hbh9LCAErdDLVNic0vEieNamcpqu0sbda6Fdh41FsFNFt4iiYLj1YTUVxAm1FAm0FAm15Au0FAp0FY7tLH8Oq2S7GNC2jjf5Bbp6F3zqQJabFhZ1eVtzo8sDl8sNl9sBPPO3woLfGjtprD/okoxgcjqK/kUVlIGtaPcnsARTo/XMoZFKo9KFb5sFnlRZnKhzKVH2VKPyoVfmyR+1Ep96Na7keNxI86JVGdR6tewHZdCJ36ILr1fLpTHcSx1ksPNiygto1PK8wXqNfXPO+B2emFxUEK8IrEMygpZlBdyeL1E0l8//0T3LrxEPtGYmis5FHlZlGo82K8R4B/+gtw3kVwnrv0ylPchbCKRQizdxH0LCLkWcTrIzHUKzh0GkLo1gUpdugEdMh5TLVeTW9cQCsHtWWaZryBEHeISWNxeKnyInmxUUnOF7sDOHE0gcePn2Bl3fr8Ecb6w9Q6NW4fPv/0Af398nIaP7fSmX/55qvvMFTMY7s6iB36IHZoSQFBdMoFHG+9lKWANhYa6zS1jMUxSy1jWbGNY0V5kjJeFBLvuwP47akUlpaeY3k58+XffI/9gzHasLVFXty59egXF/Do/hOMlnLYrhTEO6ANokcXQrc8hKnmS9iwgLpWFhrLDFWdkLeSqMzYRsx532pEuu0+VBSzaKoS8PZbl7G09Az3vvwOJw8ksa0ihDq3gFKtH0fGw7iYuIdrFx/g6ryIawRzD3B9FQ9XP3+Suo+3JhNok7HoIeQ1Aro1IezUhtEjC+JE48UsBTSz0Fumab7TpPkftiEFFNF8X4lJP7aWcGjbGsKbr81jinxxmYD6Qh5VNo7usBWaAMrVXlRpCDyoVntRrfahVuVFPYUfjSo/mhR+tCr8aJP5sE3KUuLEOj2aEPrVYexSh9EnDWGqfn7jAhqaOBgsM+vIe+GwrWS9N0M+QCOy1CqiwsGiroRHjZNDXaGAhqIgaslcY+doTDbaQmiyhdFiDaLFKqDFGkKbNYT2DLZbQug2R9BjjqDPGEKfMYheQ8Y2RHlCXhXGQKaAk7VZCqhrZGG0zsLhzChv81KQ0UDcWcW5psTqp3MN2WE3WwJwKX0oVHkoilRelCh9KM1gszyAclkAFTI/KmU+VEl9qJb5UUMg9aNOEkCjhEVzQQDNBT4057Folwro1YrkVwrYpQ6hnxaQxUK1DSxMFg8cqw0rer2YwLE2lJWt7LBmMtt48K9/vIIQ+yVY3yJ43yKEn+Augt4MfIsIehcRyiDsWUTE8yUiXoJFeiW/OzuQQLdEwC5NhrwqjEF1CAPEQluz3IHaeg5W8yzdoEjTumw+FNnWPL+qPBkL7AE4lQG8dXYukzI/GzIvnEL3F7/DhEtAv0z0/oAqjBFVBIOSGKa2ZGviWgZW0ywdhd02MtMEVscCQp40LZkoyVBWaWdpAef+5dILx+SLFvD4wRPsKw6iT0aUD2NEGcGoKoYhaQwnK7MVUMPQO+BeGcio8hnPW8XZppwWkJnnjSyaCgP4r/c/x/XLD3E59Q2uzt3Hlbn79EqRuo9rc+tAfk7dx/X1SD7AJ8n7+CT5AJ/OPcA7B+fRnc9jUBOh5EeUcYyq4hiSRnGyImsBHBxmD4rsYgElNuJ5BpspMspnUGUWJ8oqI4dytR8NFgZ15gAaTAQMmo0sWgwMWvQsWvUMOvQMOnUsuvQMuvUsunUMujUMerQsejUc+lUcdqo59MpZdOcIGFAS5aMYUcYoyB0YlkTxWnm2Aqo5uCxelDhIVAZQas3M8VYG5RaWosISQLV5bZavs/J0lq9UMXSabDAJdBSm4zCBnqfTZLeRjAUCeijIaBBCrzaMfp24SZGYJBhSRzCijWBYQZSPYUQlFjCuiGG0IIKTm+eyFFDFwm3xocSe8buNoeTLLAzKzSL5KkpeLKDWyqNSw6G1kMGhwTCqVH60mTm0GDm0klnewGObkUe7mkdLAYttMpZuUu1SDtukPDolAroKOGqXHXkCRU9OEDvzImvKK6MYk8exWxHHmCSKqZJUlgIqWRSafavNWkaenij5ACrNDKotDGrMDH1+JQ/f5Pm11c3C+9EdAEt4czKOLflebLMEKXmifLtKwGgZj7//+w2w/7kA/wdfIPDhAgX7wQKYDxfAfbAA9vwCuA8XwJ//Ar/tiGNXXhhjyjjGZDGKCXkM4wUxTBVnidH6Cg5FJp+Y85Q8iwoziy1mFjVmojiLejuHaj2HchWDEuksjo+GKXmSQs+ePcU/H0qiKt+PdmMQXYYQWuUMgtMLL5RU6cyf733xLSatIYwUxDAui2O3LIY98hh258fxmjuLhRrKOZSYMtaxsFT19eS36BiUklmlOIC3z87j2sWvcXQwiN8fTxB6lMCzp0/xu/1xNMtY9BrDaFMEcCly7xcV8N3DJzjsDmE0P4q98hgmZHFMyBLYkxfH644sBdSXsSgx+1BJyYug5C0caow8+ut4/Mefr9GpExC/7fvHP2J/O4Nzp+bp7wiJpz8+xbGOMNrlHDqUHKY6o7gS/Ro3rz7EZ5cf4PMMbl5+hJuXH67hykPcvvoAfzlyCcM5IexTJkTykjj2SxLYl0sKyGKhxs0sNhtITHJrypNTAyOHJgeDT65+/RMlV64/fP8Uk9sYnJtK0Z9n37+NXjOLLg2HHl0YndIQepQ8hoxBDOsFDBl4jOgFjGlDGNeGMKGNYLc2jAldCBPKMIZfCWOPLIa98jj2SOPYV5DApCQuFmDLcgcaSxmUGcmBk0h+JSYr1BwmuoLU60tLhHQadz57iLu3v129E48fPsFUXxhnhqLoM/Nol/PYoQujVxPFgDZCh7J+ZRg7lWHsUoYxpIhiWBbDsCKGEbnYqOPSGPX7XkUcE1IR+wrimCxIYlKSxGReHKet2e5ACYsK47qYNJNxWECpzI9/+8O1Va8u3HyEbpcPfaUM7t4Wn7jImg/eQ/0rHnRryBNUlJLv06ybKDUhDGqCGFVF6cY0SjJeFcOYQkyZCUWmWYltpAnsz09gMj+BAwUJHCxI4FBeEqctWQpoKuZQZVwhTw6byCbFY6shgERwcZXo7N9uoeIfPOgu9OPWDfGZl6x3T11EawGHXkMYPZoI+gnISJyZKIdUkZ/sriMk5xUxjMvjtIA9xDIyYpsE9hPbkAIKSAFxHCHISeANU5YCmovYdI2JQa2Zo7trvYVDlY5BfzVHLUJW2L+AXeWzmPnb51i4/QjptDiG3vvyMQbdLDqVYer7Xk0Y/SvjsDqCAVUEwxnyQ6oo/TyqiNIdlqhO/U6SRkr8LhIn1jkgieOwJIFX85M4kpPCKeP8xg/1LUVcutoUoOSJ8g02DhVyBm8eJDEJxJlF9BTNIuhdyXVkegL4+18+RUsej359VFR95WFEHcZghvywMpYpIoIxRZRahZInVwqifDJDPoEDkiSOFCRxJHcOR/NSOJqbxBvGLKcSrW7hh61GOtuk68wsGq0CKiUM2At3cSXxFdotFxDy3F0lL2b3Er668y0O1IawXUJUj2KnWmzaXWSGV0UxooiLIKorIxiXR6ltdsuS2Es2Kep5MSoPZAogvifkCfFXc+ZxND+RPp4zjzO6yxsfbLW6QvP15jDqzOxyI/G/hsOuCgHT79/ASI0fcXZxNfuvJu7hr3+8hlN9Mew0cdihiqBPTdSPrD5FUc9T8gkMK+IYJUMZIS8TG3U3sYwsjr3E85R8CgfyUzhIlM8nios4ljeH47nJ5dO513BGeXnjo8W2wsi5ZnsKDUbuebNRQIOOR3chg8FKHz766w0kuS/xhyMp7Knh0aFh0JTLoq0ghB0qkjYi+ZWGHVxt2DiGSFTSZo3RwWxcRjYoEXuo55M4KElhsiCFg0T1jPJH81PU+yfyUjiRM7d0Nv8z/E5zfePD3e2lQkkzOTkwcukWMqiRY241ix43h9FKAU1SFg25frQrOHrg1GeIoldP4pIQz9hGTWyzljZD5KogUUlsszKYJbCX2Ee6nrx4PVIgEj+aP4dXKVJE/fSJV+aW35Bex5uWyxsfr5PVYQ+912GZQ7OJfdZq5NBu4tGh49Gm5ulw1mMM0WO+HdqImPPqNc/v1JCZPoJh1Rpow1LPi/bZLY+KtiFJIyGNmsoUQRo2hcP5KRwuIE07h2O5KZzIncOJ3PlnZ/Ju4g3FlewvOMjqc4Vy2y3Rm+2mGDmTf9ZhENKdhiC69OIxX5eOnNdEKUhMrh17RDCojv2E/LAqjHGSNvKE2LQ0KmPYKxF31wMZ8iRtDpOmzU/icEb544R4Tip9PGfu+em8z3BacvXWKc2VnKzkpzZlXvLZWfN2c+ROj/kyOvTC0nad8LxLH1zq1gtpMeNFz5NdlvieqE7ShkalKkKbl1xJ4hDSIoh1ohnbJHCQqC8lSOIQVZ40bhJH85Ppo3nJ5WM5qecnci4+P5t3E6clV26f0cXEl3ybyCvgbEVk3gL2FMVf6bLw57tN0XSfaR69hhT6tEn0qiPYoY6gV5VpWnUMA+TEQBEVQR7CFcQ2YlzulpKmjWG3NIa9BXGa82JUxukmRcnniTial8TxvHm8lnsNZ/Nups8UXE+fksyd/yf5jZfXC/xLXnS/1G8PFvbZY+f6zJFkvyn8aJcpgl2mMAbMEQyZoxg1RTFmjGLcGMVuYxQTxgj26aPYr49jUh/LII5D+gSOaJM4okviqDaJY9oUpjRzmFKnVvG6ah6vKVKPTkovJk7LrvzprP5iITZtojw2/Zzyv65f16b/0/pv1wctGClhoxUAAAAASUVORK5CYII=";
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
  link.download = `rawan_chrome_extension.zip`;
  document.body.appendChild(link);
  link.click();
  
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
  onComplete();
}
