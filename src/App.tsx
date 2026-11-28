import React, { useState } from "react";
import { 
  Download, Chrome, Play, Terminal, HelpCircle, Laptop,
  Flame, Settings, Sparkles, Check, CheckCircle2, ChevronRight,
  Plus, Trash2, Globe, Heart
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ExtensionConfig, FontId, Language } from "./types";
import { DEFAULT_CONFIG, downloadExtensionZip, generateExtensionFiles, getFontsForLanguage } from "./utils/extensionGenerator";
import PlaygroundSimulator from "./components/PlaygroundSimulator";
import InstallationGuide from "./components/InstallationGuide";
import ExtensionCodeViewer from "./components/ExtensionCodeViewer";

export default function App() {
  const [config, setConfig] = useState<ExtensionConfig>(DEFAULT_CONFIG);
  const [activeTab, setActiveTab] = useState<"builder" | "simulator" | "guide" | "code">("builder");
  const [downloading, setDownloading] = useState(false);
  const [newDomain, setNewDomain] = useState("");

  const handleDownload = async () => {
    setDownloading(true);
    await downloadExtensionZip(config, () => {
      setDownloading(false);
    });
  };

  const handleAddDomain = () => {
    if (!newDomain.trim()) return;
    const cleanDomain = newDomain.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, "");
    if (cleanDomain && !config.customDomains.includes(cleanDomain)) {
      setConfig({
        ...config,
        customDomains: [...config.customDomains, cleanDomain]
      });
      setNewDomain("");
    }
  };

  const handleRemoveDomain = (domain: string) => {
    setConfig({
      ...config,
      customDomains: config.customDomains.filter((d) => d !== domain)
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 font-vazir antialiased selection:bg-blue-100 pb-16" dir="rtl" id="app-root">
      {/* Dynamic Font Face Load inside App */}
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css');
        .font-vazir {
          font-family: 'Vazirmatn', sans-serif !important;
        }
      `}</style>

      {/* Header Banner */}
      <header className="bg-white border-b border-gray-200/80 sticky top-0 z-40 backdrop-blur-md" id="app-header">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-xs">
              <Chrome className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-sm md:text-base leading-none">تولیدکننده افزونه کروم فونت فارسی و عربی</h1>
              <span className="text-[10px] text-gray-400 font-mono">Persian & Arabic Font Chrome Extension Builder</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 rounded-full font-semibold">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
              نسخه ۱.۴.۰ آماده دانلود
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-8" id="app-main-content">
        {/* Intro Section */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3" id="app-intro">
          <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[11px] font-bold rounded-full uppercase tracking-wider">
            ابزار کاملاً رایگان و اوپن سورس
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-normal">
            اصلاح فونت هوشمند وب‌سایت‌های فارسی و عربی — بدون به‌هم‌ریختن چیدمان
          </h2>
          <p className="text-sm sm:text-base text-gray-500 leading-relaxed">
            با این ابزار یک افزونه اختصاصی بسازید تا متون پلتفرم‌های هوش مصنوعی (ChatGPT, Gemini, Claude, Grok, z.ai) و هر سایت دیگر با فونت تمیز و خوانا نمایش داده شوند. زبان متون (فارسی/عربی) و فونت دلخواه را انتخاب کنید؛ فقط تایپوگرافی عوض می‌شود، نه استایل سایت.
          </p>
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex items-center justify-center border-b border-gray-200 mb-8 overflow-x-auto no-scrollbar" id="tab-nav">
          <div className="flex space-x-1 space-x-reverse">
            {[
              { id: "builder", label: "شخصی‌سازی و دانلود", icon: <Settings className="w-4 h-4" /> },
              { id: "simulator", label: "شبیه‌ساز آنلاین (Playground)", icon: <Play className="w-4 h-4" /> },
              { id: "guide", label: "راهنمای نصب افزونه", icon: <HelpCircle className="w-4 h-4" /> },
              { id: "code", label: "مشاهده کدهای منبع", icon: <Terminal className="w-4 h-4" /> }
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-btn-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs md:text-sm font-semibold transition-all duration-150 whitespace-nowrap ${
                    isActive 
                      ? "border-blue-600 text-blue-600" 
                      : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Tab Content Display Panel */}
        <div className="min-h-[400px]" id="tab-panel-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
            >
              {/* Tab 1: Extension Customize & Build Panel */}
              {activeTab === "builder" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="tab-builder">
                  {/* Left Controls (7 Columns) */}
                  <div className="lg:col-span-7 space-y-6" id="builder-left-controls">
                    <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs space-y-6">
                      <h3 className="font-bold text-slate-900 text-base border-b border-gray-100 pb-3 flex items-center gap-2">
                        <Sparkles className="w-4.5 h-4.5 text-blue-600" />
                        تنظیمات شخصی‌سازی افزونه اختصاصی شما
                      </h3>

                      {/* Global Coverage Toggle */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-semibold text-gray-800">اعمال بر روی کل سطح وب (توصیه شده)</label>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={config.applyGlobally} 
                              onChange={(e) => setConfig({ ...config, applyGlobally: e.target.checked })}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          با فعال بودن این گزینه، افزونه در هر وب‌سایتی که متن فارسی تایپ کنید یا محتوای فارسی در آن لود شود، به طور هوشمند فعال می‌شود.
                        </p>
                      </div>

                      {/* Custom Domain Filtering (if ApplyGlobally is disabled) */}
                      {!config.applyGlobally && (
                        <div className="bg-slate-50 border border-gray-100 rounded-xl p-4 space-y-3" id="domain-editor">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5" />
                            لیست وب‌سایت‌های هدف جهت لود افزونه
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newDomain}
                              onChange={(e) => setNewDomain(e.target.value)}
                              placeholder="مثلاً: test-chat.ai"
                              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-white focus:border-slate-300"
                            />
                            <button
                              id="btn-add-domain"
                              onClick={handleAddDomain}
                              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg text-xs transition-colors flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" /> افزودن
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-2" id="domains-badge-list">
                            {config.customDomains.map((domain) => (
                              <span key={domain} className="inline-flex items-center gap-1 bg-white border border-gray-200 px-2.5 py-1 rounded-lg text-[11px] font-mono text-gray-700 shadow-3xs">
                                {domain}
                                <button
                                  id={`btn-del-domain-${domain}`}
                                  onClick={() => handleRemoveDomain(domain)}
                                  className="text-gray-400 hover:text-red-500 mr-1 transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Appearance parameters */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-800">زبان افزونه (Language)</label>
                          <select
                            value={config.language}
                            onChange={(e) => {
                              const language = e.target.value as Language;
                              setConfig({ ...config, language, fontFamily: getFontsForLanguage(language)[0][0] });
                            }}
                            className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-xs outline-none focus:border-slate-300"
                          >
                            <option value="persian">فارسی (Persian)</option>
                            <option value="arabic">العربیة (Arabic)</option>
                          </select>
                          <p className="text-[10px] text-gray-400">زبان پنل افزونه و مجموعه فونت‌ها؛ برای عربی کل متن‌های پنل ترجمه می‌شوند. در هدر پنل هم قابل تغییر است.</p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-800">فونت متون (Font Family)</label>
                          <select
                            value={config.fontFamily}
                            onChange={(e) => setConfig({ ...config, fontFamily: e.target.value as FontId })}
                            className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-xs outline-none focus:border-slate-300"
                          >
                            {getFontsForLanguage(config.language).map(([id, font]) => (
                              <option key={id} value={id}>{font.label}</option>
                            ))}
                          </select>
                          <p className="text-[10px] text-gray-400">فارسی: وزیرمتن، استعداد، آراد (گیت‌هاب). عربی: Cairo، IBM Plex Sans Arabic، Tajawal — همه از jsDelivr.</p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-800">فاصله پیش‌فرض خطوط (Line Height)</label>
                          <input
                            type="number"
                            step="0.1"
                            min="1.0"
                            max="2.5"
                            value={config.lineHeight}
                            onChange={(e) => setConfig({ ...config, lineHeight: parseFloat(e.target.value) || 1.6 })}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-xs outline-none focus:border-slate-300"
                          />
                          <p className="text-[10px] text-gray-400">فواصل متون فارسی/عربی را بازتر می‌کند (پیش‌فرض ۱.۶)</p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-800">حالت اعمال (Apply Mode)</label>
                          <div className="w-full px-3 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-600 leading-relaxed">
                            فقط تایپوگرافی متون تغییر می‌کند؛ جهت، تراز و چیدمان صفحات دست‌نخورده می‌ماند تا استایل سایت‌ها به هم نریزد.
                          </div>
                        </div>
                      </div>

                      {/* Behavior Toggles */}
                      <div className="space-y-3 pt-4 border-t border-gray-100">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <label className="text-xs font-bold text-gray-800">راست‌چین کردن متون (RTL)</label>
                            <p className="text-[10px] text-gray-400 leading-relaxed">متن‌های فارسی/عربی راست‌چین می‌شوند؛ عناصر flex/grid دست‌نخورده می‌مانند تا چیدمان سایت‌ها به هم نریزد.</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer shrink-0">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={config.forceRtl} 
                              onChange={(e) => setConfig({ ...config, forceRtl: e.target.checked })}
                            />
                            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <label className="text-xs font-bold text-gray-800">تشخیص هوشمند زبان (Smart Detection)</label>
                            <p className="text-[10px] text-gray-400 leading-relaxed">فقط متونی که شامل حروف فارسی/عربی باشند فونتشان عوض می‌شود؛ بقیه دست‌نخورده می‌مانند.</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer shrink-0">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={config.rtlSmartDetection} 
                              onChange={(e) => setConfig({ ...config, rtlSmartDetection: e.target.checked })}
                            />
                            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <label className="text-xs font-bold text-gray-800">تغییر تراز جعبه‌های متنی و ورودی‌ها (Inputs)</label>
                            <p className="text-[10px] text-gray-400 leading-relaxed">زمانی که شروع به تایپ فارسی در تکست‌باکس‌ها یا ادیتور چت‌ها می‌کنید، تراز فوراً راست‌چین می‌شود.</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer shrink-0">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={config.includeInputs} 
                              onChange={(e) => setConfig({ ...config, includeInputs: e.target.checked })}
                            />
                            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <label className="text-xs font-bold text-gray-800">مستثنی کردن تگ‌های کدهای برنامه‌نویسی</label>
                            <p className="text-[10px] text-gray-400 leading-relaxed">کدهای برنامه‌نویسی بدون تغییر تراز و با فونت پیش‌فرض و ریدایرکت چپ‌به‌راست نمایش داده می‌شوند.</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer shrink-0">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={config.excludeCodeBlocks} 
                              onChange={(e) => setConfig({ ...config, excludeCodeBlocks: e.target.checked })}
                            />
                            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Download & Steps Area (5 Columns) */}
                  <div className="lg:col-span-5 space-y-6" id="builder-right-download">
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-6" id="download-card">
                      <div className="space-y-3">
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full w-fit block">
                          آماده بسته‌بندی نهایی
                        </span>
                        <h4 className="font-bold text-slate-900 text-base">ساخت و دانلود بسته نهایی افزونه</h4>
                        <p className="text-xs text-gray-500 leading-relaxed">
                          تنظیمات شما در لحظه بر روی ساختار افزونه اعمال شده است. هم اکنون با کلیک روی دکمه زیر، فایل فشرده (.zip) شامل تمامی کدهای منبع و آیکون‌ها را دانلود کنید.
                        </p>
                      </div>

                      {/* Download Action Trigger */}
                      <button
                        id="btn-trigger-download"
                        onClick={handleDownload}
                        disabled={downloading}
                        className={`w-full py-4 px-6 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-3 shadow-sm ${
                          downloading
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer active:scale-[0.98]"
                        }`}
                      >
                        <Download className="w-5 h-5" />
                        {downloading ? "در حال فشرده‌سازی فایل..." : "دانلود افزونه اختصاصی (.zip)"}
                      </button>

                      {/* Simple visual steps checklist */}
                      <div className="border-t border-gray-100 pt-5 space-y-3" id="checklist-summary">
                        <h5 className="font-semibold text-xs text-slate-700">ویژگی‌های افزونه ساخته‌شده:</h5>
                        <ul className="space-y-2 text-xs text-gray-500">
                          <li className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-emerald-500" />
                            <span>محیط تماماً ایمن و آفلاین، بدون وابستگی به سرور</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-emerald-500" />
                            <span>انتخاب زبان (فارسی/عربی) و ۶ فونت رایگان و تمیز — بدون دستکاری چیدمان سایت‌ها</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-emerald-500" />
                            <span>پشتیبانی کامل از صفحات تک صفحه‌ای (SPA) و چت لایو</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Simulation teaser card */}
                    <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xs flex items-center justify-between" id="simulator-teaser">
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-white">تست عملکرد افزونه</h4>
                        <p className="text-xs text-gray-300">می‌خواهید نحوه عملکرد این تغییرات را به صورت زنده آزمایش کنید؟</p>
                      </div>
                      <button
                        id="btn-goto-simulator"
                        onClick={() => setActiveTab("simulator")}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-xs transition-colors shrink-0"
                      >
                        ورود به شبیه‌ساز
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Playground & Interactive Simulation Dashboard */}
              {activeTab === "simulator" && (
                <PlaygroundSimulator config={config} onChangeConfig={setConfig} />
              )}

              {/* Tab 3: Detailed Step-by-Step Installation Guide */}
              {activeTab === "guide" && (
                <InstallationGuide />
              )}

              {/* Tab 4: Tabbed Source Code Explorer with copy options */}
              {activeTab === "code" && (
                <ExtensionCodeViewer config={config} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Block */}
      <footer className="max-w-7xl mx-auto px-6 border-t border-gray-200 mt-16 pt-8 text-center" id="app-footer">
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <p>
            توسعه‌یافته بر پایه استانداردهای لایوت‌های وب فارسی و فونت عالی **وزیرمتن** اثر استاد صابر راستی‌کردار عزیز.
          </p>
          <p className="flex items-center gap-1 justify-center">
            ساخته شده با <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> در پنل هوش مصنوعی گوگل
          </p>
        </div>
      </footer>
    </div>
  );
}
