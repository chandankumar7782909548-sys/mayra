import { LAPTOP_AGENT_PORT } from "../data/laptopAgentTemplate";
import type { ExecutedToolAction, QuickLaunchLink } from "../types/jarvis";

const AGENT_BASE_URL = `http://127.0.0.1:${LAPTOP_AGENT_PORT}`;

export interface AgentHealthResponse {
  connected: boolean;
  platform?: string;
  hostname?: string;
}

export async function checkLaptopAgentHealth(): Promise<AgentHealthResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 1200);
  try {
    const res = await fetch(`${AGENT_BASE_URL}/health`, {
      method: "GET",
      signal: controller.signal,
    });
    if (!res.ok) return { connected: false };
    const data = (await res.json()) as {
      ok?: boolean;
      platform?: string;
      hostname?: string;
    };
    if (!data.ok) return { connected: false };
    return {
      connected: true,
      platform: data.platform,
      hostname: data.hostname,
    };
  } catch {
    return { connected: false };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function triggerAnchorOpen(url: string): void {
  if (!url || typeof document === "undefined") return;
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "https://www.google.com";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.includes(".") && !trimmed.includes(" ")) {
    return `https://${trimmed}`;
  }
  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
}

export function resolveWebUrlFromAction(act: ExecutedToolAction): QuickLaunchLink | null {
  const args = act.args || {};

  if (act.tool === "open_website_or_search") {
    const action = String(args.action || "").toLowerCase();
    const query = String(args.queryOrUrl || "").trim();

    if (action === "youtube_search") {
      const url = query
        ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
        : "https://www.youtube.com";
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: query ? `YouTube: ${query}` : "Open YouTube",
        url,
        kind: "web",
      };
    }
    if (action === "google_search") {
      const url = query
        ? `https://www.google.com/search?q=${encodeURIComponent(query)}`
        : "https://www.google.com";
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: query ? `Google: ${query}` : "Open Google",
        url,
        kind: "web",
      };
    }
    if (action === "google_maps") {
      const url = query
        ? `https://www.google.com/maps/search/${encodeURIComponent(query)}`
        : "https://maps.google.com";
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: query ? `Maps: ${query}` : "Open Google Maps",
        url,
        kind: "web",
      };
    }
    if (action === "gmail") {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open Gmail",
        url: "https://mail.google.com",
        kind: "web",
      };
    }
    if (action === "spotify_web") {
      const url = query
        ? `https://open.spotify.com/search/${encodeURIComponent(query)}`
        : "https://open.spotify.com";
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: query ? `Spotify: ${query}` : "Open Spotify Web",
        url,
        kind: "web",
      };
    }
    if (action === "whatsapp_web") {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open WhatsApp Web",
        url: "https://web.whatsapp.com",
        kind: "web",
      };
    }
    if (action === "chatgpt") {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open ChatGPT",
        url: "https://chatgpt.com",
        kind: "web",
      };
    }
    if (action === "github") {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open GitHub",
        url: "https://github.com",
        kind: "web",
      };
    }
    if (action === "instagram") {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open Instagram",
        url: "https://www.instagram.com",
        kind: "web",
      };
    }
    if (action === "open_url") {
      const url = normalizeUrl(query);
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: `Open ${query || "Website"}`,
        url,
        kind: "web",
      };
    }
  }

  if (act.tool === "send_message") {
    const platform = String(args.platform || "WhatsApp").toLowerCase();
    const contact = String(args.contactName || "").trim();
    const text = String(args.messageText || "").trim();

    if (platform === "email") {
      const to = contact.includes("@") ? contact : "";
      const url = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(
        "Message via Max AI"
      )}&body=${encodeURIComponent(text)}`;
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: `Email ${contact || "Draft"}`,
        url,
        kind: "web",
      };
    }

    const digits = contact.replace(/[^0-9]/g, "");
    const base = digits.length >= 10 ? `https://wa.me/${digits}` : "https://wa.me/";
    const url = `${base}?text=${encodeURIComponent(
      digits.length >= 10 ? text : `${contact ? `${contact}: ` : ""}${text}`
    )}`;
    return {
      id: `lnk-${Date.now()}-${Math.random()}`,
      label: `WhatsApp ${contact || "Message"}`,
      url,
      kind: "web",
    };
  }

  if (act.tool === "open_laptop_app" || act.tool === "open_app") {
    const app = String(args.appName || "").toLowerCase();
    if (app.includes("youtube")) {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open YouTube",
        url: "https://www.youtube.com",
        kind: "app",
      };
    }
    if (app.includes("whatsapp")) {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open WhatsApp Web",
        url: "https://web.whatsapp.com",
        kind: "app",
      };
    }
    if (app.includes("spotify")) {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open Spotify Web",
        url: "https://open.spotify.com",
        kind: "app",
      };
    }
    if (app.includes("instagram")) {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open Instagram",
        url: "https://www.instagram.com",
        kind: "app",
      };
    }
    if (app.includes("map")) {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open Google Maps",
        url: "https://maps.google.com",
        kind: "app",
      };
    }
    if (app.includes("gmail") || app.includes("mail")) {
      return {
        id: `lnk-${Date.now()}-${Math.random()}`,
        label: "Open Gmail",
        url: "https://mail.google.com",
        kind: "app",
      };
    }
  }

  return null;
}

export async function executeLaptopActions(
  actions: ExecutedToolAction[],
  agentConnected: boolean
): Promise<{
  links: QuickLaunchLink[];
  logs: string[];
}> {
  const links: QuickLaunchLink[] = [];
  const logs: string[] = [];
  const agentPayload: Array<{
    tool: string;
    args: Record<string, unknown>;
    resolvedUrl?: string;
  }> = [];

  for (const act of actions) {
    const args = act.args || {};
    const resolved = resolveWebUrlFromAction(act);

    if (resolved) {
      links.push({ ...resolved, executedLocally: agentConnected });
      agentPayload.push({
        tool: act.tool,
        args,
        resolvedUrl: resolved.url,
      });
      if (!agentConnected) {
        triggerAnchorOpen(resolved.url);
        logs.push(`Browser: Dispatched ${resolved.label}`);
      }
    } else {
      agentPayload.push({ tool: act.tool, args });
    }

    // Immediate browser-level actions that work on every laptop without agent
    if (act.tool === "laptop_system_control") {
      const action = String(args.action || "").toLowerCase();
      if (action === "clipboard_copy" && args.value) {
        try {
          await navigator.clipboard.writeText(String(args.value));
          logs.push("Laptop Clipboard: Text copied");
        } catch {
          logs.push("Laptop Clipboard: Permission blocked");
        }
      } else if (action === "fullscreen_toggle") {
        try {
          if (document.fullscreenElement) {
            await document.exitFullscreen();
            logs.push("Laptop Display: Exited fullscreen");
          } else {
            await document.documentElement.requestFullscreen();
            logs.push("Laptop Display: Entered fullscreen");
          }
        } catch {
          logs.push("Laptop Display: Fullscreen requires user gesture");
        }
      }
    } else if (act.tool === "accessibility_navigate") {
      const nav = String(args.action || "").toLowerCase();
      if (nav === "scroll_down") {
        window.scrollBy({ top: 360, behavior: "smooth" });
      } else if (nav === "scroll_up") {
        window.scrollBy({ top: -360, behavior: "smooth" });
      }
    }
  }

  if (agentConnected && agentPayload.length > 0) {
    try {
      const res = await fetch(`${AGENT_BASE_URL}/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actions: agentPayload }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          results?: Array<{ ok?: boolean; detail?: string; error?: string }>;
        };
        for (const r of data.results || []) {
          logs.push(
            r.ok
              ? `Laptop OS: ${r.detail || "Executed"}`
              : `Laptop OS Error: ${r.error || r.detail || "Failed"}`
          );
        }
      }
    } catch {
      logs.push("Laptop OS Agent unreachable — falling back to browser actions");
    }
  }

  return { links, logs };
}
