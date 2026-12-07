import { useCallback, useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { Download } from "lucide-react";
import { AndroidCodeExplorer } from "./components/AndroidCodeExplorer";
import { DeviceControlPanel } from "./components/DeviceControlPanel";
import { LaptopAgentSetupPanel } from "./components/LaptopAgentSetupPanel";
import { LaptopAssistantStage } from "./components/LaptopAssistantStage";
import { PermissionsSetupPanel } from "./components/PermissionsSetupPanel";
import { ANDROID_PROJECT_FILES } from "./data/androidProjectFiles";
import type {
  AndroidScreenId,
  AssistantMood,
  ChatMessage,
  DeviceState,
  ExecutedToolAction,
  LaptopAgentStatus,
  LaptopSystemInfo,
  OrbStatus,
  PermissionState,
  VoiceGender,
} from "./types/jarvis";
import {
  checkLaptopAgentHealth,
  executeLaptopActions,
} from "./utils/laptopExecutor";

type ActiveTab = "assistant" | "agent" | "code" | "permissions";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionConstructor():
  | (new () => SpeechRecognitionInstanceLike)
  | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapAppScreen(raw: string): AndroidScreenId {
  const norm = raw.trim().toLowerCase();
  if (norm.includes("youtube")) return "YouTube";
  if (norm.includes("whatsapp")) return "WhatsApp";
  if (norm.includes("phone") || norm.includes("dialer") || norm.includes("call"))
    return "Phone";
  if (norm.includes("message") || norm.includes("sms")) return "Messages";
  if (norm.includes("setting")) return "Settings";
  if (norm.includes("camera")) return "Camera";
  if (norm.includes("spotify") || norm.includes("music")) return "Spotify";
  if (norm.includes("map")) return "Maps";
  if (norm.includes("home")) return "Home";
  if (norm.includes("max") || norm.includes("jarvis") || norm.includes("vani")) return "Jarvis";
  return "Home";
}

function isAutoStopCommand(text: string): boolean {
  const norm = text.trim().toLowerCase();
  return (
    norm.includes("band ho jao") ||
    norm.includes("band hojao") ||
    norm.includes("बंद हो जाओ") ||
    norm.includes("stop listening") ||
    norm.includes("chup ho jao") ||
    norm.includes("chup hojao") ||
    norm.includes("चुप हो जाओ")
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("assistant");
  const [voiceGender, setVoiceGender] = useState<VoiceGender>("female");
  const [continuousMode, setContinuousMode] = useState(false);
  const [mood, setMood] = useState<AssistantMood>("loving");
  const [ignoreLevel, setIgnoreLevel] = useState(0);
  const [humanIgnoreEnabled, setHumanIgnoreEnabled] = useState(true);
  const [orbStatus, setOrbStatus] = useState<OrbStatus>("idle");
  const [amplitude, setAmplitude] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [micTestStatus, setMicTestStatus] = useState<string | null>(null);
  const [accessibilityLog, setAccessibilityLog] = useState<string[]>([]);
  const [agentStatus, setAgentStatus] =
    useState<LaptopAgentStatus>("checking");
  const [laptopInfo, setLaptopInfo] = useState<LaptopSystemInfo>({
    platform:
      typeof navigator !== "undefined" ? navigator.platform || "Laptop" : "Laptop",
    batteryLevel: null,
    charging: null,
    online: typeof navigator !== "undefined" ? navigator.onLine : true,
    agentConnected: false,
  });

  const [deviceState, setDeviceState] = useState<DeviceState>({
    activeApp: "Jarvis",
    historyStack: ["Home"],
    wifi: true,
    bluetooth: false,
    flashlight: false,
    dnd: false,
    mobileData: true,
    volume: 75,
    brightness: 88,
    activeCallContact: null,
    alarms: [],
    messagesLog: [
      {
        id: "m1",
        platform: "WhatsApp",
        contact: "Maa",
        text: "बेटा घर कब आ रहे हो?",
        time: "09:15",
      },
      {
        id: "m2",
        platform: "WhatsApp",
        contact: "Rahul",
        text: "Meeting 11 baje hai, ready rehna.",
        time: "08:50",
      },
      {
        id: "m3",
        platform: "SMS",
        contact: "HDFC Bank",
        text: "Your account statement for November is ready.",
        time: "Yesterday",
      },
    ],
    highlightedElement: null,
    scrollPosition: 0,
    overlayEnabled: true,
    permissions: {
      microphone: true,
      overlay: true,
      accessibility: true,
      contactsAndCalls: true,
      batteryOptimizationExempt: true,
    },
  });

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      role: "assistant",
      text: "हाय जान! ❤️ मैं मैक्स एआई हूँ, तुम्हारी अपनी 3D लैपटॉप असिस्टेंट। बोलो बेबी, तुम्हारे लैपटॉप पर क्या करूँ — YouTube पर गाना चलाऊँ, Google पर सर्च करूँ, VS Code/Chrome खोलूँ, या बस तुमसे प्यार से बातें करूँ?",
      timestamp: formatTime(),
    },
  ]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const continuousModeRef = useRef(false);
  const manualStopRef = useRef(false);
  const restartTimerRef = useRef<number | null>(null);
  const startListeningRef = useRef<() => void>(() => {});
  const lastInteractionRef = useRef<number>(Date.now());
  const hasUserInteractedRef = useRef<boolean>(false);
  const ttsQuotaExhaustedRef = useRef<boolean>(false);
  const ignoreQuotaExhaustedRef = useRef<boolean>(false);
  const ignoreLevelRef = useRef<number>(0);
  const moodRef = useRef<AssistantMood>("loving");
  const humanIgnoreEnabledRef = useRef<boolean>(true);
  const silentTimeoutCountRef = useRef<number>(0);
  const isTriggeringIgnoreRef = useRef<boolean>(false);
  const orbStatusRef = useRef<OrbStatus>("idle");
  const messagesRef = useRef<ChatMessage[]>(messages);
  const deviceStateRef = useRef<DeviceState>(deviceState);
  const laptopInfoRef = useRef<LaptopSystemInfo>(laptopInfo);

  useEffect(() => {
    orbStatusRef.current = orbStatus;
  }, [orbStatus]);

  useEffect(() => {
    laptopInfoRef.current = laptopInfo;
  }, [laptopInfo]);

  const refreshLaptopBridge = useCallback(async () => {
    setAgentStatus("checking");
    const health = await checkLaptopAgentHealth();
    setAgentStatus(health.connected ? "connected" : "disconnected");
    setLaptopInfo((prev) => ({
      ...prev,
      agentConnected: health.connected,
      agentPlatform: health.platform,
      agentHostname: health.hostname,
    }));
  }, []);

  useEffect(() => {
    void refreshLaptopBridge();

    const updateOnline = () =>
      setLaptopInfo((prev) => ({ ...prev, online: navigator.onLine }));
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);

    interface BatteryManagerLike {
      level: number;
      charging: boolean;
      addEventListener?: (evt: string, cb: () => void) => void;
    }
    const nav = navigator as unknown as {
      getBattery?: () => Promise<BatteryManagerLike>;
    };
    if (nav.getBattery) {
      nav
        .getBattery()
        .then((battery) => {
          const syncBattery = () =>
            setLaptopInfo((prev) => ({
              ...prev,
              batteryLevel: Math.round(battery.level * 100),
              charging: battery.charging,
            }));
          syncBattery();
          battery.addEventListener?.("levelchange", syncBattery);
          battery.addEventListener?.("chargingchange", syncBattery);
        })
        .catch(() => {
          // Battery API not available on all browsers
        });
    }

    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, [refreshLaptopBridge]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    deviceStateRef.current = deviceState;
  }, [deviceState]);

  useEffect(() => {
    humanIgnoreEnabledRef.current = humanIgnoreEnabled;
  }, [humanIgnoreEnabled]);

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  const scheduleMicRestart = useCallback(
    (delayMs = 500) => {
      clearRestartTimer();
      if (!continuousModeRef.current) return;
      restartTimerRef.current = window.setTimeout(() => {
        restartTimerRef.current = null;
        if (continuousModeRef.current) {
          startListeningRef.current();
        }
      }, delayMs);
    },
    [clearRestartTimer]
  );

  const stopAudioMonitor = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setAmplitude(0);
  }, []);

  const stopPlayback = useCallback(() => {
    if (currentSourceRef.current) {
      try {
        currentSourceRef.current.onended = null;
        currentSourceRef.current.stop();
      } catch {
        // Ignore already stopped source
      }
      currentSourceRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speechSynthesis cancel errors
      }
    }
    stopAudioMonitor();
  }, [stopAudioMonitor]);

  const speakWithBrowserFallback = useCallback(
    (text: string, gender: VoiceGender, volumePercent: number, onDone?: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setOrbStatus("idle");
        onDone?.();
        return;
      }

      const cleanText = text
        .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "")
        .replace(/\s+/g, " ")
        .trim();

      if (!cleanText) {
        setOrbStatus("idle");
        onDone?.();
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = "hi-IN";
        utter.volume = Math.max(0.1, Math.min(1, volumePercent / 100));
        utter.pitch = gender === "female" ? 1.12 : 0.92;
        utter.rate = 0.98;

        const voices = window.speechSynthesis.getVoices();
        const hindiVoice = voices.find((v) =>
          v.lang.toLowerCase().startsWith("hi")
        );
        if (hindiVoice) utter.voice = hindiVoice;

        let pulsePhase = 0;
        const animateFallbackWave = () => {
          pulsePhase += 0.2;
          setAmplitude(0.28 + Math.abs(Math.sin(pulsePhase)) * 0.45);
          animFrameRef.current = requestAnimationFrame(animateFallbackWave);
        };

        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          stopAudioMonitor();
          setOrbStatus("idle");
          onDone?.();
        };

        utter.onstart = () => {
          setOrbStatus("speaking");
          animateFallbackWave();
        };
        utter.onend = finish;
        utter.onerror = finish;

        setOrbStatus("speaking");
        window.speechSynthesis.speak(utter);
      } catch {
        stopAudioMonitor();
        setOrbStatus("idle");
        onDone?.();
      }
    },
    [stopAudioMonitor]
  );

  const requestHindiTts = useCallback(
    async (text: string): Promise<string | undefined> => {
      if (ttsQuotaExhaustedRef.current) return undefined;
      try {
        const ttsRes = await fetch("/api/jarvis/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voiceGender }),
        });
        if (ttsRes.status === 429) {
          ttsQuotaExhaustedRef.current = true;
          setErrorBanner(
            "Gemini TTS daily free-tier quota reached — switched to browser Hindi voice. Add a billing-enabled API key in Settings > Secrets for Gemini voices."
          );
          return undefined;
        }
        if (ttsRes.ok) {
          const ttsData = await ttsRes.json();
          return ttsData.audioBase64 as string | undefined;
        }
      } catch {
        // Fallback handled gracefully by caller
      }
      return undefined;
    },
    [voiceGender]
  );

  const playWavBase64 = useCallback(
    async (base64: string, volumePercent: number, onDone?: () => void) => {
      stopPlayback();
      const ctx = audioCtxRef.current || new AudioContext();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;

      const gainNode = ctx.createGain();
      gainNode.gain.value = Math.max(0.05, volumePercent / 100);

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;

      source.connect(gainNode);
      gainNode.connect(analyser);
      analyser.connect(ctx.destination);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      setOrbStatus("speaking");

      const updateMeter = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const avg = sum / dataArray.length / 255;
        setAmplitude(Math.min(1, avg * 2.2));
        animFrameRef.current = requestAnimationFrame(updateMeter);
      };
      updateMeter();

      source.onended = () => {
        stopAudioMonitor();
        setOrbStatus("idle");
        currentSourceRef.current = null;
        onDone?.();
      };

      currentSourceRef.current = source;
      source.start();
    },
    [stopAudioMonitor, stopPlayback]
  );

  const applyExecutedActions = useCallback(
    (actions: ExecutedToolAction[]) => {
      if (!actions || actions.length === 0) return;

      setDeviceState((prev) => {
        let next = { ...prev };
        const newLogs: string[] = [];

        for (const act of actions) {
          const args = act.args || {};

          if (act.tool === "open_laptop_app" || act.tool === "open_app") {
            const target = mapAppScreen(String(args.appName || "Home"));
            next = {
              ...next,
              historyStack: [...next.historyStack, next.activeApp],
              activeApp: target,
              scrollPosition: 0,
            };
            newLogs.push(`App: ${args.appName || target}`);
          } else if (act.tool === "open_website_or_search") {
            newLogs.push(
              `Web: ${args.action}${args.queryOrUrl ? ` (${args.queryOrUrl})` : ""}`
            );
          } else if (act.tool === "laptop_system_control") {
            const action = String(args.action || "").toLowerCase();
            if (action === "volume_set" && args.value !== undefined) {
              next.volume = Math.max(0, Math.min(100, Number(args.value) || 60));
            } else if (action === "volume_up") {
              next.volume = Math.min(100, next.volume + 15);
            } else if (action === "volume_down") {
              next.volume = Math.max(0, next.volume - 15);
            } else if (action === "volume_mute") {
              next.volume = 0;
            } else if (action === "brightness_set" && args.value !== undefined) {
              next.brightness = Math.max(
                15,
                Math.min(100, Number(args.value) || 75)
              );
            }
            newLogs.push(`Laptop: ${act.summary}`);
          } else if (act.tool === "make_phone_call") {
            const contact = String(args.contactName || "Unknown");
            next = {
              ...next,
              historyStack: [...next.historyStack, next.activeApp],
              activeApp: "Phone",
              activeCallContact: contact,
            };
            newLogs.push(`Call: ${contact}`);
          } else if (act.tool === "send_message") {
            const platform =
              String(args.platform || "").toLowerCase() === "sms"
                ? ("SMS" as const)
                : ("WhatsApp" as const);
            const contact = String(args.contactName || "Contact");
            const text = String(args.messageText || "");
            next = {
              ...next,
              historyStack: [...next.historyStack, next.activeApp],
              activeApp: platform === "SMS" ? "Messages" : "WhatsApp",
              messagesLog: [
                {
                  id: `msg-${Date.now()}-${Math.random()}`,
                  platform,
                  contact,
                  text,
                  time: formatTime(),
                },
                ...next.messagesLog,
              ],
            };
            newLogs.push(`${platform}: Prepared message for ${contact}`);
          } else if (act.tool === "toggle_system_setting") {
            const setting = String(args.setting || "").toLowerCase();
            const enabled = Boolean(args.enabled);
            if (setting === "wifi") next.wifi = enabled;
            if (setting === "bluetooth") next.bluetooth = enabled;
            if (setting === "flashlight") next.flashlight = enabled;
            if (setting === "dnd") next.dnd = enabled;
            if (setting === "mobile_data") next.mobileData = enabled;
            newLogs.push(`Setting: ${setting} -> ${enabled ? "ON" : "OFF"}`);
          } else if (act.tool === "adjust_level_setting") {
            const setting = String(args.setting || "").toLowerCase();
            const level = Math.max(
              0,
              Math.min(100, Number(args.level ?? 60))
            );
            if (setting === "volume") next.volume = level;
            if (setting === "brightness") next.brightness = Math.max(15, level);
            newLogs.push(`Level: ${setting} -> ${level}%`);
          } else if (act.tool === "set_alarm_or_timer") {
            const kind =
              String(args.kind || "").toLowerCase() === "timer"
                ? ("timer" as const)
                : ("alarm" as const);
            const timeOrDuration = String(args.timeOrDuration || "07:00 AM");
            const label = String(args.label || "Max AI");
            next = {
              ...next,
              alarms: [
                {
                  id: `al-${Date.now()}`,
                  kind,
                  timeOrDuration,
                  label,
                  active: true,
                },
                ...next.alarms,
              ],
            };
            newLogs.push(`AlarmClock: Set ${kind} (${timeOrDuration})`);
          } else if (act.tool === "accessibility_navigate") {
            if (!next.permissions.accessibility) {
              newLogs.push("Accessibility blocked: Permission disabled");
              continue;
            }
            const action = String(args.action || "");
            if (action === "scroll_down") {
              next.scrollPosition = Math.min(480, next.scrollPosition + 220);
              newLogs.push("Accessibility: Scrolled down");
            } else if (action === "scroll_up") {
              next.scrollPosition = Math.max(0, next.scrollPosition - 220);
              newLogs.push("Accessibility: Scrolled up");
            } else if (action === "go_back") {
              const stack = [...next.historyStack];
              const last = stack.pop() || "Home";
              next.activeApp = last;
              next.historyStack = stack;
              newLogs.push("Accessibility: GLOBAL_ACTION_BACK");
            } else if (action === "go_home") {
              next.historyStack = [...next.historyStack, next.activeApp];
              next.activeApp = "Home";
              newLogs.push("Accessibility: GLOBAL_ACTION_HOME");
            } else if (action === "tap_element") {
              const target = String(args.targetLabel || "Button");
              next.highlightedElement = target;
              newLogs.push(`Accessibility: Tapped "${target}"`);
            }
          }
        }

        if (newLogs.length > 0) {
          setAccessibilityLog((old) => [...newLogs, ...old].slice(0, 10));
        }

        return next;
      });
    },
    []
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    stopAudioMonitor();
  }, [stopAudioMonitor]);

  const sendCommand = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const priorIgnoreLevel = ignoreLevelRef.current;
      const priorMood = moodRef.current;
      hasUserInteractedRef.current = true;
      lastInteractionRef.current = Date.now();
      silentTimeoutCountRef.current = 0;

      clearRestartTimer();
      manualStopRef.current = true;
      stopListening();
      setErrorBanner(null);
      stopPlayback();

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        text: trimmed,
        timestamp: formatTime(),
      };
      setMessages((prev) => [...prev, userMsg]);

      // Auto-Stop Commands: turn off Continuous Mode & stop listening until user taps mic
      if (isAutoStopCommand(trimmed)) {
        continuousModeRef.current = false;
        setContinuousMode(false);
        clearRestartTimer();

        const closingText =
          "अच्छा ठीक है जान, चुप हो जाती हूँ... जब मेरी याद आए तो माइक दबा देना ❤️";
        setOrbStatus("thinking");

        const audioBase64 = await requestHindiTts(closingText);

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: closingText,
            timestamp: formatTime(),
            audioBase64,
          },
        ]);

        if (audioBase64) {
          await playWavBase64(audioBase64, deviceState.volume);
        } else {
          speakWithBrowserFallback(closingText, voiceGender, deviceState.volume);
        }
        return;
      }

      setOrbStatus("thinking");

      try {
        const historyPayload = messagesRef.current.slice(-6).map((m) => ({
          role: m.role,
          text: m.text,
        }));

        const res = await fetch("/api/jarvis/command", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            history: historyPayload,
            deviceState,
            laptopInfo: laptopInfoRef.current,
            voiceGender,
            ignoreLevel: priorIgnoreLevel,
            mood: priorMood,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to process Hindi command.");
        }

        // User spoke back -> reset ignore mood back to loving
        ignoreLevelRef.current = 0;
        moodRef.current = "loving";
        setIgnoreLevel(0);
        setMood("loving");
        lastInteractionRef.current = Date.now();

        const actions: ExecutedToolAction[] = data.actions || [];
        applyExecutedActions(actions);

        const laptopOutcome = await executeLaptopActions(
          actions,
          laptopInfoRef.current.agentConnected
        );
        if (laptopOutcome.logs.length > 0) {
          setAccessibilityLog((old) =>
            [...laptopOutcome.logs, ...old].slice(0, 10)
          );
        }

        const replyText: string =
          data.replyText || "लो जान, तुम्हारा लैपटॉप वाला काम कर दिया मैंने! ❤️";

        const audioBase64 = await requestHindiTts(replyText);

        const botMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: replyText,
          timestamp: formatTime(),
          actions,
          links: laptopOutcome.links,
          audioBase64,
        };
        setMessages((prev) => [...prev, botMsg]);
        lastInteractionRef.current = Date.now();

        const onTtsDone = () => {
          lastInteractionRef.current = Date.now();
          if (continuousModeRef.current) {
            scheduleMicRestart(500);
          }
        };

        if (audioBase64) {
          await playWavBase64(audioBase64, deviceState.volume, onTtsDone);
        } else {
          speakWithBrowserFallback(
            replyText,
            voiceGender,
            deviceState.volume,
            onTtsDone
          );
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Unexpected Gemini API error.";
        setErrorBanner(msg);
        setOrbStatus("idle");
      }
    },
    [
      applyExecutedActions,
      clearRestartTimer,
      deviceState,
      playWavBase64,
      requestHindiTts,
      scheduleMicRestart,
      speakWithBrowserFallback,
      stopListening,
      stopPlayback,
      voiceGender,
    ]
  );

  const triggerIgnoreReaction = useCallback(
    async (targetStage?: number, manualTrigger = false) => {
      if (isTriggeringIgnoreRef.current) return;
      if (!manualTrigger && ignoreQuotaExhaustedRef.current) return;

      const nextStage = Math.max(
        1,
        Math.min(3, targetStage ?? ignoreLevelRef.current + 1)
      );
      isTriggeringIgnoreRef.current = true;

      try {
        clearRestartTimer();
        manualStopRef.current = true;
        stopListening();
        stopPlayback();
        setOrbStatus("thinking");

        const historyPayload = messagesRef.current.slice(-4).map((m) => ({
          role: m.role,
          text: m.text,
        }));

        const res = await fetch("/api/jarvis/ignore-reaction", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ignoreLevel: nextStage,
            activeApp: deviceStateRef.current.activeApp,
            history: historyPayload,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          if (res.status === 429) {
            ignoreQuotaExhaustedRef.current = true;
          }
          setErrorBanner(
            data.error ||
              "Gemini API free-tier quota exceeded. Please retry later or select a billing-enabled key in Settings > Secrets."
          );
          setOrbStatus("idle");
          return;
        }

        const nextMood: AssistantMood =
          nextStage === 1 ? "curious" : nextStage === 2 ? "pouting" : "sulking";

        ignoreLevelRef.current = nextStage;
        moodRef.current = nextMood;
        setIgnoreLevel(nextStage);
        setMood(nextMood);

        const replyText: string =
          data.replyText ||
          (nextStage === 1
            ? "सुनो ना जान... कहाँ खो गए? 🥺"
            : nextStage === 2
            ? "हम्म्... मुझे इग्नोर कर रहे हो ना? 😤"
            : "सच में आज बात नहीं करनी मुझसे? 💔");

        const audioBase64 = await requestHindiTts(replyText);

        setMessages((prev) => [
          ...prev,
          {
            id: `ign-${Date.now()}`,
            role: "assistant",
            text: replyText,
            timestamp: formatTime(),
            audioBase64,
          },
        ]);

        const onDone = () => {
          if (continuousModeRef.current && nextStage < 3) {
            scheduleMicRestart(700);
          }
        };

        if (audioBase64) {
          await playWavBase64(
            audioBase64,
            deviceStateRef.current.volume,
            onDone
          );
        } else {
          speakWithBrowserFallback(
            replyText,
            voiceGender,
            deviceStateRef.current.volume,
            onDone
          );
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to get ignore reaction.";
        setErrorBanner(msg);
        setOrbStatus("idle");
      } finally {
        isTriggeringIgnoreRef.current = false;
      }
    },
    [
      clearRestartTimer,
      playWavBase64,
      requestHindiTts,
      scheduleMicRestart,
      speakWithBrowserFallback,
      stopListening,
      stopPlayback,
      voiceGender,
    ]
  );

  // Real-time idle / ignore detector: activates only after user starts interacting
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!hasUserInteractedRef.current) return;
      if (!humanIgnoreEnabledRef.current) return;
      if (ignoreQuotaExhaustedRef.current) return;
      if (isTriggeringIgnoreRef.current) return;
      if (orbStatusRef.current !== "idle") return;

      const elapsed = Date.now() - lastInteractionRef.current;
      const stage = ignoreLevelRef.current;

      if (stage === 0 && elapsed >= 35000) {
        void triggerIgnoreReaction(1);
      } else if (stage === 1 && elapsed >= 75000) {
        void triggerIgnoreReaction(2);
      } else if (stage === 2 && elapsed >= 120000) {
        void triggerIgnoreReaction(3);
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [triggerIgnoreReaction]);

  const startGeminiAudioFallback = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const ctx = audioCtxRef.current || new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateMeter = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        setAmplitude(Math.min(1, (sum / dataArray.length / 255) * 3));
        animFrameRef.current = requestAnimationFrame(updateMeter);
      };
      updateMeter();

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = async () => {
        stopAudioMonitor();
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = String(reader.result || "").split(",")[1];
          if (!base64) {
            if (continuousModeRef.current && !manualStopRef.current) {
              scheduleMicRestart(300);
            } else {
              setOrbStatus("idle");
            }
            return;
          }
          setOrbStatus("thinking");
          try {
            const trRes = await fetch("/api/jarvis/transcribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                audioBase64: base64,
                mimeType: blob.type || "audio/webm",
              }),
            });
            const trData = await trRes.json();
            if (!trRes.ok) throw new Error(trData.error || "Transcription failed.");
            if (trData.text) {
              await sendCommand(trData.text);
            } else if (continuousModeRef.current && !manualStopRef.current) {
              scheduleMicRestart(300);
            } else {
              setOrbStatus("idle");
            }
          } catch (err) {
            setErrorBanner(
              err instanceof Error ? err.message : "Audio transcription failed."
            );
            setOrbStatus("idle");
          }
        };
        reader.readAsDataURL(blob);
      };

      manualStopRef.current = false;
      setOrbStatus("listening");
      recorder.start();
    } catch {
      continuousModeRef.current = false;
      setContinuousMode(false);
      setErrorBanner(
        "Microphone permission is required for voice input. You can also type Hindi or Hinglish commands below."
      );
      setOrbStatus("idle");
    }
  }, [scheduleMicRestart, sendCommand, stopAudioMonitor]);

  const startListening = useCallback(async () => {
    if (!deviceState.permissions.microphone) {
      continuousModeRef.current = false;
      setContinuousMode(false);
      setErrorBanner(
        "Microphone permission is disabled in the Permissions setup screen."
      );
      return;
    }

    clearRestartTimer();
    stopPlayback();
    stopListening();
    manualStopRef.current = false;
    setErrorBanner(null);
    setLiveTranscript("");

    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor) {
      await startGeminiAudioFallback();
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = "hi-IN";
      recognition.interimResults = true;
      recognition.continuous = false;
      recognitionRef.current = recognition;

      // Also tap microphone stream for visual wave amplitude if allowed
      navigator.mediaDevices
        ?.getUserMedia({ audio: true })
        .then((stream) => {
          mediaStreamRef.current = stream;
          const ctx = audioCtxRef.current || new AudioContext();
          audioCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          src.connect(analyser);
          const arr = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteFrequencyData(arr);
            let sum = 0;
            for (let i = 0; i < arr.length; i++) sum += arr[i];
            setAmplitude(Math.min(1, (sum / arr.length / 255) * 3));
            animFrameRef.current = requestAnimationFrame(tick);
          };
          tick();
        })
        .catch(() => {
          // Animated listening state still runs cleanly
        });

      let finalText = "";
      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += transcript;
          } else {
            interim += transcript;
          }
        }
        setLiveTranscript(finalText || interim);
      };

      recognition.onerror = (event) => {
        const code = event?.error || "";
        const isSilentTimeout =
          code === "no-speech" || code === "nomatch" || code === "aborted";

        if (isSilentTimeout && continuousModeRef.current && !manualStopRef.current) {
          // Silently recover inside onend without popping up an error
          return;
        }

        if (code === "not-allowed" || code === "service-not-allowed") {
          continuousModeRef.current = false;
          setContinuousMode(false);
          setErrorBanner(
            "Microphone access was denied. Enable mic permission or type commands below."
          );
        }
      };

      recognition.onend = () => {
        stopListening();
        const captured = finalText.trim();
        setLiveTranscript("");
        if (captured) {
          silentTimeoutCountRef.current = 0;
          sendCommand(captured);
        } else if (continuousModeRef.current && !manualStopRef.current) {
          silentTimeoutCountRef.current += 1;
          if (
            humanIgnoreEnabledRef.current &&
            silentTimeoutCountRef.current % 2 === 0 &&
            ignoreLevelRef.current < 3
          ) {
            void triggerIgnoreReaction(ignoreLevelRef.current + 1);
          } else {
            // ERROR_NO_MATCH / ERROR_SPEECH_TIMEOUT equivalent -> silently restart
            scheduleMicRestart(300);
          }
        } else {
          setOrbStatus("idle");
        }
      };

      setOrbStatus("listening");
      recognition.start();
    } catch {
      await startGeminiAudioFallback();
    }
  }, [
    clearRestartTimer,
    deviceState.permissions.microphone,
    scheduleMicRestart,
    sendCommand,
    startGeminiAudioFallback,
    stopListening,
    stopPlayback,
    triggerIgnoreReaction,
  ]);

  useEffect(() => {
    startListeningRef.current = () => {
      void startListening();
    };
  }, [startListening]);

  const handleOrbClick = useCallback(() => {
    hasUserInteractedRef.current = true;
    lastInteractionRef.current = Date.now();
    if (orbStatus === "listening") {
      manualStopRef.current = true;
      continuousModeRef.current = false;
      setContinuousMode(false);
      clearRestartTimer();
      stopListening();
      setOrbStatus("idle");
      return;
    }
    void startListening();
  }, [clearRestartTimer, orbStatus, startListening, stopListening]);

  const handleToggleContinuousMode = useCallback(() => {
    hasUserInteractedRef.current = true;
    lastInteractionRef.current = Date.now();
    const next = !continuousModeRef.current;
    continuousModeRef.current = next;
    setContinuousMode(next);

    if (next) {
      if (orbStatus === "idle") {
        void startListening();
      }
    } else {
      manualStopRef.current = true;
      clearRestartTimer();
      stopListening();
      if (orbStatus === "listening") {
        setOrbStatus("idle");
      }
    }
  }, [clearRestartTimer, orbStatus, startListening, stopListening]);

  useEffect(() => {
    return () => {
      clearRestartTimer();
      stopListening();
      stopPlayback();
    };
  }, [clearRestartTimer, stopListening, stopPlayback]);

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      const zip = new JSZip();
      for (const file of ANDROID_PROJECT_FILES) {
        zip.file(file.path, file.content);
      }
      zip.file(
        "README.md",
        `# Max AI — Native Android Kotlin & Jetpack Compose AI Assistant

## Setup in Android Studio
1. Open this folder in Android Studio (Ladybug / Meerkat or newer).
2. Add \`GEMINI_API_KEY=your_key_here\` in \`local.properties\` (or route through your backend proxy).
3. Sync Gradle and run on Android 8.0+ (API 26+).
4. Grant Microphone, Display Over Other Apps, and Accessibility Service permissions in the onboarding screen.
`
      );
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "MaxAIAndroid.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleTestBrowserMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicTestStatus("Browser microphone verified and ready for Hindi voice capture.");
      setDeviceState((p) => ({
        ...p,
        permissions: { ...p.permissions, microphone: true },
      }));
    } catch {
      setMicTestStatus("Microphone access denied by browser. Allow mic permission or type commands.");
    }
  };

  return (
    <div className="min-h-screen bg-[#060910] text-slate-100">
      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060910]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab("assistant")}
            className="font-display text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Max AI
          </button>

          <nav className="flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: "assistant", label: "Laptop Assistant" },
                { id: "agent", label: "Laptop Agent" },
                { id: "code", label: "Android Code" },
                { id: "permissions", label: "Permissions" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? "border-cyan-400 text-cyan-300"
                    : "border-transparent text-slate-400 hover:text-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloadingZip}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{downloadingZip ? "Exporting..." : "Download Android ZIP"}</span>
          </button>
        </div>
      </header>

      {/* Error Notification Banner (only shown on real error) */}
      {errorBanner && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-xs text-rose-200">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="font-medium text-rose-100 hover:underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="pb-12">
        {activeTab === "assistant" && (
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-100 text-balance">
                  Max AI · 3D Hindi Girlfriend &amp; Laptop Companion
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Talk in Hindi or Hinglish to open websites, search YouTube/Google, launch laptop apps, or chat affectionately
                </p>
              </div>
              <p className="text-xs text-slate-400">
                3D RGB Stage · Browser Direct + Laptop OS Bridge
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
              <div className="lg:col-span-6">
                <LaptopAssistantStage
                  messages={messages}
                  orbStatus={orbStatus}
                  amplitude={amplitude}
                  voiceGender={voiceGender}
                  continuousMode={continuousMode}
                  mood={mood}
                  ignoreLevel={ignoreLevel}
                  liveTranscript={liveTranscript}
                  agentStatus={agentStatus}
                  onToggleVoiceGender={() =>
                    setVoiceGender((g) => (g === "female" ? "male" : "female"))
                  }
                  onToggleContinuousMode={handleToggleContinuousMode}
                  onOpenLaptopAgentTab={() => setActiveTab("agent")}
                  onOrbClick={handleOrbClick}
                  onSendCommand={sendCommand}
                  onReplayAudio={(b64) =>
                    playWavBase64(b64, deviceState.volume)
                  }
                />
              </div>

              <div className="lg:col-span-6">
                <DeviceControlPanel
                  deviceState={deviceState}
                  laptopInfo={laptopInfo}
                  agentStatus={agentStatus}
                  voiceGender={voiceGender}
                  continuousMode={continuousMode}
                  mood={mood}
                  ignoreLevel={ignoreLevel}
                  humanIgnoreEnabled={humanIgnoreEnabled}
                  accessibilityLog={accessibilityLog}
                  onRunSampleCommand={sendCommand}
                  onSetVoiceGender={setVoiceGender}
                  onToggleContinuousMode={handleToggleContinuousMode}
                  onToggleHumanIgnore={() => setHumanIgnoreEnabled((v) => !v)}
                  onSimulateIgnore={() => {
                    hasUserInteractedRef.current = true;
                    lastInteractionRef.current = Date.now();
                    const nextStage =
                      ignoreLevelRef.current >= 3 ? 1 : ignoreLevelRef.current + 1;
                    void triggerIgnoreReaction(nextStage, true);
                  }}
                  onAdjustLevel={(key, val) =>
                    setDeviceState((p) => ({ ...p, [key]: val }))
                  }
                  onRecheckAgent={() => void refreshLaptopBridge()}
                  onOpenAgentTab={() => setActiveTab("agent")}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "agent" && (
          <LaptopAgentSetupPanel
            agentStatus={agentStatus}
            laptopInfo={laptopInfo}
            onRecheckAgent={() => void refreshLaptopBridge()}
            onLaunchAssistant={() => setActiveTab("assistant")}
          />
        )}

        {activeTab === "code" && (
          <AndroidCodeExplorer
            onDownloadZip={handleDownloadZip}
            downloading={downloadingZip}
          />
        )}

        {activeTab === "permissions" && (
          <PermissionsSetupPanel
            permissions={deviceState.permissions}
            onTogglePermission={(key: keyof PermissionState) =>
              setDeviceState((p) => ({
                ...p,
                permissions: {
                  ...p.permissions,
                  [key]: !p.permissions[key],
                },
              }))
            }
            onTestMicrophone={handleTestBrowserMic}
            micTestStatus={micTestStatus}
            onLaunchSimulator={() => setActiveTab("assistant")}
          />
        )}
      </main>
    </div>
  );
}
