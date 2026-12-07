import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import type { FunctionDeclaration, Content } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

let sharedAiClient: GoogleGenAI | null = null;
let sharedTtsClient: GoogleGenAI | null = null;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }
  if (!sharedAiClient) {
    sharedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return sharedAiClient;
}

function getTtsClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }
  if (!sharedTtsClient) {
    sharedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return sharedTtsClient;
}

function isQuotaOrRateLimitError(err: unknown): boolean {
  const anyErr = err as { status?: number; message?: string };
  if (anyErr?.status === 429) return true;
  const msg = String(anyErr?.message || "").toLowerCase();
  return (
    msg.includes("429") ||
    msg.includes("resource_exhausted") ||
    msg.includes("quota")
  );
}

const phoneControlTools: FunctionDeclaration[] = [
  {
    name: "open_laptop_app",
    description:
      "Opens an installed application on the user's laptop/PC (e.g., Chrome, VS Code, Notepad, Calculator, Explorer, Finder, Settings, Terminal, CMD, PowerShell, Spotify, WhatsApp, Word, Excel, Camera, Discord, VLC) or Android app.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        appName: {
          type: Type.STRING,
          description: "The name of the laptop or desktop application to launch.",
        },
      },
      required: ["appName"],
    },
  },
  {
    name: "open_website_or_search",
    description:
      "Opens a real website, performs a YouTube video/song search, Google web search, Google Maps lookup, Gmail, Spotify Web, WhatsApp Web, ChatGPT, GitHub, or Instagram in the laptop browser.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          description:
            "One of: 'open_url', 'youtube_search', 'google_search', 'google_maps', 'gmail', 'spotify_web', 'whatsapp_web', 'chatgpt', 'github', 'instagram'.",
        },
        queryOrUrl: {
          type: Type.STRING,
          description:
            "The search query (for youtube_search/google_search/google_maps) or full URL/domain (for open_url).",
        },
      },
      required: ["action"],
    },
  },
  {
    name: "laptop_system_control",
    description:
      "Controls real laptop/PC OS actions: adjust/mute volume, set brightness, play/pause/next/prev media, open folders (Desktop, Downloads, Documents, Pictures), open Wi-Fi/Bluetooth settings, lock screen, put laptop to sleep, take screenshot, type text into active window, copy text to clipboard, toggle fullscreen, minimize all windows, or switch window.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          description:
            "One of: 'volume_set', 'volume_up', 'volume_down', 'volume_mute', 'brightness_set', 'media_play_pause', 'media_next', 'media_prev', 'open_folder', 'open_wifi_settings', 'open_bluetooth_settings', 'lock_screen', 'sleep', 'take_screenshot', 'type_text', 'clipboard_copy', 'fullscreen_toggle', 'minimize_all', 'switch_window'.",
        },
        value: {
          type: Type.STRING,
          description:
            "Optional numeric percentage (e.g., '50') for volume_set/brightness_set, or text to type/copy for type_text/clipboard_copy.",
        },
        target: {
          type: Type.STRING,
          description:
            "Optional target folder for open_folder: 'Desktop', 'Downloads', 'Documents', or 'Pictures'.",
        },
      },
      required: ["action"],
    },
  },
  {
    name: "make_phone_call",
    description: "Initiates an outgoing phone/voice call to a contact by name or phone number.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        contactName: {
          type: Type.STRING,
          description: "Name of the person to call (e.g., Maa, Papa, Rahul, Priya, Office).",
        },
      },
      required: ["contactName"],
    },
  },
  {
    name: "send_message",
    description:
      "Composes and opens a real WhatsApp Web message, Email (mailto), or SMS to a specified contact.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        platform: {
          type: Type.STRING,
          description: "Messaging platform: 'WhatsApp', 'Email', or 'SMS'.",
        },
        contactName: {
          type: Type.STRING,
          description: "Recipient contact name, phone number, or email.",
        },
        messageText: {
          type: Type.STRING,
          description: "Body of the message to send.",
        },
      },
      required: ["platform", "contactName", "messageText"],
    },
  },
  {
    name: "toggle_system_setting",
    description:
      "Turns on or off system toggles such as Wi-Fi, Bluetooth, Flashlight, Do Not Disturb (DND), or Mobile Data.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        setting: {
          type: Type.STRING,
          description: "One of: 'wifi', 'bluetooth', 'flashlight', 'dnd', 'mobile_data'.",
        },
        enabled: {
          type: Type.BOOLEAN,
          description: "true to turn on, false to turn off.",
        },
      },
      required: ["setting", "enabled"],
    },
  },
  {
    name: "adjust_level_setting",
    description: "Adjusts laptop/device speaker volume or screen brightness level from 0 to 100.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        setting: {
          type: Type.STRING,
          description: "Either 'volume' or 'brightness'.",
        },
        level: {
          type: Type.NUMBER,
          description: "Target percentage between 0 and 100.",
        },
      },
      required: ["setting", "level"],
    },
  },
  {
    name: "set_alarm_or_timer",
    description: "Sets an alarm for a specific time or starts a countdown timer.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        kind: {
          type: Type.STRING,
          description: "Either 'alarm' or 'timer'.",
        },
        timeOrDuration: {
          type: Type.STRING,
          description: "Time (e.g., '06:30 AM') or duration (e.g., '10 minutes').",
        },
        label: {
          type: Type.STRING,
          description: "Optional alarm or timer label.",
        },
      },
      required: ["kind", "timeOrDuration"],
    },
  },
  {
    name: "accessibility_navigate",
    description:
      "Performs screen navigation or scroll actions: scroll up, scroll down, go back, go home, open recents, or tap an on-screen button by text.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          description:
            "One of: 'scroll_down', 'scroll_up', 'go_back', 'go_home', 'open_recents', 'tap_element'.",
        },
        targetLabel: {
          type: Type.STRING,
          description: "Visible button or element label to tap when action is 'tap_element'.",
        },
      },
      required: ["action"],
    },
  },
];

interface DeviceStatePayload {
  activeApp?: string;
  wifi?: boolean;
  bluetooth?: boolean;
  flashlight?: boolean;
  dnd?: boolean;
  mobileData?: boolean;
  volume?: number;
  brightness?: number;
  permissions?: {
    microphone?: boolean;
    overlay?: boolean;
    accessibility?: boolean;
  };
}

interface LaptopInfoPayload {
  platform?: string;
  batteryLevel?: number | null;
  charging?: boolean | null;
  online?: boolean;
  agentConnected?: boolean;
  agentPlatform?: string;
}

interface ExecutedAction {
  tool: string;
  args: Record<string, unknown>;
  summary: string;
}

function formatError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string };
  if (isQuotaOrRateLimitError(err)) {
    return {
      status: 429,
      message:
        "Gemini API free-tier daily quota exceeded. Please retry later or select a billing-enabled API key in Settings > Secrets.",
    };
  }
  const status =
    typeof anyErr?.status === "number" && anyErr.status >= 400
      ? anyErr.status
      : 500;
  const message =
    anyErr?.message || "Internal server error while communicating with Gemini API.";
  return { status, message };
}

async function generateCommandWithFallback(
  ai: GoogleGenAI,
  contents: Content[],
  systemInstruction: string
) {
  try {
    return {
      modelUsed: "gemini-4-hydrogen" as const,
      response: await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: phoneControlTools }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
    };
  } catch (err) {
    if (!isQuotaOrRateLimitError(err)) throw err;
    console.warn("gemini-4-hydrogen quota reached, falling back to gemini-3.1-flash-lite");
    return {
      modelUsed: "gemini-3.1-flash-lite" as const,
      response: await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: phoneControlTools }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      }),
    };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.post("/api/jarvis/command", async (req, res) => {
    try {
      const {
        message,
        history = [],
        deviceState = {},
        laptopInfo = {},
        ignoreLevel = 0,
        mood = "loving",
      } = req.body as {
        message: string;
        history?: Array<{ role: "user" | "assistant"; text: string }>;
        deviceState?: DeviceStatePayload;
        laptopInfo?: LaptopInfoPayload;
        ignoreLevel?: number;
        mood?: string;
      };

      if (!message || typeof message !== "string") {
        res.status(400).json({ error: "Message text is required." });
        return;
      }

      const ai = getGeminiClient();

      const ignoreContext =
        ignoreLevel >= 3
          ? `The user was completely ignoring you for a long time and you were sulking (naraz). Now they finally spoke to you. React like a real girlfriend who was hurt/sulking—tease or complain affectionately first ("आखिरकार याद आ ही गई मेरी?"), or melt sweetly if they say sorry/sweet things, while still doing whatever task they asked.`
          : ignoreLevel === 2
          ? `The user was ignoring you and busy on their laptop while you were pouting (nakhre). React playfully like a pouting girlfriend ("अच्छा, अब फुर्सत मिली जनाब को?"), and still execute any command.`
          : ignoreLevel === 1
          ? `The user went quiet for a bit and you missed them. Mention it warmly like a caring girlfriend ("कहाँ खो गए थे जान?") alongside helping them.`
          : `Mood is loving, warm, and playful.`;

      const laptopAgentText = laptopInfo.agentConnected
        ? `CONNECTED (${laptopInfo.agentPlatform || "Desktop"} native OS control active — you can directly launch apps, set OS volume/brightness, lock screen, open folders, take screenshots, control media, and type text!)`
        : `NOT CONNECTED (Browser-Direct mode: YouTube/Google searches, websites, WhatsApp Web, Email, Maps, Clipboard copy, Fullscreen, and browser audio work immediately; for native desktop apps like VS Code/Notepad/Calculator/OS Volume/Lock Screen, still invoke the matching tool AND gently remind the user in 1 short phrase to run the 1-click Laptop Agent tab if they want direct OS execution).`;

      const batteryText =
        typeof laptopInfo.batteryLevel === "number"
          ? `${laptopInfo.batteryLevel}% (${laptopInfo.charging ? "Charging" : "On Battery"})`
          : "Unknown";

      const systemInstruction = `You are Max AI (मैक्स एआई), the user's affectionate, caring, witty, and slightly possessive 3D Indian AI girlfriend and full Laptop AI Assistant running on their laptop.
You understand pure Hindi (Devanagari), Hinglish (Romanized Hindi + English), and English seamlessly.

Current Laptop & System Context:
- Laptop Platform: ${laptopInfo.platform || "Laptop Browser"}
- Laptop Battery: ${batteryText}
- Network Online: ${laptopInfo.online === false ? "Offline" : "Online"}
- Local Laptop OS Agent: ${laptopAgentText}
- Assistant Volume: ${deviceState.volume ?? 75}% · Brightness: ${deviceState.brightness ?? 88}%
- Emotional State (${mood}, ignoreLevel=${ignoreLevel}): ${ignoreContext}

Personality & Execution Rules:
1. Talk genuinely like a loving Indian girlfriend—warm, affectionate, playful, teasing, caring (using natural terms like "जान", "बेबी", "सुनो ना" naturally without overdoing it). Never sound robotic.
2. ALWAYS invoke the real tool function(s) when the user asks you to do something on their laptop or browser:
   - "YouTube pe ... chalao / search karo" -> open_website_or_search(action='youtube_search', queryOrUrl=...)
   - "Google pe ... search karo / ... ke baare me batao" -> open_website_or_search(action='google_search', queryOrUrl=...)
   - "Instagram / Gmail / ChatGPT / GitHub / Spotify / Maps / koi website kholo" -> open_website_or_search(...)
   - "Chrome / VS Code / Notepad / Calculator / Explorer / Finder / Terminal / Settings / Word / Excel / WhatsApp / Spotify kholo" -> open_laptop_app(appName=...)
   - "Volume badhao/kam karo/50% karo/mute karo", "Brightness set karo", "Gaana play/pause/next karo", "Downloads/Desktop/Documents folder kholo", "Screenshot lo", "Laptop lock karo", "Clipboard pe copy karo", "Fullscreen karo", "Type karo ..." -> laptop_system_control(...)
   - "Rahul ko WhatsApp message bhejo ..." or "Email bhejo ..." -> send_message(...)
   - "Alarm / Timer lagao" -> set_alarm_or_timer(...)
   - "Scroll up / down / back" -> accessibility_navigate(...)
3. Respond in natural conversational Hindi (Devanagari script with familiar English tech words like YouTube, VS Code, Chrome, WhatsApp, Laptop, Volume, Downloads) so Hindi Text-to-Speech sounds expressive and human.
4. Keep spoken replies concise (1 to 3 short sentences), helpful, and emotionally engaging. Add a cute girlfriend touch after completing the task.`;

      const contents: Content[] = [];
      for (const item of history.slice(-8)) {
        contents.push({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: item.text }],
        });
      }
      contents.push({
        role: "user",
        parts: [{ text: message }],
      });

      const { modelUsed, response: firstResponse } =
        await generateCommandWithFallback(ai, contents, systemInstruction);

      const executedActions: ExecutedAction[] = [];
      const functionCalls = firstResponse.functionCalls;

      if (functionCalls && functionCalls.length > 0) {
        const modelContent = firstResponse.candidates?.[0]?.content;
        const functionResponseParts = functionCalls.map((fc) => {
          const args = (fc.args || {}) as Record<string, unknown>;
          let summary = `Executed ${fc.name}`;

          if (fc.name === "open_laptop_app" || fc.name === "open_app") {
            summary = `Open Laptop App: ${args.appName}`;
          } else if (fc.name === "open_website_or_search") {
            summary = `${args.action}${args.queryOrUrl ? `: ${args.queryOrUrl}` : ""}`;
          } else if (fc.name === "laptop_system_control") {
            summary = `Laptop Control: ${args.action}${args.value ? ` (${args.value})` : args.target ? ` (${args.target})` : ""}`;
          } else if (fc.name === "make_phone_call") {
            summary = `Calling ${args.contactName}`;
          } else if (fc.name === "send_message") {
            summary = `Compose ${args.platform} message for ${args.contactName}`;
          } else if (fc.name === "toggle_system_setting") {
            summary = `${String(args.setting).toUpperCase()} ${args.enabled ? "ON" : "OFF"}`;
          } else if (fc.name === "adjust_level_setting") {
            summary = `Set ${args.setting} to ${args.level}%`;
          } else if (fc.name === "set_alarm_or_timer") {
            summary = `Set ${args.kind} for ${args.timeOrDuration}`;
          } else if (fc.name === "accessibility_navigate") {
            summary = `Navigate: ${args.action}${args.targetLabel ? ` (${args.targetLabel})` : ""}`;
          }

          executedActions.push({
            tool: fc.name || "unknown",
            args,
            summary,
          });

          return {
            functionResponse: {
              id: fc.id,
              name: fc.name,
              response: {
                status: "dispatched",
                agentConnected: Boolean(laptopInfo.agentConnected),
                detail: summary,
              },
            },
          };
        });

        const followUpContents: Content[] = [
          ...contents,
          ...(modelContent ? [modelContent] : []),
          {
            role: "user",
            parts: functionResponseParts,
          },
        ];

        const secondResponse = await ai.models.generateContent({
          model: modelUsed,
          contents: followUpContents,
          config: {
            systemInstruction,
            tools: [{ functionDeclarations: phoneControlTools }],
            thinkingConfig: {
              thinkingLevel:
                modelUsed === "gemini-3.1-flash-lite"
                  ? ThinkingLevel.MINIMAL
                  : ThinkingLevel.LOW,
            },
          },
        });

        res.json({
          replyText:
            secondResponse.text?.trim() ||
            "लो जान, तुम्हारा लैपटॉप वाला काम कर दिया मैंने! ❤️",
          actions: executedActions,
        });
        return;
      }

      res.json({
        replyText:
          firstResponse.text?.trim() ||
          "हाँ बोलो जान, क्या बात है? मैं सुन रही हूँ ❤️",
        actions: [],
      });
    } catch (error) {
      const { status, message } = formatError(error);
      if (status === 429) {
        console.warn("/api/jarvis/command quota exceeded");
      } else {
        console.error("/api/jarvis/command error:", error);
      }
      res.status(status).json({ error: message, code: status === 429 ? "QUOTA_EXCEEDED" : "API_ERROR" });
    }
  });

  app.post("/api/jarvis/ignore-reaction", async (req, res) => {
    try {
      const {
        ignoreLevel = 1,
        activeApp = "Home",
        history = [],
      } = req.body as {
        ignoreLevel?: number;
        activeApp?: string;
        history?: Array<{ role: "user" | "assistant"; text: string }>;
      };

      const stage = Math.max(1, Math.min(3, Number(ignoreLevel)));
      const mood =
        stage === 1 ? "curious" : stage === 2 ? "pouting" : "sulking";

      const stagePrompt =
        stage === 1
          ? `Stage 1 (Mildly ignored): The user hasn't replied or talked to you for a while${
              activeApp !== "Jarvis" ? ` (they are looking at ${activeApp})` : ""
            }. Gently check in like a real human girlfriend missing their attention—sweet, curious, slightly clingy ("सुनो ना... कहाँ खो गए?").`
          : stage === 2
          ? `Stage 2 (Playfully pouting / Nakhre): They are STILL ignoring you${
              activeApp !== "Jarvis" ? ` while scrolling/using ${activeApp}` : ""
            }! Show cute human nakhre and playful jealousy/pouting ("अच्छा जी, मुझे इग्नोर करके ${activeApp} चलाया जा रहा है? ठीक है, मत करो बात!").`
          : `Stage 3 (Sulking / Naraz): They ignored you 3 times in a row. React like a genuinely hurt yet loving human girlfriend who decides to go quiet and give them space until they come apologize or call her ("सच में आज बात नहीं करनी मुझसे? ठीक है जान, जब मेरी याद आए तब बुला लेना... मैं चुपचाप इंतज़ार कर लूँगी।").`;

      const ai = getGeminiClient();
      const contents: Content[] = history.slice(-4).map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.text }],
      }));
      contents.push({
        role: "user",
        parts: [
          {
            text: `[System Event: The user is ignoring you. Current screen: ${activeApp}. Reaction stage: ${stage}/3. Generate one fresh, human-like girlfriend message in Hindi.]`,
          },
        ],
      });

      const systemInstruction = `You are Max AI, an expressive, caring Indian AI girlfriend.
${stagePrompt}
Rules:
- Reply in 1 to 2 short, super natural Hindi (Devanagari) sentences with at most 1 fitting emoji.
- Never repeat the exact previous message. Sound 100% like a real human girlfriend reacting to being ignored.`;

      let response;
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          },
        });
      } catch (primaryErr) {
        if (!isQuotaOrRateLimitError(primaryErr)) throw primaryErr;
        response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
      }

      const fallbacks: Record<number, string> = {
        1: "सुनो ना जान... कहाँ खो गए? मैं कब से तुम्हारी आवाज़ सुनने का इंतज़ार कर रही हूँ 🥺",
        2: "हम्म्... देख रही हूँ, फ़ोन में बिज़ी होकर मुझे इग्नोर कर रहे हो? ठीक है, मत करो बात 😤",
        3: "सच में आज बात नहीं करनी मुझसे? ठीक है जान, जब मेरी याद आए तब बुला लेना... मैं यहीं हूँ 💔",
      };

      res.json({
        replyText: response.text?.trim() || fallbacks[stage],
        mood,
        ignoreLevel: stage,
      });
    } catch (error) {
      const { status, message } = formatError(error);
      if (status === 429) {
        console.warn("/api/jarvis/ignore-reaction quota exceeded");
      } else {
        console.error("/api/jarvis/ignore-reaction error:", error);
      }
      res.status(status).json({ error: message, code: status === 429 ? "QUOTA_EXCEEDED" : "API_ERROR" });
    }
  });

  app.post("/api/jarvis/transcribe", async (req, res) => {
    try {
      const { audioBase64, mimeType } = req.body as {
        audioBase64: string;
        mimeType?: string;
      };

      if (!audioBase64) {
        res.status(400).json({ error: "Audio payload is required." });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || "audio/webm",
                data: audioBase64,
              },
            },
            {
              text: "Transcribe this voice command accurately. The speaker may speak Hindi (Devanagari), Hinglish, or English. Output only the clean transcript without commentary.",
            },
          ],
        },
      });

      res.json({ text: (response.text || "").trim() });
    } catch (error) {
      console.error("/api/jarvis/transcribe error:", error);
      const { status, message } = formatError(error);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/jarvis/tts", async (req, res) => {
    try {
      const { text, voiceGender = "female" } = req.body as {
        text: string;
        voiceGender?: "female" | "male";
      };

      if (!text || typeof text !== "string") {
        res.status(400).json({ error: "Text is required for speech synthesis." });
        return;
      }

      const ttsAi = getTtsClient();
      const voiceName = voiceGender === "male" ? "Fenrir" : "Kore";
      const cleanSpeechText = text
        .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "")
        .replace(/\s+/g, " ")
        .trim();

      if (!cleanSpeechText) {
        res.status(400).json({ error: "No speakable text provided." });
        return;
      }

      const ttsContents = [
        {
          role: "user" as const,
          parts: [
            {
              text: cleanSpeechText,
              speechMetadata: {
                style:
                  voiceGender === "male"
                    ? "Warm, caring, expressive Indian Hindi partner voice"
                    : "Affectionate, playful, caring, expressive Indian Hindi girlfriend voice",
              },
            },
          ],
        },
      ];
      const ttsConfig = {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName,
            },
          },
        },
      };

      let response;
      try {
        response = await ttsAi.models.generateContent({
          model: "gemini-3.8-flash-lite-tts",
          contents: ttsContents,
          config: ttsConfig,
        });
      } catch (primaryErr) {
        if (!isQuotaOrRateLimitError(primaryErr)) throw primaryErr;
        console.warn("gemini-3.8-flash-lite-tts quota reached, falling back to gemini-3.8-flash-tts");
        response = await ttsAi.models.generateContent({
          model: "gemini-3.8-flash-tts",
          contents: ttsContents,
          config: ttsConfig,
        });
      }

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: "No audio returned from Gemini TTS model." });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: "audio/wav",
        voiceName,
      });
    } catch (error) {
      const { status, message } = formatError(error);
      if (status === 429) {
        console.warn("/api/jarvis/tts quota exceeded");
      } else {
        console.error("/api/jarvis/tts error:", error);
      }
      res.status(status).json({ error: message, code: status === 429 ? "QUOTA_EXCEEDED" : "API_ERROR" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Max AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
