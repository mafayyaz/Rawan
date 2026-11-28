import React, { useState, useEffect } from "react";
import { 
  Send, Bot, User, Check, Sparkles, AlertCircle, Laptop,
  Flame, Monitor, Code, Settings, Chrome, ChevronRight, Eye
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ExtensionConfig, FontId, Language } from "../types";
import { FONT_OPTIONS, FONT_FACE_CSS, getFontsForLanguage } from "../utils/extensionGenerator";

interface PlaygroundSimulatorProps {
  config: ExtensionConfig;
  onChangeConfig: (newConfig: ExtensionConfig) => void;
}

type AIPlatform = "chatgpt" | "aistudio" | "grok" | "claude";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  hasCode?: boolean;
  code?: string;
}

export default function PlaygroundSimulator({ config, onChangeConfig }: PlaygroundSimulatorProps) {
  const [activePlatform, setActivePlatform] = useState<AIPlatform>("chatgpt");
  const [extensionEnabled, setExtensionEnabled] = useState(true);
  const [inputText, setInputText] = useState("");
  const [showSimulatedPopup, setShowSimulatedPopup] = useState(false);
  const [localSettings, setLocalSettings] = useState({
    smartRtl: config.rtlSmartDetection,
    forceRtl: config.forceRtl,
    lineHeight: config.lineHeight,
    language: config.language,
    fontFamily: config.fontFamily,
    excludeCode: config.excludeCodeBlocks,
    includeInputs: config.includeInputs
  });
  const activeFontFamily = FONT_OPTIONS[localSettings.fontFamily]?.family || "Vazirmatn";

  const [popupTab, setPopupTab] = useState<"settings" | "converter">("settings");
  const [converterText, setConverterText] = useState("");

  // Sync state to config
  useEffect(() => {
    onChangeConfig({
      ...config,
      rtlSmartDetection: localSettings.smartRtl,
      forceRtl: localSettings.forceRtl,
      lineHeight: localSettings.lineHeight,
      language: localSettings.language,
      fontFamily: localSettings.fontFamily,
      excludeCodeBlocks: localSettings.excludeCode,
      includeInputs: localSettings.includeInputs
    });
  }, [localSettings]);

  // Sane seed conversations
  const [conversations, setConversations] = useState<Record<AIPlatform, ChatMessage[]>>({
    chatgpt: [
      {
        id: "1",
        sender: "user",
        text: "الگوریتم جستجوی دوجانبه در پایتون چیه؟ یه توضیح ساده بده به همراه یک مثال کد.",
      },
      {
        id: "2",
        sender: "ai",
        text: "الگوریتم جستجوی دوجانبه (Bidirectional Search) یک استراتژی جستجوی حالت است که به جای شروع فقط از مبدا، جستجو را هم‌زمان از مبدا به سمت مقصد و از مقصد به سمت مبدا پیش می‌برد. وقتی این دو مسیر در میانه راه به هم برسند، جستجو کامل می‌شود.\n\nاین کار باعث کاهش چشمگیر زمان اجرا و جستجو در گراف‌های بزرگ می‌شود.",
        hasCode: true,
        code: `def bidirectional_search(graph, start, goal):
    # مسیرها از مبدا و مقصد را ثبت می‌کند
    start_queue = [start]
    goal_queue = [goal]
    start_visited = {start}
    goal_visited = {goal}
    
    while start_queue and goal_queue:
        # جستجو از سمت مبدا
        curr_start = start_queue.pop(0)
        # جستجو از سمت مقصد
        curr_goal = goal_queue.pop(0)
        
        # بررسی برخورد دو مسیر
        if curr_start in goal_visited or curr_goal in start_visited:
            return "مسیر یافت شد!"
            
        # توسعه گره‌ها...
    return "مسیر یافت نشد."`,
      },
      {
        id: "3",
        sender: "user",
        text: "دمت گرم! بسیار خوانا و عالی بود.",
      }
    ],
    aistudio: [
      {
        id: "1",
        sender: "user",
        text: "سیستم پرامپت من اینه:\nتو یک دستیار ترجمه تخصصی متون پزشکی هستی. لطفا اصطلاح 'Myocardial Infarction' رو توضیح بده.",
      },
      {
        id: "2",
        sender: "ai",
        text: "اصطلاح **Myocardial Infarction (MI)** در اصطلاح پزشکی به معنی **«سکته قلبی»** یا همان **«انفارکتوس میوکارد»** است.\n\nتوضیح آناتومیک:\n۱. **Myo**: اشاره به عضله دارد.\n۲. **Cardial**: مربوط به قلب.\n۳. **Infarction**: به معنی مرگ بافتی در اثر قطع خون‌رسانی است.\n\nوقتی یکی از سرخرگ‌های اصلی تغذیه‌کننده قلب مسدود شود، بخشی از عضله قلب دچار کمبود اکسیژن شده و اگر سریع درمان نشود، بافت آن می‌میرد.",
      }
    ],
    grok: [
      {
        id: "1",
        sender: "user",
        text: "سلام گروک! نظرت درباره طنز تلخ یا همون Dark Humor چیه؟ یه نمونه ایرانی‌پسند بگو.",
      },
      {
        id: "2",
        sender: "ai",
        text: "سلام دوست من! طنز تلخ مثل قهوه اسپرسو بدون شکره؛ همه پسند نیست ولی اونایی که درکش میکنن عاشقشن. طنز تلخ حقیقت‌های ترسناک یا غم‌انگیز زندگی رو با خنده تلطیف میکنه تا مغز بتونه هضمش کنه.\n\nیه نمونه کلاسیک ادبیات خودمون:\n«پدری به پسرش گفت: پسرم، وقتی من مردم، کتاب‌های من را بفروش و با پول آن برای خود آبرویی بخر. پسر گفت: پدر جان، تو اگر کتاب‌هایت آبرویی داشتند، خودت در زمان زنده بودنت آبرومند می‌شدی!»",
      }
    ],
    claude: [
      {
        id: "1",
        sender: "user",
        text: "چرا خط نستعلیق برای نوشتن شعر فارسی مناسب‌تره ولی توی فضای دیجیتال وب کمتر استفاده میشه؟",
      },
      {
        id: "2",
        sender: "ai",
        text: "خط نستعلیق به دلیل داشتن هندسه منحنی، کشیدگی‌ها (مدّ) و تناسبات بصری پویا، هماهنگی بی‌نظیری با ریتم و موسیقی شعر فارسی دارد. \n\nدلیل عدم استفاده گسترده در وب:\n۱. **پیچیدگی‌های فنی رندرینگ**: نستعلیق دارای ارتفاع‌های متغیر، هم‌پوشانی حروف بالا و پایین و اتصالات بسیار پیچیده‌ای است که موتورهای رندرینگ وب معمولی در کروم و فایرفاکس به سختی می‌توانند کرنینگ و تراز آن را محاسبه کنند.\n۲. **خوانایی در ابعاد کوچک**: خطوط خمیده نستعلیق در رزولوشن‌های پایین نمایشگرها پیکسل‌پیکسل شده و خوانایی خود را در متون بدنه از دست می‌دهند. بنابراین فونت‌های نسخ جدیدتر مثل **Vazirmatn** گزینه‌های استاندارد وب هستند.",
      }
    ]
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: inputText,
    };

    setConversations((prev) => ({
      ...prev,
      [activePlatform]: [...prev[activePlatform], newUserMsg],
    }));

    setInputText("");

    // Simulate AI replying after 800ms
    setTimeout(() => {
      const isPersian = /[\u0600-\u06FF]/.test(newUserMsg.text);
      const aiReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: isPersian 
          ? `ممنون از پیام شما! متن شما با موفقیت دریافت شد و در این محیط شبیه‌سازی شده پردازش گردید. فعال بودن افزونه تأثیر مستقیمی بر نحوه خوانش و استایل این پیام دارد.`
          : `Thanks for your message! This is a simulated response in the playground dashboard. Toggle the extension on or off to inspect the alignment.`,
      };
      setConversations((prev) => ({
        ...prev,
        [activePlatform]: [...prev[activePlatform], aiReply],
      }));
    }, 800);
  };

  // Helper helper to detect Persian
  const isPersianText = (text: string) => {
    const persianRegex = /[\u0600-\u06FF\u0750-\u077F\u0FB50-\uFD3F\uFE70-\uFEFC]/;
    return persianRegex.test(text);
  };

  // Build element style dynamically based on settings (font only — layout stays untouched)
  const getStyleClasses = (text: string) => {
    if (!extensionEnabled) return "text-left font-sans text-gray-800";

    const hasPersian = isPersianText(text);
    const applies = !localSettings.smartRtl || hasPersian;
    return applies ? "font-vazir" : "";
  };

  const getStyleObject = (text: string) => {
    if (!extensionEnabled) return {};
    const hasPersian = isPersianText(text);
    const applies = !localSettings.smartRtl || hasPersian;

    if (applies) {
      return {
        fontFamily: `'${activeFontFamily}', 'Vazirmatn', sans-serif`,
        lineHeight: localSettings.lineHeight,
        ...(localSettings.forceRtl ? { direction: "rtl" as const, textAlign: "right" as const } : {})
      };
    }
    return {};
  };

  const getInputStyle = () => {
    if (!extensionEnabled || !localSettings.includeInputs) return "text-left";
    
    const hasPersian = isPersianText(inputText);
    if (hasPersian) {
      return "text-right font-vazir";
    }
    return "text-left font-sans";
  };

  const getInputStyleObj = () => {
    if (!extensionEnabled || !localSettings.includeInputs) return {};
    const hasPersian = isPersianText(inputText);
    if (hasPersian) {
      return {
        fontFamily: `'${activeFontFamily}', 'Vazirmatn', sans-serif`,
        direction: "rtl" as const,
        lineHeight: localSettings.lineHeight
      };
    }
    return {
      direction: "ltr" as const
    };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="simulator-main">
      {/* Inject the selected font (Persian or Arabic) into the preview */}
      <style>{`
        ${FONT_FACE_CSS}
        .font-vazir {
          font-family: '${activeFontFamily}', 'Vazirmatn', sans-serif !important;
        }
        .ltr-mode {
          direction: ltr !important;
        }
      `}</style>

      {/* Simulator Control Panel (4 Columns) */}
      <div className="lg:col-span-4 space-y-6" id="simulator-controls-container">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xl shadow-slate-200/50 relative" id="ext-status-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-base">
              <Chrome className="w-5 h-5 text-indigo-600" />
              وضعیت شبیه‌ساز افزونه
            </h3>
            <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
              extensionEnabled ? "bg-indigo-50 text-indigo-600 border border-indigo-100" : "bg-gray-100 text-gray-500 border border-gray-200"
            }`}>
              {extensionEnabled ? "فعال در مرورگر" : "غیرفعال"}
            </span>
          </div>

          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            در این بخش می‌توانید عملکرد افزونه را روی پلتفرم‌های پرطرفدار هوش مصنوعی شبیه‌سازی کنید. متن بنویسید یا بین پلتفرم‌ها جابجا شوید و تغییرات را ببینید.
          </p>

          <div className="space-y-4">
            <button
              id="btn-toggle-ext"
              onClick={() => setExtensionEnabled(!extensionEnabled)}
              className={`w-full py-3 px-4 rounded-xl font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-xs ${
                extensionEnabled 
                  ? "bg-slate-900 hover:bg-slate-800 text-white" 
                  : "bg-indigo-600 hover:bg-indigo-700 text-white"
              }`}
            >
              {extensionEnabled ? "غیرفعال‌سازی افزونه (تست حالت عادی)" : "فعال‌سازی افزونه"}
            </button>

            <button
              id="btn-open-popup-sim"
              onClick={() => setShowSimulatedPopup(!showSimulatedPopup)}
              className="w-full py-2.5 px-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 rounded-xl font-medium text-sm transition-all duration-150 flex items-center justify-center gap-2"
            >
              <Settings className="w-4 h-4" />
              {showSimulatedPopup ? "بستن پنل افزونه" : "باز کردن پنل تنظیمات افزونه"}
            </button>
          </div>
        </div>

        {/* Dynamic Simulated Chrome Popup Overlay */}
        <AnimatePresence>
          {showSimulatedPopup && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-white border-2 border-indigo-600 rounded-2xl overflow-hidden shadow-lg relative w-72"
              id="simulated-popup-overlay"
            >
              <div className="bg-slate-950 text-white p-3.5 flex items-center justify-between text-right" dir="rtl">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></div>
                  <h4 className="text-xs font-bold font-sans">Rawan - ابزار کمکی وب</h4>
                </div>
                <span className="text-[9px] bg-indigo-600 px-2 py-0.5 rounded-full font-bold">پیش‌نمایش</span>
              </div>

              {/* Tabs Switcher */}
              <div className="flex border-b border-gray-100 bg-gray-50" dir="rtl">
                <button
                  onClick={() => setPopupTab("settings")}
                  className={`flex-1 py-2 text-xs font-bold text-center border-b-2 transition-all ${
                    popupTab === "settings"
                      ? "border-indigo-600 text-indigo-600 bg-white"
                      : "border-transparent text-gray-500 hover:text-slate-800"
                  }`}
                >
                  تنظیمات
                </button>
                <button
                  onClick={() => setPopupTab("converter")}
                  className={`flex-1 py-2 text-xs font-bold text-center border-b-2 transition-all ${
                    popupTab === "converter"
                      ? "border-indigo-600 text-indigo-600 bg-white"
                      : "border-transparent text-gray-500 hover:text-slate-800"
                  }`}
                >
                  مبدل سریع متن
                </button>
              </div>
              
              <div className="p-4 space-y-3.5 text-right" dir="rtl">
                {popupTab === "settings" ? (
                  <>
                    <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                      <span className="text-xs font-semibold text-gray-800">فعال‌سازی روی صفحات</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={extensionEnabled} 
                          onChange={(e) => setExtensionEnabled(e.target.checked)}
                        />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                      </label>
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <div className="flex justify-between text-[10px] text-gray-500 mb-0.5">
                          <span>فاصله خطوط (Line-height)</span>
                          <span className="font-mono">{localSettings.lineHeight}</span>
                        </div>
                        <input 
                          type="range" 
                          min="1.2" 
                          max="2.2" 
                          step="0.1" 
                          value={localSettings.lineHeight}
                          onChange={(e) => setLocalSettings({ ...localSettings, lineHeight: parseFloat(e.target.value) })}
                          className="w-full accent-indigo-600 cursor-pointer h-1 bg-gray-100 rounded-lg"
                        />
                      </div>

                      <div className="flex items-center justify-between py-1">
                        <span className="text-[10px] text-gray-500">زبان افزونه (Language)</span>
                        <select
                          value={localSettings.language}
                          onChange={(e) => {
                            const language = e.target.value as Language;
                            setLocalSettings({ ...localSettings, language, fontFamily: getFontsForLanguage(language)[0][0] });
                          }}
                          className="p-1 text-[10px] border border-gray-200 rounded focus:border-indigo-500 focus:outline-none font-sans bg-white text-slate-700"
                          style={{ width: "105px" }}
                        >
                          <option value="persian">فارسی</option>
                          <option value="arabic">العربیة (عربی)</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between py-1">
                        <span className="text-[10px] text-gray-500">فونت متون (Font)</span>
                        <select
                          value={localSettings.fontFamily}
                          onChange={(e) => setLocalSettings({ ...localSettings, fontFamily: e.target.value as FontId })}
                          className="p-1 text-[10px] border border-gray-200 rounded focus:border-indigo-500 focus:outline-none font-sans bg-white text-slate-700"
                          style={{ width: "105px" }}
                        >
                          {getFontsForLanguage(localSettings.language).map(([id, font]) => (
                            <option key={id} value={id}>{font.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-gray-100">
                      <label className="flex items-center gap-2 text-[10px] text-gray-600 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={localSettings.forceRtl}
                          onChange={(e) => setLocalSettings({ ...localSettings, forceRtl: e.target.checked })}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" 
                        />
                        <span>راست‌چین کردن متون (RTL)</span>
                      </label>

                      <label className="flex items-center gap-2 text-[10px] text-gray-600 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={localSettings.smartRtl}
                          onChange={(e) => setLocalSettings({ ...localSettings, smartRtl: e.target.checked })}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" 
                        />
                        <span>تشخیص هوشمند زبان (Smart Detection)</span>
                      </label>

                      <label className="flex items-center gap-2 text-[10px] text-gray-600 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={localSettings.includeInputs}
                          onChange={(e) => setLocalSettings({ ...localSettings, includeInputs: e.target.checked })}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" 
                        />
                        <span>اعمال روی فیلدهای ورودی</span>
                      </label>

                      <label className="flex items-center gap-2 text-[10px] text-gray-600 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={localSettings.excludeCode}
                          onChange={(e) => setLocalSettings({ ...localSettings, excludeCode: e.target.checked })}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" 
                        />
                        <span>مستثنی کردن کدهای برنامه‌نویسی</span>
                      </label>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-bold text-gray-500 block">متن ورودی برای تراز زنده</span>
                    <textarea
                      value={converterText}
                      onChange={(e) => setConverterText(e.target.value)}
                      placeholder="متنی بنویسید یا اینجا Paste کنید..."
                      className="w-full h-16 p-2 text-xs border border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none resize-none font-sans"
                    />
                    <span className="text-[10px] font-bold text-gray-500 block">پیش‌نمایش با فونت انتخابی</span>
                    <div 
                      className="p-2.5 bg-gray-50 border border-gray-100 rounded-lg text-xs leading-relaxed max-h-24 overflow-y-auto whitespace-pre-wrap font-sans text-slate-800"
                      style={{
                        fontFamily: `'${activeFontFamily}', 'Vazirmatn', sans-serif`,
                        lineHeight: localSettings.lineHeight
                      }}
                    >
                      {converterText.trim() ? converterText : (
                        <span className="text-gray-400 italic">هنوز متنی وارد نشده است.</span>
                      )}
                    </div>
                  </div>
                )}

                <p className="text-[9px] text-gray-400 text-center mt-2 pt-2 border-t border-gray-50">
                  تنظیمات به طور خودکار ذخیره و اعمال می‌شوند.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Platform Selection */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xl shadow-slate-200/50" id="platform-selectors">
          <h4 className="font-semibold text-slate-900 text-sm mb-3">انتخاب پلتفرم هوش مصنوعی</h4>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: "chatgpt", name: "ChatGPT", color: "hover:border-emerald-500 active:bg-emerald-50" },
              { id: "aistudio", name: "AI Studio", color: "hover:border-indigo-500 active:bg-indigo-50" },
              { id: "grok", name: "Grok xAI", color: "hover:border-neutral-800 active:bg-neutral-50" },
              { id: "claude", name: "Claude AI", color: "hover:border-orange-500 active:bg-orange-50" }
            ].map((p) => (
              <button
                key={p.id}
                id={`btn-platform-${p.id}`}
                onClick={() => setActivePlatform(p.id as AIPlatform)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all duration-150 text-center ${
                  activePlatform === p.id 
                    ? "bg-slate-900 border-slate-900 text-white" 
                    : "bg-white border-gray-200 text-gray-700 " + p.color
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Simulator View Window (8 Columns) */}
      <div className="lg:col-span-8 flex flex-col h-[580px] bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 relative" id="simulator-frame">
        {/* Device Header simulating a browser tab bar */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0" id="mock-browser-header">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-400"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
            <span className="w-3 h-3 rounded-full bg-green-400"></span>
          </div>

          <div className="bg-white border border-slate-200 px-3 py-1 rounded-md text-xs font-mono text-gray-500 w-1/2 text-center truncate flex items-center justify-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
            https://{activePlatform === "chatgpt" ? "chatgpt.com" : activePlatform === "aistudio" ? "aistudio.google.com" : activePlatform === "grok" ? "grok.com" : "claude.ai"}/chat
          </div>

          <div className="flex items-center gap-2">
            {/* Tiny Extension Indicator */}
            <button
              id="chrome-bar-ext-icon"
              onClick={() => setShowSimulatedPopup(!showSimulatedPopup)}
              className={`p-1.5 rounded-md transition-all ${
                extensionEnabled ? "bg-indigo-50 text-indigo-600 border border-indigo-200" : "bg-transparent text-gray-400 hover:bg-gray-200"
              }`}
              title="تغییر فونت و جهت متن"
            >
              <Chrome className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chat Platform Window Content Area */}
        <div 
          className={`flex-1 overflow-y-auto p-6 space-y-6 ${
            activePlatform === "grok" ? "bg-[#0b0b0c] text-neutral-100" : "bg-white text-gray-900"
          }`}
          id="mock-chat-scroller"
        >
          {conversations[activePlatform].map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-3xl ${
                  isUser ? "justify-end" : "justify-start"
                }`}
                id={`chat-msg-${msg.id}`}
              >
                {/* AI Avatar */}
                {!isUser && (
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    activePlatform === "chatgpt" ? "bg-[#10a37f] text-white" :
                    activePlatform === "aistudio" ? "bg-indigo-600 text-white" :
                    activePlatform === "grok" ? "bg-white text-black font-black" :
                    "bg-[#d97706] text-white"
                  }`}>
                    {activePlatform === "grok" ? "G" : <Bot className="w-4 h-4" />}
                  </div>
                )}

                <div className={`flex flex-col space-y-1.5 ${isUser ? "items-end" : "items-start"}`}>
                  <div className={`px-4 py-3 rounded-2xl shadow-2xs max-w-xl text-sm leading-relaxed ${
                    isUser 
                      ? (activePlatform === "grok" ? "bg-neutral-800 text-white" : "bg-gray-100 text-gray-800")
                      : (activePlatform === "grok" ? "bg-transparent text-neutral-200" : "bg-transparent text-gray-800")
                  } ${getStyleClasses(msg.text)}`}
                  style={getStyleObject(msg.text)}
                  >
                    {msg.text}

                    {/* Simulating code block rendering */}
                    {msg.hasCode && msg.code && (
                      <div className="mt-3 rounded-lg overflow-hidden border border-gray-200 text-left ltr-mode font-mono text-xs w-full bg-[#1e1e1e] text-gray-200" dir="ltr">
                        <div className="bg-[#2d2d2d] px-3 py-1.5 flex items-center justify-between text-gray-400 text-[10px] select-none">
                          <span>PYTHON</span>
                          <span className="flex items-center gap-1"><Code className="w-3 h-3" /> Copy</span>
                        </div>
                        <pre className="p-3 overflow-x-auto">
                          <code>{msg.code}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                </div>

                {/* User Avatar */}
                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Input Bar Section */}
        <div className={`p-4 border-t ${
          activePlatform === "grok" ? "bg-[#0b0b0c] border-neutral-800" : "bg-white border-gray-100"
        }`} id="mock-input-area">
          <form onSubmit={handleSendMessage} className="relative flex items-center">
            <input
              type="text"
              id="playground-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="پیام خود را به زبان فارسی یا انگلیسی بنویسید..."
              className={`w-full py-3 pl-12 pr-4 border rounded-xl text-sm outline-none transition-all ${
                activePlatform === "grok"
                  ? "bg-neutral-900 border-neutral-800 text-white focus:border-neutral-700"
                  : "bg-gray-50 border-gray-200 text-gray-800 focus:border-slate-300 focus:bg-white"
              } ${getInputStyle()}`}
              style={getInputStyleObj()}
            />
            <button
              type="submit"
              id="playground-submit"
              className={`absolute left-3 p-1.5 rounded-lg transition-colors ${
                inputText.trim() 
                  ? "bg-slate-900 text-white hover:bg-slate-800" 
                  : "text-gray-400 bg-transparent"
              }`}
              disabled={!inputText.trim()}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Prompt assistant chips */}
          <div className="flex items-center gap-1.5 mt-2 overflow-x-auto py-1 no-scrollbar select-none" dir="rtl">
            <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">پیشنهادها:</span>
            {[
              "برام یه شعر نو درباره پاییز بگو",
              "How can I center a div in Tailwind CSS?",
              "یک ایمیل محترمانه برای مرخصی بنویس."
            ].map((preset, idx) => (
              <button
                key={idx}
                type="button"
                id={`btn-preset-${idx}`}
                onClick={() => setInputText(preset)}
                className={`px-2.5 py-1 text-[11px] rounded-lg border whitespace-nowrap transition-colors ${
                  activePlatform === "grok"
                    ? "bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white"
                    : "bg-white border-gray-100 text-gray-500 hover:bg-gray-50"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
