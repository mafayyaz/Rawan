/**
 * Rawan popup panel script.
 * Works across Chrome, Brave, Edge, Firefox Desktop, and Firefox for Android.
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
  const permBanner = document.getElementById("perm-banner");
  const btnGrantPerm = document.getElementById("btn-grant-perm");

  const FONT_FAMILIES = {
    vazirmatn: "Vazirmatn",
    estedad: "Estedad",
    arad: "AradVF",
    cairo: "Cairo Variable",
    plexArabic: "IBM Plex Sans Arabic",
    tajawal: "Tajawal"
  };

  // Extension UI translations (fa / ar)
  const I18N = {
    persian: {
      title: "Rawan - ابزار کمکی وب",
      badge_active: "فعال",
      badge_inactive: "غیرفعال",
      perm_notice: "برای اعمال فونت، اجازه دسترسی به سایت‌ها را تأیید کنید.",
      perm_btn: "تأیید دسترسی",
      tab_settings: "تنظیمات",
      tab_converter: "مبدل سریع متن",
      enable_site: "فعال‌سازی برای این سایت",
      unsupported_site: "غیرقابل اعمال روی صفحات سیستمی",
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
      perm_notice: "يرجى منح إذن الوصول إلى المواقع لتطبيق الخطوط.",
      perm_btn: "منح الإذن",
      tab_settings: "الإعدادات",
      tab_converter: "محوّل النص السريع",
      enable_site: "تفعيل في هذا الموقع",
      unsupported_site: "غير متاح في صفحات المتصفح",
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

  const btnSettings = document.getElementById("btn-settings");
  const btnConverter = document.getElementById("btn-converter");
  const tabSettings = document.getElementById("tab-settings");
  const tabConverter = document.getElementById("tab-converter");

  const converterInput = document.getElementById("converter-input");
  const converterPreview = document.getElementById("converter-preview");
  const siteNameEl = document.getElementById("site-name");

  let currentHostname = "";
  let isSupportedSite = false;

  // Check Firefox MV3 host permissions (on Chrome/Brave this is already granted)
  if (chrome.permissions && chrome.permissions.contains) {
    chrome.permissions.contains({ origins: ["<all_urls>"] }, (granted) => {
      if (!granted) {
        permBanner.classList.add("visible");
      }
    });
  }

  btnGrantPerm.addEventListener("click", () => {
    if (!chrome.permissions || !chrome.permissions.request) return;
    chrome.permissions.request({ origins: ["<all_urls>"] }, (granted) => {
      if (granted) {
        permBanner.classList.remove("visible");
      }
    });
  });

  // Load saved settings and active tab info
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs && tabs[0];
    if (activeTab && activeTab.url) {
      try {
        const url = new URL(activeTab.url);
        if (url.protocol === "http:" || url.protocol === "https:") {
          currentHostname = url.hostname;
          isSupportedSite = Boolean(currentHostname);
          siteNameEl.textContent = currentHostname;
        }
      } catch (_err) {
        isSupportedSite = false;
      }
    }

    chrome.storage.sync.get(["enabledSites", "settings"], (result) => {
      let isEnabled = false;
      if (isSupportedSite && Array.isArray(result.enabledSites)) {
        isEnabled = result.enabledSites.includes(currentHostname);
      }
      globalToggle.disabled = !isSupportedSite;
      globalToggle.checked = isEnabled;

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

    if (activeTab && activeTab.id && isSupportedSite) {
      chrome.tabs.sendMessage(activeTab.id, { type: "RAWAN_GET_SELECTION" }, (response) => {
        if (chrome.runtime.lastError) return;
        const selectedText = response && response.text ? response.text.trim() : "";
        if (selectedText.length > 0) {
          converterInput.value = selectedText;
          updatePreview(selectedText);
          switchTab("tab-converter");
        }
      });
    }
  });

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
    if (!isSupportedSite) {
      siteNameEl.textContent = dict.unsupported_site;
    }
    updateBadge(globalToggle.checked);
    filterFontOptions(lang);
    applyPreviewFont();
    updatePreview(converterInput.value);
  }

  function filterFontOptions(lang) {
    const options = Array.from(fontFamilyInput.options);
    options.forEach((opt) => {
      opt.hidden = opt.dataset.lang !== lang;
    });
    if (fontFamilyInput.selectedOptions[0] && fontFamilyInput.selectedOptions[0].hidden) {
      const firstMatch = options.find((opt) => !opt.hidden);
      if (firstMatch) fontFamilyInput.value = firstMatch.value;
    }
  }

  function saveSettings() {
    const settings = {
      lineHeight: parseFloat(lineHeightInput.value) || 1.6,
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

  function applyPreviewFont() {
    const family = FONT_FAMILIES[fontFamilyInput.value] || FONT_FAMILIES.vazirmatn;
    converterPreview.style.fontFamily = `'${family}', 'Vazirmatn', sans-serif`;
  }

  globalToggle.addEventListener("change", () => {
    if (!isSupportedSite) return;
    const isEnabled = globalToggle.checked;

    chrome.storage.sync.get(["enabledSites"], (result) => {
      let sites = Array.isArray(result.enabledSites) ? result.enabledSites : [];

      if (isEnabled) {
        if (!sites.includes(currentHostname)) {
          sites.push(currentHostname);
        }
      } else {
        sites = sites.filter((s) => s !== currentHostname);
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

  function updatePreview(text) {
    if (text && text.trim().length > 0) {
      converterPreview.textContent = text;
      converterPreview.style.color = "#1e293b";
      converterPreview.style.fontStyle = "normal";
    } else {
      const dict = I18N[currentLang] || I18N.persian;
      const span = document.createElement("span");
      span.className = "placeholder-text";
      span.textContent = dict.converter_empty;
      converterPreview.replaceChildren(span);
    }
  }

  converterInput.addEventListener("input", () => {
    updatePreview(converterInput.value);
  });
});
