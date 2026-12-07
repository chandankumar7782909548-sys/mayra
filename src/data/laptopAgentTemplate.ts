export const LAPTOP_AGENT_PORT = 4765;

export const LAPTOP_AGENT_SCRIPT = `#!/usr/bin/env node
/**
 * Max AI — Local Laptop Companion Agent (Zero-Dependency Node.js)
 * Listens strictly on http://127.0.0.1:4765 so Max AI can launch desktop apps,
 * adjust OS volume/brightness, control media playback, open folders, and more.
 */
import http from "node:http";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { execFile } from "node:child_process";

const PORT = 4765;
const HOST = "127.0.0.1";
const PLATFORM = process.platform; // "win32" | "darwin" | "linux"

function runProcess(cmd, args = []) {
  return new Promise((resolve) => {
    execFile(cmd, args, { windowsHide: true }, (err, stdout, stderr) => {
      if (err) {
        resolve({ ok: false, error: stderr?.trim() || err.message });
      } else {
        resolve({ ok: true, output: stdout?.trim() || "done" });
      }
    });
  });
}

function runPowerShellEncoded(script) {
  const encoded = Buffer.from(script, "utf16le").toString("base64");
  return runProcess("powershell.exe", [
    "-NoProfile",
    "-NonInteractive",
    "-ExecutionPolicy",
    "Bypass",
    "-EncodedCommand",
    encoded,
  ]);
}

function escapeAppleScript(str) {
  return String(str || "").replace(/\\\\/g, "\\\\\\\\").replace(/"/g, '\\\\"');
}

function escapeSendKeys(str) {
  return String(str || "").replace(/([+^%~(){}\\[\\]])/g, "{$1}");
}

function resolveAppLaunch(appNameRaw) {
  const name = String(appNameRaw || "").trim().toLowerCase();

  if (PLATFORM === "win32") {
    const winMap = {
      chrome: ["cmd.exe", ["/c", "start", "", "chrome"]],
      "google chrome": ["cmd.exe", ["/c", "start", "", "chrome"]],
      edge: ["cmd.exe", ["/c", "start", "", "msedge"]],
      "vs code": ["cmd.exe", ["/c", "start", "", "code"]],
      vscode: ["cmd.exe", ["/c", "start", "", "code"]],
      code: ["cmd.exe", ["/c", "start", "", "code"]],
      notepad: ["notepad.exe", []],
      calculator: ["calc.exe", []],
      calc: ["calc.exe", []],
      explorer: ["explorer.exe", []],
      "file explorer": ["explorer.exe", []],
      files: ["explorer.exe", []],
      cmd: ["cmd.exe", ["/c", "start", "cmd"]],
      terminal: ["cmd.exe", ["/c", "start", "wt"]],
      powershell: ["cmd.exe", ["/c", "start", "powershell"]],
      settings: ["cmd.exe", ["/c", "start", "", "ms-settings:"]],
      paint: ["mspaint.exe", []],
      word: ["cmd.exe", ["/c", "start", "", "winword"]],
      excel: ["cmd.exe", ["/c", "start", "", "excel"]],
      powerpoint: ["cmd.exe", ["/c", "start", "", "powerpnt"]],
      spotify: ["cmd.exe", ["/c", "start", "", "spotify:"]],
      whatsapp: ["cmd.exe", ["/c", "start", "", "whatsapp:"]],
      camera: ["cmd.exe", ["/c", "start", "", "microsoft.windows.camera:"]],
      vlc: ["cmd.exe", ["/c", "start", "", "vlc"]],
      discord: ["cmd.exe", ["/c", "start", "", "discord:"]],
      telegram: ["cmd.exe", ["/c", "start", "", "tg:"]],
    };
    for (const [key, spec] of Object.entries(winMap)) {
      if (name === key || name.includes(key)) return spec;
    }
    const safeName = name.replace(/[^a-z0-9._ -]/g, "");
    if (!safeName) return null;
    return ["cmd.exe", ["/c", "start", "", safeName]];
  }

  if (PLATFORM === "darwin") {
    const macMap = {
      chrome: "Google Chrome",
      "google chrome": "Google Chrome",
      safari: "Safari",
      "vs code": "Visual Studio Code",
      vscode: "Visual Studio Code",
      code: "Visual Studio Code",
      notes: "Notes",
      notepad: "TextEdit",
      calculator: "Calculator",
      calc: "Calculator",
      finder: "Finder",
      explorer: "Finder",
      terminal: "Terminal",
      settings: "System Settings",
      spotify: "Spotify",
      whatsapp: "WhatsApp",
      word: "Microsoft Word",
      excel: "Microsoft Excel",
      discord: "Discord",
      telegram: "Telegram",
      vlc: "VLC",
    };
    const mapped =
      Object.entries(macMap).find(([k]) => name === k || name.includes(k))?.[1] ||
      appNameRaw.trim();
    return ["open", ["-a", mapped]];
  }

  return ["xdg-open", [name]];
}

async function openUrlInDefaultBrowser(url) {
  const cleanUrl = String(url || "").trim();
  if (!/^https?:\\/\\//i.test(cleanUrl) && !/^mailto:/i.test(cleanUrl)) {
    return { ok: false, error: "Blocked unsafe URL scheme" };
  }
  if (PLATFORM === "win32") {
    return runProcess("cmd.exe", ["/c", "start", "", cleanUrl]);
  }
  if (PLATFORM === "darwin") {
    return runProcess("open", [cleanUrl]);
  }
  return runProcess("xdg-open", [cleanUrl]);
}

async function handleSystemControl(args) {
  const action = String(args.action || "").toLowerCase();
  const value = args.value !== undefined ? String(args.value) : "";
  const target = String(args.target || "Desktop");

  if (PLATFORM === "win32") {
    switch (action) {
      case "volume_up":
        return runPowerShellEncoded(
          "$w=New-Object -ComObject WScript.Shell; for($i=0;$i -lt 5;$i++){$w.SendKeys([char]175)}"
        );
      case "volume_down":
        return runPowerShellEncoded(
          "$w=New-Object -ComObject WScript.Shell; for($i=0;$i -lt 5;$i++){$w.SendKeys([char]174)}"
        );
      case "volume_mute":
        return runPowerShellEncoded(
          "$w=New-Object -ComObject WScript.Shell; $w.SendKeys([char]173)"
        );
      case "volume_set": {
        const pct = Math.max(0, Math.min(100, Number(value) || 50));
        const steps = Math.round(pct / 2);
        return runPowerShellEncoded(
          \`$w=New-Object -ComObject WScript.Shell; for($i=0;$i -lt 50;$i++){$w.SendKeys([char]174)}; Start-Sleep -Milliseconds 60; for($i=0;$i -lt \${steps};$i++){$w.SendKeys([char]175)}\`
        );
      }
      case "brightness_set": {
        const pct = Math.max(10, Math.min(100, Number(value) || 75));
        return runPowerShellEncoded(
          \`(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods).WmiSetBrightness(1,\${pct})\`
        );
      }
      case "media_play_pause":
        return runPowerShellEncoded(
          "$w=New-Object -ComObject WScript.Shell; $w.SendKeys([char]179)"
        );
      case "media_next":
        return runPowerShellEncoded(
          "$w=New-Object -ComObject WScript.Shell; $w.SendKeys([char]176)"
        );
      case "media_prev":
        return runPowerShellEncoded(
          "$w=New-Object -ComObject WScript.Shell; $w.SendKeys([char]177)"
        );
      case "open_folder": {
        const allowed = ["Desktop", "Downloads", "Documents", "Pictures"];
        const matched =
          allowed.find((f) => f.toLowerCase() === target.toLowerCase()) || "Desktop";
        const folderPath = path.join(os.homedir(), matched);
        return runProcess("explorer.exe", [folderPath]);
      }
      case "open_wifi_settings":
        return runProcess("cmd.exe", ["/c", "start", "", "ms-settings:network-wifi"]);
      case "open_bluetooth_settings":
        return runProcess("cmd.exe", ["/c", "start", "", "ms-settings:bluetooth"]);
      case "lock_screen":
        return runProcess("rundll32.exe", ["user32.dll,LockWorkStation"]);
      case "sleep":
        return runProcess("rundll32.exe", ["powrprof.dll,SetSuspendState", "0,1,0"]);
      case "take_screenshot": {
        const picturesDir = path.join(os.homedir(), "Pictures");
        if (!fs.existsSync(picturesDir)) fs.mkdirSync(picturesDir, { recursive: true });
        const file = path.join(picturesDir, \`MaxAI-Shot-\${Date.now()}.png\`);
        const safePath = file.replace(/'/g, "''");
        return runPowerShellEncoded(\`
          Add-Type -AssemblyName System.Windows.Forms
          Add-Type -AssemblyName System.Drawing
          $b = [System.Windows.Forms.SystemInformation]::VirtualScreen
          $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
          $g = [System.Drawing.Graphics]::FromImage($bmp)
          $g.CopyFromScreen($b.Left, $b.Top, 0, 0, $bmp.Size)
          $bmp.Save('\${safePath}', [System.Drawing.Imaging.ImageFormat]::Png)
          $g.Dispose(); $bmp.Dispose()
        \`);
      }
      case "clipboard_copy":
        return runPowerShellEncoded(
          \`Set-Clipboard -Value '\${value.replace(/'/g, "''")}'\`
        );
      case "type_text":
        return runPowerShellEncoded(
          \`Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('\${escapeSendKeys(value).replace(/'/g, "''")}')\`
        );
      case "minimize_all":
        return runPowerShellEncoded("(New-Object -ComObject Shell.Application).MinimizeAll()");
      case "switch_window":
        return runPowerShellEncoded(
          "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('%{TAB}')"
        );
      default:
        return { ok: false, error: \`Unsupported action: \${action}\` };
    }
  }

  if (PLATFORM === "darwin") {
    switch (action) {
      case "volume_up":
        return runProcess("osascript", ["-e", "set volume output volume ((output volume of (get volume settings)) + 12)"]);
      case "volume_down":
        return runProcess("osascript", ["-e", "set volume output volume ((output volume of (get volume settings)) - 12)"]);
      case "volume_mute":
        return runProcess("osascript", ["-e", "set volume with output muted"]);
      case "volume_set": {
        const pct = Math.max(0, Math.min(100, Number(value) || 50));
        return runProcess("osascript", ["-e", \`set volume output volume \${pct}\`]);
      }
      case "open_folder": {
        const allowed = ["Desktop", "Downloads", "Documents", "Pictures"];
        const matched =
          allowed.find((f) => f.toLowerCase() === target.toLowerCase()) || "Desktop";
        return runProcess("open", [path.join(os.homedir(), matched)]);
      }
      case "take_screenshot": {
        const out = path.join(os.homedir(), "Pictures", \`MaxAI-Shot-\${Date.now()}.png\`);
        return runProcess("screencapture", ["-x", out]);
      }
      case "lock_screen":
        return runProcess("pmset", ["displaysleepnow"]);
      case "sleep":
        return runProcess("pmset", ["sleepnow"]);
      case "type_text":
        return runProcess("osascript", [
          "-e",
          \`tell application "System Events" to keystroke "\${escapeAppleScript(value)}"\`,
        ]);
      case "media_play_pause":
        return runProcess("osascript", ["-e", 'tell application "Music" to playpause']);
      case "media_next":
        return runProcess("osascript", ["-e", 'tell application "Music" to next track']);
      case "media_prev":
        return runProcess("osascript", ["-e", 'tell application "Music" to previous track']);
      default:
        return { ok: false, error: \`Unsupported macOS action: \${action}\` };
    }
  }

  return { ok: false, error: "Unsupported platform" };
}

async function executeAction(actionObj) {
  const tool = actionObj?.tool || "";
  const args = actionObj?.args || {};

  if (tool === "open_laptop_app" || tool === "open_app") {
    const spec = resolveAppLaunch(args.appName);
    if (!spec) return { tool, ok: false, detail: "Invalid app name" };
    const result = await runProcess(spec[0], spec[1]);
    return { tool, ...result, detail: \`App: \${args.appName}\` };
  }

  if (tool === "open_website_or_search" && actionObj.resolvedUrl) {
    const result = await openUrlInDefaultBrowser(actionObj.resolvedUrl);
    return { tool, ...result, detail: actionObj.resolvedUrl };
  }

  if (tool === "laptop_system_control") {
    const result = await handleSystemControl(args);
    return { tool, ...result, detail: args.action };
  }

  if (tool === "adjust_level_setting") {
    const setting = String(args.setting || "").toLowerCase();
    const mappedAction = setting === "brightness" ? "brightness_set" : "volume_set";
    const result = await handleSystemControl({ action: mappedAction, value: String(args.level ?? 60) });
    return { tool, ...result, detail: \`\${setting} -> \${args.level}%\` };
  }

  if (tool === "toggle_system_setting") {
    const setting = String(args.setting || "").toLowerCase();
    if (setting === "wifi") {
      const result = await handleSystemControl({ action: "open_wifi_settings" });
      return { tool, ...result, detail: "Wi-Fi Settings" };
    }
    if (setting === "bluetooth") {
      const result = await handleSystemControl({ action: "open_bluetooth_settings" });
      return { tool, ...result, detail: "Bluetooth Settings" };
    }
  }

  return { tool, ok: true, detail: "Handled by browser" };
}

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Private-Network", "true");
}

const server = http.createServer(async (req, res) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        ok: true,
        name: "Max AI Laptop Agent",
        platform: PLATFORM,
        hostname: os.hostname(),
        port: PORT,
      })
    );
    return;
  }

  if (req.method === "POST" && req.url === "/execute") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1024 * 512) req.destroy();
    });
    req.on("end", async () => {
      try {
        const parsed = JSON.parse(body || "{}");
        const actions = Array.isArray(parsed.actions) ? parsed.actions : [];
        const results = [];
        for (const act of actions) {
          results.push(await executeAction(act));
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, results }));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: err?.message || "Invalid payload" }));
      }
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: false, error: "Not found" }));
});

server.listen(PORT, HOST, () => {
  console.log("==================================================");
  console.log("  Max AI Laptop Companion Agent is RUNNING!");
  console.log(\`  Local Bridge : http://\${HOST}:\${PORT}\`);
  console.log(\`  Platform     : \${PLATFORM} (\${os.hostname()})\`);
  console.log("  Keep this window open while using Max AI.");
  console.log("==================================================");
});
`;

export const WINDOWS_LAUNCHER_BAT = `@echo off
title Max AI Laptop Companion Agent
echo Starting Max AI Laptop Companion Agent on http://127.0.0.1:4765 ...
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo Node.js is not installed! Please install Node.js LTS from https://nodejs.org
  pause
  exit /b 1
)
node "%~dp0max-ai-laptop-agent.mjs"
pause
`;

export const MAC_LAUNCHER_COMMAND = `#!/bin/bash
cd "$(dirname "$0")"
echo "Starting Max AI Laptop Companion Agent on http://127.0.0.1:4765 ..."
node ./max-ai-laptop-agent.mjs
`;
