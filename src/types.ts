export type Language = "persian" | "arabic";

export type FontId = "vazirmatn" | "estedad" | "arad" | "cairo" | "plexArabic" | "tajawal";

export interface ExtensionConfig {
  applyGlobally: boolean;
  language: Language;
  fontFamily: FontId;
  forceRtl: boolean; // right-align Persian/Arabic texts (flex/grid containers are skipped)
  rtlSmartDetection: boolean;
  lineHeight: number;
  customDomains: string[];
  includeInputs: boolean;
  excludeCodeBlocks: boolean;
  minPersianCharRatio: number; // percentage of Persian characters to trigger smart RTL (0 to 1)
  enableShortcuts: boolean;
}

export interface ExtensionFile {
  name: string;
  content: string;
  description: string;
  language: string;
}
