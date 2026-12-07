import { useEffect, useRef, useState } from "react";
import {
  AlarmClock,
  Bluetooth,
  Camera,
  ChevronLeft,
  Circle,
  Flashlight,
  Globe,
  MapPin,
  MessageSquare,
  Mic,
  Moon,
  Music,
  Phone,
  PhoneOff,
  PictureInPicture2,
  Play,
  Send,
  Settings,
  SlidersHorizontal,
  Square,
  ThumbsUp,
  Volume2,
  Wifi,
  Youtube,
} from "lucide-react";
import type {
  AndroidScreenId,
  AssistantMood,
  ChatMessage,
  DeviceState,
  OrbStatus,
  VoiceGender,
} from "../types/jarvis";
import { VoiceWaveOrb } from "./VoiceWaveOrb";

interface AndroidPhoneSimulatorProps {
  deviceState: DeviceState;
  messages: ChatMessage[];
  orbStatus: OrbStatus;
  amplitude: number;
  voiceGender: VoiceGender;
  continuousMode: boolean;
  mood: AssistantMood;
  ignoreLevel: number;
  liveTranscript: string;
  onToggleVoiceGender: () => void;
  onToggleContinuousMode: () => void;
  onToggleOverlay: () => void;
  onOpenPermissions: () => void;
  onOrbClick: () => void;
  onSendCommand: (text: string) => void;
  onReplayAudio: (base64: string) => void;
  onNavigateApp: (app: AndroidScreenId) => void;
  onGoBack: () => void;
  onGoHome: () => void;
  onEndCall: () => void;
  onToggleSetting: (key: "wifi" | "bluetooth" | "flashlight" | "dnd") => void;
  onAdjustLevel: (key: "volume" | "brightness", value: number) => void;
}

const YOUTUBE_FEED = [
  {
    id: "yt1",
    title: "AI & Kotlin Jetpack Compose Masterclass in Hindi",
    channel: "Tech Bharat Studio",
    views: "240K views",
    duration: "18:42",
  },
  {
    id: "yt2",
    title: "Morning Lo-Fi Beats for Deep Focus & Coding",
    channel: "Calm Waves India",
    views: "1.2M views",
    duration: "45:10",
  },
  {
    id: "yt3",
    title: "India SpaceTech Documentary 2026",
    channel: "Vigyan Orbit",
    views: "890K views",
    duration: "26:15",
  },
  {
    id: "yt4",
    title: "Android Accessibility Service Deep Dive",
    channel: "DroidCraft Hindi",
    views: "64K views",
    duration: "14:05",
  },
];

const CONTACTS = [
  { name: "Maa", phone: "+91 98102 44120", relation: "Family" },
  { name: "Papa", phone: "+91 98102 44121", relation: "Family" },
  { name: "Rahul", phone: "+91 98711 22039", relation: "Friend" },
  { name: "Priya", phone: "+91 99104 88310", relation: "Work" },
  { name: "Office", phone: "+91 11 4029 8800", relation: "Desk" },
];

export function AndroidPhoneSimulator({
  deviceState,
  messages,
  orbStatus,
  amplitude,
  voiceGender,
  continuousMode,
  mood,
  ignoreLevel,
  liveTranscript,
  onToggleVoiceGender,
  onToggleContinuousMode,
  onToggleOverlay,
  onOpenPermissions,
  onOrbClick,
  onSendCommand,
  onReplayAudio,
  onNavigateApp,
  onGoBack,
  onGoHome,
  onEndCall,
  onToggleSetting,
  onAdjustLevel,
}: AndroidPhoneSimulatorProps) {
  const [inputText, setInputText] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [liked, setLiked] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const youtubeScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (youtubeScrollRef.current && deviceState.activeApp === "YouTube") {
      youtubeScrollRef.current.scrollTo({
        top: deviceState.scrollPosition,
        behavior: "smooth",
      });
    }
  }, [deviceState.scrollPosition, deviceState.activeApp]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendCommand(inputText.trim());
    setInputText("");
  };

  // Brightness simulation overlay opacity (0 = full bright, 0.65 = dim)
  const dimOpacity = Math.max(0, (100 - deviceState.brightness) / 145);

  const isHighlighted = (label: string) =>
    deviceState.highlightedElement &&
    label.toLowerCase().includes(deviceState.highlightedElement.toLowerCase());

  return (
    <div className="relative mx-auto w-full max-w-[396px] select-none">
      {/* Flashlight radial glow behind top bezel */}
      {deviceState.flashlight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 h-36 w-56 rounded-full bg-amber-200/25 blur-2xl"
        />
      )}

      {/* Outer Smartphone Chassis */}
      <div className="relative flex h-[760px] flex-col overflow-hidden rounded-[38px] border border-slate-700/60 bg-[#070B13] shadow-[0_24px_80px_-16px_rgba(8,145,178,0.28)]">
        {/* Brightness Simulation Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-black transition-opacity duration-300"
          style={{ opacity: dimOpacity }}
        />

        {/* Android Status Bar */}
        <div className="relative z-20 flex h-10 items-center justify-between px-6 pt-1 text-xs font-medium text-slate-300 tabular-nums">
          <span>09:42</span>
          <div className="h-3.5 w-20 rounded-full bg-black/80 border border-slate-800" />
          <div className="flex items-center gap-2">
            {deviceState.flashlight && (
              <Flashlight className="h-3.5 w-3.5 text-amber-300" />
            )}
            {deviceState.dnd && <Moon className="h-3.5 w-3.5 text-sky-300" />}
            {deviceState.bluetooth && (
              <Bluetooth className="h-3.5 w-3.5 text-cyan-400" />
            )}
            <Wifi
              className={`h-3.5 w-3.5 ${
                deviceState.wifi ? "text-cyan-300" : "text-slate-600"
              }`}
            />
            <span className="text-[11px] text-slate-300">94%</span>
          </div>
        </div>

        {/* Active App Viewport */}
        <div className="relative flex-1 overflow-hidden flex flex-col">
          {/* Persistent ForegroundService Notification Banner when minimized/listening/ignored */}
          {(deviceState.activeApp !== "Jarvis" ||
            continuousMode ||
            orbStatus !== "idle" ||
            ignoreLevel > 0) && (
            <button
              type="button"
              onClick={() => onNavigateApp("Jarvis")}
              className={`mx-4 mt-1 mb-0.5 flex items-center justify-between gap-2 rounded-xl border bg-slate-900/85 px-3 py-1.5 text-left transition-colors cursor-pointer ${
                ignoreLevel >= 2
                  ? "border-rose-500/40 hover:border-rose-400/60"
                  : ignoreLevel === 1
                  ? "border-pink-500/35 hover:border-pink-400/60"
                  : "border-cyan-500/25 hover:border-cyan-400/50"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <Mic
                  className={`h-3.5 w-3.5 shrink-0 ${
                    ignoreLevel >= 2
                      ? "text-rose-400"
                      : ignoreLevel === 1
                      ? "text-pink-400"
                      : orbStatus === "listening"
                      ? "text-cyan-300"
                      : orbStatus === "speaking"
                      ? "text-sky-300"
                      : "text-cyan-500"
                  }`}
                />
                <span className="truncate text-[11px] font-medium text-slate-200">
                  {orbStatus === "listening"
                    ? "Max AI is listening..."
                    : orbStatus === "speaking"
                    ? "Max AI is speaking..."
                    : orbStatus === "thinking"
                    ? "Max AI is thinking..."
                    : mood === "sulking"
                    ? "Max AI: सच में बात नहीं करनी मुझसे? 💔"
                    : mood === "pouting"
                    ? "Max AI: मुझे इग्नोर कर रहे हो ना? 😤"
                    : mood === "curious"
                    ? "Max AI: सुनो ना... कहाँ खो गए? 🥺"
                    : continuousMode
                    ? "Max AI is listening... (Continuous Mode)"
                    : "VoiceAssistantService active in background"}
                </span>
              </div>
              <span className="shrink-0 text-[10px] text-cyan-400">Open</span>
            </button>
          )}
          {/* 1. MAX AI MAIN SCREEN */}
          {deviceState.activeApp === "Jarvis" && (
            <div className="flex h-full flex-col px-4 pb-3 pt-1">
              {/* Top Minimalist App Header */}
              <div className="flex items-center justify-between py-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-100">
                    Max AI
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {mood === "sulking"
                      ? "Naraz / Sulking 💔"
                      : mood === "pouting"
                      ? "Pouting / Nakhre 😤"
                      : mood === "curious"
                      ? "Missing you 🥺"
                      : voiceGender === "female"
                      ? "Hindi GF · Loving ❤️"
                      : "Hindi Partner · Loving ❤️"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={onToggleVoiceGender}
                    title="Switch Hindi Male/Female Voice"
                    className="flex h-9 px-2.5 items-center gap-1.5 rounded-xl border border-slate-700/60 bg-slate-900/70 text-xs font-medium text-cyan-300 hover:bg-slate-800/80 transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{voiceGender === "female" ? "Female" : "Male"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleOverlay}
                    title="Toggle Floating Overlay Orb"
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                      deviceState.overlayEnabled
                        ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-300"
                        : "border-slate-700/60 bg-slate-900/70 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <PictureInPicture2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenPermissions}
                    title="Permission Setup"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/60 bg-slate-900/70 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Continuous Hands-Free Toggle Switch */}
              <div className="mb-1 flex items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/65 px-3.5 py-2">
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-medium text-slate-200 truncate">
                    Always Listening · Continuous Mode
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {continuousMode
                      ? "Auto-restarts mic 500ms after reply · Say “Band ho jao” to stop"
                      : "Hands-free loop off · Tap orb to speak"}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={continuousMode}
                  aria-label="Always Listening Continuous Mode"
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

              {/* Center Animated Voice Wave Orb */}
              <div className="flex flex-col items-center justify-center py-0.5">
                <VoiceWaveOrb
                  status={orbStatus}
                  amplitude={amplitude}
                  mood={mood}
                  onClick={onOrbClick}
                  size={162}
                />
                {liveTranscript && (
                  <p className="mt-1 max-w-[90%] truncate text-center text-xs text-cyan-300">
                    “{liveTranscript}”
                  </p>
                )}
              </div>

              {/* Chat History Bubbles */}
              <div className="mt-2 flex-1 space-y-2.5 overflow-y-auto pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                        msg.role === "user"
                          ? "bg-cyan-950/70 border border-cyan-500/30 text-cyan-50"
                          : "jarvis-glass text-slate-100"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      {msg.actions && msg.actions.length > 0 && (
                        <div className="mt-1.5 border-t border-slate-700/50 pt-1 text-[11px] text-cyan-300/90">
                          {msg.actions.map((a, idx) => (
                            <div key={idx}>{a.summary}</div>
                          ))}
                        </div>
                      )}
                      {msg.role === "assistant" && msg.audioBase64 && (
                        <button
                          type="button"
                          onClick={() => onReplayAudio(msg.audioBase64!)}
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>सुनें (Replay)</span>
                        </button>
                      )}
                    </div>
                    <span className="mt-0.5 px-1 text-[10px] text-slate-500 tabular-nums">
                      {msg.timestamp}
                    </span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Quick Input Composer */}
              <form
                onSubmit={handleSubmit}
                className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5"
              >
                <button
                  type="button"
                  onClick={onOrbClick}
                  aria-label="Speak Hindi command"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                    orbStatus === "listening"
                      ? "bg-cyan-500 text-slate-950"
                      : "bg-slate-800 text-cyan-300 hover:bg-slate-700"
                  }`}
                >
                  <Mic className="h-4 w-4" />
                </button>
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Suno baby, YouTube kholo / pyaar se baat karo..."
                  className="min-w-0 flex-1 bg-transparent px-1 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send command"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-600 text-white hover:bg-cyan-500 transition-colors cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* 2. ANDROID HOME SCREEN */}
          {deviceState.activeApp === "Home" && (
            <div className="flex h-full flex-col justify-between p-6">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Sunday, 6 December
                </p>
                <p className="mt-1 font-display text-4xl font-semibold tracking-tight text-slate-100 tabular-nums">
                  09:42
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 py-6">
                {[
                  { id: "Jarvis" as const, label: "Max AI", icon: Mic, color: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" },
                  { id: "YouTube" as const, label: "YouTube", icon: Youtube, color: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
                  { id: "WhatsApp" as const, label: "WhatsApp", icon: MessageSquare, color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
                  { id: "Phone" as const, label: "Phone", icon: Phone, color: "bg-sky-500/15 text-sky-400 border-sky-500/30" },
                  { id: "Messages" as const, label: "Messages", icon: MessageSquare, color: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30" },
                  { id: "Settings" as const, label: "Settings", icon: Settings, color: "bg-slate-700/40 text-slate-200 border-slate-600/40" },
                  { id: "Spotify" as const, label: "Spotify", icon: Music, color: "bg-green-500/15 text-green-400 border-green-500/30" },
                  { id: "Camera" as const, label: "Camera", icon: Camera, color: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
                  { id: "Maps" as const, label: "Maps", icon: MapPin, color: "bg-teal-500/15 text-teal-300 border-teal-500/30" },
                ].map((app) => {
                  const Icon = app.icon;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => onNavigateApp(app.id)}
                      className="flex flex-col items-center gap-2 rounded-2xl p-2 hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${app.color}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-xs text-slate-200">{app.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-center text-xs text-slate-400">
                Tap the floating Max AI orb or say “YouTube kholo”
              </div>
            </div>
          )}

          {/* 3. YOUTUBE SIMULATED SCREEN (SCROLL & TAP ACCESSIBILITY) */}
          {deviceState.activeApp === "YouTube" && (
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Youtube className="h-5 w-5 text-rose-500" />
                  <span className="font-display text-sm font-semibold text-slate-100">
                    YouTube
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  Scroll: {Math.round(deviceState.scrollPosition)}px
                </span>
              </div>

              <div
                ref={youtubeScrollRef}
                className="flex-1 space-y-4 overflow-y-auto p-4"
              >
                {YOUTUBE_FEED.map((video, idx) => (
                  <div
                    key={video.id}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
                  >
                    <div className="relative flex h-32 items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950">
                      <button
                        type="button"
                        onClick={() => setLiked((v) => !v)}
                        className={`flex h-11 w-11 items-center justify-center rounded-full bg-rose-600/90 text-white transition-all cursor-pointer ${
                          idx === 0 && isHighlighted("Play")
                            ? "ring-4 ring-cyan-400 scale-110"
                            : ""
                        }`}
                      >
                        <Play className="h-5 w-5 fill-current" />
                      </button>
                      <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] text-slate-200 tabular-nums">
                        {video.duration}
                      </span>
                    </div>
                    <div className="p-3">
                      <h3 className="text-xs font-semibold text-slate-100 leading-snug">
                        {video.title}
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {video.channel} · {video.views}
                      </p>
                      {idx === 0 && (
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSubscribed((s) => !s)}
                            className={`rounded-lg px-3 py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
                              subscribed
                                ? "bg-slate-800 text-slate-300"
                                : "bg-slate-100 text-slate-950"
                            } ${
                              isHighlighted("Subscribe")
                                ? "ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-950"
                                : ""
                            }`}
                          >
                            {subscribed ? "Subscribed" : "Subscribe"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setLiked((l) => !l)}
                            className={`inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-200 cursor-pointer ${
                              liked ? "border-cyan-500 text-cyan-300" : ""
                            } ${
                              isHighlighted("Like")
                                ? "ring-2 ring-cyan-400"
                                : ""
                            }`}
                          >
                            <ThumbsUp className="h-3 w-3" />
                            <span>{liked ? "Liked" : "Like"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. WHATSAPP SIMULATED SCREEN */}
          {deviceState.activeApp === "WhatsApp" && (
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                <span className="font-display text-sm font-semibold text-emerald-400">
                  WhatsApp
                </span>
                <span className="text-[11px] text-slate-400">
                  {
                    deviceState.messagesLog.filter(
                      (m) => m.platform === "WhatsApp"
                    ).length
                  }{" "}
                  chats
                </span>
              </div>
              <div className="flex-1 divide-y divide-slate-800/70 overflow-y-auto px-4">
                {deviceState.messagesLog
                  .filter((m) => m.platform === "WhatsApp")
                  .map((m) => (
                    <div key={m.id} className="py-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-100">
                          {m.contact}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {m.time}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{m.text}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* 5. PHONE DIALER & ACTIVE CALL SCREEN */}
          {deviceState.activeApp === "Phone" && (
            <div className="flex h-full flex-col p-4">
              {deviceState.activeCallContact ? (
                <div className="flex flex-1 flex-col items-center justify-between py-10">
                  <div className="text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-cyan-500/40 bg-cyan-500/15 text-2xl font-semibold text-cyan-200">
                      {deviceState.activeCallContact.charAt(0).toUpperCase()}
                    </div>
                    <h3 className="mt-4 font-display text-xl font-semibold text-slate-100">
                      {deviceState.activeCallContact}
                    </h3>
                    <p className="mt-1 text-xs text-cyan-300">
                      Calling via Max AI...
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onEndCall}
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-white hover:bg-rose-500 transition-colors cursor-pointer"
                  >
                    <PhoneOff className="h-6 w-6" />
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="font-display text-sm font-semibold text-slate-100 mb-3">
                    Contacts & Quick Dial
                  </h3>
                  <div className="flex-1 divide-y divide-slate-800/70 overflow-y-auto">
                    {CONTACTS.map((c) => (
                      <div
                        key={c.name}
                        className="flex items-center justify-between py-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-100">
                            {c.name}
                          </p>
                          <p className="text-xs text-slate-400 tabular-nums">
                            {c.phone} · {c.relation}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onSendCommand(`${c.name} ko call lagao`)
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 cursor-pointer"
                        >
                          <Phone className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 6. SMS MESSAGES SCREEN */}
          {deviceState.activeApp === "Messages" && (
            <div className="flex h-full flex-col p-4">
              <h3 className="font-display text-sm font-semibold text-slate-100 mb-3">
                SMS Messages
              </h3>
              <div className="flex-1 divide-y divide-slate-800/70 overflow-y-auto">
                {deviceState.messagesLog
                  .filter((m) => m.platform === "SMS")
                  .map((m) => (
                    <div key={m.id} className="py-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-100">
                          {m.contact}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {m.time}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{m.text}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* 7. SYSTEM SETTINGS SCREEN */}
          {deviceState.activeApp === "Settings" && (
            <div className="flex h-full flex-col space-y-4 overflow-y-auto p-4">
              <h3 className="font-display text-sm font-semibold text-slate-100">
                Android System Controls
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { key: "wifi", label: "Wi-Fi", active: deviceState.wifi },
                    {
                      key: "bluetooth",
                      label: "Bluetooth",
                      active: deviceState.bluetooth,
                    },
                    {
                      key: "flashlight",
                      label: "Flashlight",
                      active: deviceState.flashlight,
                    },
                    {
                      key: "dnd",
                      label: "Do Not Disturb",
                      active: deviceState.dnd,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onToggleSetting(item.key)}
                    className={`rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                      item.active
                        ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-100"
                        : "border-slate-800 bg-slate-900/70 text-slate-400"
                    }`}
                  >
                    <p className="text-xs font-medium">{item.label}</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      {item.active ? "On" : "Off"}
                    </p>
                  </button>
                ))}
              </div>

              <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1 tabular-nums">
                    <span>Media Volume</span>
                    <span>{deviceState.volume}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={deviceState.volume}
                    onChange={(e) =>
                      onAdjustLevel("volume", Number(e.target.value))
                    }
                    className="w-full accent-cyan-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1 tabular-nums">
                    <span>Brightness</span>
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

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-200 mb-2">
                  <AlarmClock className="h-4 w-4 text-cyan-400" />
                  <span>Alarms & Timers</span>
                </div>
                {deviceState.alarms.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No active alarms. Try saying “Subah 6 baje ka alarm lagao”.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {deviceState.alarms.map((al) => (
                      <div
                        key={al.id}
                        className="flex justify-between text-xs text-slate-300 tabular-nums"
                      >
                        <span>
                          {al.kind === "alarm" ? "Alarm" : "Timer"} ·{" "}
                          {al.label}
                        </span>
                        <span className="text-cyan-300">{al.timeOrDuration}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 8. GENERIC LAUNCHED APP (Camera / Spotify / Maps) */}
          {(deviceState.activeApp === "Camera" ||
            deviceState.activeApp === "Spotify" ||
            deviceState.activeApp === "Maps") && (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-300">
                {deviceState.activeApp === "Camera" ? (
                  <Camera className="h-8 w-8" />
                ) : deviceState.activeApp === "Spotify" ? (
                  <Music className="h-8 w-8" />
                ) : (
                  <Globe className="h-8 w-8" />
                )}
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">
                {deviceState.activeApp} Launched
              </h3>
              <p className="mt-1.5 text-xs text-slate-400 max-w-[240px]">
                Opened via Android Intent. Tap the floating Max AI orb or use Accessibility back/home navigation.
              </p>
            </div>
          )}

          {/* FLOATING OVERLAY BUTTON CONNECTED DIRECTLY TO FOREGROUND SERVICE */}
          {deviceState.overlayEnabled &&
            deviceState.permissions.overlay &&
            deviceState.activeApp !== "Jarvis" && (
              <div className="absolute right-3 bottom-5 z-20 flex items-center gap-2">
                {(orbStatus !== "idle" || liveTranscript || ignoreLevel > 0) && (
                  <div
                    className={`max-w-[220px] rounded-2xl border bg-slate-950/90 px-3 py-2 text-[11px] shadow-lg backdrop-blur-md ${
                      mood === "sulking"
                        ? "border-violet-500/45 text-violet-100"
                        : mood === "pouting"
                        ? "border-rose-500/45 text-rose-100"
                        : mood === "curious"
                        ? "border-pink-500/45 text-pink-100"
                        : "border-cyan-500/35 text-cyan-100"
                    }`}
                  >
                    <p
                      className={`font-medium ${
                        mood === "sulking"
                          ? "text-violet-300"
                          : mood === "pouting"
                          ? "text-rose-300"
                          : mood === "curious"
                          ? "text-pink-300"
                          : "text-cyan-300"
                      }`}
                    >
                      {orbStatus === "listening"
                        ? "सुन रही हूँ जान... (Background Mic)"
                        : orbStatus === "thinking"
                        ? "सोच रही हूँ..."
                        : orbStatus === "speaking"
                        ? "बोल रही हूँ..."
                        : mood === "sulking"
                        ? "नाराज़ हूँ तुमसे... 💔"
                        : mood === "pouting"
                        ? "मुझे इग्नोर कर रहे हो? 😤"
                        : "सुनो ना... कहाँ खो गए? 🥺"}
                    </p>
                    {liveTranscript ? (
                      <p className="mt-0.5 truncate text-slate-200">
                        “{liveTranscript}”
                      </p>
                    ) : ignoreLevel > 0 ? (
                      <p className="mt-0.5 line-clamp-2 text-slate-300">
                        {
                          [...messages]
                            .reverse()
                            .find((m) => m.role === "assistant")?.text
                        }
                      </p>
                    ) : null}
                  </div>
                )}
                <button
                  type="button"
                  onClick={onOrbClick}
                  title="Toggle Max AI Background Mic"
                  style={{
                    transform:
                      orbStatus === "listening" || orbStatus === "speaking"
                        ? `scale(${1.05 + amplitude * 0.14})`
                        : "scale(1)",
                  }}
                  className={`flex h-14 w-14 items-center justify-center rounded-full border transition-all cursor-pointer ${
                    mood === "sulking"
                      ? "border-violet-400 bg-violet-950/95 text-violet-200 shadow-[0_0_24px_rgba(167,139,250,0.55)]"
                      : mood === "pouting"
                      ? "border-rose-400 bg-rose-950/95 text-rose-200 shadow-[0_0_24px_rgba(251,113,133,0.55)]"
                      : mood === "curious"
                      ? "border-pink-400 bg-pink-950/95 text-pink-200 shadow-[0_0_24px_rgba(244,114,182,0.55)]"
                      : orbStatus === "listening"
                      ? "border-cyan-300 bg-cyan-950/95 text-cyan-200 shadow-[0_0_28px_rgba(34,211,238,0.65)]"
                      : orbStatus === "speaking"
                      ? "border-sky-400 bg-sky-950/95 text-sky-200 shadow-[0_0_24px_rgba(56,189,248,0.55)]"
                      : "border-cyan-400/70 bg-slate-950/90 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:scale-105"
                  }`}
                >
                  <Mic className="h-6 w-6" />
                </button>
              </div>
            )}
        </div>

        {/* Android System Gesture / 3-Button Nav Bar */}
        <div className="relative z-20 flex h-12 items-center justify-around border-t border-slate-800/80 bg-[#060A12] px-8">
          <button
            type="button"
            onClick={onGoBack}
            aria-label="Android Back"
            className="flex h-10 w-12 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Android Home"
            className="flex h-10 w-12 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 transition-colors cursor-pointer"
          >
            <Circle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigateApp("Jarvis")}
            aria-label="Switch to Max AI"
            className="flex h-10 w-12 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 transition-colors cursor-pointer"
          >
            <Square className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
