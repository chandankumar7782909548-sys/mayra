import {
  Accessibility,
  BatteryCharging,
  CheckCircle2,
  Layers,
  Mic,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import type { PermissionState } from "../types/jarvis";

interface PermissionsSetupPanelProps {
  permissions: PermissionState;
  onTogglePermission: (key: keyof PermissionState) => void;
  onTestMicrophone: () => Promise<void>;
  micTestStatus: string | null;
  onLaunchSimulator: () => void;
}

export function PermissionsSetupPanel({
  permissions,
  onTogglePermission,
  onTestMicrophone,
  micTestStatus,
  onLaunchSimulator,
}: PermissionsSetupPanelProps) {
  const grantedCount = Object.values(permissions).filter(Boolean).length;

  const cards = [
    {
      key: "microphone" as const,
      icon: Mic,
      title: "1. Microphone & Hindi Speech Recognition",
      manifest: "android.permission.RECORD_AUDIO",
      description:
        "Captures real-time Hindi (Devanagari) and Hinglish voice commands via Android SpeechRecognizer (hi-IN) or Gemini Audio Transcription.",
      actionText: permissions.microphone ? "Granted" : "Grant Microphone",
      extraAction: {
        label: "Verify Browser Mic",
        onClick: onTestMicrophone,
      },
    },
    {
      key: "overlay" as const,
      icon: Layers,
      title: "2. Display Over Other Apps (Floating Orb)",
      manifest: "android.permission.SYSTEM_ALERT_WINDOW",
      description:
        "Allows FloatingOverlayService to keep the glowing Max AI trigger button floating above YouTube, WhatsApp, or your home screen.",
      actionText: permissions.overlay ? "Enabled" : "Enable Overlay",
    },
    {
      key: "accessibility" as const,
      icon: Accessibility,
      title: "3. Accessibility Service Screen Control",
      manifest: "android.permission.BIND_ACCESSIBILITY_SERVICE",
      description:
        "Powers voice-driven scrolling (scroll up/down), global Back & Home navigation, and tapping buttons on screen by label.",
      actionText: permissions.accessibility ? "Active" : "Enable Accessibility",
    },
    {
      key: "contactsAndCalls" as const,
      icon: PhoneCall,
      title: "4. Calls, SMS, Contacts & System Settings",
      manifest: "CALL_PHONE · SEND_SMS · READ_CONTACTS · WRITE_SETTINGS",
      description:
        "Resolves contact names like Maa or Rahul to place calls, send SMS/WhatsApp messages, and adjust Wi-Fi, Flashlight, Volume, and Alarms.",
      actionText: permissions.contactsAndCalls ? "Granted" : "Grant Access",
    },
    {
      key: "batteryOptimizationExempt" as const,
      icon: BatteryCharging,
      title: "5. Battery Optimization Exemption",
      manifest: "Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS",
      description:
        "Keeps VoiceAssistantService (foregroundServiceType='microphone') alive when minimized or on the Home screen without Android killing background listening.",
      actionText: permissions.batteryOptimizationExempt
        ? "Unrestricted"
        : "Ignore Battery Optimization",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-100">
            Android Permissions Setup Guide
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Interactive mirror of PermissionsSetupScreen.kt · {grantedCount} of 5 permission groups active
          </p>
        </div>
        <button
          type="button"
          onClick={onLaunchSimulator}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Open Live Assistant</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          const granted = permissions[card.key];
          return (
            <div
              key={card.key}
              className={`jarvis-glass flex flex-col justify-between rounded-2xl p-6 transition-colors ${
                granted ? "border-cyan-500/40" : ""
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      granted ? "text-cyan-300" : "text-slate-400"
                    }`}
                  >
                    {granted && <CheckCircle2 className="h-3.5 w-3.5" />}
                    <span>{granted ? "Active" : "Required"}</span>
                  </span>
                </div>

                <h2 className="mt-4 font-display text-base font-semibold text-slate-100">
                  {card.title}
                </h2>
                <p className="mt-1 font-mono text-[11px] text-cyan-300/80">
                  {card.manifest}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {card.description}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onTogglePermission(card.key)}
                  className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    granted
                      ? "border border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
                      : "bg-slate-100 text-slate-950 hover:bg-white"
                  }`}
                >
                  {card.actionText}
                </button>
                {card.extraAction && (
                  <button
                    type="button"
                    onClick={card.extraAction.onClick}
                    className="rounded-xl border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {card.extraAction.label}
                  </button>
                )}
              </div>
              {card.extraAction && micTestStatus && (
                <p className="mt-2.5 text-xs text-cyan-300">{micTestStatus}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
