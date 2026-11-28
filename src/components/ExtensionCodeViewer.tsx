import React, { useState } from "react";
import { Copy, Check, FileCode, Folder, ChevronRight, FileJson, FileText, Info } from "lucide-react";
import { ExtensionConfig, ExtensionFile } from "../types";
import { generateExtensionFiles } from "../utils/extensionGenerator";

interface ExtensionCodeViewerProps {
  config: ExtensionConfig;
}

export default function ExtensionCodeViewer({ config }: ExtensionCodeViewerProps) {
  const files = generateExtensionFiles(config);
  const [activeFile, setActiveFile] = useState<ExtensionFile>(files[0]);
  const [copied, setCopied] = useState(false);

  // Sync active file with latest config changes if the selected file has changed
  const currentFiles = generateExtensionFiles(config);
  const matchedFile = currentFiles.find(f => f.name === activeFile.name) || currentFiles[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(matchedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFileIcon = (fileName: string) => {
    if (fileName.endsWith(".json")) return <FileJson className="w-4 h-4 text-amber-500" />;
    if (fileName.endsWith(".md")) return <FileText className="w-4 h-4 text-emerald-500" />;
    if (fileName.endsWith(".css")) return <FileCode className="w-4 h-4 text-sky-500" />;
    return <FileCode className="w-4 h-4 text-blue-500" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="code-viewer-root">
      {/* Left Column: File Tree Index (4 Columns) */}
      <div className="lg:col-span-4 space-y-6" id="code-sidebar">
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs">
          <h3 className="font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
            <Folder className="w-4 h-4 text-slate-500" />
            ساختار درختی فایل‌های افزونه
          </h3>

          <div className="space-y-1" id="file-tree-container">
            {/* Root folder marker */}
            <div className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider select-none">
              <ChevronRight className="w-3 h-3 rotate-90" />
              <span>پوشه ریشه (vazirmatn-rtl-extension)</span>
            </div>

            {currentFiles.map((file) => {
              const isSelected = matchedFile.name === file.name;
              return (
                <button
                  key={file.name}
                  id={`btn-file-${file.name.replace(".", "-")}`}
                  onClick={() => setActiveFile(file)}
                  className={`w-full text-right flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-mono transition-all ${
                    isSelected
                      ? "bg-blue-50 text-blue-700 border-l-2 border-blue-600 font-medium"
                      : "bg-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {getFileIcon(file.name)}
                    <span>{file.name}</span>
                  </div>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic File Explanation Panel */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5" id="file-details-card">
          <div className="flex gap-2.5 text-slate-700">
            <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h4 className="font-semibold text-xs text-slate-900">توضیح فایل: {matchedFile.name}</h4>
              <p className="text-xs text-slate-600 leading-relaxed text-right" dir="rtl">
                {matchedFile.description}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Code Editor Screen (8 Columns) */}
      <div className="lg:col-span-8 flex flex-col bg-[#1e1e1e] border border-[#2d2d2d] rounded-2xl overflow-hidden shadow-xs h-[540px]" id="code-panel">
        {/* Editor Tab Bar */}
        <div className="bg-[#252526] px-4 py-3 flex items-center justify-between border-b border-[#2d2d2d]">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5 select-none">
              <span className="w-3 h-3 rounded-full bg-[#ff5f56]"></span>
              <span className="w-3 h-3 rounded-full bg-[#ffbd2e]"></span>
              <span className="w-3 h-3 rounded-full bg-[#27c93f]"></span>
            </div>
            <span className="text-[11px] font-mono text-gray-400 ml-3">vscode-web-preview</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-gray-400">{matchedFile.name}</span>
            <button
              id="btn-copy-code"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2d2d2d] hover:bg-[#3d3d3d] text-gray-300 rounded-lg text-xs font-semibold transition-all duration-150"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-400" />
                  <span>کپی شد!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>کپی کد</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Editor Text Block */}
        <div className="flex-1 overflow-auto p-5 font-mono text-xs text-slate-300 text-left ltr-mode select-text" dir="ltr">
          <pre className="no-scrollbar">
            <code>{matchedFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
