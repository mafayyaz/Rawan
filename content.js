/**
 * Rawan — Arabic & Persian Font and Smart RTL Content Script
 * Compatible with Chrome, Brave, Edge, Firefox Desktop, and Firefox for Android.
 * Bundles all fonts locally (zero external network requests).
 */

let settings = {
  fontFamily: "vazirmatn",
  forceRtl: true,
  rtlSmartDetection: true,
  lineHeight: 1.6,
  includeInputs: true,
  excludeCodeBlocks: true,
  minPersianCharRatio: 0.05
};

const FONT_FAMILIES = {
  vazirmatn: "Vazirmatn",
  estedad: "Estedad",
  arad: "AradVF",
  cairo: "Cairo Variable",
  plexArabic: "IBM Plex Sans Arabic",
  tajawal: "Tajawal"
};

function buildLocalFontCss() {
  const url = (file) => chrome.runtime.getURL(`fonts/${file}`);
  return `
@font-face {
  font-family: 'Vazirmatn';
  src: url('${url("Vazirmatn.woff2")}') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Estedad';
  src: url('${url("Estedad.woff2")}') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'AradVF';
  src: url('${url("AradVF.woff2")}') format('woff2');
  font-weight: 100 1000;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Cairo Variable';
  src: url('${url("Cairo.woff2")}') format('woff2-variations');
  font-weight: 200 1000;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'IBM Plex Sans Arabic';
  src: url('${url("IBMPlexSansArabic-400.woff2")}') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'IBM Plex Sans Arabic';
  src: url('${url("IBMPlexSansArabic-500.woff2")}') format('woff2');
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'IBM Plex Sans Arabic';
  src: url('${url("IBMPlexSansArabic-600.woff2")}') format('woff2');
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'IBM Plex Sans Arabic';
  src: url('${url("IBMPlexSansArabic-700.woff2")}') format('woff2');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Tajawal';
  src: url('${url("Tajawal-400.woff2")}') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Tajawal';
  src: url('${url("Tajawal-500.woff2")}') format('woff2');
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Tajawal';
  src: url('${url("Tajawal-700.woff2")}') format('woff2');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
`;
}

let currentHostname = window.location.hostname;
let isSiteEnabled = false;
let isInitialized = false;

// Unicode ranges for Arabic & Persian letters (including presentation forms A and B)
const persianArabicRegex = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFC]/;

// Load initial settings
chrome.storage.sync.get(["enabledSites", "settings"], (result) => {
  if (result.enabledSites && Array.isArray(result.enabledSites)) {
    isSiteEnabled = result.enabledSites.includes(currentHostname);
  }
  if (result.settings) {
    settings = { ...settings, ...result.settings };
  }
  if (isSiteEnabled) {
    initRTLAndFont();
  }
});

// Watch for setting updates from the popup
chrome.storage.onChanged.addListener((changes) => {
  let needsReapply = false;

  if (changes.enabledSites) {
    const wasEnabled = isSiteEnabled;
    isSiteEnabled = Array.isArray(changes.enabledSites.newValue) &&
      changes.enabledSites.newValue.includes(currentHostname);

    if (wasEnabled !== isSiteEnabled) {
      if (isSiteEnabled) {
        initRTLAndFont();
        applyToPage();
      } else {
        removeStyles();
      }
    }
  }

  if (changes.settings && changes.settings.newValue) {
    settings = { ...settings, ...changes.settings.newValue };
    if (isSiteEnabled) {
      needsReapply = true;
    }
  }

  if (needsReapply) {
    applyToPage();
  }
});

// Respond to popup selection requests without needing the scripting permission
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message && message.type === "RAWAN_GET_SELECTION") {
    const selected = window.getSelection ? window.getSelection().toString().trim() : "";
    sendResponse({ text: selected });
  }
});

function ensureFontsInjected() {
  if (document.getElementById("rawan-fonts-style")) return;
  const fontStyle = document.createElement("style");
  fontStyle.id = "rawan-fonts-style";
  fontStyle.textContent = buildLocalFontCss();
  (document.head || document.documentElement).appendChild(fontStyle);
}

function initRTLAndFont() {
  ensureFontsInjected();
  if (!document.body) return;

  if (isInitialized) {
    applyToPage();
    return;
  }
  isInitialized = true;

  applyToPage();

  // Debounced MutationObserver for streamed content (ChatGPT, Claude, Grok, Gemini, etc.)
  let timeoutId = null;
  const observer = new MutationObserver((mutations) => {
    if (!isSiteEnabled) return;

    let shouldScan = false;
    for (const mutation of mutations) {
      if (mutation.type === "characterData" || mutation.addedNodes.length > 0) {
        shouldScan = true;
        break;
      }
    }

    if (shouldScan) {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        applyToPage();
      }, 120);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });

  document.addEventListener("input", handleInputEvent, true);
  document.addEventListener("focus", handleInputEvent, true);
}

function hasPersianArabic(text) {
  if (!text) return false;
  const cleanText = text.replace(/https?:\/\/\S+/g, "");
  const nonSpaceLen = cleanText.replace(/\s/g, "").length;
  if (nonSpaceLen === 0) return false;

  if (!persianArabicRegex.test(cleanText)) return false;

  const rtlCount = (cleanText.match(/[\u0600-\u06FF\u0750-\u077F]/g) || []).length;
  return rtlCount / nonSpaceLen >= settings.minPersianCharRatio;
}

function isFlexOrGrid(el) {
  const display = getComputedStyle(el).display;
  return display === "flex" || display === "inline-flex" || display === "grid" || display === "inline-grid";
}

function applyToPage() {
  if (!isSiteEnabled) return;
  ensureFontsInjected();

  let styleEl = document.getElementById("rtl-vazir-global-style");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "rtl-vazir-global-style";
    (document.head || document.documentElement).appendChild(styleEl);
  }
  const fontFamily = FONT_FAMILIES[settings.fontFamily] || FONT_FAMILIES.vazirmatn;
  styleEl.textContent = `
    .rtl-vazir-active-font {
      font-family: '${fontFamily}', -apple-system, sans-serif !important;
      line-height: ${settings.lineHeight} !important;
    }
    .rtl-vazir-force-rtl {
      direction: rtl !important;
      text-align: right !important;
    }
  `;

  const textContainers = document.querySelectorAll(
    "p, li, span, h1, h2, h3, h4, h5, h6, article, blockquote, div"
  );

  textContainers.forEach((el) => {
    const isCode = el.closest("pre") || el.closest("code") || el.tagName === "PRE" || el.tagName === "CODE";
    if (settings.excludeCodeBlocks && isCode) {
      el.classList.remove("rtl-vazir-active-font", "rtl-vazir-force-rtl");
      return;
    }

    if (el.tagName === "DIV") {
      const hasBlockChildren = Array.from(el.children).some((child) =>
        !["SPAN", "A", "STRONG", "EM", "B", "I", "U", "CODE", "SUB", "SUP", "BR"].includes(child.tagName)
      );
      if (hasBlockChildren) {
        return;
      }
    }

    const text = el.innerText || el.textContent || "";
    const applies = settings.rtlSmartDetection ? hasPersianArabic(text) : text.trim().length > 0;
    if (!applies) {
      el.classList.remove("rtl-vazir-active-font", "rtl-vazir-force-rtl");
      return;
    }

    el.classList.add("rtl-vazir-active-font");

    if (settings.forceRtl && !isFlexOrGrid(el)) {
      el.classList.add("rtl-vazir-force-rtl");
    } else {
      el.classList.remove("rtl-vazir-force-rtl");
    }
  });

  const inputs = document.querySelectorAll("textarea, input, [contenteditable], [role='textbox'], .ProseMirror");
  inputs.forEach((input) => {
    if (settings.includeInputs) {
      styleInput(input);
    } else {
      clearInputStyles(input);
    }
  });
}

function styleInput(input) {
  if (!input) return;
  if (settings.excludeCodeBlocks && input.closest("pre")) {
    clearInputStyles(input);
    return;
  }

  const value = input.value || input.innerText || input.textContent || "";
  if (hasPersianArabic(value)) {
    input.classList.add("rtl-vazir-active-font");
    input.setAttribute("dir", "rtl");
    input.style.setProperty("direction", "rtl", "important");
    input.style.setProperty("text-align", "right", "important");
  } else if (value.trim().length > 0) {
    input.setAttribute("dir", "ltr");
    input.style.setProperty("direction", "ltr", "important");
    input.style.setProperty("text-align", "left", "important");
  }
}

function clearInputStyles(input) {
  input.removeAttribute("dir");
  input.style.removeProperty("direction");
  input.style.removeProperty("text-align");
  input.classList.remove("rtl-vazir-active-font");
}

function handleInputEvent(e) {
  if (!isSiteEnabled || !settings.includeInputs) return;
  const target = e.target;
  if (!target) return;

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
  const fontStyle = document.getElementById("rawan-fonts-style");
  if (fontStyle) fontStyle.remove();

  const globalStyle = document.getElementById("rtl-vazir-global-style");
  if (globalStyle) globalStyle.remove();

  const elements = document.querySelectorAll(".rtl-vazir-active-font, .rtl-vazir-force-rtl");
  elements.forEach((el) => {
    el.classList.remove("rtl-vazir-active-font", "rtl-vazir-force-rtl");
  });

  const inputs = document.querySelectorAll("textarea, input, [contenteditable], [role='textbox'], .ProseMirror");
  inputs.forEach(clearInputStyles);
}
