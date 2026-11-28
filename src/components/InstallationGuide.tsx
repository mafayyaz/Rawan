import React from "react";
import { 
  FolderDown, FolderOpen, ToggleRight, Puzzle, Sparkles, Pin, CheckCircle2, AlertCircle 
} from "lucide-react";

export default function InstallationGuide() {
  const steps = [
    {
      id: "step-1",
      icon: <FolderDown className="w-6 h-6 text-blue-600" />,
      title: "۱. دانلود و استخراج (Extract)",
      description: "بر روی دکمه «دانلود افزونه (.zip)» در تب اول کلیک کنید. پس از اتمام دانلود، فایل فشرده را استخراج کرده و در یک پوشه مشخص ذخیره کنید.",
    },
    {
      id: "step-2",
      icon: <Puzzle className="w-6 h-6 text-indigo-600" />,
      title: "۲. باز کردن مدیریت افزونه‌ها",
      description: "مرورگر گوگل کروم خود را باز کنید و آدرس مقابل را در کادر آدرس بالا بنویسید و اینتر کنید: chrome://extensions",
      link: "chrome://extensions",
    },
    {
      id: "step-3",
      icon: <ToggleRight className="w-6 h-6 text-amber-600" />,
      title: "۳. فعال‌سازی حالت توسعه‌دهنده",
      description: "در گوشه سمت راست بالای صفحه افزونه‌ها، کلید گزینه Developer Mode (حالت توسعه‌دهنده) را فعال کنید.",
    },
    {
      id: "step-4",
      icon: <FolderOpen className="w-6 h-6 text-emerald-600" />,
      title: "۴. بارگذاری پوشه افزونه (Load unpacked)",
      description: "بر روی دکمه Load unpacked در سمت چپ بالای صفحه کلیک کنید و سپس پوشه‌ای که در مرحله ۱ استخراج کرده بودید را انتخاب کنید.",
    },
    {
      id: "step-5",
      icon: <Pin className="w-6 h-6 text-rose-600" />,
      title: "۵. سنجاق کردن و شخصی‌سازی",
      description: "با کلیک روی آیکون پازل در نوار ابزار کروم، افزونه را سنجاق (Pin) کنید. حالا با کلیک روی آن می‌توانید هروقت خواستید فونت یا فواصل را شخصی‌سازی کنید!",
    },
  ];

  return (
    <div className="space-y-8" id="installation-guide-root" dir="rtl">
      {/* Intro Hero banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6" id="guide-hero">
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
            راهنمای سریع نصب افزونه روی کروم (Chrome Extension)
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
            افزونه‌های خارج از مارکت رسمی گوگل (Chrome Web Store) با روش ساده <span className="font-semibold text-blue-700">Load Unpacked</span> نصب می‌شوند. کل فرآیند کمتر از ۱ دقیقه زمان می‌برد و نیازی به هیچ ابزار کمکی ندارد.
          </p>
        </div>
      </div>

      {/* Visual Timeline Steps */}
      <div className="relative border-r border-gray-100 pr-6 mr-4 space-y-8" id="steps-timeline">
        {steps.map((step, idx) => (
          <div key={step.id} className="relative" id={step.id}>
            {/* Round icon node */}
            <div className="absolute -right-[43px] top-1 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-xs z-10">
              {step.icon}
            </div>

            {/* Step card detail */}
            <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs hover:border-gray-200 transition-all duration-200">
              <h4 className="font-semibold text-slate-900 text-base mb-2">{step.title}</h4>
              <p className="text-sm text-slate-600 leading-relaxed mb-3">{step.description}</p>
              
              {step.link && (
                <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-600 select-all">
                  {step.link}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Security and performance notice */}
      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex gap-3 text-slate-600" id="guide-security-notice">
        <AlertCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h5 className="font-semibold text-xs text-slate-900">نکته درباره حریم خصوصی و امنیت</h5>
          <p className="text-xs leading-relaxed">
            این افزونه به هیچ سرور خارجی متصل نیست و تمام فرآیندهای تشخیص زبان و اصلاح جهت صفحات کاملاً محلی (Local) درون خود مرورگر شما انجام می‌شود. کدهای افزونه کاملاً باز بوده و در تب «مشاهده کدهای منبع» به طور شفاف قابل رویت هستند.
          </p>
        </div>
      </div>
    </div>
  );
}
