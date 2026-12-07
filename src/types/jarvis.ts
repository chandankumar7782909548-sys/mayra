export type VoiceGender = "female" | "male";

export type OrbStatus = "idle" | "listening" | "thinking" | "speaking";

export type AssistantMood = "loving" | "curious" | "pouting" | "sulking";

export type AndroidScreenId =
  | "Jarvis"
  | "Home"
  | "YouTube"
  | "WhatsApp"
  | "Phone"
  | "Messages"
  | "Settings"
  | "Camera"
  | "Spotify"
  | "Maps";

export type LaptopAgentStatus = "disconnected" | "connected" | "checking";

export interface QuickLaunchLink {
  id: string;
  label: string;
  url: string;
  kind: "web" | "app" | "system";
  executedLocally?: boolean;
}

export interface LaptopSystemInfo {
  platform: string;
  batteryLevel: number | null;
  charging: boolean | null;
  online: boolean;
  agentConnected: boolean;
  agentPlatform?: string;
  agentHostname?: string;
}

export interface ExecutedToolAction {
  tool: string;
  args: Record<string, unknown>;
  summary: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  actions?: ExecutedToolAction[];
  links?: QuickLaunchLink[];
  audioBase64?: string;
}

export interface AlarmItem {
  id: string;
  kind: "alarm" | "timer";
  timeOrDuration: string;
  label: string;
  active: boolean;
}

export interface MessageThread {
  id: string;
  platform: "WhatsApp" | "SMS";
  contact: string;
  text: string;
  time: string;
}

export interface PermissionState {
  microphone: boolean;
  overlay: boolean;
  accessibility: boolean;
  contactsAndCalls: boolean;
  batteryOptimizationExempt: boolean;
}

export interface DeviceState {
  activeApp: AndroidScreenId;
  historyStack: AndroidScreenId[];
  wifi: boolean;
  bluetooth: boolean;
  flashlight: boolean;
  dnd: boolean;
  mobileData: boolean;
  volume: number;
  brightness: number;
  activeCallContact: string | null;
  alarms: AlarmItem[];
  messagesLog: MessageThread[];
  highlightedElement: string | null;
  scrollPosition: number;
  overlayEnabled: boolean;
  permissions: PermissionState;
}
