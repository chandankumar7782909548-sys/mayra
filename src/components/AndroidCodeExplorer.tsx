import { useState } from "react";
import { Check, Copy, Download, FileCode2, FolderOpen } from "lucide-react";
import { ANDROID_PROJECT_FILES } from "../data/androidProjectFiles";
import type { AndroidSourceFile } from "../data/androidProjectFiles";

interface AndroidCodeExplorerProps {
  onDownloadZip: () => void;
  downloading: boolean;
}

const CATEGORIES: Array<AndroidSourceFile["category"]> = [
  "Config & Manifest",
  "AI & Voice",
  "Phone Control & Services",
  "Compose UI",
];

export function AndroidCodeExplorer({
  onDownloadZip,
  downloading,
}: AndroidCodeExplorerProps) {
  const [selectedFile, setSelectedFile] = useState<AndroidSourceFile>(
    ANDROID_PROJECT_FILES[1]
  );
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-100">
            Native Android Kotlin &amp; Jetpack Compose Source
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {ANDROID_PROJECT_FILES.length} production source files · Kotlin 2.0 · Compose BOM 2025 · Android SDK 35
          </p>
        </div>
        <button
          type="button"
          onClick={onDownloadZip}
          disabled={downloading}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>{downloading ? "Preparing ZIP..." : "Download Project ZIP"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Project Tree */}
        <aside className="jarvis-glass rounded-2xl p-4 lg:col-span-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-300">
            <FolderOpen className="h-4 w-4 text-cyan-400" />
            <span>com.vani.jarvis</span>
          </div>

          <div className="space-y-5">
            {CATEGORIES.map((cat) => {
              const files = ANDROID_PROJECT_FILES.filter((f) => f.category === cat);
              return (
                <div key={cat}>
                  <h2 className="mb-1.5 px-2 text-xs font-medium text-slate-400">
                    {cat}
                  </h2>
                  <div className="space-y-1">
                    {files.map((file) => {
                      const active = file.path === selectedFile.path;
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => setSelectedFile(file)}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? "bg-cyan-500/15 text-cyan-200 border border-cyan-500/30"
                              : "text-slate-300 hover:bg-slate-800/50 border border-transparent"
                          }`}
                        >
                          <FileCode2 className="h-3.5 w-3.5 shrink-0 text-cyan-400/80" />
                          <span className="truncate font-mono">{file.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Code Viewer */}
        <section className="jarvis-glass flex flex-col overflow-hidden rounded-2xl lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 px-5 py-4">
            <div className="min-w-0">
              <p className="truncate font-mono text-sm font-medium text-slate-100">
                {selectedFile.path}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {selectedFile.description}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/70 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          <div className="max-h-[640px] overflow-auto bg-[#05080F] p-5">
            <pre className="font-mono text-xs leading-relaxed text-slate-200">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
