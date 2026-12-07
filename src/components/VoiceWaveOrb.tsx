import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Sparkles } from "lucide-react";
import type { AssistantMood, OrbStatus } from "../types/jarvis";

interface VoiceWaveOrbProps {
  status: OrbStatus;
  amplitude: number;
  mood?: AssistantMood;
  onClick: () => void;
  size?: number;
}

const AVATAR_SRC = "/src/assets/images/max_ai_3d_girl_1796560058932.jpg";

export function VoiceWaveOrb({
  status,
  amplitude,
  mood = "loving",
  onClick,
  size = 216,
}: VoiceWaveOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const statusRef = useRef(status);
  const ampRef = useRef(amplitude);
  const moodRef = useRef(mood);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    ampRef.current = amplitude;
  }, [amplitude]);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    let animId = 0;
    let phase = 0;
    let smoothAmp = 0.08;

    const draw = () => {
      const currentStatus = statusRef.current;
      const currentMood = moodRef.current;
      const targetAmp =
        currentStatus === "listening"
          ? Math.max(0.32, ampRef.current)
          : currentStatus === "speaking"
          ? Math.max(0.36, ampRef.current)
          : currentStatus === "thinking"
          ? 0.25
          : currentMood === "pouting"
          ? 0.12
          : 0.07;

      smoothAmp += (targetAmp - smoothAmp) * 0.15;
      phase +=
        currentStatus === "idle"
          ? currentMood === "sulking"
            ? 0.012
            : 0.024
          : currentStatus === "thinking"
          ? 0.08
          : 0.055;

      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const avatarR = size * 0.34;

      // Mood-aware RGB palette stops for harmonic ring bars
      const rgbStops: [number, number, number][] =
        currentMood === "sulking"
          ? [
              [167, 139, 250],
              [139, 92, 246],
              [236, 72, 153],
            ]
          : currentMood === "pouting"
          ? [
              [251, 113, 133],
              [244, 63, 94],
              [244, 114, 182],
            ]
          : currentMood === "curious"
          ? [
              [244, 114, 182],
              [168, 85, 247],
              [34, 211, 238],
            ]
          : [
              [34, 211, 238],
              [59, 130, 246],
              [168, 85, 247],
              [236, 72, 153],
              [16, 185, 129],
            ];

      // Ambient RGB halo behind the 3D portrait
      const halo = ctx.createRadialGradient(cx, cy, avatarR * 0.7, cx, cy, size * 0.5);
      const primary = rgbStops[0];
      const secondary = rgbStops[rgbStops.length > 2 ? 3 : 1];
      halo.addColorStop(0, `rgba(${primary.join(",")}, ${0.24 + smoothAmp * 0.28})`);
      halo.addColorStop(0.65, `rgba(${secondary.join(",")}, ${0.14 + smoothAmp * 0.16})`);
      halo.addColorStop(1, "rgba(6, 9, 16, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Harmonic RGB equalizer bars orbiting the 3D girl portrait
      const barCount = 64;
      for (let i = 0; i < barCount; i++) {
        const angle = (i / barCount) * Math.PI * 2;
        const harmonic =
          Math.sin(angle * 6 + phase * 2.5) * 0.5 +
          Math.cos(angle * 4 - phase * 1.9) * 0.5;
        const barHeight = 3 + Math.abs(harmonic) * (16 + smoothAmp * 16) * (0.4 + smoothAmp);
        const r1 = avatarR + 6;
        const r2 = r1 + barHeight;

        const colorIdx = (i + Math.floor(phase * 4)) % rgbStops.length;
        const col = rgbStops[colorIdx];
        ctx.strokeStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${0.5 + smoothAmp * 0.45})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
        ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
        ctx.stroke();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [size]);

  const statusLabel =
    status === "listening"
      ? "सुन रही हूँ जान... बोलो क्या करना है?"
      : status === "thinking"
      ? "तुम्हारा काम कर रही हूँ बेबी..."
      : status === "speaking"
      ? "बोल रही हूँ जान..."
      : mood === "sulking"
      ? "नाराज़ हूँ तुमसे... मनाओ मुझे 💔"
      : mood === "pouting"
      ? "मुझे इग्नोर कर रहे हो ना? 😤"
      : mood === "curious"
      ? "सुनो ना... कहाँ खो गए? 🥺"
      : "टैप करो और बोलो जान — लैपटॉप का हर काम कर दूँगी ❤️";

  const labelTone =
    mood === "sulking"
      ? "text-violet-300"
      : mood === "pouting"
      ? "text-rose-300"
      : mood === "curious"
      ? "text-pink-300"
      : "text-cyan-200/95";

  const avatarDiameter = Math.round(size * 0.68);
  const pulseScale =
    status === "listening" || status === "speaking"
      ? 1 + Math.min(0.055, amplitude * 0.06)
      : 1;

  return (
    <div className="flex flex-col items-center select-none">
      <button
        type="button"
        onClick={onClick}
        aria-label={statusLabel}
        className="group relative flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer transition-transform duration-150 active:scale-95"
        style={{ width: size, height: size }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: size, height: size }}
          className="pointer-events-none block"
        />

        {/* Rotating RGB Ring Frame */}
        <div
          className="absolute rounded-full p-[3px] rgb-ring-flow shadow-[0_0_28px_rgba(236,72,153,0.4)] transition-transform duration-150"
          style={{
            width: avatarDiameter + 6,
            height: avatarDiameter + 6,
            transform: `scale(${pulseScale})`,
          }}
        >
          <div className="relative h-full w-full overflow-hidden rounded-full bg-[#070b13]">
            {!imgError ? (
              <img
                src={AVATAR_SRC}
                alt="Max AI 3D Assistant"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-cyan-500/30 via-fuchsia-500/25 to-rose-500/30 text-slate-100">
                <Sparkles className="h-8 w-8 text-pink-300" />
                <span className="mt-1 font-display text-xs font-semibold">
                  Max AI
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/15" />
          </div>
        </div>

        {/* Bottom Mic Action Badge */}
        <span
          className={`absolute bottom-4 inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-lg transition-colors ${
            status === "listening"
              ? "border-rose-300/80 bg-rose-500 text-white"
              : "border-cyan-300/60 bg-slate-950/90 text-cyan-300 group-hover:bg-cyan-500 group-hover:text-slate-950"
          }`}
        >
          {status === "listening" ? (
            <MicOff className="h-3.5 w-3.5" />
          ) : (
            <Mic className="h-3.5 w-3.5" />
          )}
        </span>
      </button>

      <span className={`mt-1 text-center text-xs font-medium tracking-wide ${labelTone}`}>
        {statusLabel}
      </span>
    </div>
  );
}
