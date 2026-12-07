import { useState } from "react";
import JSZip from "jszip";
import {
  Check,
  Copy,
  Download,
  FolderOpen,
  Laptop,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import {
  LAPTOP_AGENT_PORT,
  LAPTOP_AGENT_SCRIPT,
  MAC_LAUNCHER_COMMAND,
  WINDOWS_LAUNCHER_BAT,
} from "../data/laptopAgentTemplate";
import type { LaptopAgentStatus, LaptopSystemInfo } from "../types/jarvis";

interface LaptopAgentSetupPanelProps {
  agentStatus: LaptopAgentStatus;
  laptopInfo: LaptopSystemInfo;
  onRecheckAgent: () => void;
  onLaunchAssistant: () => void;
}

const CAPABILITY_LIST = [
  {
    title: "Browser Direct (Works Immediately)",
    items: [
      "YouTube song & video search ('YouTube pe Arijit Singh chalao')",
      "Google Search & Maps ('Google pe Mumbai weather search karo')",
      "WhatsApp Web & Email compose ('Rahul ko WhatsApp karo...')",
      "Instagram, Spotify Web, Gmail, ChatGPT, GitHub",
      "Clipboard copy, Fullscreen toggle & Page scrolling",
    ],
  },
  {
    title: "With Laptop OS Agent (Full Windows / Mac Control)",
    items: [
      "Launch any desktop app: VS Code, Chrome, Notepad, Calculator, Word, Excel, Spotify, Discord",
      "Real Laptop Speaker Volume (Up / Down / Mute / Exact %) & Screen Brightness",
      "Media Controls: Play / Pause / Next / Previous track",
      "Open Desktop, Downloads, Documents, Pictures folders",
      "Take Screenshot to Pictures, Lock Screen, Sleep, Type Text & Switch Windows",
    ],
  },
];

export function LaptopAgentSetupPanel({
  agentStatus,
  laptopInfo,
  onRecheckAgent,
  onLaunchAssistant,
}: LaptopAgentSetupPanelProps) {
  const [downloading, setDownloading] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const handleDownloadAgentZip = async () => {
    setDownloading(true);
    try {
      const zip = new JSZip();
      zip.file("max-ai-laptop-agent.mjs", LAPTOP_AGENT_SCRIPT);
      zip.file("Start-MaxAI-Laptop-Agent.bat", WINDOWS_LAUNCHER_BAT);
      zip.file("Start-MaxAI-Laptop-Agent.command", MAC_LAUNCHER_COMMAND);
      zip.file(
        "README.txt",
        `Max AI Laptop Companion Agent
=============================
1. Make sure Node.js (v18+) is installed on your laptop: https://nodejs.org
2. Extract this folder anywhere (e.g. Desktop).
3. Windows: Double-click Start-MaxAI-Laptop-Agent.bat
   macOS:   Run chmod +x Start-MaxAI-Laptop-Agent.command && ./Start-MaxAI-Laptop-Agent.command
   Or run directly in terminal: node max-ai-laptop-agent.mjs
4. Return to Max AI in your browser and click "Check Connection".
`
      );
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "MaxAI-Laptop-Agent.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText("node max-ai-laptop-agent.mjs");
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-100">
            Laptop OS Companion Bridge
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Websites, YouTube, Google, WhatsApp Web and Clipboard work directly in your browser. Run the local agent once to let Max AI launch desktop apps and control your Windows/Mac hardware.
          </p>
        </div>

        <button
          type="button"
          onClick={onLaunchAssistant}
          className="rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer whitespace-nowrap"
        >
          Back to Max AI Stage
        </button>
      </div>

      {/* Connection Status & Download Action */}
      <div className="jarvis-glass rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                agentStatus === "connected"
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                  : "border-cyan-500/40 bg-cyan-500/10 text-cyan-300"
              }`}
            >
              <Laptop className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100">
                {agentStatus === "connected"
                  ? `Connected to ${laptopInfo.agentHostname || "Your Laptop"} (${laptopInfo.agentPlatform || "OS"})`
                  : `Local Laptop Bridge (127.0.0.1:${LAPTOP_AGENT_PORT})`}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {agentStatus === "connected"
                  ? "Full native desktop app launch, volume, brightness, folders, and screenshot control are live."
                  : "Not running yet — browser actions still work immediately; download and run the 1-click starter below for full OS control."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRecheckAgent}
              disabled={agentStatus === "checking"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  agentStatus === "checking" ? "animate-spin" : ""
                }`}
              />
              <span>
                {agentStatus === "checking" ? "Checking..." : "Check Connection"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadAgentZip}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-pink-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {downloading ? "Preparing ZIP..." : "Download Laptop Agent ZIP"}
              </span>
            </button>
          </div>
        </div>

        {/* 3-Step Setup Instructions */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <Download className="h-4 w-4" />
              <span>1. Extract ZIP</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Download and unzip <code className="text-slate-200">MaxAI-Laptop-Agent.zip</code> on your Windows or Mac laptop. Requires Node.js 18+ (zero npm packages needed).
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <Terminal className="h-4 w-4" />
              <span>2. Start Local Agent</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Double-click <code className="text-slate-200">Start-MaxAI-Laptop-Agent.bat</code> (Windows) or run the command below in Terminal:
            </p>
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-[11px] text-cyan-200">
              <span className="truncate">node max-ai-laptop-agent.mjs</span>
              <button
                type="button"
                onClick={handleCopyCommand}
                aria-label="Copy command"
                className="text-slate-400 hover:text-cyan-300 cursor-pointer shrink-0"
              >
                {copiedCmd ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <ShieldCheck className="h-4 w-4" />
              <span>3. Private &amp; Local Only</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              The bridge binds strictly to <code className="text-slate-200">127.0.0.1:{LAPTOP_AGENT_PORT}</code> on your laptop only. No remote server can access your machine.
            </p>
          </div>
        </div>
      </div>

      {/* Capability Comparison */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {CAPABILITY_LIST.map((group) => (
          <section key={group.title} className="jarvis-glass rounded-2xl p-5">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-slate-100">
              <FolderOpen className="h-4 w-4 text-cyan-400" />
              <span>{group.title}</span>
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              {group.items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
