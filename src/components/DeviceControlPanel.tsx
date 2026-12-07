import {
  BatteryCharging,
  FolderOpen,
  Globe,
  Heart,
  Laptop,
  Pause,
  Radio,
  RefreshCw,
  SkipBack,
  SkipForward,
  Sun,
  Terminal,
  Volume2,
  Wifi,
} from "lucide-react";
import type {
  AssistantMood,
  DeviceState,
  LaptopAgentStatus,
  LaptopSystemInfo,
  VoiceGender,
} from "../types/jarvis";
import { triggerAnchorOpen } from "../utils/laptopExecutor";

interface DeviceControlPanelProps {
  deviceState: DeviceState;
  laptopInfo: LaptopSystemInfo;
  agentStatus: LaptopAgentStatus;
  voiceGender: VoiceGender;
  continuousMode: boolean;
  mood: AssistantMood;
  ignoreLevel: number;
  humanIgnoreEnabled: boolean;
  accessibilityLog: string[];
  onRunSampleCommand: (cmd: string) => void;
  onSetVoiceGender: (gender: VoiceGender) => void;
  onToggleContinuousMode: () => void;
  onToggleHumanIgnore: () => void;
  onSimulateIgnore: () => void;
  onAdjustLevel: (key: "volume" | "brightness", val: number) => void;
  onRecheckAgent: () => void;
  onOpenAgentTab: () => void;
}

const LAPTOP_SAMPLE_COMMANDS = [
  {
    label: "YouTube pe Arijit Singh ke romantic gaane chalao",
    sub: "Real YouTube search in browser",
  },
  {
    label: "Google pe aaj ka weather search karo",
    sub: "Real Google web search",
  },
  {
    label: "VS Code aur Chrome kholo",
    sub: "Launch desktop apps via OS Bridge",
  },
  {
    label: "Laptop ka Downloads folder kholo",
    sub: "Open local Windows/Mac folder",
  },
  {
    label: "Laptop ka volume 60 percent karo",
    sub: "Adjust assistant & laptop audio",
  },
  {
    label: "Rahul ko WhatsApp karo ki main 10 minute mein call karta hoon",
    sub: "Open WhatsApp Web with prefilled message",
  },
  {
    label: "Baby aaj mera mood thoda off hai, pyaar se baat karo",
    sub: "GF affection & emotional reply",
  },
  {
    label: "Sorry jaan, ab ignore nahi karunga, maan jao na",
    sub: "Calm her pouting mood",
  },
];

const QUICK_WEB_SHORTCUTS = [
  { label: "YouTube", url: "https://www.youtube.com" },
  { label: "WhatsApp Web", url: "https://web.whatsapp.com" },
  { label: "Google", url: "https://www.google.com" },
  { label: "Gmail", url: "https://mail.google.com" },
  { label: "Spotify", url: "https://open.spotify.com" },
  { label: "ChatGPT", url: "https://chatgpt.com" },
];

const MOOD_BADGE: Record<AssistantMood, { label: string; tone: string }> = {
  loving: {
    label: "Loving & Happy ❤️",
    tone: "border-cyan-500/40 bg-cyan-500/10 text-cyan-200",
  },
  curious: {
    label: "Missing You 🥺 (Stage 1)",
    tone: "border-pink-500/45 bg-pink-500/15 text-pink-200",
  },
  pouting: {
    label: "Pouting / Nakhre 😤 (Stage 2)",
    tone: "border-rose-500/50 bg-rose-500/15 text-rose-200",
  },
  sulking: {
    label: "Naraz / Sulking 💔 (Stage 3)",
    tone: "border-violet-500/50 bg-violet-500/15 text-violet-200",
  },
};

export function DeviceControlPanel({
  deviceState,
  laptopInfo,
  agentStatus,
  voiceGender,
  continuousMode,
  mood,
  ignoreLevel,
  humanIgnoreEnabled,
  accessibilityLog,
  onRunSampleCommand,
  onSetVoiceGender,
  onToggleContinuousMode,
  onToggleHumanIgnore,
  onSimulateIgnore,
  onAdjustLevel,
  onRecheckAgent,
  onOpenAgentTab,
}: DeviceControlPanelProps) {
  const moodInfo = MOOD_BADGE[mood];

  return (
    <div className="space-y-5">
      {/* Live Laptop Status & OS Bridge */}
      <section className="jarvis-glass rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Laptop className="h-5 w-5 text-cyan-400 shrink-0" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100">
                Laptop Control &amp; Companion Bridge
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {laptopInfo.platform} ·{" "}
                {laptopInfo.batteryLevel !== null
                  ? `Battery ${laptopInfo.batteryLevel}%${laptopInfo.charging ? " (Charging)" : ""}`
                  : "AC / Desktop Power"}{" "}
                · {laptopInfo.online ? "Online" : "Offline"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRecheckAgent}
              disabled={agentStatus === "checking"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  agentStatus === "checking" ? "animate-spin" : ""
                }`}
              />
              <span>
                {agentStatus === "connected" ? "OS Connected" : "Check Bridge"}
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenAgentTab}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                agentStatus === "connected"
                  ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                  : "bg-cyan-500 text-slate-950 hover:bg-cyan-400"
              }`}
            >
              {agentStatus === "connected" ? "Manage Agent" : "Setup OS Control"}
            </button>
          </div>
        </div>

        {/* Direct Web & Desktop Quick Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-4 sm:grid-cols-3">
          {QUICK_WEB_SHORTCUTS.map((site) => (
            <button
              key={site.label}
              type="button"
              onClick={() => triggerAnchorOpen(site.url)}
              className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/65 px-3 py-2 text-left text-xs font-medium text-slate-200 hover:border-cyan-400/45 hover:bg-slate-800/75 transition-colors cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span className="truncate">{site.label}</span>
            </button>
          ))}
        </div>

        {/* Laptop OS Quick Controls */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/60 pt-3">
          <div className="flex flex-wrap gap-2">
            {[
              { label: "VS Code", cmd: "VS Code kholo" },
              { label: "Calculator", cmd: "Calculator kholo" },
              { label: "Notepad", cmd: "Notepad kholo" },
              { label: "Downloads", cmd: "Downloads folder kholo" },
              { label: "Screenshot", cmd: "Screenshot lo" },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onRunSampleCommand(item.cmd)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/75 px-2.5 py-1.5 text-[11px] text-slate-300 hover:border-pink-400/45 hover:text-white transition-colors cursor-pointer"
              >
                {item.label === "Downloads" ? (
                  <FolderOpen className="h-3 w-3 text-cyan-400" />
                ) : (
                  <Terminal className="h-3 w-3 text-pink-400" />
                )}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onRunSampleCommand("Previous gaana chalao")}
              aria-label="Previous track"
              className="rounded-lg border border-slate-800 bg-slate-950/75 p-1.5 text-slate-300 hover:border-cyan-400/50 hover:text-white cursor-pointer"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onRunSampleCommand("Media play ya pause karo")}
              aria-label="Play or pause media"
              className="rounded-lg border border-slate-800 bg-slate-950/75 p-1.5 text-slate-300 hover:border-cyan-400/50 hover:text-white cursor-pointer"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onRunSampleCommand("Next gaana chalao")}
              aria-label="Next track"
              className="rounded-lg border border-slate-800 bg-slate-950/75 p-1.5 text-slate-300 hover:border-cyan-400/50 hover:text-white cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Voice Persona, GF Mood & Hands-Free Mode */}
      <section className="jarvis-glass rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              GF Voice Persona &amp; Emotional Controls
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Natural Hindi girlfriend conversation &amp; human reactions when ignored
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
            <button
              type="button"
              onClick={() => onSetVoiceGender("female")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                voiceGender === "female"
                  ? "bg-cyan-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              GF Female
            </button>
            <button
              type="button"
              onClick={() => onSetVoiceGender("male")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                voiceGender === "male"
                  ? "bg-cyan-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Hindi Male
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3 border-t border-slate-800/80 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <Heart className="h-4 w-4 text-pink-400 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-200">
                    Mood:
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${moodInfo.tone}`}
                  >
                    {moodInfo.label}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {humanIgnoreEnabled
                    ? `Auto-reacts after inactivity (~35s, 75s, 120s) · Stage ${ignoreLevel}/3`
                    : "Human ignore reactions paused"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onSimulateIgnore}
                className="rounded-lg border border-pink-500/40 bg-pink-500/15 px-2.5 py-1.5 text-[11px] font-medium text-pink-200 hover:bg-pink-500/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                Test Ignore ({Math.min(3, ignoreLevel + 1)}/3)
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={humanIgnoreEnabled}
                aria-label="Toggle human ignore reactions"
                onClick={onToggleHumanIgnore}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  humanIgnoreEnabled
                    ? "border-pink-400/60 bg-pink-500"
                    : "border-slate-700 bg-slate-800"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-slate-950 transition-transform ${
                    humanIgnoreEnabled ? "translate-x-5.5" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/60 pt-3">
            <div className="flex items-start gap-2.5">
              <Radio className="mt-0.5 h-4 w-4 text-cyan-400 shrink-0" />
              <div>
                <p className="text-xs font-medium text-slate-200">
                  Always Listening · Continuous Mode
                </p>
                <p className="text-[11px] text-slate-400">
                  Restarts mic 500ms after TTS finishes · Say “Band ho jao” or “Chup ho jao” to pause
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={continuousMode}
              onClick={onToggleContinuousMode}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                continuousMode
                  ? "border-cyan-400/60 bg-cyan-500"
                  : "border-slate-700 bg-slate-800"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-slate-950 transition-transform ${
                  continuousMode ? "translate-x-5.5" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Spoken Hindi / Hinglish Laptop Command Ideas */}
      <section className="jarvis-glass rounded-2xl p-5">
        <h2 className="font-display text-base font-semibold text-slate-100">
          Say Anything for Your Laptop &amp; GF Chat
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Tap any example or speak naturally into your laptop mic
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {LAPTOP_SAMPLE_COMMANDS.map((cmd) => (
            <button
              key={cmd.label}
              type="button"
              onClick={() => onRunSampleCommand(cmd.label)}
              className="rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5 text-left hover:border-cyan-500/40 hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              <p className="text-xs font-medium text-slate-100 line-clamp-1">
                “{cmd.label}”
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">{cmd.sub}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Audio, Display & Recent Laptop Actions */}
      <section className="jarvis-glass rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Audio, Display &amp; Execution Log
          </h2>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Wifi className="h-3.5 w-3.5 text-cyan-400" />
              {laptopInfo.online ? "Connected" : "Offline"}
            </span>
            {laptopInfo.batteryLevel !== null && (
              <span className="inline-flex items-center gap-1 tabular-nums">
                <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" />
                {laptopInfo.batteryLevel}%
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-300 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
                Assistant Volume
              </span>
              <span>{deviceState.volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={deviceState.volume}
              onChange={(e) => onAdjustLevel("volume", Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-300 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Sun className="h-3.5 w-3.5 text-cyan-400" />
                Stage Glow / Brightness
              </span>
              <span>{deviceState.brightness}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              value={deviceState.brightness}
              onChange={(e) =>
                onAdjustLevel("brightness", Number(e.target.value))
              }
              className="w-full accent-cyan-400"
            />
          </div>
        </div>

        {accessibilityLog.length > 0 && (
          <div className="mt-4 border-t border-slate-800/80 pt-3">
            <p className="text-xs font-medium text-slate-300">
              Recent Executed Laptop Actions
            </p>
            <div className="mt-1.5 space-y-1">
              {accessibilityLog.slice(0, 4).map((entry, idx) => (
                <p key={idx} className="truncate font-mono text-[11px] text-cyan-300/90">
                  {entry}
                </p>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
