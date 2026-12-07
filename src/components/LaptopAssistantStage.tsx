import { useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  Laptop,
  Mic,
  MicOff,
  Radio,
  Send,
  Volume2,
  Waves,
} from "lucide-react";
import type {
  AssistantMood,
  ChatMessage,
  LaptopAgentStatus,
  OrbStatus,
  VoiceGender,
} from "../types/jarvis";
import { triggerAnchorOpen } from "../utils/laptopExecutor";
import { VoiceWaveOrb } from "./VoiceWaveOrb";

interface LaptopAssistantStageProps {
  messages: ChatMessage[];
  orbStatus: OrbStatus;
  amplitude: number;
  voiceGender: VoiceGender;
  continuousMode: boolean;
  mood: AssistantMood;
  ignoreLevel: number;
  liveTranscript: string;
  agentStatus: LaptopAgentStatus;
  onToggleVoiceGender: () => void;
  onToggleContinuousMode: () => void;
  onOpenLaptopAgentTab: () => void;
  onOrbClick: () => void;
  onSendCommand: (text: string) => void;
  onReplayAudio: (audioBase64: string) => void;
}

export function LaptopAssistantStage({
  messages,
  orbStatus,
  amplitude,
  voiceGender,
  continuousMode,
  mood,
  ignoreLevel,
  liveTranscript,
  agentStatus,
  onToggleVoiceGender,
  onToggleContinuousMode,
  onOpenLaptopAgentTab,
  onOrbClick,
  onSendCommand,
  onReplayAudio,
}: LaptopAssistantStageProps) {
  const [inputText, setInputText] = useState("");
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, liveTranscript]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendCommand(inputText);
    setInputText("");
  };

  const isActiveWave = orbStatus === "listening" || orbStatus === "speaking";

  return (
    <div className="relative flex justify-center">
      {/* Outer Animated RGB Side Glow Aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-y-2 -inset-x-1 rounded-[32px] transition-opacity duration-500 ${
          isActiveWave ? "opacity-90" : "opacity-65"
        }`}
      >
        <div className="rgb-side-rail absolute top-6 bottom-6 -left-1 w-2.5 rounded-full blur-[6px]" />
        <div className="rgb-side-rail absolute top-6 bottom-6 -right-1 w-2.5 rounded-full blur-[6px]" />
      </div>

      {/* Main Laptop Stage Card with Crisp Side RGB Light Rails */}
      <section className="jarvis-glass rgb-border-glow relative flex h-[700px] w-full flex-col overflow-hidden rounded-[28px] border border-slate-700/60 bg-[#070b14]/92">
        {/* Crisp Neon RGB Side Strips */}
        <div
          aria-hidden="true"
          className={`rgb-side-rail pointer-events-none absolute top-4 bottom-4 left-0 w-[4px] rounded-r-full transition-opacity duration-300 ${
            isActiveWave ? "opacity-100" : "opacity-85"
          }`}
        />
        <div
          aria-hidden="true"
          className={`rgb-side-rail pointer-events-none absolute top-4 bottom-4 right-0 w-[4px] rounded-l-full transition-opacity duration-300 ${
            isActiveWave ? "opacity-100" : "opacity-85"
          }`}
        />

        {/* Top Companion Bar (No Phone Notch, Pure Desktop Workspace Header) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Laptop className="h-4 w-4 text-cyan-400 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-semibold text-slate-100">
                  Max AI · 3D Laptop Companion
                </h2>
              </div>
              <p className="text-[11px] text-slate-400">
                {mood === "loving"
                  ? "Loving mood"
                  : mood === "curious"
                  ? "Missing you"
                  : mood === "pouting"
                  ? "Pouting / Nakhre"
                  : "Naraz / Sulking"}{" "}
                ·{" "}
                {agentStatus === "connected"
                  ? "Laptop OS Bridge Active"
                  : "Browser Direct Active"}
                {ignoreLevel > 0 ? ` · Stage ${ignoreLevel}/3` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleContinuousMode}
              aria-pressed={continuousMode}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                continuousMode
                  ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                  : "border-slate-700/80 bg-slate-900/80 text-slate-300 hover:text-white"
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              <span>{continuousMode ? "Hands-Free ON" : "Hands-Free"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleVoiceGender}
              className="rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:border-cyan-400/50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {voiceGender === "female" ? "GF Hindi Voice" : "Male Hindi Voice"}
            </button>

            <button
              type="button"
              onClick={onOpenLaptopAgentTab}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                agentStatus === "connected"
                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-pink-400/40"
              }`}
            >
              <span>{agentStatus === "connected" ? "OS Linked" : "Connect OS"}</span>
            </button>
          </div>
        </div>

        {/* Centerpiece 3D Girl Avatar + RGB Reactive Ring */}
        <div className="relative flex flex-col items-center justify-center border-b border-slate-800/60 bg-gradient-to-b from-slate-950/60 via-[#080d19]/75 to-transparent px-6 pt-3 pb-4">
          <VoiceWaveOrb
            status={orbStatus}
            amplitude={amplitude}
            mood={mood}
            onClick={onOrbClick}
            size={212}
          />
          {liveTranscript && (
            <p className="mt-1.5 max-w-md rounded-xl border border-cyan-500/35 bg-cyan-950/40 px-3.5 py-1 text-center text-xs text-cyan-100">
              “{liveTranscript}”
            </p>
          )}
        </div>

        {/* Conversation Feed & Real Laptop Launch Cards */}
        <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[86%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                  msg.role === "user"
                    ? "rounded-br-sm border border-cyan-500/35 bg-cyan-500/15 text-cyan-50"
                    : "rounded-bl-sm border border-pink-500/25 bg-slate-900/85 text-slate-100"
                }`}
              >
                <p>{msg.text}</p>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-2">
                    {msg.actions.map((act, idx) => (
                      <span
                        key={idx}
                        className="rounded-md bg-slate-800/90 px-2 py-0.5 font-mono text-[10px] text-cyan-300"
                      >
                        {act.summary}
                      </span>
                    ))}
                  </div>
                )}

                {msg.links && msg.links.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {msg.links.map((lnk) => (
                      <button
                        key={lnk.id}
                        type="button"
                        onClick={() => triggerAnchorOpen(lnk.url)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-100 hover:bg-cyan-500/25 transition-colors cursor-pointer"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{lnk.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {msg.role === "assistant" && msg.audioBase64 && (
                  <button
                    type="button"
                    onClick={() => onReplayAudio(msg.audioBase64!)}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200 cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>आवाज़ फिर सुनें</span>
                  </button>
                )}
              </div>
              <span className="mt-1 px-1 text-[10px] text-slate-500 tabular-nums">
                {msg.timestamp}
              </span>
            </div>
          ))}
          <div ref={scrollEndRef} />
        </div>

        {/* Bottom Voice + Text Command Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-800/80 bg-slate-950/80 px-5 py-3.5"
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOrbClick}
              aria-label={orbStatus === "listening" ? "Stop listening" : "Start voice command"}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                orbStatus === "listening"
                  ? "border-rose-400 bg-rose-500/20 text-rose-200"
                  : "border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
              }`}
            >
              {orbStatus === "listening" ? (
                <MicOff className="h-4 w-4" />
              ) : orbStatus === "speaking" ? (
                <Waves className="h-4 w-4 animate-pulse" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="बोलो या लिखो: 'YouTube pe gaana chalao', 'VS Code kholo', 'Google search...' "
              className="flex-1 rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || orbStatus === "thinking"}
              aria-label="Send command"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-pink-500 px-4 text-xs font-semibold text-slate-950 hover:opacity-95 transition-opacity disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
